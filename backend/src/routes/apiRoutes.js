/**
 * backend/src/routes/apiRoutes.js
 * Hệ thống RESTful API đầy đủ chuẩn CRUD (Create - Read - Update - Delete)
 * cho cả 7 thực thể trong SQLite + JWT Auth + Upload ảnh + Kiểm duyệt tự động.
 */
const express = require("express");
const path = require("path");
const fs = require("fs");
const bcrypt = require("bcryptjs");
const multer = require("multer");

const db = require("../db/database");
const { seedDatabase } = require("../db/seed");
const { signToken, optionalAuth, requireAuth, requireRole } = require("../middleware/auth");
const {
  calculateHaversine,
  inspectMediaMetadata,
  compareWithExistingHashes,
  mapRoomRowToDto,
  evaluateRoomModeration
} = require("../services/geoAndModeration");

const router = express.Router();

// Cấu hình kho lưu trữ tách biệt: Public (ảnh phòng) & Private (CCCD, giấy tờ eKYC, Hợp đồng thuê)
const PUBLIC_UPLOAD_DIR = path.join(__dirname, "..", "..", "uploads", "public");
const PRIVATE_STORAGE_DIR = path.join(__dirname, "..", "..", "storage", "private");
if (!fs.existsSync(PUBLIC_UPLOAD_DIR)) {
  fs.mkdirSync(PUBLIC_UPLOAD_DIR, { recursive: true });
}
if (!fs.existsSync(PRIVATE_STORAGE_DIR)) {
  fs.mkdirSync(PRIVATE_STORAGE_DIR, { recursive: true });
}

function getUploadScope(req) {
  const raw = (req.query && req.query.scope) || (req.body && req.body.scope) || "public";
  return String(raw).toLowerCase() === "private" ? "private" : "public";
}

const storage = multer.diskStorage({
  destination: (req, _file, cb) => {
    const dest = getUploadScope(req) === "private" ? PRIVATE_STORAGE_DIR : PUBLIC_UPLOAD_DIR;
    cb(null, dest);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname || ".jpg").toLowerCase() || ".jpg";
    const allowedExts = [".jpg", ".jpeg", ".png", ".webp", ".gif", ".pdf", ".mp4", ".mov", ".webm"];
    const safeExt = allowedExts.includes(ext) ? ext : ".jpg";
    const prefix = getUploadScope(req) === "private" ? "private" : "media";
    cb(null, `${prefix}-${Date.now()}-${Math.floor(100 + Math.random() * 900)}${safeExt}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 20 * 1024 * 1024 }
});

function loadUniversities() {
  return db.queryAll("SELECT * FROM universities ORDER BY rowid ASC").map((u) => ({
    id: u.id,
    name: u.name,
    shortName: u.short_name,
    address: u.address,
    district: u.district,
    lat: u.lat,
    lng: u.lng
  }));
}

function mapUserRow(u) {
  if (!u) return null;
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    phone: u.phone,
    role: u.role,
    verifiedEkyc: Boolean(u.verified_ekyc),
    status: u.status || "ACTIVE",
    createdAt: u.created_at
  };
}

function mapBookingRow(bk) {
  if (!bk) return null;
  return {
    id: bk.id,
    roomId: bk.room_id,
    roomTitle: bk.room_title,
    tenantName: bk.tenant_name,
    phone: bk.phone,
    date: bk.date,
    time: bk.time,
    note: bk.note,
    status: bk.status,
    reviewed: Boolean(bk.reviewed),
    reviewId: bk.review_id,
    createdAt: bk.created_at,
    updatedAt: bk.updated_at
  };
}

function mapReviewRow(r) {
  if (!r) return null;
  return {
    id: r.id,
    roomId: r.room_id,
    bookingId: r.booking_id,
    userName: r.user_name,
    rating: r.rating,
    comment: r.comment,
    verifiedBooking: Boolean(r.verified_booking),
    createdAt: r.created_at
  };
}

function mapReportRow(rp) {
  if (!rp) return null;
  return {
    id: rp.id,
    roomId: rp.room_id,
    roomTitle: rp.room_title,
    reporterName: rp.reporter_name,
    reporterPhone: rp.reporter_phone,
    reason: rp.reason,
    detail: rp.detail,
    status: rp.status,
    createdAt: rp.created_at
  };
}

function mapEkycRow(ek) {
  if (!ek) return null;
  let exifGps = {};
  let phashReport = {};
  try { exifGps = JSON.parse(ek.exif_gps_json || "{}"); } catch (_) {}
  try { phashReport = JSON.parse(ek.phash_report_json || "{}"); } catch (_) {}
  return {
    id: ek.id,
    landlordId: ek.landlord_id,
    landlordName: ek.landlord_name,
    phone: ek.phone,
    cccdNumber: ek.cccd_number,
    address: ek.address,
    faceMatchScore: ek.face_match_score,
    ocrStatus: ek.ocr_status,
    propertyDoc: ek.property_doc,
    cccdImageUrl: ek.cccd_image_url || "",
    cccdBackImageUrl: ek.cccd_back_image_url || "",
    ownershipDocUrl: ek.ownership_doc_url || "",
    roomMediaUrl: ek.room_media_url || "",
    roomMediaType: ek.room_media_type || "image",
    exifGps,
    phashCode: ek.phash_code || "",
    phashReport,
    status: ek.status,
    submittedAt: ek.submitted_at
  };
}

function filterRoomDtos(rooms, query) {
  const verifiedOnly = query.verifiedOnly === "true" || query.verifiedOnly === true;
  const type = query.type;
  const priceRange = query.priceRange;
  const areaRange = query.areaRange;
  let amenities = [];
  if (Array.isArray(query.amenities)) {
    amenities = query.amenities;
  } else if (typeof query.amenities === "string" && query.amenities.trim() !== "") {
    amenities = query.amenities.split(",").map((s) => s.trim()).filter(Boolean);
  }

  return rooms.filter((room) => {
    if (verifiedOnly && !room.verified) return false;
    if (type && type !== "ALL" && room.type !== type) return false;

    if (priceRange && priceRange !== "ALL") {
      if (priceRange === "UNDER_2M" && room.price >= 2000000) return false;
      if (priceRange === "2M_3M" && (room.price < 2000000 || room.price > 3000000)) return false;
      if (priceRange === "3M_45M" && (room.price <= 3000000 || room.price > 4500000)) return false;
      if (priceRange === "OVER_45M" && room.price <= 4500000) return false;
    }

    if (areaRange && areaRange !== "ALL") {
      if (areaRange === "UNDER_20" && room.area >= 20) return false;
      if (areaRange === "20_30" && (room.area < 20 || room.area > 30)) return false;
      if (areaRange === "OVER_30" && room.area <= 30) return false;
    }

    if (amenities.length > 0) {
      const roomAms = room.amenities || [];
      for (const am of amenities) {
        if (!roomAms.includes(am)) return false;
      }
    }
    return true;
  });
}

// ===========================================================================
// 1. HEALTH CHECK, GEOCODING AUTOCOMPLETE & UPLOAD
// ===========================================================================
function detectDaNangDistrict(text) {
  const s = String(text || "").toLowerCase();
  if (s.includes("liên chiểu") || s.includes("hòa khánh") || s.includes("hòa minh") || s.includes("hải vân")) return "Liên Chiểu";
  if (s.includes("ngũ hành sơn") || s.includes("mỹ an") || s.includes("khuê mỹ") || s.includes("hòa hải") || s.includes("hòa quý")) return "Ngũ Hành Sơn";
  if (s.includes("thanh khê") || s.includes("thạc gián") || s.includes("xuân hà") || s.includes("chính gián")) return "Thanh Khê";
  if (s.includes("sơn trà") || s.includes("an hải") || s.includes("mân thái") || s.includes("phước mỹ") || s.includes("thọ quang")) return "Sơn Trà";
  if (s.includes("cẩm lệ") || s.includes("khuê trung") || s.includes("hòa xuân") || s.includes("hòa thọ") || s.includes("hòa an")) return "Cẩm Lệ";
  if (s.includes("hòa vang") || s.includes("hòa tiến") || s.includes("hòa châu") || s.includes("hòa phong") || s.includes("hòa nhơn")) return "Hòa Vang";
  if (s.includes("hải châu") || s.includes("hòa cường") || s.includes("hòa thuận") || s.includes("bình hiên") || s.includes("nam dương") || s.includes("thạch thang")) return "Hải Châu";
  return null;
}

router.get("/geocode/suggest", async (req, res) => {
  const rawQ = String(req.query.q || "").trim();
  if (rawQ.length < 2) {
    return res.json([]);
  }

  const hasCity = /đà nẵng|da nang/i.test(rawQ);
  const queryDaNang = hasCity ? rawQ : `${rawQ}, Đà Nẵng`;

  try {
    const [photonRes, nomRes] = await Promise.all([
      fetch(
        `https://photon.komoot.io/api/?q=${encodeURIComponent(queryDaNang)}&lat=16.0544&lon=108.2022&limit=6`
      )
        .then((r) => (r.ok ? r.json() : { features: [] }))
        .catch(() => ({ features: [] })),
      fetch(
        `https://nominatim.openstreetmap.org/search?format=json&limit=6&countrycodes=vn&viewbox=107.95,16.22,108.35,15.90&bounded=1&addressdetails=1&q=${encodeURIComponent(queryDaNang)}`,
        {
          headers: {
            "User-Agent": "SmartTroDaNang/1.0 (hotro@trothongminh.vn)",
            "Accept-Language": "vi"
          }
        }
      )
        .then((r) => (r.ok ? r.json() : []))
        .catch(() => [])
    ]);

    const candidates = [];

    // 1. Gom kết quả từ Photon (ưu tiên nếu có số nhà / POI khớp trong Đà Nẵng)
    for (const f of photonRes.features || []) {
      const coords = (f.geometry && f.geometry.coordinates) || [];
      const lng = Number(coords[0]);
      const lat = Number(coords[1]);
      if (!(lat >= 15.90 && lat <= 16.22 && lng >= 107.95 && lng <= 108.35)) continue;
      const p = f.properties || {};
      const parts = [p.housenumber, p.name, p.street, p.district, p.city || "Đà Nẵng"].filter(Boolean);
      const uniqueParts = parts.filter((v, i, arr) => arr.indexOf(v) === i);
      const label = uniqueParts.slice(0, 3).join(", ");
      const fullText = uniqueParts.join(", ");
      const hasHouseNum = Boolean(p.housenumber || /^\d+/.test(p.name || ""));
      candidates.push({
        label,
        subLabel: fullText,
        lat: Math.round(lat * 100000) / 100000,
        lng: Math.round(lng * 100000) / 100000,
        district: detectDaNangDistrict(fullText) || "Hải Châu",
        score: hasHouseNum ? 100 : 75
      });
    }

    // 2. Gom kết quả từ Nominatim (có chi tiết Phường/Quận Đà Nẵng)
    for (const item of Array.isArray(nomRes) ? nomRes : []) {
      const lat = Number(item.lat);
      const lng = Number(item.lon);
      if (!(lat >= 15.90 && lat <= 16.22 && lng >= 107.95 && lng <= 108.35)) continue;
      const addr = item.address || {};
      const cleanParts = String(item.display_name || "")
        .split(",")
        .map((s) => s.trim())
        .filter((s) => s && !/^5\d{4}$/.test(s) && s !== "Việt Nam");
      const label = cleanParts.slice(0, 3).join(", ");
      const hasHouseNum = Boolean(addr.house_number || /^\d+/.test(cleanParts[0] || ""));
      candidates.push({
        label,
        subLabel: cleanParts.join(", "),
        lat: Math.round(lat * 100000) / 100000,
        lng: Math.round(lng * 100000) / 100000,
        district: detectDaNangDistrict(item.display_name) || "Hải Châu",
        score: hasHouseNum ? 105 : 80
      });
    }

    // Sắp xếp ưu tiên điểm khớp số nhà cao nhất & loại trùng tọa độ quá gần (< 40m)
    candidates.sort((a, b) => b.score - a.score);
    const deduped = [];
    for (const c of candidates) {
      const isNearDup = deduped.some(
        (d) => Math.abs(d.lat - c.lat) < 0.00035 && Math.abs(d.lng - c.lng) < 0.00035
      );
      if (!isNearDup) {
        deduped.push({
          label: c.label,
          subLabel: c.subLabel,
          lat: c.lat,
          lng: c.lng,
          district: c.district
        });
      }
      if (deduped.length >= 6) break;
    }

    return res.json(deduped);
  } catch (err) {
    return res.json([]);
  }
});

router.get("/health", (_req, res) => {
  res.json({
    ok: true,
    engine: "Node.js Express + SQLite (Adapter Pattern)",
    swaggerUrl: "/api-docs",
    counts: {
      users: db.queryOne("SELECT COUNT(*) AS cnt FROM users").cnt,
      activeRooms: db.queryOne("SELECT COUNT(*) AS cnt FROM rooms WHERE status = 'ACTIVE'").cnt,
      universities: db.queryOne("SELECT COUNT(*) AS cnt FROM universities").cnt,
      bookings: db.queryOne("SELECT COUNT(*) AS cnt FROM bookings").cnt,
      reviews: db.queryOne("SELECT COUNT(*) AS cnt FROM reviews").cnt,
      violationReports: db.queryOne("SELECT COUNT(*) AS cnt FROM violation_reports").cnt,
      ekycRequests: db.queryOne("SELECT COUNT(*) AS cnt FROM ekyc_requests").cnt
    }
  });
});

router.post("/upload", requireAuth, upload.single("image"), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: "Không tìm thấy tệp ảnh/video tải lên." });
  }
  const scope = getUploadScope(req);
  const relUrl =
    scope === "private"
      ? `/api/admin/private-files/${req.file.filename}`
      : `/uploads/public/${req.file.filename}`;
  const meta = inspectMediaMetadata(relUrl);
  const existingRooms = db.queryAll("SELECT id, code, title, image_phash FROM rooms WHERE image_phash != ''");
  const pHashMatch = compareWithExistingHashes(meta.phash, existingRooms);

  return res.status(201).json({
    url: relUrl,
    scope,
    fileName: req.file.originalname,
    size: req.file.size,
    isVideo: meta.isVideo,
    phash: meta.phash,
    exifGps: {
      hasExif: meta.hasExif,
      hasGps: meta.hasGps,
      summary: meta.summary
    },
    pHashCheck: {
      isDuplicate: pHashMatch.isDuplicate,
      maxSimilarity: pHashMatch.maxSimilarity,
      matchedRoomTitle: pHashMatch.matchedRoom ? pHashMatch.matchedRoom.title : null,
      matchedRoomId: pHashMatch.matchedRoom ? pHashMatch.matchedRoom.id : null
    }
  });
});

// ===========================================================================
// 2. AUTHENTICATION (JWT + bcrypt)
// ===========================================================================
router.post("/auth/login", (req, res) => {
  const { email, password } = req.body || {};
  const cleanEmail = String(email || "").trim().toLowerCase();

  const userRow = cleanEmail
    ? db.queryOne("SELECT * FROM users WHERE LOWER(email) = ?", [cleanEmail])
    : null;

  if (!userRow) {
    return res.status(401).json({ error: "Email chưa được đăng ký trên hệ thống." });
  }

  if (userRow.status === "LOCKED") {
    return res.status(403).json({
      error: "Tài khoản này đã bị Quản trị viên tạm khóa. Vui lòng liên hệ hỗ trợ."
    });
  }

  const validPass = bcrypt.compareSync(String(password || ""), userRow.password_hash);
  if (!validPass) {
    return res.status(401).json({ error: "Mật khẩu không chính xác." });
  }

  const userPayload = mapUserRow(userRow);
  return res.json({
    token: signToken(userPayload),
    user: userPayload
  });
});

router.post("/auth/register", (req, res) => {
  const { name, phone, email, password, role } = req.body || {};
  const cleanEmail = String(email || "").trim().toLowerCase();
  if (!cleanEmail || !name) {
    return res.status(400).json({ error: "Vui lòng nhập đầy đủ Họ tên và Email." });
  }

  const existing = db.queryOne("SELECT id FROM users WHERE LOWER(email) = ?", [cleanEmail]);
  if (existing) {
    return res.status(409).json({ error: "Email này đã được sử dụng. Vui lòng đăng nhập!" });
  }

  const chosenRole = ["tenant", "landlord"].includes(role) ? role : "tenant";
  const hash = bcrypt.hashSync(String(password || "123456"), 10);
  const nowStr = new Date().toISOString().slice(0, 16).replace("T", " ");

  const info = db.execute(
    `INSERT INTO users (name, email, phone, password_hash, role, verified_ekyc, created_at)
     VALUES (?, ?, ?, ?, ?, 0, ?)`,
    [String(name).trim(), cleanEmail, String(phone || "").trim(), hash, chosenRole, nowStr]
  );

  const created = db.queryOne("SELECT * FROM users WHERE id = ?", [Number(info.lastInsertRowid)]);
  const userPayload = mapUserRow(created);

  return res.status(201).json({
    token: signToken(userPayload),
    user: userPayload
  });
});

router.get("/auth/me", requireAuth, (req, res) => {
  const freshRow = db.queryOne("SELECT * FROM users WHERE id = ?", [req.user.id]);
  if (!freshRow) {
    return res.status(404).json({ error: "Không tìm thấy tài khoản." });
  }
  return res.json({ user: mapUserRow(freshRow) });
});

router.put("/auth/profile", requireAuth, (req, res) => {
  const existing = db.queryOne("SELECT * FROM users WHERE id = ?", [req.user.id]);
  if (!existing) {
    return res.status(404).json({ error: "Không tìm thấy tài khoản." });
  }
  const b = req.body || {};
  const nextName = b.name && String(b.name).trim() ? String(b.name).trim() : existing.name;
  const nextPhone = b.phone !== undefined ? String(b.phone).trim() : existing.phone;
  let nextHash = existing.password_hash;

  if (b.newPassword && String(b.newPassword).trim().length > 0) {
    if (String(b.newPassword).trim().length < 6) {
      return res.status(400).json({ error: "Mật khẩu mới phải có tối thiểu 6 ký tự." });
    }
    if (!b.currentPassword || !bcrypt.compareSync(String(b.currentPassword), existing.password_hash)) {
      return res.status(400).json({ error: "Mật khẩu hiện tại không chính xác." });
    }
    nextHash = bcrypt.hashSync(String(b.newPassword).trim(), 10);
  }

  db.execute(
    "UPDATE users SET name = ?, phone = ?, password_hash = ? WHERE id = ?",
    [nextName, nextPhone, nextHash, existing.id]
  );

  const updatedUser = mapUserRow(db.queryOne("SELECT * FROM users WHERE id = ?", [existing.id]));
  return res.json({
    user: updatedUser,
    token: signToken(updatedUser)
  });
});

// ===========================================================================
// 3. USERS - FULL CRUD (Create, Read, Update, Delete)
// ===========================================================================
router.get("/users", requireAuth, requireRole(["admin"]), (_req, res) => {
  const rows = db.queryAll("SELECT * FROM users ORDER BY id DESC");
  res.json(rows.map(mapUserRow));
});

router.get("/users/:id", requireAuth, requireRole(["admin"]), (req, res) => {
  const row = db.queryOne("SELECT * FROM users WHERE id = ?", [Number(req.params.id) || -1]);
  if (!row) return res.status(404).json({ error: "Không tìm thấy người dùng." });
  return res.json(mapUserRow(row));
});

router.post("/users", requireAuth, requireRole(["admin"]), (req, res) => {
  const { name, email, phone, password, role, verifiedEkyc } = req.body || {};
  const cleanEmail = String(email || "").trim().toLowerCase();
  if (!name || !cleanEmail) {
    return res.status(400).json({ error: "Thiếu họ tên hoặc email." });
  }
  const dup = db.queryOne("SELECT id FROM users WHERE LOWER(email) = ?", [cleanEmail]);
  if (dup) {
    return res.status(409).json({ error: "Email đã tồn tại." });
  }
  const chosenRole = ["tenant", "landlord"].includes(role) ? role : "tenant";
  const hash = bcrypt.hashSync(String(password || "123456"), 10);
  const nowStr = new Date().toISOString().slice(0, 16).replace("T", " ");

  const info = db.execute(
    `INSERT INTO users (name, email, phone, password_hash, role, verified_ekyc, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [name, cleanEmail, phone || "", hash, chosenRole, verifiedEkyc ? 1 : 0, nowStr]
  );
  const row = db.queryOne("SELECT * FROM users WHERE id = ?", [Number(info.lastInsertRowid)]);
  return res.status(201).json(mapUserRow(row));
});

router.put("/users/:id", requireAuth, requireRole(["admin"]), (req, res) => {
  const id = Number(req.params.id) || -1;
  const existing = db.queryOne("SELECT * FROM users WHERE id = ?", [id]);
  if (!existing) return res.status(404).json({ error: "Không tìm thấy người dùng để cập nhật." });

  const b = req.body || {};
  const nextName = b.name !== undefined ? String(b.name).trim() : existing.name;
  const nextEmail = b.email !== undefined ? String(b.email).trim().toLowerCase() : existing.email;
  const nextPhone = b.phone !== undefined ? String(b.phone).trim() : existing.phone;
  const nextRole = ["tenant", "landlord", "admin"].includes(b.role) ? b.role : existing.role;
  const nextVerified = b.verifiedEkyc !== undefined ? (b.verifiedEkyc ? 1 : 0) : existing.verified_ekyc;
  const nextStatus = ["ACTIVE", "LOCKED"].includes(b.status) ? b.status : (existing.status || "ACTIVE");
  const nextHash = b.password ? bcrypt.hashSync(String(b.password), 10) : existing.password_hash;

  db.transaction(() => {
    db.execute(
      `UPDATE users SET name = ?, email = ?, phone = ?, password_hash = ?, role = ?, verified_ekyc = ?, status = ?
       WHERE id = ?`,
      [nextName, nextEmail, nextPhone, nextHash, nextRole, nextVerified, nextStatus, id]
    );
    // Đồng bộ nhãn xác thực trên toàn bộ phòng của chủ trọ này
    db.execute("UPDATE rooms SET verified = ? WHERE landlord_id = ?", [nextVerified, id]);
  });

  return res.json(mapUserRow(db.queryOne("SELECT * FROM users WHERE id = ?", [id])));
});

router.patch("/users/:id/status", requireAuth, requireRole(["admin"]), (req, res) => {
  const id = Number(req.params.id) || -1;
  const existing = db.queryOne("SELECT * FROM users WHERE id = ?", [id]);
  if (!existing) return res.status(404).json({ error: "Không tìm thấy người dùng." });
  if (existing.role === "admin" && req.body && req.body.status === "LOCKED") {
    return res.status(400).json({ error: "Không thể khóa tài khoản Quản trị viên hệ thống." });
  }
  const nextStatus = req.body && req.body.status === "LOCKED" ? "LOCKED" : "ACTIVE";
  db.execute("UPDATE users SET status = ? WHERE id = ?", [nextStatus, id]);
  return res.json(mapUserRow(db.queryOne("SELECT * FROM users WHERE id = ?", [id])));
});

router.delete("/users/:id", requireAuth, requireRole(["admin"]), (req, res) => {
  const id = Number(req.params.id) || -1;
  const existing = db.queryOne("SELECT * FROM users WHERE id = ?", [id]);
  if (!existing) return res.status(404).json({ error: "Không tìm thấy người dùng để xóa." });
  if (existing.role === "admin") {
    return res.status(400).json({ error: "Không thể xóa tài khoản Quản trị viên hệ thống." });
  }

  db.execute("DELETE FROM users WHERE id = ?", [id]);
  return res.json({ deleted: true, id });
});

// ===========================================================================
// 4. UNIVERSITIES - FULL CRUD (Create, Read, Update, Delete)
// ===========================================================================
router.get("/universities", (_req, res) => {
  res.json(loadUniversities());
});

router.get("/universities/:id", (req, res) => {
  const u = db.queryOne("SELECT * FROM universities WHERE id = ?", [req.params.id]);
  if (!u) return res.status(404).json({ error: "Không tìm thấy trường Đại học." });
  return res.json({
    id: u.id,
    name: u.name,
    shortName: u.short_name,
    address: u.address,
    district: u.district,
    lat: u.lat,
    lng: u.lng
  });
});

router.post("/universities", optionalAuth, (req, res) => {
  const b = req.body || {};
  const id = String(b.id || `uni-${Date.now()}`).trim();
  if (!b.name) return res.status(400).json({ error: "Vui lòng nhập tên trường Đại học." });
  if (db.queryOne("SELECT id FROM universities WHERE id = ?", [id])) {
    return res.status(409).json({ error: "Mã trường Đại học đã tồn tại." });
  }

  db.execute(
    `INSERT INTO universities (id, name, short_name, address, district, lat, lng)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      id,
      b.name,
      b.shortName || b.name,
      b.address || "Đà Nẵng",
      b.district || "Hải Châu",
      Number(b.lat) || 16.0544,
      Number(b.lng) || 108.2022
    ]
  );

  return res.status(201).json({
    id,
    name: b.name,
    shortName: b.shortName || b.name,
    address: b.address || "Đà Nẵng",
    district: b.district || "Hải Châu",
    lat: Number(b.lat) || 16.0544,
    lng: Number(b.lng) || 108.2022
  });
});

router.put("/universities/:id", optionalAuth, (req, res) => {
  const id = req.params.id;
  const existing = db.queryOne("SELECT * FROM universities WHERE id = ?", [id]);
  if (!existing) return res.status(404).json({ error: "Không tìm thấy trường Đại học để cập nhật." });

  const b = req.body || {};
  const updated = {
    name: b.name !== undefined ? b.name : existing.name,
    shortName: b.shortName !== undefined ? b.shortName : existing.short_name,
    address: b.address !== undefined ? b.address : existing.address,
    district: b.district !== undefined ? b.district : existing.district,
    lat: b.lat !== undefined ? Number(b.lat) : existing.lat,
    lng: b.lng !== undefined ? Number(b.lng) : existing.lng
  };

  db.execute(
    `UPDATE universities SET name = ?, short_name = ?, address = ?, district = ?, lat = ?, lng = ?
     WHERE id = ?`,
    [updated.name, updated.shortName, updated.address, updated.district, updated.lat, updated.lng, id]
  );

  return res.json(Object.assign({ id }, updated));
});

router.delete("/universities/:id", optionalAuth, (req, res) => {
  const id = req.params.id;
  const existing = db.queryOne("SELECT id FROM universities WHERE id = ?", [id]);
  if (!existing) return res.status(404).json({ error: "Không tìm thấy trường Đại học để xóa." });

  db.execute("DELETE FROM universities WHERE id = ?", [id]);
  return res.json({ deleted: true, id });
});

// ===========================================================================
// 5. ROOMS - FULL CRUD (Create, Read, Update, Delete + Radius Search)
// ===========================================================================
router.get("/rooms", (req, res) => {
  const universities = loadUniversities();
  const includeAll = req.query.includeAllStatuses === "true";
  const uniId = req.query.uniId || null;
  const isAllUnis = !uniId || uniId === "ALL";

  const rows = includeAll
    ? db.queryAll("SELECT * FROM rooms WHERE status != 'FLAGGED' AND status != 'REJECTED' ORDER BY id DESC")
    : db.queryAll("SELECT * FROM rooms WHERE status = 'ACTIVE' ORDER BY (CASE WHEN id > 14 THEN 1 ELSE 0 END) DESC, id ASC");

  const mapped = rows.map((r) => mapRoomRowToDto(r, universities, isAllUnis ? null : uniId));
  const filtered = filterRoomDtos(mapped, req.query);

  if (req.query.mode === "radius") {
    if (isAllUnis) {
      return res.json({
        university: null,
        rooms: filtered
      });
    }
    const selectedUni = universities.find((u) => u.id === uniId) || universities[0];
    const maxRadius = Number(req.query.radius) || 0;
    const byRadius = filtered
      .map((r) => {
        const dist = calculateHaversine(selectedUni.lat, selectedUni.lng, r.lat, r.lng);
        return Object.assign({}, r, {
          distanceKm: dist,
          refUniName: selectedUni.shortName,
          refUniId: selectedUni.id
        });
      })
      .filter((r) => (maxRadius <= 0 ? true : r.distanceKm <= maxRadius))
      .sort((a, b) => a.distanceKm - b.distanceKm);

    return res.json({
      university: selectedUni,
      rooms: byRadius
    });
  }

  return res.json(filtered);
});

router.get("/rooms/landlord", optionalAuth, (req, res) => {
  const universities = loadUniversities();
  const user = req.user || null;

  // Nếu là Chủ trọ đăng nhập: chỉ lấy các phòng thuộc sở hữu của chính chủ trọ đó (landlord_id = user.id)
  // Nếu là Admin hoặc test trên Swagger không gắn token: trả về danh sách tổng hợp
  let managedRows = [];
  let flaggedRows = [];

  if (user && user.role !== "admin") {
    managedRows = db.queryAll(
      `SELECT * FROM rooms
       WHERE status IN ('ACTIVE', 'RENTED', 'SUSPENDED')
         AND landlord_id = ?
       ORDER BY id DESC`,
      [user.id]
    );

    flaggedRows = db.queryAll(
      `SELECT * FROM rooms
       WHERE status IN ('FLAGGED', 'REJECTED')
         AND landlord_id = ?
       ORDER BY id DESC`,
      [user.id]
    );
  } else {
    managedRows = db.queryAll(
      `SELECT * FROM rooms
       WHERE status IN ('ACTIVE', 'RENTED', 'SUSPENDED')
         AND (id IN (1, 2, 3, 4) OR landlord_id IS NOT NULL)
       ORDER BY id DESC`
    );

    flaggedRows = db.queryAll(
      `SELECT * FROM rooms
       WHERE status IN ('FLAGGED', 'REJECTED')
       ORDER BY id DESC`
    );
  }

  res.json({
    activeAndRented: managedRows.map((r) => mapRoomRowToDto(r, universities, null)),
    flaggedOrRejected: flaggedRows.map((r) => mapRoomRowToDto(r, universities, null))
  });
});

router.get("/rooms/:id", (req, res) => {
  const universities = loadUniversities();
  const param = req.params.id;
  const row = db.queryOne("SELECT * FROM rooms WHERE id = ? OR code = ?", [
    Number(param) || -1,
    param
  ]);

  if (!row) {
    return res.status(404).json({ error: `Không tìm thấy phòng trọ mã #${param}.` });
  }
  return res.json(mapRoomRowToDto(row, universities, null));
});

router.post("/rooms", optionalAuth, (req, res) => {
  const body = req.body || {};
  const nowStr = new Date().toISOString().slice(0, 16).replace("T", " ");

  const landlordId = req.user ? req.user.id : null;
  const landlordRow = landlordId
    ? db.queryOne("SELECT name, phone, verified_ekyc FROM users WHERE id = ?", [landlordId])
    : null;
  const isLandlordVerified = landlordRow && Number(landlordRow.verified_ekyc) === 1 ? 1 : 0;
  const landlordName =
    body.landlordName || (landlordRow ? landlordRow.name : (req.user ? req.user.name : "Chủ trọ"));
  const landlordPhone =
    body.landlordPhone || (landlordRow && landlordRow.phone ? landlordRow.phone : (req.user && req.user.phone ? req.user.phone : ""));

  // Thu thập ngữ cảnh thật từ SQLite cho Bộ máy Chấm điểm tin cậy & Kiểm duyệt 5 bước
  const bannedKeywords = db.queryAll("SELECT keyword FROM blacklist_keywords").map((k) => k.keyword);
  const blacklistedPhones = db.queryAll("SELECT phone, reason FROM blacklist_phones");
  const targetDistrict = body.district || "Liên Chiểu";
  const avgDistrictRow = db.queryOne(
    "SELECT AVG(price * 1.0 / area) AS avg_m2 FROM rooms WHERE status = 'ACTIVE' AND district = ? AND area > 0",
    [targetDistrict]
  );
  const avgCityRow = db.queryOne(
    "SELECT AVG(price * 1.0 / area) AS avg_m2 FROM rooms WHERE status = 'ACTIVE' AND area > 0"
  );
  const districtAvgPricePerM2 =
    (avgDistrictRow && avgDistrictRow.avg_m2) ||
    (avgCityRow && avgCityRow.avg_m2) ||
    105000;
  const existingRoomHashes = db.queryAll(
    "SELECT id, code, title, image_phash FROM rooms WHERE image_phash != ''"
  );

  const mod = evaluateRoomModeration(
    Object.assign({}, body, { landlordPhone }),
    {
      bannedKeywords,
      blacklistedPhones,
      districtAvgPricePerM2,
      existingRoomHashes
    }
  );

  const chosenImg = body.image || "images/s-2.jpg";
  const imagesArr = Array.isArray(body.images) && body.images.length
    ? body.images
    : [chosenImg, "images/s-3.jpg", "images/d-2.jpg"];
  const amenitiesArr = Array.isArray(body.amenities)
    ? body.amenities
    : ["Điều hòa", "Nóng lạnh", "Giờ giấc tự do"];

  const code =
    mod.status === "FLAGGED"
      ? `FL-${Math.floor(300 + Math.random() * 699)}`
      : `RM-${Date.now()}`;

  const waterUnit = body.waterUnit === "month" ? "month" : "m3";
  const maxOccupants = Math.max(1, Number(body.maxOccupants) || 2);
  const info = db.execute(
    `INSERT INTO rooms (
      code, title, address, district, price, area, max_occupants, type, lat, lng,
      image, image_phash, images_json, amenities_json, verified, landlord_id, landlord_name, landlord_phone,
      trust_score, elec_price, water_price, water_unit, wifi_price, trash_price, parking_price,
      status, featured, reasons_json, checks_json, submitted_at, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?, ?)`,
    [
      code,
      body.title || "Phòng trọ mới đăng",
      body.address || "Liên Chiểu, Đà Nẵng",
      targetDistrict,
      Number(body.price) || 2000000,
      Number(body.area) || 20,
      maxOccupants,
      body.type || "Phòng trọ",
      Number(body.lat) || 16.0738,
      Number(body.lng) || 108.1499,
      chosenImg,
      mod.imagePhash || "",
      JSON.stringify(imagesArr),
      JSON.stringify(amenitiesArr),
      isLandlordVerified,
      landlordId,
      landlordName,
      landlordPhone,
      mod.trustScore,
      Number(body.electricity) || 3500,
      body.water !== undefined ? Number(body.water) : 15000,
      waterUnit,
      body.wifi !== undefined ? Number(body.wifi) : 0,
      body.trash !== undefined ? Number(body.trash) : 0,
      0,
      mod.status,
      JSON.stringify(mod.reasons),
      JSON.stringify(mod.checks),
      nowStr,
      nowStr
    ]
  );

  const inserted = db.queryOne("SELECT * FROM rooms WHERE id = ?", [Number(info.lastInsertRowid)]);
  return res.status(201).json(mapRoomRowToDto(inserted, loadUniversities(), null));
});

router.put("/rooms/:id", optionalAuth, (req, res) => {
  const param = req.params.id;
  const existing = db.queryOne("SELECT * FROM rooms WHERE id = ? OR code = ?", [
    Number(param) || -1,
    param
  ]);
  if (!existing) {
    return res.status(404).json({ error: "Không tìm thấy phòng trọ để cập nhật." });
  }

  const b = req.body || {};
  const sp = b.servicePrices || {};
  const nextTitle = b.title !== undefined ? b.title : existing.title;
  const nextAddress = b.address !== undefined ? b.address : existing.address;
  const nextDistrict = b.district !== undefined ? b.district : existing.district;
  const nextPrice = b.price !== undefined ? Number(b.price) : existing.price;
  const nextArea = b.area !== undefined ? Number(b.area) : existing.area;
  const nextMaxOccupants =
    b.maxOccupants !== undefined ? Math.max(1, Number(b.maxOccupants) || 2) : (existing.max_occupants || 2);
  const nextType = b.type !== undefined ? b.type : existing.type;
  const nextLat = b.lat !== undefined ? Number(b.lat) : existing.lat;
  const nextLng = b.lng !== undefined ? Number(b.lng) : existing.lng;
  const nextImage = b.image !== undefined ? b.image : existing.image;
  const nextAmenities = Array.isArray(b.amenities)
    ? JSON.stringify(b.amenities)
    : existing.amenities_json;
  const nextStatus = b.status !== undefined ? b.status : existing.status;
  const nextVerified = b.verified !== undefined ? (b.verified ? 1 : 0) : existing.verified;

  const nextElec =
    b.electricity !== undefined
      ? Number(b.electricity)
      : sp.electricity !== undefined
      ? Number(sp.electricity)
      : existing.elec_price;
  const nextWater =
    b.water !== undefined
      ? Number(b.water)
      : sp.water !== undefined
      ? Number(sp.water)
      : existing.water_price;
  const nextWaterUnit =
    b.waterUnit === "month" || b.waterUnit === "m3"
      ? b.waterUnit
      : sp.waterUnit === "month" || sp.waterUnit === "m3"
      ? sp.waterUnit
      : (existing.water_unit || "m3");
  const nextWifi =
    b.wifi !== undefined
      ? Number(b.wifi)
      : sp.wifi !== undefined
      ? Number(sp.wifi)
      : existing.wifi_price;
  const nextTrash =
    b.trash !== undefined
      ? Number(b.trash)
      : sp.trash !== undefined
      ? Number(sp.trash)
      : existing.trash_price;
  const nextParking =
    b.parking !== undefined
      ? Number(b.parking)
      : sp.parking !== undefined
      ? Number(sp.parking)
      : existing.parking_price;

  db.execute(
    `UPDATE rooms
     SET title = ?, address = ?, district = ?, price = ?, area = ?, max_occupants = ?, type = ?,
         lat = ?, lng = ?, image = ?, amenities_json = ?, status = ?, verified = ?,
         elec_price = ?, water_price = ?, water_unit = ?, wifi_price = ?, trash_price = ?, parking_price = ?
     WHERE id = ?`,
    [
      nextTitle,
      nextAddress,
      nextDistrict,
      nextPrice,
      nextArea,
      nextMaxOccupants,
      nextType,
      nextLat,
      nextLng,
      nextImage,
      nextAmenities,
      nextStatus,
      nextVerified,
      nextElec,
      nextWater,
      nextWaterUnit,
      nextWifi,
      nextTrash,
      nextParking,
      existing.id
    ]
  );

  const updated = db.queryOne("SELECT * FROM rooms WHERE id = ?", [existing.id]);
  return res.json(mapRoomRowToDto(updated, loadUniversities(), null));
});

router.patch("/rooms/:id/status", optionalAuth, (req, res) => {
  const param = req.params.id;
  const { status } = req.body || {};
  if (!["ACTIVE", "RENTED", "SUSPENDED", "FLAGGED", "REJECTED"].includes(status)) {
    return res.status(400).json({ error: "Trạng thái phòng không hợp lệ." });
  }
  const existing = db.queryOne("SELECT id FROM rooms WHERE id = ? OR code = ?", [
    Number(param) || -1,
    param
  ]);
  if (!existing) return res.status(404).json({ error: "Không tìm thấy phòng trọ." });

  db.execute("UPDATE rooms SET status = ? WHERE id = ?", [status, existing.id]);
  return res.json({ id: param, status });
});

router.patch("/rooms/:id/pricing", requireAuth, (req, res) => {
  const param = req.params.id;
  const existing = db.queryOne("SELECT id, landlord_id, water_unit FROM rooms WHERE id = ? OR code = ?", [
    Number(param) || -1,
    param
  ]);
  if (!existing) return res.status(404).json({ error: "Không tìm thấy phòng trọ." });
  if (req.user.role !== "admin" && Number(existing.landlord_id) !== Number(req.user.id)) {
    return res.status(403).json({ error: "Bạn không có quyền chỉnh sửa giá phòng này." });
  }

  const b = req.body || {};
  const nextWaterUnit = b.waterUnit === "month" || b.waterUnit === "m3" ? b.waterUnit : (existing.water_unit || "m3");
  const nextService = b.trash !== undefined ? Math.max(0, Number(b.trash) || 0) : 0;
  db.execute(
    `UPDATE rooms
     SET price = ?, elec_price = ?, water_price = ?, water_unit = ?, wifi_price = 0, trash_price = ?, parking_price = 0
     WHERE id = ?`,
    [
      Number(b.price) || 2000000,
      Number(b.electricity) || 3500,
      Number(b.water) || 15000,
      nextWaterUnit,
      nextService,
      existing.id
    ]
  );
  const updated = db.queryOne("SELECT * FROM rooms WHERE id = ?", [existing.id]);
  return res.json(mapRoomRowToDto(updated, loadUniversities(), null));
});

router.delete("/rooms/:id", optionalAuth, (req, res) => {
  const param = req.params.id;
  const existing = db.queryOne("SELECT id, code, title FROM rooms WHERE id = ? OR code = ?", [
    Number(param) || -1,
    param
  ]);
  if (!existing) {
    return res.status(404).json({ error: "Không tìm thấy phòng trọ để xóa." });
  }

  db.execute("DELETE FROM rooms WHERE id = ?", [existing.id]);
  return res.json({ deleted: true, id: existing.id, code: existing.code, title: existing.title });
});

// ===========================================================================
// 6. BOOKINGS - FULL CRUD (Create, Read, Update, Delete)
// ===========================================================================
router.get("/bookings", optionalAuth, (req, res) => {
  const user = req.user || null;
  let rows = [];

  if (user && user.role === "tenant") {
    const emailLower = String(user.email || "").toLowerCase();
    const isDemoTenant = ["sinhvien@dut.udn.vn", "tenant@trothongminh.vn", "tenant@smarttro.vn"].includes(emailLower);
    if (isDemoTenant) {
      rows = db.queryAll("SELECT * FROM bookings WHERE tenant_id IN (1, 2) ORDER BY rowid DESC");
    } else {
      rows = db.queryAll("SELECT * FROM bookings WHERE tenant_id = ? ORDER BY rowid DESC", [user.id]);
    }
  } else if (user && user.role === "landlord") {
    rows = db.queryAll(
      `SELECT b.* FROM bookings b
       INNER JOIN rooms r ON b.room_id = r.id
       WHERE r.landlord_id = ?
       ORDER BY b.rowid DESC`,
      [user.id]
    );
  } else {
    rows = db.queryAll("SELECT * FROM bookings ORDER BY rowid DESC");
  }

  res.json(rows.map(mapBookingRow));
});

router.get("/bookings/:id", (req, res) => {
  const row = db.queryOne("SELECT * FROM bookings WHERE id = ?", [req.params.id]);
  if (!row) return res.status(404).json({ error: "Không tìm thấy lịch hẹn xem phòng." });
  return res.json(mapBookingRow(row));
});

router.post("/bookings", requireAuth, (req, res) => {
  const b = req.body || {};
  const id = `BK-${Math.floor(1000 + Math.random() * 9000)}`;
  const createdAt = new Date().toISOString().slice(0, 10);
  const roomId = Number(b.roomId) || 1;
  const roomRow = db.queryOne("SELECT title FROM rooms WHERE id = ?", [roomId]);
  if (!roomRow) {
    return res.status(404).json({ error: "Phòng đặt lịch không tồn tại." });
  }

  db.execute(
    `INSERT INTO bookings (
      id, room_id, room_title, tenant_id, tenant_name, phone, date, time, note, status, reviewed, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'Chờ xác nhận', 0, ?)`,
    [
      id,
      roomId,
      b.roomTitle || roomRow.title,
      req.user ? req.user.id : null,
      b.tenantName || (req.user ? req.user.name : "Khách thuê"),
      b.phone || (req.user && req.user.phone ? req.user.phone : "0905000111"),
      b.date || createdAt,
      b.time || "09:00",
      b.note || "",
      createdAt
    ]
  );

  return res.status(201).json(mapBookingRow(db.queryOne("SELECT * FROM bookings WHERE id = ?", [id])));
});

router.put("/bookings/:id", optionalAuth, (req, res) => {
  const id = req.params.id;
  const existing = db.queryOne("SELECT * FROM bookings WHERE id = ?", [id]);
  if (!existing) return res.status(404).json({ error: "Không tìm thấy lịch hẹn để cập nhật." });

  const b = req.body || {};
  const updatedAt = new Date().toISOString().slice(0, 16).replace("T", " ");
  db.execute(
    `UPDATE bookings
     SET tenant_name = ?, phone = ?, date = ?, time = ?, note = ?, status = ?, updated_at = ?
     WHERE id = ?`,
    [
      b.tenantName !== undefined ? b.tenantName : existing.tenant_name,
      b.phone !== undefined ? b.phone : existing.phone,
      b.date !== undefined ? b.date : existing.date,
      b.time !== undefined ? b.time : existing.time,
      b.note !== undefined ? b.note : existing.note,
      b.status !== undefined ? b.status : existing.status,
      updatedAt,
      id
    ]
  );

  return res.json(mapBookingRow(db.queryOne("SELECT * FROM bookings WHERE id = ?", [id])));
});

router.patch("/bookings/:id/status", optionalAuth, (req, res) => {
  const id = req.params.id;
  const existing = db.queryOne("SELECT id FROM bookings WHERE id = ?", [id]);
  if (!existing) return res.status(404).json({ error: "Không tìm thấy lịch hẹn." });

  const { status } = req.body || {};
  const updatedAt = new Date().toISOString().slice(0, 16).replace("T", " ");
  db.execute("UPDATE bookings SET status = ?, updated_at = ? WHERE id = ?", [
    status,
    updatedAt,
    id
  ]);

  return res.json({ id, status, updatedAt });
});

router.delete("/bookings/:id", optionalAuth, (req, res) => {
  const id = req.params.id;
  const existing = db.queryOne("SELECT id FROM bookings WHERE id = ?", [id]);
  if (!existing) return res.status(404).json({ error: "Không tìm thấy lịch hẹn để xóa." });

  db.execute("DELETE FROM bookings WHERE id = ?", [id]);
  return res.json({ deleted: true, id });
});

// ===========================================================================
// 7. REVIEWS - FULL CRUD (Create, Read, Update, Delete)
// ===========================================================================
router.get("/reviews", (req, res) => {
  const roomId = req.query.roomId ? Number(req.query.roomId) : null;
  const rows = roomId
    ? db.queryAll("SELECT * FROM reviews WHERE room_id = ? ORDER BY rowid DESC", [roomId])
    : db.queryAll("SELECT * FROM reviews ORDER BY rowid DESC");

  res.json(rows.map(mapReviewRow));
});

router.get("/reviews/:id", (req, res) => {
  const row = db.queryOne("SELECT * FROM reviews WHERE id = ?", [req.params.id]);
  if (!row) return res.status(404).json({ error: "Không tìm thấy đánh giá." });
  return res.json(mapReviewRow(row));
});

router.post("/reviews", optionalAuth, (req, res) => {
  const b = req.body || {};
  const rvId = `RV-${Date.now()}`;
  const createdAt = new Date().toISOString().slice(0, 10);
  const rating = Math.max(1, Math.min(5, Number(b.rating) || 5));
  const roomId = Number(b.roomId) || 1;
  const userName = b.userName || (req.user ? req.user.name : "Sinh viên đã xác thực");

  if (b.bookingId) {
    const bk = db.queryOne("SELECT * FROM bookings WHERE id = ?", [String(b.bookingId)]);
    if (bk && bk.status !== "Đã hoàn thành") {
      return res.status(400).json({
        error: "Chỉ lịch hẹn ở trạng thái 'Đã hoàn thành' mới được gửi đánh giá."
      });
    }
  }

  db.transaction(() => {
    db.execute(
      `INSERT INTO reviews (id, room_id, booking_id, user_id, user_name, rating, comment, verified_booking, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?)`,
      [
        rvId,
        roomId,
        b.bookingId || null,
        req.user ? req.user.id : null,
        userName,
        rating,
        b.comment || "Phòng đúng mô tả, chi phí minh bạch.",
        createdAt
      ]
    );

    if (b.bookingId) {
      db.execute(
        "UPDATE bookings SET reviewed = 1, review_id = ? WHERE id = ?",
        [rvId, String(b.bookingId)]
      );
    }
  });

  return res.status(201).json(mapReviewRow(db.queryOne("SELECT * FROM reviews WHERE id = ?", [rvId])));
});

router.put("/reviews/:id", optionalAuth, (req, res) => {
  const id = req.params.id;
  const existing = db.queryOne("SELECT * FROM reviews WHERE id = ?", [id]);
  if (!existing) return res.status(404).json({ error: "Không tìm thấy đánh giá để cập nhật." });

  const b = req.body || {};
  const nextRating =
    b.rating !== undefined ? Math.max(1, Math.min(5, Number(b.rating) || 5)) : existing.rating;
  const nextComment = b.comment !== undefined ? b.comment : existing.comment;
  const nextUserName = b.userName !== undefined ? b.userName : existing.user_name;

  db.execute(
    "UPDATE reviews SET user_name = ?, rating = ?, comment = ? WHERE id = ?",
    [nextUserName, nextRating, nextComment, id]
  );

  return res.json(mapReviewRow(db.queryOne("SELECT * FROM reviews WHERE id = ?", [id])));
});

router.delete("/reviews/:id", optionalAuth, (req, res) => {
  const id = req.params.id;
  const existing = db.queryOne("SELECT * FROM reviews WHERE id = ?", [id]);
  if (!existing) return res.status(404).json({ error: "Không tìm thấy đánh giá để xóa." });

  db.transaction(() => {
    db.execute("DELETE FROM reviews WHERE id = ?", [id]);
    if (existing.booking_id) {
      db.execute("UPDATE bookings SET reviewed = 0, review_id = NULL WHERE id = ?", [
        existing.booking_id
      ]);
    }
  });

  return res.json({ deleted: true, id });
});

// ===========================================================================
// 8. VIOLATION REPORTS - FULL CRUD (Create, Read, Update, Delete)
// ===========================================================================
router.get("/reports", (_req, res) => {
  const rows = db.queryAll("SELECT * FROM violation_reports ORDER BY rowid DESC");
  res.json(rows.map(mapReportRow));
});

router.get("/reports/:id", (req, res) => {
  const row = db.queryOne("SELECT * FROM violation_reports WHERE id = ?", [req.params.id]);
  if (!row) return res.status(404).json({ error: "Không tìm thấy báo cáo vi phạm." });
  return res.json(mapReportRow(row));
});

router.post("/reports", optionalAuth, (req, res) => {
  const b = req.body || {};
  const id = `RP-${Math.floor(200 + Math.random() * 800)}`;
  const createdAt = new Date().toISOString().slice(0, 16).replace("T", " ");
  const roomId = Number(b.roomId) || 1;
  const roomRow = db.queryOne("SELECT title FROM rooms WHERE id = ?", [roomId]);
  if (!roomRow) return res.status(404).json({ error: "Phòng bị báo cáo không tồn tại." });

  const reporterName =
    b.reporterName || (req.user ? req.user.name : "Sinh viên phản ánh");
  const reporterPhone =
    b.reporterPhone || (req.user && req.user.phone ? req.user.phone : "0905000999");

  db.execute(
    `INSERT INTO violation_reports (
      id, room_id, room_title, reporter_name, reporter_phone, reason, detail, status, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, 'PENDING', ?)`,
    [
      id,
      roomId,
      b.roomTitle || roomRow.title,
      reporterName,
      reporterPhone,
      b.reason || "Thông tin sai thực tế",
      b.detail || "",
      createdAt
    ]
  );

  return res.status(201).json(mapReportRow(db.queryOne("SELECT * FROM violation_reports WHERE id = ?", [id])));
});

router.put("/reports/:id", optionalAuth, (req, res) => {
  const id = req.params.id;
  const existing = db.queryOne("SELECT * FROM violation_reports WHERE id = ?", [id]);
  if (!existing) return res.status(404).json({ error: "Không tìm thấy báo cáo để cập nhật." });

  const b = req.body || {};
  const nextStatus = b.status !== undefined ? b.status : existing.status;

  db.transaction(() => {
    db.execute(
      `UPDATE violation_reports
       SET reporter_name = ?, reporter_phone = ?, reason = ?, detail = ?, status = ?
       WHERE id = ?`,
      [
        b.reporterName !== undefined ? b.reporterName : existing.reporter_name,
        b.reporterPhone !== undefined ? b.reporterPhone : existing.reporter_phone,
        b.reason !== undefined ? b.reason : existing.reason,
        b.detail !== undefined ? b.detail : existing.detail,
        nextStatus,
        id
      ]
    );
    if (nextStatus === "RESOLVED") {
      db.execute("UPDATE rooms SET status = 'SUSPENDED' WHERE id = ?", [existing.room_id]);
    } else if (existing.status === "RESOLVED" && nextStatus !== "RESOLVED") {
      db.execute("UPDATE rooms SET status = 'ACTIVE' WHERE id = ? AND status = 'SUSPENDED'", [
        existing.room_id
      ]);
    }
  });

  return res.json(mapReportRow(db.queryOne("SELECT * FROM violation_reports WHERE id = ?", [id])));
});

router.patch("/reports/:id/status", optionalAuth, (req, res) => {
  const id = req.params.id;
  const { status } = req.body || {};
  const rp = db.queryOne("SELECT * FROM violation_reports WHERE id = ?", [id]);
  if (!rp) {
    return res.status(404).json({ error: "Không tìm thấy báo cáo vi phạm." });
  }

  db.transaction(() => {
    db.execute("UPDATE violation_reports SET status = ? WHERE id = ?", [status, id]);
    if (status === "RESOLVED") {
      db.execute("UPDATE rooms SET status = 'SUSPENDED' WHERE id = ?", [rp.room_id]);
    } else {
      db.execute("UPDATE rooms SET status = 'ACTIVE' WHERE id = ? AND status = 'SUSPENDED'", [rp.room_id]);
    }
  });

  return res.json({
    id: rp.id,
    roomId: rp.room_id,
    roomTitle: rp.room_title,
    status
  });
});

router.delete("/reports/:id", optionalAuth, (req, res) => {
  const id = req.params.id;
  const existing = db.queryOne("SELECT id FROM violation_reports WHERE id = ?", [id]);
  if (!existing) return res.status(404).json({ error: "Không tìm thấy báo cáo để xóa." });

  db.execute("DELETE FROM violation_reports WHERE id = ?", [id]);
  return res.json({ deleted: true, id });
});

// ===========================================================================
// 9. EKYC REQUESTS - FULL CRUD (Create, Read, Update, Delete)
// ===========================================================================
router.get("/ekyc", requireAuth, (req, res) => {
  const user = req.user;
  let rows = [];
  if (user.role === "admin") {
    rows = db.queryAll("SELECT * FROM ekyc_requests ORDER BY rowid DESC");
  } else if (user.role === "landlord") {
    rows = db.queryAll("SELECT * FROM ekyc_requests WHERE landlord_id = ? ORDER BY rowid DESC", [
      user.id
    ]);
  } else {
    return res.status(403).json({ error: "Bạn không có quyền xem hồ sơ eKYC." });
  }
  res.json(rows.map(mapEkycRow));
});

router.get("/ekyc/:id", requireAuth, (req, res) => {
  const row = db.queryOne("SELECT * FROM ekyc_requests WHERE id = ?", [req.params.id]);
  if (!row) return res.status(404).json({ error: "Không tìm thấy hồ sơ eKYC." });
  if (req.user.role !== "admin" && Number(row.landlord_id) !== Number(req.user.id)) {
    return res.status(403).json({ error: "Bạn không có quyền xem hồ sơ eKYC này." });
  }
  return res.json(mapEkycRow(row));
});

router.post("/ekyc", optionalAuth, (req, res) => {
  const b = req.body || {};
  const cccdClean = String(b.cccdNumber || "").replace(/\D/g, "");
  const phoneClean = String(b.phone || "").replace(/\D/g, "");
  const hasDoc = Boolean(
    (b.propertyDoc && String(b.propertyDoc).trim().length > 5 && !String(b.propertyDoc).includes("Bổ sung")) ||
    b.ownershipDocUrl
  );
  const isValidDocUrl = (u) =>
    Boolean(u && (String(u).startsWith("/api/admin/private-files/") || String(u).startsWith("/uploads/")));
  const hasUploadedCccdFront = isValidDocUrl(b.cccdImageUrl);
  const hasUploadedCccdBack = isValidDocUrl(b.cccdBackImageUrl);
  const hasUploadedDoc = isValidDocUrl(b.ownershipDocUrl);

  // Kiểm tra SĐT trong Blacklist
  const phoneBlacklisted = db.queryOne(
    "SELECT phone, reason FROM blacklist_phones WHERE REPLACE(phone, ' ', '') = ?",
    [phoneClean]
  );

  const meta = inspectMediaMetadata(b.cccdImageUrl || "");
  const exifGps = {
    hasExif: meta.hasExif,
    hasGps: meta.hasGps,
    summary: hasUploadedCccdFront && hasUploadedCccdBack
      ? "Đã tải đủ ảnh CCCD mặt trước & mặt sau"
      : "Chưa tải đủ 2 mặt ảnh CCCD"
  };

  const phashReport = {
    isDuplicate: false,
    maxSimilarity: 0,
    detail: hasUploadedDoc ? "Đã đính kèm giấy tờ chứng minh chủ trọ" : "Chưa tải tệp giấy tờ chứng minh"
  };

  let faceMatchScore = cccdClean.length === 12 && hasDoc ? 95 : cccdClean.length >= 9 ? 80 : 50;
  if (phoneBlacklisted) faceMatchScore = Math.min(faceMatchScore, 30);

  let triageLane = "YELLOW";
  let finalStatus = "PENDING";
  let triageSummary = "🟡 Luồng Vàng (Cần Admin hậu kiểm): Chưa tải đủ 2 mặt CCCD hoặc giấy tờ chủ trọ";

  if (phoneBlacklisted || cccdClean.length < 9) {
    triageLane = "RED";
    finalStatus = "REJECTED";
    const redReasons = [];
    if (phoneBlacklisted) redReasons.push(`SĐT thuộc Danh sách đen (${phoneBlacklisted.reason})`);
    if (cccdClean.length < 9) redReasons.push("Số CCCD không hợp lệ");
    triageSummary = `🔴 Luồng Đỏ (Tự động từ chối): ${redReasons.join("; ")}`;
  } else if (
    cccdClean.length === 12 &&
    hasUploadedCccdFront &&
    hasUploadedCccdBack &&
    hasUploadedDoc &&
    faceMatchScore >= 90
  ) {
    triageLane = "GREEN";
    finalStatus = "APPROVED";
    triageSummary = "🟢 Luồng Xanh (Tự động duyệt): Đủ 12 số CCCD, ảnh 2 mặt CCCD, giấy tờ chủ trọ & SĐT sạch";
  }

  const id = `EKYC-${Math.floor(400 + Math.random() * 500)}`;
  const submittedAt = new Date().toISOString().slice(0, 16).replace("T", " ");

  db.transaction(() => {
    db.execute(
      `INSERT INTO ekyc_requests (
        id, landlord_id, landlord_name, phone, cccd_number, address,
        face_match_score, ocr_status, property_doc,
        cccd_image_url, cccd_back_image_url, ownership_doc_url, room_media_url, room_media_type,
        exif_gps_json, phash_code, phash_report_json, status, submitted_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        req.user ? req.user.id : null,
        b.landlordName || "Chủ trọ đăng ký mới",
        b.phone || "",
        cccdClean || "",
        b.address || "Đà Nẵng",
        faceMatchScore,
        triageSummary,
        b.propertyDoc || "Giấy tờ chứng minh chủ trọ",
        b.cccdImageUrl || "",
        b.cccdBackImageUrl || "",
        b.ownershipDocUrl || "",
        "",
        "image",
        JSON.stringify(exifGps),
        meta.phash || "",
        JSON.stringify(phashReport),
        finalStatus,
        submittedAt
      ]
    );

    // Nếu Luồng Xanh (Tự động duyệt) -> Cấp tích xanh ngay cho tài khoản Chủ trọ và các phòng đã đăng
    if (finalStatus === "APPROVED" && req.user && req.user.id) {
      db.execute("UPDATE users SET verified_ekyc = 1 WHERE id = ?", [req.user.id]);
      db.execute("UPDATE rooms SET verified = 1 WHERE landlord_id = ?", [req.user.id]);
    }
  });

  const saved = mapEkycRow(db.queryOne("SELECT * FROM ekyc_requests WHERE id = ?", [id]));
  return res.status(201).json(
    Object.assign({}, saved, {
      triageLane,
      triageSummary
    })
  );
});

router.put("/ekyc/:id", requireAuth, requireRole(["admin"]), (req, res) => {
  const id = req.params.id;
  const existing = db.queryOne("SELECT * FROM ekyc_requests WHERE id = ?", [id]);
  if (!existing) return res.status(404).json({ error: "Không tìm thấy hồ sơ eKYC để cập nhật." });

  const b = req.body || {};
  const nextStatus = b.status !== undefined ? b.status : existing.status;

  db.transaction(() => {
    db.execute(
      `UPDATE ekyc_requests
       SET landlord_name = ?, phone = ?, cccd_number = ?, address = ?, property_doc = ?, status = ?
       WHERE id = ?`,
      [
        b.landlordName !== undefined ? b.landlordName : existing.landlord_name,
        b.phone !== undefined ? b.phone : existing.phone,
        b.cccdNumber !== undefined ? String(b.cccdNumber).replace(/\D/g, "") : existing.cccd_number,
        b.address !== undefined ? b.address : existing.address,
        b.propertyDoc !== undefined ? b.propertyDoc : existing.property_doc,
        nextStatus,
        id
      ]
    );
    if (existing.landlord_id) {
      const nextVer = nextStatus === "APPROVED" ? 1 : 0;
      db.execute("UPDATE users SET verified_ekyc = ? WHERE id = ?", [
        nextVer,
        existing.landlord_id
      ]);
      db.execute("UPDATE rooms SET verified = ? WHERE landlord_id = ?", [
        nextVer,
        existing.landlord_id
      ]);
    }
  });

  return res.json(mapEkycRow(db.queryOne("SELECT * FROM ekyc_requests WHERE id = ?", [id])));
});

router.delete("/ekyc/:id", requireAuth, requireRole(["admin"]), (req, res) => {
  const id = req.params.id;
  const existing = db.queryOne("SELECT id FROM ekyc_requests WHERE id = ?", [id]);
  if (!existing) return res.status(404).json({ error: "Không tìm thấy hồ sơ eKYC để xóa." });

  db.execute("DELETE FROM ekyc_requests WHERE id = ?", [id]);
  return res.json({ deleted: true, id });
});

// ===========================================================================
// 10. ADMIN AGGREGATION & MODERATION ACTIONS
// ===========================================================================
router.get("/admin/moderation", requireAuth, requireRole(["admin"]), (_req, res) => {
  const universities = loadUniversities();
  const flaggedRows = db.queryAll("SELECT * FROM rooms WHERE code LIKE 'FL-%' ORDER BY id DESC");
  const flaggedRooms = flaggedRows.map((row) => {
    const dto = mapRoomRowToDto(row, universities, null);
    dto.id = row.code;
    dto.status = row.status === "ACTIVE" ? "APPROVED" : row.status;
    return dto;
  });

  const ekycRequests = db
    .queryAll("SELECT * FROM ekyc_requests ORDER BY rowid DESC")
    .map(mapEkycRow);

  const violationReports = db
    .queryAll("SELECT * FROM violation_reports ORDER BY rowid DESC")
    .map(mapReportRow);

  res.json({
    flaggedRooms,
    ekycRequests,
    violationReports
  });
});

router.patch("/admin/flagged/:id", requireAuth, requireRole(["admin"]), (req, res) => {
  const codeOrId = req.params.id;
  const { status } = req.body || {};
  const dbStatus = status === "APPROVED" ? "ACTIVE" : status;

  db.execute(
    "UPDATE rooms SET status = ?, verified = ? WHERE code = ? OR id = ?",
    [dbStatus, status === "APPROVED" ? 1 : 0, codeOrId, Number(codeOrId) || -1]
  );

  res.json({ id: codeOrId, status });
});

router.patch("/admin/ekyc/:id", requireAuth, requireRole(["admin"]), (req, res) => {
  const id = req.params.id;
  const { status } = req.body || {};
  const existing = db.queryOne("SELECT * FROM ekyc_requests WHERE id = ?", [id]);
  if (!existing) return res.status(404).json({ error: "Không tìm thấy hồ sơ eKYC." });

  db.transaction(() => {
    db.execute("UPDATE ekyc_requests SET status = ? WHERE id = ?", [status, id]);
    if (existing.landlord_id) {
      const nextVer = status === "APPROVED" ? 1 : 0;
      db.execute("UPDATE users SET verified_ekyc = ? WHERE id = ?", [
        nextVer,
        existing.landlord_id
      ]);
      db.execute("UPDATE rooms SET verified = ? WHERE landlord_id = ?", [
        nextVer,
        existing.landlord_id
      ]);
    }
  });

  return res.json({ id, status });
});

router.post("/admin/reset-demo", requireAuth, requireRole(["admin"]), (_req, res) => {
  seedDatabase(true);
  res.json({ ok: true, message: "Đã khôi phục dữ liệu mẫu gốc trong SQLite." });
});

// ===========================================================================
// 11. BLACKLIST PHONES & KEYWORDS (Quản lý Danh sách đen SĐT & Từ khóa spam)
// ===========================================================================
router.get("/admin/blacklist", requireAuth, requireRole(["admin"]), (_req, res) => {
  const phones = db.queryAll("SELECT * FROM blacklist_phones ORDER BY id DESC");
  const keywords = db.queryAll("SELECT * FROM blacklist_keywords ORDER BY id DESC");
  res.json({ phones, keywords });
});

router.post("/admin/blacklist/phones", requireAuth, requireRole(["admin"]), (req, res) => {
  const cleanPhone = String((req.body && req.body.phone) || "").replace(/\D/g, "");
  const reason = String((req.body && req.body.reason) || "SĐT vi phạm / lừa đảo cọc").trim();
  if (cleanPhone.length < 8) {
    return res.status(400).json({ error: "Số điện thoại không hợp lệ (tối thiểu 8 chữ số)." });
  }
  const existing = db.queryOne("SELECT id FROM blacklist_phones WHERE phone = ?", [cleanPhone]);
  if (existing) {
    return res.status(409).json({ error: "Số điện thoại này đã có trong Danh sách đen." });
  }
  const nowStr = new Date().toISOString().slice(0, 16).replace("T", " ");
  const info = db.execute(
    "INSERT INTO blacklist_phones (phone, reason, created_at) VALUES (?, ?, ?)",
    [cleanPhone, reason, nowStr]
  );
  return res.status(201).json(db.queryOne("SELECT * FROM blacklist_phones WHERE id = ?", [Number(info.lastInsertRowid)]));
});

router.delete("/admin/blacklist/phones/:id", requireAuth, requireRole(["admin"]), (req, res) => {
  const id = Number(req.params.id) || -1;
  db.execute("DELETE FROM blacklist_phones WHERE id = ?", [id]);
  return res.json({ deleted: true, id });
});

router.post("/admin/blacklist/keywords", requireAuth, requireRole(["admin"]), (req, res) => {
  const kw = String((req.body && req.body.keyword) || "").trim().toLowerCase();
  const category = String((req.body && req.body.category) || "Lừa đảo cọc / Spam").trim();
  if (kw.length < 2) {
    return res.status(400).json({ error: "Từ khóa phải có ít nhất 2 ký tự." });
  }
  const existing = db.queryOne("SELECT id FROM blacklist_keywords WHERE LOWER(keyword) = ?", [kw]);
  if (existing) {
    return res.status(409).json({ error: "Từ khóa này đã tồn tại trong bộ lọc." });
  }
  const nowStr = new Date().toISOString().slice(0, 16).replace("T", " ");
  const info = db.execute(
    "INSERT INTO blacklist_keywords (keyword, category, created_at) VALUES (?, ?, ?)",
    [kw, category, nowStr]
  );
  return res.status(201).json(db.queryOne("SELECT * FROM blacklist_keywords WHERE id = ?", [Number(info.lastInsertRowid)]));
});

router.delete("/admin/blacklist/keywords/:id", requireAuth, requireRole(["admin"]), (req, res) => {
  const id = Number(req.params.id) || -1;
  db.execute("DELETE FROM blacklist_keywords WHERE id = ?", [id]);
  return res.json({ deleted: true, id });
});

// ===========================================================================
// 12. ROOMMATE FINDER (Tìm bạn ở ghép dành cho Người thuê - Bảo mật Hợp đồng)
// ===========================================================================
function mapRoommateRow(row, includePrivateContract = false) {
  if (!row) return null;
  const dto = {
    id: row.id,
    tenantId: row.tenant_id,
    tenantName: row.tenant_name,
    phone: row.phone,
    title: row.title,
    address: row.address,
    district: row.district,
    lat: Number(row.lat) || 16.0544,
    lng: Number(row.lng) || 108.2022,
    monthlyShare: row.monthly_share,
    currentOccupants: row.current_occupants,
    needCount: row.need_count,
    genderPref: row.gender_pref,
    universityName: row.university_name,
    description: row.description,
    roomImageUrl: row.room_image_url || "images/s-2.jpg",
    contractVerified: Boolean(row.contract_verified),
    status: row.status,
    moderationNote: row.moderation_note || "",
    createdAt: row.created_at
  };
  // BẢO MẬT: Chỉ trả ảnh Hợp đồng thuê phòng cho Admin
  if (includePrivateContract) {
    dto.rentalContractUrl = row.rental_contract_url || "";
  }
  return dto;
}

// Danh sách công khai (KHÔNG BAO GIỜ trả rentalContractUrl)
router.get("/roommates", (req, res) => {
  const district = req.query.district;
  const gender = req.query.gender;
  let rows = db.queryAll("SELECT * FROM roommate_posts WHERE status = 'ACTIVE' ORDER BY id DESC");
  if (district && district !== "ALL") {
    rows = rows.filter((r) => r.district === district);
  }
  if (gender && gender !== "ALL") {
    rows = rows.filter((r) => r.gender_pref === gender || r.gender_pref === "Không yêu cầu");
  }
  return res.json(rows.map((r) => mapRoommateRow(r, false)));
});

// Bài đăng tìm bạn ở ghép của chính Người thuê đang đăng nhập
router.get("/roommates/mine", requireAuth, (req, res) => {
  const rows = db.queryAll(
    "SELECT * FROM roommate_posts WHERE tenant_id = ? ORDER BY id DESC",
    [req.user.id]
  );
  return res.json(rows.map((r) => mapRoommateRow(r, false)));
});

// Admin tải/xem tệp riêng tư (ảnh CCCD 2 mặt, giấy tờ sở hữu eKYC, ảnh Hợp đồng thuê phòng)
router.get("/admin/private-files/:filename", requireAuth, requireRole(["admin"]), (req, res) => {
  const safeName = path.basename(req.params.filename || "");
  if (!safeName || safeName === "." || safeName === "..") {
    return res.status(400).json({ error: "Tên tệp không hợp lệ." });
  }
  const fullPath = path.join(PRIVATE_STORAGE_DIR, safeName);
  if (!fs.existsSync(fullPath)) {
    return res.status(404).json({ error: "Không tìm thấy tệp bảo mật." });
  }
  return res.sendFile(fullPath);
});

// Admin xem toàn bộ bài ở ghép KÈM ẢNH HỢP ĐỒNG BẢO MẬT
router.get("/admin/roommates", requireAuth, requireRole(["admin"]), (_req, res) => {
  const rows = db.queryAll("SELECT * FROM roommate_posts ORDER BY id DESC");
  return res.json(rows.map((r) => mapRoommateRow(r, true)));
});

// Người thuê đăng bài tìm bạn ở ghép (Bắt buộc ảnh Hợp đồng thuê phòng -> Tự động duyệt)
router.post("/roommates", requireAuth, (req, res) => {
  if (req.user.role !== "tenant") {
    return res.status(403).json({
      error: "Chỉ tài khoản Khách thuê mới được đăng tin tìm bạn ở ghép."
    });
  }
  const b = req.body || {};
  if (!b.rentalContractUrl || !String(b.rentalContractUrl).trim()) {
    return res.status(400).json({
      error: "Bắt buộc tải ảnh Hợp đồng thuê phòng để xác minh bạn đang thuê phòng thật."
    });
  }

  const userRow = db.queryOne("SELECT * FROM users WHERE id = ?", [req.user.id]);
  const cleanPhone = String(b.phone || (userRow && userRow.phone) || "").replace(/\D/g, "");
  const textToScan = `${b.title || ""} ${b.description || ""} ${b.address || ""}`.toLowerCase();

  const bannedKeywords = db.queryAll("SELECT keyword FROM blacklist_keywords").map((k) => k.keyword);
  const hitKeyword = bannedKeywords.find((kw) => textToScan.includes(String(kw).toLowerCase())) || null;
  const phoneBlacklisted = db.queryOne(
    "SELECT phone, reason FROM blacklist_phones WHERE REPLACE(phone, ' ', '') = ?",
    [cleanPhone]
  );

  let status = "PENDING_CONTRACT_REVIEW";
  let contractVerified = 0;
  let moderationNote = "⏳ Đã nhận ảnh Hợp đồng thuê bảo mật — đang chờ Quản trị viên kiểm tra và phê duyệt trước khi hiển thị công khai";

  if (hitKeyword || phoneBlacklisted) {
    status = "FLAGGED";
    contractVerified = 0;
    const issues = [];
    if (hitKeyword) issues.push(`Từ khóa cấm: "${hitKeyword}"`);
    if (phoneBlacklisted) issues.push(`SĐT thuộc Danh sách đen`);
    moderationNote = `🚩 Gắn cờ chờ Admin hậu kiểm: ${issues.join("; ")}`;
  }

  const nowStr = new Date().toISOString().slice(0, 16).replace("T", " ");
  const info = db.execute(
    `INSERT INTO roommate_posts (
      tenant_id, tenant_name, phone, title, address, district, lat, lng,
      monthly_share, current_occupants, need_count, gender_pref, university_name,
      description, room_image_url, rental_contract_url, contract_verified, status, moderation_note, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      req.user.id,
      b.tenantName || (userRow ? userRow.name : "Người thuê phòng"),
      b.phone || (userRow ? userRow.phone : ""),
      String(b.title || "Tìm bạn ở ghép").trim(),
      String(b.address || "Đà Nẵng").trim(),
      b.district || "Hải Châu",
      Number(b.lat) || 16.0544,
      Number(b.lng) || 108.2022,
      Math.max(0, Number(b.monthlyShare) || 1000000),
      Math.max(1, Number(b.currentOccupants) || 1),
      Math.max(1, Number(b.needCount) || 1),
      b.genderPref || "Không yêu cầu",
      b.universityName || "",
      String(b.description || "").trim(),
      b.roomImageUrl || "images/s-2.jpg",
      String(b.rentalContractUrl).trim(),
      contractVerified,
      status,
      moderationNote,
      nowStr
    ]
  );

  const inserted = db.queryOne("SELECT * FROM roommate_posts WHERE id = ?", [Number(info.lastInsertRowid)]);
  return res.status(201).json(mapRoommateRow(inserted, false));
});

router.patch("/roommates/:id/status", requireAuth, (req, res) => {
  const id = Number(req.params.id) || -1;
  const existing = db.queryOne("SELECT * FROM roommate_posts WHERE id = ?", [id]);
  if (!existing) return res.status(404).json({ error: "Không tìm thấy bài đăng ở ghép." });
  const isAdmin = req.user.role === "admin";
  if (!isAdmin && Number(existing.tenant_id) !== Number(req.user.id)) {
    return res.status(403).json({ error: "Bạn không có quyền chỉnh sửa bài đăng này." });
  }
  const nextStatus = (req.body && req.body.status) || "ACTIVE";
  if (!["PENDING_CONTRACT_REVIEW", "ACTIVE", "FOUND", "FLAGGED", "REJECTED"].includes(nextStatus)) {
    return res.status(400).json({ error: "Trạng thái bài ở ghép không hợp lệ." });
  }
  if (!isAdmin) {
    if (!["ACTIVE", "FOUND"].includes(existing.status) || !["ACTIVE", "FOUND"].includes(nextStatus)) {
      return res.status(403).json({
        error: "Bài đăng đang chờ Admin xác minh hợp đồng hoặc đã bị gỡ, chỉ Quản trị viên mới có quyền phê duyệt hiển thị."
      });
    }
  }
  const nextVerified = isAdmin && nextStatus === "ACTIVE" ? 1 : nextStatus === "REJECTED" ? 0 : existing.contract_verified;
  const nextNote =
    isAdmin && nextStatus === "ACTIVE"
      ? "✓ Admin đã xác minh Hợp đồng thuê phòng hợp lệ"
      : isAdmin && nextStatus === "REJECTED"
      ? "✕ Admin đã từ chối & gỡ bài do hợp đồng/nội dung chưa đạt yêu cầu"
      : existing.moderation_note;
  db.execute("UPDATE roommate_posts SET status = ?, contract_verified = ?, moderation_note = ? WHERE id = ?", [
    nextStatus,
    nextVerified,
    nextNote,
    id
  ]);
  return res.json(mapRoommateRow(db.queryOne("SELECT * FROM roommate_posts WHERE id = ?", [id]), isAdmin));
});

router.delete("/roommates/:id", requireAuth, (req, res) => {
  const id = Number(req.params.id) || -1;
  const existing = db.queryOne("SELECT * FROM roommate_posts WHERE id = ?", [id]);
  if (!existing) return res.status(404).json({ error: "Không tìm thấy bài đăng để xóa." });
  if (req.user.role !== "admin" && Number(existing.tenant_id) !== Number(req.user.id)) {
    return res.status(403).json({ error: "Bạn không có quyền xóa bài đăng này." });
  }
  db.execute("DELETE FROM roommate_posts WHERE id = ?", [id]);
  return res.json({ deleted: true, id });
});

module.exports = router;
