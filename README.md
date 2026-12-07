# 🏠 Trọ Thông Minh Đà Nẵng

> **Đồ án tốt nghiệp — Khoa Công nghệ Thông tin, Trường Đại học Kiến trúc Đà Nẵng (DAU)**  
> **Đề tài:** Xây dựng nền tảng tìm kiếm phòng trọ và ở ghép minh bạch cho sinh viên tại Đà Nẵng  
> **Sinh viên thực hiện:** Nguyễn Bùi Quốc Khánh — MSSV: `2251220282` — Lớp: `22CT5`  
> **Giảng viên hướng dẫn:** ThS. Nguyễn Tất Phú Cường  

---

## ✨ Tính năng nổi bật

- **Tìm kiếm thông minh trên bản đồ tương tác (Leaflet + Google Maps / Vệ tinh / OSM):**
  - Lọc phòng theo bán kính Haversine quanh **7 trường Đại học trọng điểm tại Đà Nẵng** hoặc chọn **"Tất cả"** để xem toàn bộ phòng đang cho thuê trên toàn thành phố.
  - Bộ lọc đa tiêu chí: quận/huyện, mức giá, diện tích, loại hình, chủ trọ đã xác thực eKYC và **11 tiện ích chuẩn** (*Điều hòa, Nóng lạnh, Máy giặt, Tủ lạnh, Ban công, Khóa vân tay, Gác lửng, Giờ giấc tự do, Không chung chủ, Bếp, Giường*).
  - Tích hợp dấu tích **`🤝 Ở ghép`** ngay tại trang Tìm phòng (`search.html`) để xem danh sách & ghim vị trí các bài tìm bạn ở ghép đã xác minh ngay trên bản đồ.
- **Minh bạch chi phí & So sánh phòng:**
  - Công cụ ước tính tổng chi phí thực tế hàng tháng (Giá thuê + Điện + Nước theo `đ/m³` hoặc `đ/tháng/người` tự động nhân theo số người ở + Tiền dịch vụ), cảnh báo đơn giá cao bất thường.
  - So sánh trực quan **2–3 phòng** song song và tự động làm nổi bật phòng có tổng chi phí tối ưu nhất.
- **Đặt lịch xem phòng & Đánh giá thật:**
  - Bắt buộc đăng nhập (`JWT`) để đặt lịch xem phòng (`POST /api/bookings`).
  - Chỉ mở khóa đánh giá sao & bình luận sau khi chủ trọ xác nhận sinh viên đã đến xem phòng thực tế (`Đã hoàn thành`).
- **Tìm bạn ở ghép xác thực Hợp đồng thuê & Định vị bản đồ:**
  - Chỉ tài khoản **Khách thuê (`tenant`)** mới có nút **`🤝 Đăng ở ghép`** ngay cạnh tên tài khoản (chặn Chủ trọ & Admin ở cả giao diện lẫn API `403`).
  - Hỗ trợ gợi ý địa chỉ tự động và ghim tọa độ (`lat`, `lng`) trực tiếp trên bản đồ Leaflet.
  - Bắt buộc đính kèm ảnh Hợp đồng thuê phòng lưu ở kho bảo mật; bài đăng mặc định ở trạng thái **`PENDING_CONTRACT_REVIEW`** và chỉ công khai kèm huy hiệu xanh sau khi Admin hậu kiểm duyệt sang **`ACTIVE`**.
- **Kiểm duyệt tự động & Bảo mật đa lớp:**
  - Chống tin ảo / ảnh trùng lặp bằng thuật toán băm ảnh nhận thức **pHash** kết hợp bộ lọc **Blacklist** (SĐT & từ khóa cấm) và xác thực **eKYC Chủ trọ**.
  - Mã hóa mật khẩu `bcryptjs`, xác thực `JWT`, phân quyền `RBAC` (`tenant`, `landlord`, `admin`).
  - Tách biệt hoàn toàn tệp công khai (`backend/uploads/public/`) và tệp nhạy cảm (`backend/storage/private/` — CCCD, Giấy tờ nhà, Hợp đồng thuê); chỉ Admin có `JWT` hợp lệ mới truy xuất được qua `GET /api/admin/private-files/:filename`.
- **Trung tâm Quản trị Admin (6 Tab) & Tài liệu API Swagger UI:**
  - Quản lý toàn diện: Tin gắn cờ, Báo cáo vi phạm, Duyệt eKYC, Quản lý tài khoản, Bộ lọc Blacklist và Duyệt Ở Ghép & Hợp Đồng.
  - Tích hợp sẵn **Swagger UI** tại `/api-docs` để kiểm thử toàn bộ REST API.

---

## 🛠️ Công nghệ sử dụng

| Tầng | Công nghệ |
| --- | --- |
| **Backend** | Node.js (v22+/v24), Express `4.21.2`, Multer `1.4.5`, Swagger UI Express `5.0.1` |
| **Cơ sở dữ liệu** | SQLite tích hợp sẵn (`node:sqlite` — 10 bảng chuẩn hóa) |
| **Bảo mật** | `jsonwebtoken` (`JWT`), `bcryptjs`, RBAC Middleware, Private File Streaming |
| **Frontend** | HTML5, CSS3 (Responsive Desktop & Mobile), Vanilla JavaScript, Bootstrap 4, jQuery `3.4.1` |
| **Bản đồ & Địa lý** | Leaflet `1.9.4`, Google Maps Tiles (Tiếng Việt / Vệ tinh), OpenStreetMap, Nominatim Geocode Proxy |

---

## 📁 Cấu trúc thư mục

```text
Web/
├── backend/
│   ├── package.json                      # Khai báo dependencies & scripts (start, seed)
│   ├── storage/
│   │   ├── smarttro.db                   # Cơ sở dữ liệu SQLite (không commit lên Git)
│   │   └── private/                      # Kho lưu trữ bảo mật: CCCD, Hợp đồng thuê (không phục vụ static)
│   ├── uploads/
│   │   └── public/                       # Ảnh phòng trọ hiển thị công khai
│   └── src/
│       ├── server.js                     # Khởi tạo Express, static public, Swagger UI (/api-docs)
│       ├── swagger.js                    # Đặc tả OpenAPI 3.0
│       ├── db/
│       │   ├── schema.sql                # Lược đồ 10 bảng SQLite
│       │   ├── database.js               # Kết nối SQLite & tự động migration
│       │   └── seed.js                   # Khởi tạo dữ liệu mẫu ban đầu
│       ├── middleware/
│       │   └── auth.js                   # Xác thực JWT & phân quyền RBAC
│       ├── routes/
│       │   └── apiRoutes.js              # Toàn bộ REST API endpoints
│       └── services/
│           └── geoAndModeration.js       # Haversine, pHash, Blacklist & giải quyết đường dẫn ảnh
└── frontend/
    ├── index.html                        # Trang chủ & tìm kiếm nhanh theo trường ĐH / Tất cả
    ├── search.html                       # Tìm phòng (11 tiện ích) & lọc Ở ghép trên bản đồ Leaflet
    ├── room-detail.html                  # Chi tiết phòng, tính chi phí thực tế & đặt lịch xem phòng
    ├── compare.html                      # So sánh tổng chi phí 2–3 phòng trọ
    ├── roommates.html                    # Quản lý & đăng bài tìm bạn ở ghép (có bản đồ + hợp đồng)
    ├── login.html / register.html        # Đăng nhập & Đăng ký tài khoản
    ├── tenant/my-bookings.html           # Lịch hẹn xem phòng & gửi đánh giá thật
    ├── landlord/
    │   ├── post-room.html                # Đăng tin phòng trọ mới (11 tiện ích, đ/tháng/người, bản đồ)
    │   └── manage.html                   # Quản lý phòng, xác nhận lịch hẹn & gửi hồ sơ eKYC
    ├── admin/review.html                 # Trung tâm Quản trị & Hậu kiểm Admin (6 Tab)
    ├── css/custom.css                    # Giao diện & tối ưu Responsive Mobile
    └── js/                               # api.js, auth.js, map.js, cost-calc.js, custom.js
```

---

## 🚀 Hướng dẫn cài đặt & chạy cục bộ

### Yêu cầu môi trường
- **Node.js `>= 22.5`** (khuyến nghị **Node.js v24** để sử dụng module `node:sqlite` tích hợp sẵn).

### Các bước chạy

```bash
# 1. Clone repository từ GitHub
git clone -b main https://github.com/khanh-dau-edu/websitetimphongtro.git
cd websitetimphongtro/backend

# 2. Cài đặt các gói phụ thuộc
npm install

# 3. (Chỉ chạy lần đầu khi chưa có CSDL) Khởi tạo dữ liệu mẫu
npm run seed

# 4. Khởi động máy chủ (Frontend + Backend + Swagger UI)
npm start
```

Sau khi khởi động thành công, truy cập:
- **Website:** `http://localhost:3000`
- **Tài liệu & Kiểm thử API (Swagger UI):** `http://localhost:3000/api-docs`

---

## 🔑 Tài khoản mẫu (sau khi chạy `npm run seed`)

| Vai trò | Email | Mật khẩu |
| --- | --- | --- |
| **Quản trị viên (Admin)** | `admin@smarttro.vn` | `123456` |
| **Chủ trọ (Landlord)** | `chutro@smarttro.vn` | `123456` |
| **Sinh viên / Khách thuê (Tenant)** | `sinhvien@smarttro.vn` | `123456` |

---

## 🔗 Liên kết tham khảo
- **Repository:** https://github.com/khanh-dau-edu/websitetimphongtro
- **Video Demo sản phẩm:** https://drive.google.com/file/d/1z2QdHJ3iclOobh0GUfNH0chbx0bgZKxr/view?usp=sharing
