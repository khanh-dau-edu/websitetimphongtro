/**
 * backend/src/db/seed.js
 * Khởi tạo CSDL SQLite sạch cho môi trường chạy thực tế:
 *  - Chỉ nạp tài khoản Quản trị viên (Admin), danh mục 7 trường Đại học tại Đà Nẵng (gồm ĐH Kiến trúc DAU)
 *    và bộ từ khóa lọc spam/lừa đảo cọc mặc định.
 *  - Không nạp phòng trọ mẫu, lịch hẹn mẫu, đánh giá mẫu hay hồ sơ eKYC mẫu — toàn bộ dữ liệu
 *    sẽ do Chủ trọ và Người thuê tự đăng ký & tạo mới trực tiếp trên hệ thống.
 */
const fs = require("fs");
const path = require("path");
const bcrypt = require("bcryptjs");
const db = require("./database");

const FRONTEND_DATA_DIR = path.join(__dirname, "..", "..", "..", "frontend", "data");

function readSampleJson(fileName) {
  const fullPath = path.join(FRONTEND_DATA_DIR, fileName);
  return JSON.parse(fs.readFileSync(fullPath, "utf8"));
}

function seedDatabase(forceReset = false) {
  db.getDb();

  const existingUniCount = db.queryOne("SELECT COUNT(*) AS cnt FROM universities");
  if (!forceReset && existingUniCount && existingUniCount.cnt > 0) {
    return { seeded: false, message: "Database already initialized" };
  }

  const universities = readSampleJson("universities.json");
  const adminPassHash = bcrypt.hashSync("123456", 10);
  const nowStr = new Date().toISOString().slice(0, 16).replace("T", " ");

  db.transaction(() => {
    if (forceReset) {
      db.execute("DELETE FROM reviews;");
      db.execute("DELETE FROM bookings;");
      db.execute("DELETE FROM violation_reports;");
      db.execute("DELETE FROM ekyc_requests;");
      db.execute("DELETE FROM roommate_posts;");
      db.execute("DELETE FROM rooms;");
      db.execute("DELETE FROM universities;");
      db.execute("DELETE FROM users;");
      db.execute("DELETE FROM blacklist_phones;");
      db.execute("DELETE FROM blacklist_keywords;");
      db.execute(
        "DELETE FROM sqlite_sequence WHERE name IN ('users', 'rooms', 'roommate_posts', 'blacklist_phones', 'blacklist_keywords');"
      );
    }

    // 1. Chỉ tạo duy nhất tài khoản Quản trị viên hệ thống (Admin)
    db.execute(
      `INSERT INTO users (name, email, phone, password_hash, role, verified_ekyc, status, created_at)
       VALUES (?, ?, ?, ?, 'admin', 1, 'ACTIVE', ?)`,
      ["Quản trị viên Hệ thống", "admin@gmail.com", "02363888999", adminPassHash, nowStr]
    );

    // 2. Nạp danh mục 7 trường Đại học tại Đà Nẵng (bao gồm ĐH Kiến trúc Đà Nẵng DAU)
    for (const uni of universities) {
      db.execute(
        `INSERT INTO universities (id, name, short_name, address, district, lat, lng)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [uni.id, uni.name, uni.shortName, uni.address, uni.district, uni.lat, uni.lng]
      );
    }

    // 3. Nạp bộ từ khóa lọc spam / lừa đảo cọc mặc định cho bộ máy kiểm duyệt tự động
    const defaultKeywords = [
      { keyword: "cọc giữ chỗ", category: "Lừa đảo cọc" },
      { keyword: "chuyển khoản trước", category: "Lừa đảo cọc" },
      { keyword: "cọc gấp", category: "Lừa đảo cọc" },
      { keyword: "giữ phòng gấp", category: "Lừa đảo cọc" },
      { keyword: "chuyển khoản giữ phòng", category: "Lừa đảo cọc" },
      { keyword: "cam kết 100%", category: "Spam quảng cáo" },
      { keyword: "lừa đảo", category: "Từ khóa nhạy cảm" }
    ];
    for (const bk of defaultKeywords) {
      db.execute(
        `INSERT INTO blacklist_keywords (keyword, category, created_at) VALUES (?, ?, ?)`,
        [bk.keyword, bk.category, nowStr]
      );
    }
  });

  return { seeded: true, message: "Initialized clean SQLite database successfully" };
}

if (require.main === module) {
  const reset = process.argv.includes("--reset");
  const res = seedDatabase(reset);
  console.log(res.message);
}

module.exports = { seedDatabase };
