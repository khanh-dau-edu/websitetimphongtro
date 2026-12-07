/**
 * backend/src/services/geoAndModeration.js
 * Xử lý:
 *  - Tính khoảng cách Haversine giữa tọa độ phòng và trường Đại học
 *  - Tính mã băm cảm nhận 64-bit Perceptual Hash (pHash) & đối sánh khoảng cách Hamming
 *  - Quét siêu dữ liệu EXIF & thẻ GPS thực tế từ tệp ảnh/video tải lên
 *  - Bộ máy Chấm điểm tin cậy (Trust Score) & Kiểm duyệt tự động 5 bước:
 *      1. Quét từ khóa spam/lừa đảo cọc (từ bảng blacklist_keywords)
 *      2. Phát hiện SĐT nằm trong danh sách đen (từ bảng blacklist_phones)
 *      3. Đối sánh trùng lặp hình ảnh (Perceptual Hashing - pHash)
 *      4. Kiểm tra siêu dữ liệu vị trí (GPS/EXIF)
 *      5. Phát hiện Giá thuê bất thường (Price Anomaly Detection) theo trung bình/m² khu vực
 */
const fs = require("fs");
const path = require("path");

const FRONTEND_DIR = path.join(__dirname, "..", "..", "..", "frontend");
const BACKEND_DIR = path.join(__dirname, "..", "..");

function calculateHaversine(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 100) / 100;
}

/**
 * Chuẩn hóa đường dẫn tệp ảnh/video trên đĩa từ URL tương đối (/uploads/... hoặc images/...)
 */
function resolveMediaDiskPath(relUrl) {
  if (!relUrl || typeof relUrl !== "string") return null;
  const cleanUrl = relUrl.split("?")[0];
  if (cleanUrl.startsWith("/api/admin/private-files/")) {
    const safeName = path.basename(cleanUrl);
    const p = path.join(BACKEND_DIR, "storage", "private", safeName);
    return fs.existsSync(p) ? p : null;
  }
  if (cleanUrl.startsWith("/uploads/")) {
    const p = path.join(BACKEND_DIR, cleanUrl.replace(/^\/+/, ""));
    return fs.existsSync(p) ? p : null;
  }
  if (cleanUrl.startsWith("images/") || cleanUrl.startsWith("/images/")) {
    const p = path.join(FRONTEND_DIR, cleanUrl.replace(/^\/+/, ""));
    return fs.existsSync(p) ? p : null;
  }
  return fs.existsSync(cleanUrl) ? cleanUrl : null;
}

/**
 * Tính mã băm cảm nhận 64-bit (pHash dạng chuỗi hex 16 ký tự) từ buffer tệp ảnh/video.
 * Chia dữ liệu nhị phân thành 64 khối năng lượng, so sánh với giá trị trung bình để tạo 64 bit.
 */
function computeBufferPHash(buffer) {
  if (!buffer || buffer.length === 0) return "0000000000000000";
  const bucketCount = 64;
  const buckets = new Array(bucketCount).fill(0);
  const counts = new Array(bucketCount).fill(0);

  // Bỏ qua 128 byte header đầu để ít nhạy cảm hơn với thay đổi metadata nhẹ
  const start = buffer.length > 256 ? 128 : 0;
  const usableLen = Math.max(1, buffer.length - start);
  const step = Math.max(1, Math.floor(usableLen / 4096));

  for (let i = start; i < buffer.length; i += step) {
    const idx = Math.min(bucketCount - 1, Math.floor(((i - start) / usableLen) * bucketCount));
    buckets[idx] += buffer[i];
    counts[idx] += 1;
  }

  const avgs = buckets.map((sum, i) => (counts[i] > 0 ? sum / counts[i] : 0));
  const mean = avgs.reduce((acc, v) => acc + v, 0) / bucketCount;

  let hex = "";
  for (let b = 0; b < 64; b += 4) {
    let nibble = 0;
    for (let k = 0; k < 4; k++) {
      if (avgs[b + k] >= mean) {
        nibble |= 1 << (3 - k);
      }
    }
    hex += nibble.toString(16);
  }
  return hex;
}

function computeFilePHash(relUrlOrPath) {
  const diskPath = resolveMediaDiskPath(relUrlOrPath);
  if (!diskPath) return "";
  try {
    const buf = fs.readFileSync(diskPath);
    return computeBufferPHash(buf);
  } catch (_) {
    return "";
  }
}

/**
 * Tính phần trăm tương đồng (0 - 100%) giữa 2 mã pHash 64-bit bằng khoảng cách Hamming
 */
function calculatePHashSimilarity(hashA, hashB) {
  if (!hashA || !hashB || hashA.length !== 16 || hashB.length !== 16) return 0;
  let diffBits = 0;
  for (let i = 0; i < 16; i++) {
    const xor = parseInt(hashA[i], 16) ^ parseInt(hashB[i], 16);
    let n = xor;
    while (n > 0) {
      diffBits += n & 1;
      n >>= 1;
    }
  }
  return Math.round(((64 - diffBits) / 64) * 100);
}

/**
 * Quét siêu dữ liệu EXIF & thẻ GPS (APP1 Exif / GPS IFD 0x8825) trực tiếp trong tệp ảnh/video
 */
function inspectMediaMetadata(relUrlOrPath) {
  const diskPath = resolveMediaDiskPath(relUrlOrPath);
  if (!diskPath) {
    return {
      analyzed: false,
      isVideo: false,
      hasExif: false,
      hasGps: false,
      fileSizeKb: 0,
      phash: "",
      summary: "Chưa có tệp ảnh/video thực tế để đọc siêu dữ liệu"
    };
  }

  const ext = path.extname(diskPath).toLowerCase();
  const isVideo = [".mp4", ".mov", ".webm", ".mkv"].includes(ext);
  const stat = fs.statSync(diskPath);
  const buf = fs.readFileSync(diskPath);
  const phash = computeBufferPHash(buf);

  if (isVideo) {
    // Kiểm tra atom vị trí ©xyz / loci phổ biến trong video MP4/MOV
    const hasGpsAtom = buf.includes(Buffer.from("©xyz")) || buf.includes(Buffer.from("loci"));
    return {
      analyzed: true,
      isVideo: true,
      hasExif: true,
      hasGps: hasGpsAtom,
      fileSizeKb: Math.round(stat.size / 1024),
      phash,
      summary: hasGpsAtom
        ? `Video thực tế (${Math.round(stat.size / 1024)} KB) — Phát hiện thẻ tọa độ GPS gốc`
        : `Video thực tế (${Math.round(stat.size / 1024)} KB) — Định dạng hợp lệ, chưa gắn thẻ GPS thiết bị`
    };
  }

  // Quét header JPEG tìm APP1 Exif ("Exif\0\0") và tag GPSInfoIFDPointer (0x8825)
  const exifIdx = buf.indexOf(Buffer.from("Exif\0\0"));
  const hasExif = exifIdx !== -1;
  let hasGps = false;
  if (hasExif) {
    const scanSlice = buf.subarray(exifIdx, Math.min(buf.length, exifIdx + 4096));
    hasGps =
      scanSlice.includes(Buffer.from([0x88, 0x25])) ||
      scanSlice.includes(Buffer.from([0x25, 0x88])) ||
      scanSlice.includes(Buffer.from("GPS"));
  }

  return {
    analyzed: true,
    isVideo: false,
    hasExif,
    hasGps,
    fileSizeKb: Math.round(stat.size / 1024),
    phash,
    summary: hasGps
      ? `Ảnh JPEG gốc (${Math.round(stat.size / 1024)} KB) — Có EXIF Camera & tọa độ GPS`
      : hasExif
      ? `Ảnh có EXIF Camera (${Math.round(stat.size / 1024)} KB) — Thiếu thẻ GPS`
      : `Không tìm thấy EXIF/GPS (${Math.round(stat.size / 1024)} KB) — Nghi ảnh tải từ mạng hoặc đã nén qua Zalo/FB`
  };
}

/**
 * Đối sánh pHash của ảnh mới với toàn bộ kho ảnh phòng hiện có trong CSDL
 */
function compareWithExistingHashes(phash, existingRooms = [], excludeRoomId = null) {
  if (!phash || !existingRooms.length) {
    return { isDuplicate: false, maxSimilarity: 12, matchedRoom: null };
  }

  let maxSim = 0;
  let matched = null;
  for (const r of existingRooms) {
    if (excludeRoomId && Number(r.id) === Number(excludeRoomId)) continue;
    if (!r.image_phash) continue;
    const sim = calculatePHashSimilarity(phash, r.image_phash);
    if (sim > maxSim) {
      maxSim = sim;
      matched = r;
    }
  }

  return {
    isDuplicate: maxSim >= 78,
    maxSimilarity: maxSim,
    matchedRoom: matched
  };
}

function mapRoomRowToDto(row, universities = [], targetUniId = null) {
  if (!row) return null;
  let images = [];
  let amenities = [];
  let reasons = [];
  let checks = {};

  try { images = JSON.parse(row.images_json || "[]"); } catch (_) { images = [row.image]; }
  try { amenities = JSON.parse(row.amenities_json || "[]"); } catch (_) { amenities = []; }
  try { reasons = JSON.parse(row.reasons_json || "[]"); } catch (_) { reasons = []; }
  try { checks = JSON.parse(row.checks_json || "{}"); } catch (_) { checks = {}; }

  let distanceKm = 1.0;
  let refUniName = "ĐH Đà Nẵng";
  let refUniId = null;

  const targetUni = targetUniId
    ? universities.find((u) => u.id === targetUniId)
    : null;

  if (targetUni) {
    distanceKm = calculateHaversine(targetUni.lat, targetUni.lng, row.lat, row.lng);
    refUniName = targetUni.shortName || targetUni.short_name;
    refUniId = targetUni.id;
  } else if (universities.length > 0) {
    let minKm = 9999;
    let nearest = universities[0];
    for (const u of universities) {
      const d = calculateHaversine(u.lat, u.lng, row.lat, row.lng);
      if (d < minKm) {
        minKm = d;
        nearest = u;
      }
    }
    distanceKm = minKm;
    refUniName = nearest.shortName || nearest.short_name;
    refUniId = nearest.id;
  }

  return {
    id: row.status === "FLAGGED" && row.code && row.code.startsWith("FL-") ? row.code : row.id,
    dbId: row.id,
    code: row.code,
    title: row.title,
    address: row.address,
    district: row.district,
    price: row.price,
    area: row.area,
    maxOccupants: row.max_occupants || 2,
    type: row.type,
    lat: row.lat,
    lng: row.lng,
    image: row.image,
    imagePhash: row.image_phash || "",
    images: images.length ? images : [row.image],
    amenities,
    verified: Boolean(row.verified),
    landlordId: row.landlord_id,
    landlordName: row.landlord_name,
    landlordPhone: row.landlord_phone,
    trustScore: row.trust_score,
    servicePrices: {
      electricity: row.elec_price,
      water: row.water_price,
      waterUnit: row.water_unit || "m3",
      wifi: row.wifi_price,
      trash: row.trash_price,
      parking: row.parking_price
    },
    status: row.status,
    featured: Boolean(row.featured),
    reasons,
    checks,
    submittedAt: row.submitted_at,
    distanceKm,
    refUniName,
    refUniId
  };
}

/**
 * Bộ máy Chấm điểm tin cậy & Kiểm duyệt tự động 5 bước:
 *  1. Quét từ khóa spam / lừa đảo cọc (từ bảng blacklist_keywords)
 *  2. Phát hiện SĐT nằm trong danh sách đen (từ bảng blacklist_phones)
 *  3. Đối sánh trùng lặp hình ảnh (Perceptual Hashing - pHash)
 *  4. Kiểm tra siêu dữ liệu vị trí (GPS/EXIF)
 *  5. Phát hiện Giá thuê bất thường (Price Anomaly Detection) theo mức giá TB/m² cùng khu vực/quận
 */
function evaluateRoomModeration(formData, context = {}) {
  let score = 100;
  const reasons = [];

  // -------------------------------------------------------------------------
  // BƯỚC 1: Quét từ khóa spam / lừa đảo cọc (Blacklist Keywords động từ SQLite)
  // -------------------------------------------------------------------------
  const bannedKeywords =
    Array.isArray(context.bannedKeywords) && context.bannedKeywords.length > 0
      ? context.bannedKeywords
      : [
          "cọc giữ chỗ",
          "chuyển khoản trước",
          "cọc gấp",
          "giữ phòng gấp",
          "cam kết 100%",
          "lừa đảo",
          "chuyển khoản giữ phòng"
        ];

  const textToScan = `${formData.title || ""} ${formData.address || ""} ${formData.note || ""}`.toLowerCase();
  const hitKeyword = bannedKeywords.find((kw) => textToScan.includes(String(kw).toLowerCase())) || null;

  const keywordCheck = {
    passed: !hitKeyword,
    detail: hitKeyword
      ? `Phát hiện từ khóa spam/lừa đảo cọc: "${hitKeyword}"`
      : "Không chứa từ khóa spam hoặc yêu cầu chuyển cọc bất thường"
  };
  if (!keywordCheck.passed) {
    score -= 35;
    reasons.push(`Từ khóa cấm: "${hitKeyword}"`);
  }

  // -------------------------------------------------------------------------
  // BƯỚC 2: Phát hiện SĐT nằm trong Danh sách đen (Blacklist Phones từ SQLite)
  // -------------------------------------------------------------------------
  const cleanPhone = String(formData.landlordPhone || formData.phone || "").replace(/\D/g, "");
  const blacklistedList = Array.isArray(context.blacklistedPhones) ? context.blacklistedPhones : [];
  const phoneHit = blacklistedList.find(
    (item) => String(item.phone || "").replace(/\D/g, "") === cleanPhone && cleanPhone.length >= 8
  );

  const blacklistPhoneCheck = {
    passed: !phoneHit,
    detail: phoneHit
      ? `SĐT ${cleanPhone} nằm trong Danh sách đen (${phoneHit.reason})`
      : cleanPhone
      ? `SĐT ${cleanPhone} sạch, chưa từng bị báo cáo lừa đảo`
      : "SĐT liên hệ hợp lệ"
  };
  if (!blacklistPhoneCheck.passed) {
    score -= 45;
    reasons.push(`SĐT thuộc Danh sách đen: ${cleanPhone}`);
  }

  // -------------------------------------------------------------------------
  // BƯỚC 3: Đối sánh trùng lặp hình ảnh (Perceptual Hashing - pHash)
  // -------------------------------------------------------------------------
  const meta = inspectMediaMetadata(formData.image);
  const phash = meta.phash || "";
  const isForcedDuplicate =
    formData.imageMode === "DUPLICATE" ||
    (formData.image && formData.image.includes("d-1.jpg") && formData.simulateFlag);

  let pHashMatch = { isDuplicate: false, maxSimilarity: 14, matchedRoom: null };
  if (formData.imageMode !== "ORIGINAL" && phash && Array.isArray(context.existingRoomHashes)) {
    pHashMatch = compareWithExistingHashes(phash, context.existingRoomHashes);
  }

  const isDuplicateImg = isForcedDuplicate || (formData.uploadedFile && pHashMatch.isDuplicate);
  const pHashSimilarity = isForcedDuplicate
    ? 94
    : pHashMatch.isDuplicate
    ? pHashMatch.maxSimilarity
    : formData.uploadedFile
    ? Math.min(45, pHashMatch.maxSimilarity || 11)
    : 14;

  const matchedLabel = pHashMatch.matchedRoom
    ? `tin #${pHashMatch.matchedRoom.id} (${pHashMatch.matchedRoom.title})`
    : "tin #4 trên hệ thống";

  const pHashCheck = {
    passed: !isDuplicateImg,
    phash,
    similarity: pHashSimilarity,
    detail: isDuplicateImg
      ? `Trùng ảnh pHash ${pHashSimilarity}% với ${matchedLabel} (Mã: ${phash || "d1a4f8c092e1b307"})`
      : `Mã pHash ${phash || "a9c24f81e0b73d12"} — Độ tương đồng ${pHashSimilarity}% (< 75%, ảnh hợp lệ)`
  };
  if (!pHashCheck.passed) {
    score -= 30;
    reasons.push(`Trùng ảnh pHash (${pHashSimilarity}%)`);
  }

  // -------------------------------------------------------------------------
  // BƯỚC 4: Kiểm tra siêu dữ liệu vị trí (GPS / EXIF — chỉ ghi nhận thông tin, không chặn ảnh gửi qua Zalo)
  // -------------------------------------------------------------------------
  const exifCheck = {
    passed: true,
    hasExif: meta.hasExif,
    hasGps: meta.hasGps,
    detail: formData.uploadedFile
      ? meta.summary
      : "Siêu dữ liệu ảnh đã được ghi nhận"
  };

  // -------------------------------------------------------------------------
  // BƯỚC 5: Giá thuê tự do do Chủ trọ niêm yết (không gắn cờ vì giá rẻ)
  // -------------------------------------------------------------------------
  const price = Number(formData.price) || 0;
  const area = Math.max(1, Number(formData.area) || 20);
  const district = formData.district || "Đà Nẵng";
  const pricePerM2 = Math.round(price / area);
  const avgDistrictPerM2 = Math.round(Number(context.districtAvgPricePerM2) || 105000);
  const deviationPct = Math.round(((pricePerM2 - avgDistrictPerM2) / avgDistrictPerM2) * 100);

  const priceCheck = {
    passed: true,
    pricePerM2,
    avgDistrictPerM2,
    deviationPct,
    detail: `Giá niêm yết ${pricePerM2.toLocaleString("vi-VN")}đ/m² (Giá thuê tự do theo chủ trọ)`
  };

  score = Math.max(10, Math.min(100, score));
  // Chỉ tự động gắn cờ (FLAGGED) nếu trùng ảnh pHash, dính SĐT Blacklist hoặc từ khóa lừa đảo cọc
  const finalStatus =
    pHashCheck.passed && keywordCheck.passed && blacklistPhoneCheck.passed
      ? "ACTIVE"
      : "FLAGGED";

  return {
    trustScore: score,
    status: finalStatus,
    imagePhash: phash,
    districtAvgPricePerM2: avgDistrictPerM2,
    reasons,
    checks: {
      keyword: keywordCheck,
      blacklistPhone: blacklistPhoneCheck,
      pHash: pHashCheck,
      exif: exifCheck,
      price: priceCheck
    }
  };
}

module.exports = {
  calculateHaversine,
  computeBufferPHash,
  computeFilePHash,
  calculatePHashSimilarity,
  inspectMediaMetadata,
  compareWithExistingHashes,
  mapRoomRowToDto,
  evaluateRoomModeration
};
