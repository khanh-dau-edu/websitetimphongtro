# BÁO CÁO ĐỒ ÁN MÔN HỌC / ĐỒ ÁN TỐT NGHIỆP
## ĐỀ TÀI: XÂY DỰNG NỀN TẢNG WEB TÌM KIẾM PHÒNG TRỌ VÀ Ở GHÉP MINH BẠCH "TRỌ THÔNG MINH ĐÀ NẴNG"

---

## MỤC LỤC

- **DANH MỤC HÌNH ẢNH**
- **DANH MỤC BẢNG BIỂU**
- **DANH MỤC TỪ VIẾT TẮT**
- **CHƯƠNG 1: TỔNG QUAN ĐỀ TÀI**
  - 1.1. Giới thiệu
  - 1.2. Mục tiêu đề tài
    - 1.2.1. Mục tiêu tổng quát
    - 1.2.2. Mục tiêu cụ thể
  - 1.3. Phạm vi đề tài
  - 1.4. Phương pháp thực hiện
  - 1.5. Kế hoạch thực hiện
- **CHƯƠNG 2: PHÂN TÍCH YÊU CẦU**
  - 2.1. Khảo sát hiện trạng
  - 2.2. Yêu cầu chức năng
    - 2.2.1. Chức năng của Quản trị viên (Admin)
    - 2.2.2. Chức năng của Người thuê phòng / Sinh viên (Tenant)
    - 2.2.3. Chức năng của Chủ trọ (Landlord)
    - 2.2.4. Chức năng của Khách vãng lai (Guest)
  - 2.3. Yêu cầu phi chức năng
  - 2.4. Product Backlog
  - 2.5. Use Case Diagram
  - 2.6. Đặc tả Use Case
    - 2.6.1. Use Case: Đăng nhập (UC01)
    - 2.6.2. Use Case: Tìm kiếm phòng theo bán kính trường Đại học (UC02)
    - 2.6.3. Use Case: Tính toán & So sánh tổng chi phí thực tế (UC03)
    - 2.6.4. Use Case: Đăng tin phòng trọ & Kiểm duyệt tự động (UC04)
    - 2.6.5. Use Case: Gửi hồ sơ eKYC cấp tích xanh Chủ trọ (UC05)
    - 2.6.6. Use Case: Đăng bài tìm bạn ở ghép xác thực Hợp đồng thuê (UC06)
    - 2.6.7. Use Case: Đặt lịch xem phòng & Đánh giá thật (UC07)
- **CHƯƠNG 3: THIẾT KẾ HỆ THỐNG**
  - 3.1. Kiến trúc hệ thống
  - 3.2. Technology Stack
  - 3.3. Thiết kế Database (ERD)
  - 3.4. Mô tả các bảng dữ liệu
  - 3.5. Thiết kế API
  - 3.6. Giao diện hệ thống
  - 3.7. Sơ đồ tuần tự (Sequence Diagrams)
- **CHƯƠNG 4: TRIỂN KHAI VÀ KIỂM THỬ**
  - 4.1. Môi trường phát triển
  - 4.2. Cấu trúc source code
  - 4.3. Hướng dẫn cài đặt
  - 4.4. Sprint Review
  - 4.5. Kiểm thử
  - 4.6. Link Repository
- **CHƯƠNG 5: KẾT QUẢ VÀ DEMO**
  - 5.1. Kết quả đạt được
  - 5.2. Screenshots sản phẩm
  - 5.3. Hướng dẫn sử dụng
  - 5.4. Video Demo
- **CHƯƠNG 6: KẾT LUẬN VÀ HƯỚNG PHÁT TRIỂN**
  - 6.1. Kết luận
  - 6.2. Hạn chế
  - 6.3. Hướng phát triển
  - 6.4. Bài học kinh nghiệm
- **TÀI LIỆU THAM KHẢO**
- **PHỤ LỤC**
  - A. Product Backlog đầy đủ
  - B. Sprint Backlog các Sprint
  - C. API Documentation
  - D. Test Cases chi tiết

---

## DANH MỤC HÌNH ẢNH

| STT | Tên hình | Ghi chú |
|---|---|---|
| Hình 2.1 | Use Case Diagram tổng quan hệ thống Trọ Thông Minh Đà Nẵng | Mục 2.5 |
| Hình 3.1 | Sơ đồ kiến trúc hệ thống Client–Server | Mục 3.1 |
| Hình 3.2 | ERD – Sơ đồ thực thể quan hệ (10 bảng SQLite) | Mục 3.3 |
| Hình 3.3 | Màn hình Đăng nhập & Đăng ký | Mục 3.6.1 |
| Hình 3.4 | Màn hình Trang chủ & Tìm phòng trên bản đồ bán kính | Mục 3.6.2 |
| Hình 3.5 | Màn hình Chi tiết phòng & Công cụ tính tổng chi phí | Mục 3.6.3 |
| Hình 3.6 | Màn hình So sánh tổng chi phí 2–3 phòng trọ | Mục 3.6.4 |
| Hình 3.7 | Màn hình Quản lý phòng & Gửi hồ sơ eKYC Chủ trọ | Mục 3.6.5 |
| Hình 3.8 | Màn hình Tìm bạn ở ghép xác thực Hợp đồng thuê | Mục 3.6.6 |
| Hình 3.9 | Màn hình Trung tâm Quản trị & Hậu kiểm Admin (6 Tab) | Mục 3.6.7 |
| Hình 3.10 | Sequence Diagram – Đăng nhập & Phân quyền JWT | Mục 3.7.1 |
| Hình 3.11 | Sequence Diagram – Đăng tin phòng trọ & Kiểm duyệt tự động | Mục 3.7.2 |
| Hình 3.12 | Sequence Diagram – Đăng bài ở ghép & Bảo mật ảnh Hợp đồng | Mục 3.7.3 |
| Hình 3.13 | Sequence Diagram – Đặt lịch xem phòng & Mở quyền Đánh giá thật | Mục 3.7.4 |

---

## DANH MỤC BẢNG BIỂU

| STT | Tên bảng | Ghi chú |
|---|---|---|
| Bảng 1.1 | Kế hoạch thực hiện đồ án theo Agile/Scrum (12–15 tuần) | Mục 1.5 |
| Bảng 2.1 | Yêu cầu phi chức năng của hệ thống | Mục 2.3 |
| Bảng 2.2 | Product Backlog (trích các User Stories chính) | Mục 2.4 |
| Bảng 2.3 – 2.9 | Các bảng đặc tả Use Case (UC01 – UC07) | Mục 2.6 |
| Bảng 3.1 | Technology Stack của hệ thống | Mục 3.2 |
| Bảng 3.2 – 3.11 | Mô tả chi tiết 10 bảng CSDL SQLite | Mục 3.4 |
| Bảng 3.12 | Danh sách API endpoints (trích) | Mục 3.5 |
| Bảng 4.1 | Môi trường phát triển | Mục 4.1 |
| Bảng 4.2 – 4.4 | Kết quả Sprint 1, Sprint 2, Sprint 3 Review | Mục 4.4 |
| Bảng 4.5 | Bảng Test Cases (trích) | Mục 4.5 |
| Bảng 5.1 | So sánh kết quả thực tế với kế hoạch | Mục 5.1 |

---

## DANH MỤC TỪ VIẾT TẮT

| Từ viết tắt | Giải thích |
|---|---|
| **API** | Application Programming Interface – Giao diện lập trình ứng dụng |
| **CRUD** | Create, Read, Update, Delete – Các thao tác cơ bản với dữ liệu |
| **CSDL** | Cơ sở dữ liệu |
| **DAU** | Danang Architecture University – Trường Đại học Kiến trúc Đà Nẵng |
| **eKYC** | Electronic Know Your Customer – Định danh khách hàng / chủ trọ điện tử |
| **ERD** | Entity Relationship Diagram – Sơ đồ thực thể quan hệ |
| **GPS** | Global Positioning System – Hệ thống định vị toàn cầu (tọa độ vĩ độ/kinh độ) |
| **JWT** | JSON Web Token – Chuỗi mã xác thực phiên người dùng dạng JSON |
| **pHash** | Perceptual Hash – Thuật toán băm ảnh nhận thức dùng phát hiện ảnh trùng lặp |
| **RBAC** | Role-Based Access Control – Kiểm soát truy cập dựa trên vai trò |
| **REST** | Representational State Transfer – Kiến trúc thiết kế Web API |
| **SQLite** | Hệ quản trị cơ sở dữ liệu quan hệ gọn nhẹ tích hợp sẵn trong Node.js (`node:sqlite`) |
| **UI/UX** | User Interface / User Experience – Giao diện và trải nghiệm người dùng |

---

# CHƯƠNG 1: TỔNG QUAN ĐỀ TÀI

## 1.1. Giới thiệu

Đà Nẵng là một trong những trung tâm giáo dục đại học lớn nhất khu vực miền Trung – Tây Nguyên, quy tụ đông đảo sinh viên và người lao động trẻ theo học tại các trường lớn như Đại học Kiến trúc Đà Nẵng (DAU), Đại học Bách Khoa, Đại học Sư Phạm, Đại học Kinh Tế, Đại học Duy Tân, Đại học Ngoại Ngữ và Đại học CNTT & Truyền thông Việt – Hàn (VKU). Nhu cầu tìm kiếm phòng trọ và tìm bạn ở ghép quanh các cụm trường đại học luôn diễn ra sôi động quanh năm, đặc biệt vào các đợt nhập học đầu khóa.

Tuy nhiên, trên thực tế việc tìm phòng trọ hiện nay chủ yếu vẫn diễn ra rời rạc trên các hội nhóm mạng xã hội (Facebook, Zalo) hoặc các trang rao vặt thiếu kiểm soát. Người thuê phòng thường gặp phải nhiều rủi ro nghiêm trọng như:
- **Thông tin thiếu minh bạch về chi phí ẩn:** Tin đăng ghi giá thuê rẻ nhưng khi ở thực tế phát sinh đơn giá điện, nước, tiền dịch vụ cao bất thường.
- **Sai lệch vị trí và khoảng cách:** Tin đăng mô tả "gần trường" nhưng thực tế cách xa nhiều cây số, không có tọa độ bản đồ chính xác.
- **Tin ảo, ảnh sao chép và lừa đảo đặt cọc:** Kẻ xấu lấy lại ảnh phòng của người khác, sử dụng số điện thoại lừa đảo hoặc đăng bài tìm bạn ở ghép giả mạo để "lùa gà", thu tiền giữ chỗ.
- **Đánh giá thiếu tin cậy:** Người chưa từng đến xem phòng vẫn có thể bình luận ảo, làm sai lệch quyết định của sinh viên.

Xuất phát từ thực tiễn đó, đề tài **"Xây dựng nền tảng web tìm kiếm phòng trọ và ở ghép minh bạch – Trọ Thông Minh Đà Nẵng"** được thực hiện nhằm xây dựng một hệ thống web hoàn chỉnh, hỗ trợ tìm phòng theo bán kính quanh 7 trường Đại học Đà Nẵng, tính toán trước tổng chi phí thực tế, so sánh phòng, đặt lịch – đánh giá thật, xác thực chủ trọ eKYC, tìm bạn ở ghép xác thực hợp đồng thuê phòng bảo mật và hậu kiểm tự động chống tin ảo.

## 1.2. Mục tiêu đề tài

### 1.2.1. Mục tiêu tổng quát
Xây dựng hoàn chỉnh nền tảng ứng dụng web fullstack **Trọ Thông Minh Đà Nẵng**, giải quyết đồng bộ bài toán minh bạch vị trí, minh bạch tổng chi phí sinh hoạt, chống tin ảo/lừa đảo và kết nối tìm bạn ở ghép an toàn cho sinh viên, người thuê phòng và chủ trọ tại thành phố Đà Nẵng.

### 1.2.2. Mục tiêu cụ thể
- Phân tích và thiết kế hệ thống theo kiến trúc **Client–Server (RESTful API)** kết hợp cơ sở dữ liệu quan hệ **SQLite** gồm 10 bảng nghiệp vụ chuẩn hóa.
- Xây dựng đầy đủ các phân hệ chức năng theo 4 vai trò (**Khách vãng lai, Người thuê phòng, Chủ trọ, Quản trị viên**):
  - **Tìm kiếm & Bản đồ trực quan:** Tìm phòng quanh 7 cụm trường Đại học Đà Nẵng bằng công thức **Haversine**, tích hợp bản đồ **Leaflet + Google Maps Tiếng Việt / Vệ tinh / OpenStreetMap** và gợi ý địa chỉ tự động.
  - **Minh bạch chi phí & So sánh:** Công cụ ước tính tổng chi phí thực tế hàng tháng (Giá phòng + Điện + Nước theo `m³` hoặc trọn gói/tháng + Tiền dịch vụ), cảnh báo đơn giá cao bất thường và so sánh trực quan 2–3 phòng cùng lúc.
  - **Đặt lịch xem phòng & Đánh giá thật:** Quy trình đặt lịch hẹn giữa người thuê và chủ trọ; chỉ những sinh viên đã hoàn thành lịch xem phòng mới được mở quyền đánh giá.
  - **Đăng tin, Kiểm duyệt tự động & eKYC Chủ trọ:** Chủ trọ đăng tin (tối thiểu 3 ảnh thực tế) được kiểm duyệt tự động bằng đối sánh ảnh trùng (**pHash**), bộ lọc **Blacklist SĐT & từ khóa lừa đảo cọc**; gửi hồ sơ eKYC (CCCD 2 mặt, đa cơ sở trọ, giấy tờ chứng minh quyền sở hữu) để cấp tích xanh.
  - **Tìm bạn ở ghép xác thực Hợp đồng thuê:** Người thuê đăng bài ở ghép bắt buộc đính kèm ảnh **Hợp đồng cho thuê phòng** để hệ thống tự động duyệt; ảnh hợp đồng được bảo mật tuyệt đối, chỉ Quản trị viên (Admin) mới có quyền xem hậu kiểm.
  - **Trung tâm Quản trị & Hậu kiểm Admin (6 Tab):** Duyệt tin gắn cờ, xử lý báo cáo vi phạm, duyệt hồ sơ eKYC, quản lý tài khoản (khóa/mở/cấp tích xanh/xóa), quản lý Blacklist SĐT & từ khóa và hậu kiểm hợp đồng bài ở ghép.
- Đảm bảo bảo mật hệ thống bằng mã hóa mật khẩu **bcrypt**, xác thực **JWT** và phân quyền chặt chẽ **RBAC**.
- Kiểm thử toàn diện các luồng nghiệp vụ, tài liệu hóa API bằng **Swagger UI** và triển khai demo hoàn chỉnh.

## 1.3. Phạm vi đề tài

**Phạm vi thực hiện:**
- **Địa lý:** Tập trung tại thành phố Đà Nẵng (7 quận/huyện: Hải Châu, Liên Chiểu, Ngũ Hành Sơn, Thanh Khê, Sơn Trà, Cẩm Lệ, Hòa Vang) và 7 trường Đại học trọng điểm.
- **Loại hình lưu trú:** Phòng trọ, Chung cư mini và bài đăng Tìm bạn ở ghép.
- **Đối tượng sử dụng:** Khách vãng lai (`guest`), Người thuê phòng/Sinh viên (`tenant`), Chủ trọ (`landlord`), Quản trị viên (`admin`).
- **Nền tảng:** Ứng dụng Web đa thiết bị (Responsive trên Desktop, Tablet, Mobile) chạy trên Node.js + Express + SQLite.

**Giới hạn của đề tài:**
- Chưa tích hợp cổng thanh toán trực tuyến đặt cọc/chuyển khoản ngân hàng (VNPay, MoMo) trực tiếp trên hệ thống.
- Chưa phát triển ứng dụng di động native (iOS/Android) và hệ thống nhắn tin thời gian thực (WebSocket Chat).
- Khâu xác thực eKYC và hợp đồng thuê phòng dừng ở mức phân luồng tự động theo quy tắc nghiệp vụ kết hợp Admin hậu kiểm trực quan, chưa kết nối API dữ liệu dân cư quốc gia (VNeID/C06).

## 1.4. Phương pháp thực hiện

Đồ án được triển khai theo quy trình **Agile/Scrum**, kết hợp phân tích hướng đối tượng và kiểm thử lặp:
- Chia dự án thành **3 Sprint** (mỗi Sprint kéo dài 3 tuần), từ thiết lập lõi hệ thống đến hoàn thiện các tính năng nâng cao và tối ưu bảo mật.
- Thực hiện đầy đủ các bước: phân tích yêu cầu (Product Backlog, Use Case), thiết kế CSDL (ERD) & REST API, lập trình từng module, Sprint Review và kiểm thử tích hợp (Integration/API Testing).
- Quản lý mã nguồn tập trung bằng **Git / GitHub** theo mô hình phân nhánh tính năng (`feature branch`).

## 1.5. Kế hoạch thực hiện

| Tuần | Giai đoạn | Nội dung chính | Sản phẩm đầu ra |
|---|---|---|---|
| 1 – 3 | Khởi động & Phân tích | Khảo sát nhu cầu thuê trọ Đà Nẵng, lập Product Backlog, thiết kế ERD 10 bảng, đặc tả REST API & giao diện | Tài liệu SRS, ERD, Wireframe |
| 4 – 6 | Sprint 1 | Khởi tạo Backend Express + SQLite, Auth (JWT/bcrypt), CRUD phòng trọ, tìm kiếm theo bán kính Haversine & bản đồ Leaflet | Bản Demo Sprint 1 |
| 7 – 9 | Sprint 2 | Công cụ tính tổng chi phí, so sánh 2–3 phòng, đặt lịch xem phòng, đánh giá thật, đăng tin chủ trọ & tự động ghim Google Maps | Bản Demo Sprint 2 |
| 10 – 12 | Sprint 3 | Kiểm duyệt tự động (pHash, Blacklist), eKYC Chủ trọ 2 mặt CCCD, Tìm bạn ở ghép bảo mật Hợp đồng thuê, Admin 6 Tab, rà soát bảo mật RBAC & kiểm thử | Bản Demo Sprint 3 hoàn chỉnh |
| 13 – 15 | Hoàn thiện & Bảo vệ | Hoàn thiện báo cáo đồ án, tài liệu Swagger API, quay video demo và chuẩn bị bảo vệ | Báo cáo cuối kỳ, Slide, Video Demo |

*Bảng 1.1. Kế hoạch thực hiện đồ án theo Agile/Scrum*

---

# CHƯƠNG 2: PHÂN TÍCH YÊU CẦU

## 2.1. Khảo sát hiện trạng

Qua khảo sát thực tế thói quen tìm trọ của sinh viên tại Đà Nẵng (quanh khu vực ĐH Kiến trúc, ĐH Bách Khoa, ĐH Kinh Tế, ĐH Duy Tân...), quy trình tìm thuê phòng hiện nay tồn tại 5 bất cập lớn:
1. **Không ước lượng được tổng chi phí tháng:** Nhiều phòng niêm yết giá rẻ 1,5–1,8 triệu đồng nhưng thu điện 4.500–5.000đ/kWh hoặc phí dịch vụ cao, khiến tổng tiền thực tế cao hơn phòng giá 2 triệu có đơn giá chuẩn.
2. **Mất thời gian lọc khoảng cách:** Tin đăng trên mạng xã hội không có bản đồ tương tác hoặc bộ lọc bán kính chính xác đến cổng trường.
3. **Khó xác định chủ trọ thật hay môi giới/lừa đảo:** Thiếu cơ chế định danh chủ trọ (eKYC) và kiểm tra ảnh sao chép trùng lặp.
4. **Rủi ro khi tìm bạn ở ghép:** Sinh viên dễ gặp bài đăng ở ghép giả mạo do cò mồi hoặc kẻ gian đăng để thu tiền cọc, trong khi người thuê thật lại e ngại lộ thông tin nhạy cảm nếu phải công khai hợp đồng thuê phòng.
5. **Đánh giá không được kiểm chứng:** Ai cũng có thể bình luận khen/chê ảo mà không cần chứng minh đã đến xem phòng.

Do đó, xây dựng hệ thống **Trọ Thông Minh Đà Nẵng** với cơ chế minh bạch hóa chi phí, định vị bản đồ chính xác, xác thực đa lớp (eKYC chủ trọ, hợp đồng thuê phòng ở ghép, đánh giá gắn lịch hẹn) là hoàn toàn cần thiết.

## 2.2. Yêu cầu chức năng

### 2.2.1. Chức năng của Quản trị viên (Admin)
- **Hậu kiểm tin đăng gắn cờ tự động:** Xem danh sách tin phòng trọ bị gắn cờ do trùng ảnh (pHash), SĐT thuộc danh sách đen hoặc chứa từ khóa lừa đảo cọc; duyệt cho hiển thị (`ACTIVE`) hoặc từ chối gỡ tin (`REJECTED`).
- **Xử lý báo cáo vi phạm:** Tiếp nhận báo cáo từ sinh viên về tin sai giá/lừa đảo, đình chỉ phòng vi phạm (`SUSPENDED`) hoặc bác bỏ báo cáo.
- **Duyệt hồ sơ eKYC Chủ trọ:** Xem chi tiết thông tin chủ trọ, danh sách cơ sở trọ, ảnh CCCD mặt trước/mặt sau, giấy tờ sở hữu (ảnh hoặc PDF); duyệt cấp tích xanh (tự động đồng bộ tích xanh lên toàn bộ phòng của chủ trọ) hoặc từ chối.
- **Quản lý tài khoản người dùng (CRUD):** Xem, lọc theo vai trò, tìm kiếm, khóa/mở khóa tài khoản, cấp/gỡ tích xanh nhanh, chặn SĐT vào Blacklist hoặc xóa tài khoản.
- **Quản lý Bộ lọc Blacklist:** Thêm/xóa **Số điện thoại lừa đảo** và **Từ khóa spam/lừa đảo cọc** phục vụ kiểm duyệt tự động.
- **Hậu kiểm bài Tìm bạn ở ghép & Xem Hợp đồng thuê:** Xem toàn bộ bài ở ghép kèm **ảnh Hợp đồng cho thuê phòng bảo mật** (chỉ Admin có quyền xem), duyệt/gỡ bài vi phạm hoặc xóa.

### 2.2.2. Chức năng của Người thuê phòng / Sinh viên (Tenant)
- Đăng ký tài khoản, đăng nhập, xem & cập nhật hồ sơ cá nhân, đổi mật khẩu.
- Tìm kiếm phòng trọ theo trường Đại học, bán kính (1–5 km), quận/huyện, khoảng giá, loại hình (`Phòng trọ`, `Chung cư mini`), 8 tiện ích chuẩn và lọc riêng chủ trọ đã xác thực.
- Xem vị trí phòng trực quan trên bản đồ **Google Maps Tiếng Việt / Vệ tinh / OpenStreetMap** và xem khoảng cách thực tế tới cổng trường.
- Sử dụng công cụ tính **Tổng chi phí thực tế hàng tháng** (kéo mức tiêu thụ điện, nước, số người ở) và nhận cảnh báo đơn giá điện/nước cao.
- Lưu 2–3 phòng vào danh sách **So sánh tổng chi phí** và nhận diện phòng có tổng chi phí tối ưu nhất.
- **Đặt lịch xem phòng** trực tuyến, theo dõi trạng thái lịch hẹn (`Chờ xác nhận → Đã xác nhận → Đã hoàn thành`), và **gửi đánh giá sao + nhận xét** sau khi đã hoàn thành xem phòng.
- **Báo cáo tin đăng vi phạm** gửi về Admin hậu kiểm.
- **Đăng bài Tìm bạn ở ghép:** Tải ảnh phòng công khai và bắt buộc tải ảnh **Hợp đồng thuê phòng** (bảo mật chỉ Admin thấy) để tự động duyệt; quản lý bài đăng của mình (đánh dấu *Đã tìm đủ bạn*, mở lại hoặc xóa).

### 2.2.3. Chức năng của Chủ trọ (Landlord)
- Đăng ký tài khoản chủ trọ, đăng nhập, quản lý hồ sơ cá nhân.
- **Đăng tin phòng trọ mới:** Nhập đầy đủ thông tin phòng, giá thuê, đơn giá điện, nước (`đ/m³` hoặc `đ/tháng`), tiền dịch vụ (`0` = Miễn phí), số người ở tối đa, 8 tiện ích; nhập địa chỉ tự động gợi ý & ghim tọa độ chính xác trên bản đồ; tải tối thiểu **3 ảnh phòng thực tế**.
- **Quản lý danh sách phòng (CRUD):** Chỉnh sửa toàn bộ thông tin, giá, tiện ích và **định vị lại tọa độ bản đồ khi sửa địa chỉ**; chuyển đổi trạng thái còn trống (`ACTIVE`) / đã cho thuê (`RENTED`); xóa phòng.
- **Quản lý lịch hẹn xem phòng:** Xem danh sách sinh viên đặt lịch, xác nhận lịch hẹn, báo bận/hủy hoặc xác nhận sinh viên đã xem phòng (mở quyền đánh giá thật).
- **Gửi hồ sơ eKYC cấp tích xanh:** Khai báo họ tên, CCCD, SĐT, thêm nhiều địa chỉ cơ sở trọ (`+ Thêm cơ sở trọ`), tải ảnh CCCD mặt trước, mặt sau và giấy tờ chứng minh chủ trọ (sổ đỏ, hợp đồng ủy quyền...).

### 2.2.4. Chức năng của Khách vãng lai (Guest)
- Xem trang chủ (Phòng trọ nổi bật & bài Tìm bạn ở ghép mới nhất).
- Tìm kiếm phòng trên bản đồ, xem chi tiết phòng, dùng công cụ tính tổng chi phí, so sánh phòng và xem danh sách tìm bạn ở ghép (chỉ thấy huy hiệu đã xác minh hợp đồng, không thấy ảnh hợp đồng).
- Khi thực hiện các thao tác cần định danh (đặt lịch, báo cáo, đăng tin, đăng bài ở ghép), hệ thống tự động điều hướng đến trang Đăng nhập/Đăng ký.

## 2.3. Yêu cầu phi chức năng

| Loại yêu cầu | Mô tả chi tiết |
|---|---|
| **Hiệu năng** | Thời gian phản hồi các API tìm kiếm, tính toán chi phí `< 1–2 giây`; giao diện mượt mà trên trình duyệt phổ thông. |
| **Bảo mật** | Mật khẩu mã hóa một chiều bằng `bcryptjs` (salt rounds = 10); xác thực phiên bằng `JWT` (hết hạn sau 7 ngày); phân quyền chặt chẽ `RBAC` ở tầng API (`requireAuth`, `requireRole`); chặn tự đăng ký tài khoản `admin`; bảo mật tuyệt đối ảnh Hợp đồng thuê phòng của người thuê (không bao giờ trả ra API công khai). |
| **Khả dụng & Giao diện** | Thiết kế Responsive tương thích Desktop, Tablet và Mobile; bố cục hiện đại, font chữ tiếng Việt rõ ràng (`Be Vietnam Pro`, `Plus Jakarta Sans`). |
| **Toàn vẹn dữ liệu** | Sử dụng khóa ngoại (`FOREIGN KEY`) và `PRAGMA foreign_keys = ON` trong SQLite; dùng Transaction khi đồng bộ trạng thái eKYC từ `ekyc_requests` sang `users` và `rooms`. |
| **Khả năng mở rộng** | Kiến trúc tách lớp rõ ràng (Database Adapter, Services, Middlewares, Routes, Frontend API client); dễ dàng nâng cấp từ SQLite lên PostgreSQL/MySQL. |

*Bảng 2.1. Yêu cầu phi chức năng của hệ thống*

## 2.4. Product Backlog

| ID | User Story | Priority | Points | Sprint | Status |
|---|---|---|---|---|---|
| US01 | Là khách, tôi muốn đăng ký tài khoản (Người thuê hoặc Chủ trọ) để sử dụng đầy đủ chức năng | Must | 3 | 1 | Done |
| US02 | Là người dùng, tôi muốn đăng nhập và quản lý hồ sơ cá nhân / đổi mật khẩu | Must | 3 | 1 | Done |
| US03 | Là sinh viên, tôi muốn tìm phòng theo bán kính quanh 7 trường ĐH Đà Nẵng trên bản đồ | Must | 8 | 1 | Done |
| US04 | Là sinh viên, tôi muốn tính trước tổng chi phí điện, nước, dịch vụ và so sánh 2–3 phòng | Must | 5 | 2 | Done |
| US05 | Là chủ trọ, tôi muốn đăng tin (≥ 3 ảnh), tự động ghim bản đồ và sửa/xóa phòng | Must | 8 | 2 | Done |
| US06 | Là sinh viên, tôi muốn đặt lịch xem phòng và chỉ được đánh giá sau khi đã xem phòng thật | Must | 5 | 2 | Done |
| US07 | Là chủ trọ, tôi muốn gửi hồ sơ eKYC (CCCD 2 mặt, đa cơ sở, giấy tờ) để nhận tích xanh | Must | 5 | 3 | Done |
| US08 | Là người thuê, tôi muốn đăng bài tìm bạn ở ghép kèm Hợp đồng thuê bảo mật (tự động duyệt) | Must | 8 | 3 | Done |
| US09 | Là Admin, tôi muốn hậu kiểm tin gắn cờ (pHash/Blacklist), duyệt eKYC, quản lý user và xem hợp đồng ở ghép | Must | 8 | 3 | Done |

*Bảng 2.2. Product Backlog (trích – xem đầy đủ 22 User Stories tại Phụ lục A)*

## 2.5. Use Case Diagram

```mermaid
flowchart LR
    Guest([Khách vãng lai])
    Tenant([Người thuê / Sinh viên])
    Landlord([Chủ trọ])
    Admin([Quản trị viên])

    subgraph SmartTro["Hệ thống Trọ Thông Minh Đà Nẵng"]
        UC1["Tìm phòng theo bán kính ĐH & Bản đồ"]
        UC2["Xem chi tiết & Tính tổng chi phí"]
        UC3["So sánh 2-3 phòng trọ"]
        UC4["Đăng ký / Đăng nhập / Hồ sơ"]
        UC5["Đặt lịch xem phòng & Đánh giá thật"]
        UC6["Báo cáo tin vi phạm"]
        UC7["Đăng & Quản lý bài Tìm bạn ở ghép\n(Kèm Hợp đồng thuê bảo mật)"]
        UC8["Đăng tin & Sửa/Xóa phòng trọ\n(Kiểm duyệt pHash & Blacklist)"]
        UC9["Quản lý lịch hẹn xem phòng"]
        UC10["Gửi hồ sơ eKYC cấp tích xanh"]
        UC11["Hậu kiểm tin gắn cờ & Báo cáo vi phạm"]
        UC12["Duyệt eKYC & Hậu kiểm Hợp đồng ở ghép"]
        UC13["Quản lý Tài khoản & Bộ lọc Blacklist"]
    end

    Guest --> UC1
    Guest --> UC2
    Guest --> UC3
    Guest --> UC4

    Tenant --> UC1
    Tenant --> UC2
    Tenant --> UC3
    Tenant --> UC4
    Tenant --> UC5
    Tenant --> UC6
    Tenant --> UC7

    Landlord --> UC4
    Landlord --> UC8
    Landlord --> UC9
    Landlord --> UC10

    Admin --> UC4
    Admin --> UC11
    Admin --> UC12
    Admin --> UC13
```

*Hình 2.1. Use Case Diagram tổng quan hệ thống Trọ Thông Minh Đà Nẵng*

## 2.6. Đặc tả Use Case

### 2.6.1. Use Case: Đăng nhập (UC01)

| Thuộc tính | Nội dung |
|---|---|
| **Tên Use Case** | UC01 – Đăng nhập hệ thống |
| **Actor** | Người thuê (`tenant`), Chủ trọ (`landlord`), Quản trị viên (`admin`) |
| **Mô tả** | Xác thực danh tính người dùng bằng Email và Mật khẩu, cấp JWT token và điều hướng đúng phân hệ theo vai trò |
| **Tiền điều kiện** | Người dùng đã có tài khoản ở trạng thái `ACTIVE` trong bảng `users` |
| **Luồng chính** | 1. Người dùng truy cập `login.html`, nhập Email và Mật khẩu.<br>2. Frontend gửi `POST /api/auth/login`.<br>3. Backend kiểm tra Email, so sánh mật khẩu bằng `bcrypt.compareSync`, kiểm tra trạng thái tài khoản.<br>4. Backend tạo JWT token (hạn 7 ngày) và trả về thông tin người dùng.<br>5. Frontend lưu phiên vào `localStorage`, đồng bộ thanh menu theo vai trò và chuyển hướng (`admin/review.html`, `landlord/manage.html` hoặc `index.html`). |
| **Luồng ngoại lệ** | 3a. Sai Email hoặc Mật khẩu → Trả HTTP `401`, hiển thị thông báo lỗi.<br>3b. Tài khoản đang ở trạng thái `LOCKED` → Trả HTTP `403`, thông báo tài khoản đã bị Quản trị viên khóa. |
| **Hậu điều kiện** | Người dùng đăng nhập thành công và có quyền truy cập các chức năng theo vai trò. |

*Bảng 2.3. Đặc tả Use Case UC01 – Đăng nhập*

### 2.6.2. Use Case: Tìm kiếm phòng theo bán kính trường Đại học (UC02)

| Thuộc tính | Nội dung |
|---|---|
| **Tên Use Case** | UC02 – Tìm kiếm phòng trọ theo bán kính trường Đại học |
| **Actor** | Khách vãng lai, Người thuê |
| **Mô tả** | Lọc danh sách phòng trọ quanh một trong 7 trường Đại học tại Đà Nẵng kết hợp bản đồ tương tác |
| **Tiền điều kiện** | CSDL có danh mục trường Đại học (`universities`) và các phòng `ACTIVE` (`rooms`) |
| **Luồng chính** | 1. Người dùng chọn trường ĐH, bán kính (1–5 km), quận/huyện, khoảng giá, loại hình, tiện ích hoặc lọc chủ trọ xác thực.<br>2. Frontend gọi `GET /api/rooms` kèm tham số lọc.<br>3. Backend tính khoảng cách từ tọa độ `(lat, lng)` của từng phòng đến cổng trường bằng công thức **Haversine** và lọc theo điều kiện.<br>4. Frontend hiển thị danh sách thẻ phòng đồng bộ với các ghim và vòng tròn bán kính trên bản đồ Leaflet (Google Maps Tiếng Việt / Vệ tinh / OSM). |
| **Luồng ngoại lệ** | 3a. Không có phòng nào thỏa mãn bộ lọc → Hiển thị thông báo gợi ý mở rộng bán kính hoặc đặt lại bộ lọc. |
| **Hậu điều kiện** | Người dùng nắm được các phòng phù hợp kèm khoảng cách chính xác đến trường. |

*Bảng 2.4. Đặc tả Use Case UC02 – Tìm kiếm phòng theo bán kính*

### 2.6.3. Use Case: Tính toán & So sánh tổng chi phí thực tế (UC03)

| Thuộc tính | Nội dung |
|---|---|
| **Tên Use Case** | UC03 – Tính toán & So sánh tổng chi phí thực tế hàng tháng |
| **Actor** | Khách vãng lai, Người thuê |
| **Mô tả** | Ước tính tổng tiền thực trả hàng tháng và so sánh song song 2–3 phòng |
| **Tiền điều kiện** | Phòng có đầy đủ giá thuê, đơn giá điện, nước (`m³` hoặc `month`) và tiền dịch vụ |
| **Luồng chính** | 1. Tại `room-detail.html` hoặc `compare.html`, người dùng kéo thanh trượt mức tiêu thụ Điện (kWh), Nước (m³) và Số người ở.<br>2. Module `cost-calc.js` tính tức thì: `Tổng = Giá thuê + (kWh × Giá điện) + Tiền nước + Tiền dịch vụ` và chia đều theo số người ở.<br>3. Hệ thống tự động cảnh báo nếu điện `> 4.000đ/kWh`, nước `> 20.000đ/m³` hoặc nước trọn gói `> 200.000đ/tháng`.<br>4. Tại `compare.html`, phòng có tổng chi phí thấp nhất được gắn nhãn nổi bật **"🏆 Tổng chi phí tối ưu nhất"**. |
| **Luồng ngoại lệ** | 1a. Chưa lưu phòng nào vào danh sách so sánh → Hiển thị hướng dẫn quay lại trang Tìm phòng bấm `+ So sánh`. |
| **Hậu điều kiện** | Người thuê có cơ sở tài chính minh bạch để chọn phòng tối ưu. |

*Bảng 2.5. Đặc tả Use Case UC03 – Tính toán & So sánh tổng chi phí*

### 2.6.4. Use Case: Đăng tin phòng trọ & Kiểm duyệt tự động (UC04)

| Thuộc tính | Nội dung |
|---|---|
| **Tên Use Case** | UC04 – Đăng tin phòng trọ & Kiểm duyệt tự động |
| **Actor** | Chủ trọ |
| **Mô tả** | Chủ trọ tạo tin đăng phòng trọ mới, ghim vị trí bản đồ và đi qua bộ lọc kiểm duyệt tự động |
| **Tiền điều kiện** | Người dùng đã đăng nhập với vai trò `landlord` |
| **Luồng chính** | 1. Chủ trọ điền tiêu đề, loại hình (`Phòng trọ` / `Chung cư mini`), giá thuê, diện tích, địa chỉ (có gợi ý tự động qua `/api/geocode/suggest` và tự ghim bản đồ), đơn giá điện/nước/dịch vụ, số người ở tối đa, tiện ích và tải tối thiểu **3 ảnh thực tế**.<br>2. Frontend tải ảnh lên `/api/upload`, sau đó gửi `POST /api/rooms`.<br>3. Backend kiểm tra: SĐT có thuộc `blacklist_phones` không, nội dung có chứa từ khóa trong `blacklist_keywords` không, và đối sánh mã **pHash** ảnh với các phòng đang hoạt động để chống trùng ảnh (giá thuê để tự do, không áp ngưỡng cứng).<br>4. Nếu sạch → Lưu phòng với trạng thái `ACTIVE`, đồng bộ tích xanh theo `users.verified_ekyc`. |
| **Luồng ngoại lệ** | 1a. Chưa đủ 3 ảnh → Chặn gửi và yêu cầu bổ sung.<br>3a. Trùng ảnh (pHash) hoặc dính Blacklist → Lưu trạng thái `FLAGGED` (mã `FL-...`) chuyển sang hàng đợi Admin hậu kiểm. |
| **Hậu điều kiện** | Tin hợp lệ hiển thị ngay trên hệ thống; tin nghi vấn được giữ lại để Admin kiểm tra. |

*Bảng 2.6. Đặc tả Use Case UC04 – Đăng tin phòng trọ*

### 2.6.5. Use Case: Gửi hồ sơ eKYC cấp tích xanh Chủ trọ (UC05)

| Thuộc tính | Nội dung |
|---|---|
| **Tên Use Case** | UC05 – Gửi hồ sơ eKYC cấp tích xanh "Chủ Trọ Xác Thực" |
| **Actor** | Chủ trọ, Quản trị viên |
| **Mô tả** | Xác minh danh tính và quyền sở hữu/quản lý cơ sở trọ để gắn huy hiệu xác thực |
| **Tiền điều kiện** | Chủ trọ đã đăng nhập và vào `landlord/manage.html` |
| **Luồng chính** | 1. Chủ trọ nhập Họ tên, số CCCD 12 số, SĐT, 1 hoặc nhiều địa chỉ cơ sở trọ (`+ Thêm cơ sở trọ`), tải ảnh CCCD mặt trước, mặt sau và giấy tờ chứng minh chủ trọ (sổ đỏ, hợp đồng ủy quyền...).<br>2. Hệ thống gửi `POST /api/ekyc`, phân luồng kiểm tra tự động: hồ sơ đầy đủ hợp lệ có thể tự duyệt, hồ sơ vi phạm tự từ chối, hồ sơ cần kiểm tra kỹ chuyển `PENDING` sang Tab Admin.<br>3. Khi hồ sơ được `APPROVED`, hệ thống dùng Transaction cập nhật `users.verified_ekyc = 1` và đồng bộ `rooms.verified = 1` cho tất cả phòng của chủ trọ đó. |
| **Luồng ngoại lệ** | 2a. Số CCCD không đúng 12 chữ số hoặc SĐT thuộc Blacklist → Từ chối hồ sơ. |
| **Hậu điều kiện** | Tài khoản và toàn bộ phòng trọ của chủ trọ hiển thị huy hiệu xanh **Chủ trọ xác thực**. |

*Bảng 2.7. Đặc tả Use Case UC05 – Gửi hồ sơ eKYC*

### 2.6.6. Use Case: Đăng bài tìm bạn ở ghép xác thực Hợp đồng thuê (UC06)

| Thuộc tính | Nội dung |
|---|---|
| **Tên Use Case** | UC06 – Đăng bài tìm bạn ở ghép xác thực Hợp đồng thuê phòng |
| **Actor** | Người thuê phòng (`tenant`), Quản trị viên (`admin`) |
| **Mô tả** | Cho phép người đang thuê phòng đăng tin tìm bạn ở ghép có đính kèm ảnh Hợp đồng thuê bảo mật |
| **Tiền điều kiện** | Người dùng đã đăng nhập với vai trò `tenant` |
| **Luồng chính** | 1. Người thuê mở `roommates.html`, nhấn **+ Đăng bài tìm bạn ở ghép**.<br>2. Nhập thông tin phòng đang thuê, chi phí chia/người, số người hiện có/cần tìm, yêu cầu giới tính, trường ĐH gần nhất, ảnh phòng công khai và **bắt buộc tải ảnh Hợp đồng cho thuê phòng**.<br>3. Frontend upload ảnh qua `/api/upload` rồi gọi `POST /api/roommates`.<br>4. Backend kiểm tra bắt buộc có `rentalContractUrl` và quét `blacklist_keywords` / `blacklist_phones`. Nếu hợp lệ → **Tự động duyệt (`ACTIVE`)** và gắn `contractVerified = true`.<br>5. Bài đăng hiển thị công khai trên `roommates.html` và trang chủ với huy hiệu xanh **✓ Đã xác minh Hợp đồng thuê**; trường `rentalContractUrl` bị loại bỏ hoàn toàn ở mọi API công khai và **chỉ trả về tại `GET /api/admin/roommates` cho Admin**. |
| **Luồng ngoại lệ** | 2a. Không tải ảnh Hợp đồng → Backend trả HTTP `400`.<br>2b. Chủ trọ cố đăng bài ở ghép → Chặn cả ở Frontend lẫn Backend (`403`).<br>4a. Chứa từ khóa cấm / SĐT Blacklist → Gắn cờ `FLAGGED` chờ Admin duyệt. |
| **Hậu điều kiện** | Bài ở ghép được công khai an toàn, thông tin hợp đồng của người thuê được bảo mật tuyệt đối. |

*Bảng 2.8. Đặc tả Use Case UC06 – Đăng bài tìm bạn ở ghép*

### 2.6.7. Use Case: Đặt lịch xem phòng & Đánh giá thật (UC07)

| Thuộc tính | Nội dung |
|---|---|
| **Tên Use Case** | UC07 – Đặt lịch xem phòng & Đánh giá thật |
| **Actor** | Người thuê (`tenant`), Chủ trọ (`landlord`) |
| **Mô tả** | Đảm bảo chỉ sinh viên đã thực tế đi xem phòng mới được gửi đánh giá sao và bình luận |
| **Tiền điều kiện** | Phòng ở trạng thái `ACTIVE`, người thuê đã đăng nhập |
| **Luồng chính** | 1. Người thuê chọn ngày, khung giờ và gửi lịch hẹn tại `room-detail.html` (`POST /api/bookings`).<br>2. Chủ trọ vào `landlord/manage.html` xác nhận lịch (`Đã xác nhận`) và sau khi khách đến xem xong bấm **Xác nhận SV đã xem phòng** (`Đã hoàn thành`).<br>3. Tại `tenant/my-bookings.html`, nút **⭐ Gửi đánh giá thật** tự động mở khóa cho lịch hẹn đã hoàn thành.<br>4. Sinh viên gửi số sao (1–5) và nhận xét (`POST /api/reviews`); hệ thống đánh dấu `reviewed = 1` để tránh đánh giá trùng lặp. |
| **Luồng ngoại lệ** | 3a. Lịch hẹn chưa ở trạng thái `Đã hoàn thành` → Hệ thống không cho phép gửi đánh giá. |
| **Hậu điều kiện** | Đánh giá có nhãn xác thực hiển thị công khai tại trang chi tiết phòng. |

*Bảng 2.9. Đặc tả Use Case UC07 – Đặt lịch & Đánh giá thật*

---

# CHƯƠNG 3: THIẾT KẾ HỆ THỐNG

## 3.1. Kiến trúc hệ thống

Hệ thống **Trọ Thông Minh Đà Nẵng** được thiết kế theo kiến trúc **Client–Server (3 tầng: Presentation – Application/API – Data)**, trong đó Backend Node.js/Express vừa phục vụ các tệp tĩnh Frontend vừa cung cấp hệ thống **RESTful API** chuẩn hóa giao tiếp bằng JSON và JWT.

```mermaid
flowchart TB
    subgraph Client["Tầng Giao diện (Frontend - Browser)"]
        UI["HTML5 / CSS3 / Bootstrap 4\nVanilla JavaScript"]
        MapUI["Leaflet.js\nGoogle Maps Tiles / Vệ tinh / OSM"]
        CalcUI["Cost Calculator & Compare\n(js/cost-calc.js)"]
        ApiClient["API Client & Auth Manager\n(js/api.js, js/auth.js)"]
    end

    subgraph Server["Tầng Ứng dụng (Backend - Node.js + Express)"]
        Static["Express Static Server\n(/frontend, /uploads)"]
        Swagger["Swagger UI\n(/api-docs)"]
        AuthMW["Auth & RBAC Middleware\n(JWT + requireRole)"]
        UploadMW["Multer Upload Handler"]
        Routes["RESTful API Router\n(src/routes/apiRoutes.js)"]
        GeoMod["Services: Haversine, pHash,\nBlacklist, eKYC Triage"]
    end

    subgraph Data["Tầng Dữ liệu & Dịch vụ ngoài"]
        SQLite[("SQLite Database\nstorage/smarttro.db\n(10 bảng quan hệ)")]
        Uploads[("Local Storage\nbackend/uploads/")]
        GeoExt["Photon & Nominatim API\n(Geocoding Autocomplete)"]
    end

    UI --> ApiClient
    MapUI --> UI
    CalcUI --> UI
    ApiClient -- "HTTP/JSON + Bearer JWT" --> AuthMW
    AuthMW --> Routes
    Routes --> UploadMW
    Routes --> GeoMod
    UploadMW --> Uploads
    Routes --> SQLite
    Routes -- "Proxy Autocomplete" --> GeoExt
    Server --> Static
    Server --> Swagger
```

*Hình 3.1. Sơ đồ kiến trúc hệ thống Trọ Thông Minh Đà Nẵng*

## 3.2. Technology Stack

| Layer | Công nghệ | Phiên bản | Lý do lựa chọn |
|---|---|---|---|
| **Frontend** | HTML5, CSS3, Vanilla JS | ES6+ | Nhẹ, tốc độ tải nhanh, không phụ thuộc bundler phức tạp, dễ triển khai trực tiếp từ Express |
| | Bootstrap & jQuery | 4.x / 3.4.1 | Hệ thống lưới Responsive, Modal, Tab, Form chuẩn và tương thích tốt với giao diện PropTech |
| | Leaflet.js + Google Maps Tiles | 1.9.4 | Bản đồ tương tác mượt, hỗ trợ chuyển đổi bản đồ Tiếng Việt / Vệ tinh / OpenStreetMap, vẽ vòng tròn bán kính |
| **Backend** | Node.js | v24.x | Môi trường thực thi JavaScript hiệu năng cao, tích hợp sẵn module `node:sqlite` |
| | Express.js | 4.21.2 | Framework REST API gọn nhẹ, linh hoạt cho middleware phân quyền và routing |
| | Multer | 1.4.5 | Xử lý tải nhiều ảnh phòng, ảnh CCCD 2 mặt, giấy tờ PDF và ảnh hợp đồng thuê phòng |
| | Swagger UI Express | 5.0.1 | Tự động hiển thị và kiểm thử tài liệu OpenAPI trực quan tại `/api-docs` |
| **Database** | SQLite (`node:sqlite`) | Built-in | CSDL quan hệ chuẩn SQL, không cần cài dịch vụ ngoài, hỗ trợ Transaction và khóa ngoại, dễ chuyển sang PostgreSQL |
| **Bảo mật** | `jsonwebtoken` & `bcryptjs` | 9.0.2 / 2.4.3 | Xác thực Stateless JWT, băm mật khẩu an toàn, phân quyền RBAC theo vai trò |
| **Công cụ** | Git, GitHub, VS Code | Mới nhất | Quản lý mã nguồn, phân nhánh phát triển và cộng tác |

*Bảng 3.1. Technology Stack của hệ thống*

## 3.3. Thiết kế Database (ERD)

Cơ sở dữ liệu SQLite (`backend/storage/smarttro.db`) gồm **10 bảng quan hệ** được chuẩn hóa: `users`, `universities`, `rooms`, `bookings`, `reviews`, `violation_reports`, `ekyc_requests`, `roommate_posts`, `blacklist_phones` và `blacklist_keywords`.

```mermaid
erDiagram
    users ||--o{ rooms : "landlord_id"
    users ||--o{ bookings : "tenant_id"
    users ||--o{ reviews : "user_id"
    users ||--o{ ekyc_requests : "landlord_id"
    users ||--o{ roommate_posts : "tenant_id"
    rooms ||--o{ bookings : "room_id"
    rooms ||--o{ reviews : "room_id"
    rooms ||--o{ violation_reports : "room_id"
    bookings ||--o| reviews : "booking_id"

    users {
        INTEGER id PK
        TEXT name
        TEXT email UK
        TEXT phone
        TEXT password_hash
        TEXT role
        INTEGER verified_ekyc
        TEXT status
        TEXT created_at
    }

    universities {
        TEXT id PK
        TEXT name
        TEXT short_name
        TEXT address
        TEXT district
        REAL lat
        REAL lng
    }

    rooms {
        INTEGER id PK
        TEXT code UK
        TEXT title
        TEXT address
        TEXT district
        INTEGER price
        REAL area
        INTEGER max_occupants
        TEXT type
        REAL lat
        REAL lng
        TEXT image
        TEXT image_phash
        TEXT images_json
        TEXT amenities_json
        INTEGER verified
        INTEGER landlord_id FK
        INTEGER elec_price
        INTEGER water_price
        TEXT water_unit
        INTEGER trash_price
        TEXT status
        TEXT created_at
    }

    bookings {
        TEXT id PK
        INTEGER room_id FK
        INTEGER tenant_id FK
        TEXT tenant_name
        TEXT phone
        TEXT date
        TEXT time
        TEXT status
        INTEGER reviewed
        TEXT created_at
    }

    reviews {
        TEXT id PK
        INTEGER room_id FK
        TEXT booking_id FK
        INTEGER user_id FK
        TEXT user_name
        INTEGER rating
        TEXT comment
        INTEGER verified_booking
        TEXT created_at
    }

    violation_reports {
        TEXT id PK
        INTEGER room_id FK
        TEXT reporter_name
        TEXT reporter_phone
        TEXT reason
        TEXT detail
        TEXT status
        TEXT created_at
    }

    ekyc_requests {
        TEXT id PK
        INTEGER landlord_id FK
        TEXT landlord_name
        TEXT phone
        TEXT cccd_number
        TEXT address
        TEXT property_doc
        TEXT cccd_image_url
        TEXT cccd_back_image_url
        TEXT ownership_doc_url
        TEXT status
        TEXT submitted_at
    }

    roommate_posts {
        INTEGER id PK
        INTEGER tenant_id FK
        TEXT tenant_name
        TEXT phone
        TEXT title
        TEXT address
        TEXT district
        INTEGER monthly_share
        INTEGER current_occupants
        INTEGER need_count
        TEXT gender_pref
        TEXT university_name
        TEXT room_image_url
        TEXT rental_contract_url
        INTEGER contract_verified
        TEXT status
        TEXT created_at
    }

    blacklist_phones {
        INTEGER id PK
        TEXT phone UK
        TEXT reason
        TEXT created_at
    }

    blacklist_keywords {
        INTEGER id PK
        TEXT keyword UK
        TEXT category
        TEXT created_at
    }
```

*Hình 3.2. ERD – Sơ đồ thực thể quan hệ cơ sở dữ liệu*

## 3.4. Mô tả các bảng dữ liệu

### 3.4.1. Bảng `users` (Người dùng hệ thống)

| Trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | INTEGER | PK, AUTOINCREMENT | Mã định danh người dùng |
| `name` | TEXT | NOT NULL | Họ và tên |
| `email` | TEXT | NOT NULL, UNIQUE | Email đăng nhập |
| `phone` | TEXT | DEFAULT `''` | Số điện thoại liên hệ |
| `password_hash` | TEXT | NOT NULL | Mật khẩu đã mã hóa bằng bcrypt |
| `role` | TEXT | CHECK (`tenant`, `landlord`, `admin`) | Vai trò phân quyền RBAC |
| `verified_ekyc` | INTEGER | DEFAULT `0` | Trạng thái tích xanh chủ trọ (`1`: đã duyệt) |
| `status` | TEXT | CHECK (`ACTIVE`, `LOCKED`) | Trạng thái hoạt động tài khoản |
| `created_at` | TEXT | NOT NULL | Thời điểm tạo tài khoản |

*Bảng 3.2. Cấu trúc bảng `users`*

### 3.4.2. Bảng `universities` (Danh mục 7 trường Đại học Đà Nẵng)

| Trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | TEXT | PK | Mã trường (VD: `uni-ktdn`, `uni-bk`, `uni-sp`, `uni-kt`, `uni-dtu`, `uni-nn`, `uni-vku`) |
| `name` | TEXT | NOT NULL | Tên đầy đủ của trường |
| `short_name` | TEXT | NOT NULL | Tên viết tắt |
| `address` | TEXT | NOT NULL | Địa chỉ cổng chính |
| `district` | TEXT | NOT NULL | Quận/Huyện |
| `lat`, `lng` | REAL | NOT NULL | Tọa độ GPS làm tâm tính bán kính Haversine |

*Bảng 3.3. Cấu trúc bảng `universities`*

### 3.4.3. Bảng `rooms` (Phòng trọ & Thông số kiểm duyệt)

| Trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | INTEGER | PK, AUTOINCREMENT | Mã phòng |
| `code` | TEXT | UNIQUE | Mã tin nội bộ (tin gắn cờ có tiền tố `FL-`) |
| `title`, `address`, `district` | TEXT | NOT NULL | Tiêu đề, địa chỉ chi tiết và quận/huyện |
| `price`, `area`, `max_occupants` | INTEGER / REAL | NOT NULL | Giá thuê/tháng, diện tích (`m²`), số người ở tối đa |
| `type` | TEXT | NOT NULL | Loại hình (`Phòng trọ`, `Chung cư mini`) |
| `lat`, `lng` | REAL | NOT NULL | Tọa độ ghim trên bản đồ |
| `image`, `images_json`, `image_phash` | TEXT | NOT NULL | Ảnh bìa, mảng JSON các ảnh (≥ 3 ảnh) và mã băm pHash chống trùng |
| `amenities_json` | TEXT | NOT NULL | Mảng JSON 8 tiện ích phòng |
| `elec_price`, `water_price`, `water_unit`, `trash_price` | INTEGER / TEXT | NOT NULL | Đơn giá điện (`đ/kWh`), nước (`m3` hoặc `month`), tiền dịch vụ (`0` = Miễn phí) |
| `verified`, `trust_score`, `status` | INTEGER / TEXT | NOT NULL | Huy hiệu xác thực, điểm tin cậy, trạng thái (`ACTIVE`, `RENTED`, `FLAGGED`, `SUSPENDED`, `REJECTED`) |
| `landlord_id` | INTEGER | FK → `users(id)` | Mã chủ trọ sở hữu phòng |
| `reasons_json`, `checks_json` | TEXT | DEFAULT | Lý do gắn cờ và chi tiết hậu kiểm tự động |

*Bảng 3.4. Cấu trúc bảng `rooms`*

### 3.4.4. Bảng `bookings` & `reviews` (Đặt lịch xem phòng & Đánh giá thật)

| Bảng | Các trường chính | Mô tả |
|---|---|---|
| `bookings` | `id` (PK), `room_id` (FK), `tenant_id`, `tenant_name`, `phone`, `date`, `time`, `note`, `status`, `reviewed`, `review_id`, `created_at` | Lưu lịch hẹn xem phòng giữa sinh viên và chủ trọ; chỉ khi `status = 'Đã hoàn thành'` mới mở khóa đánh giá |
| `reviews` | `id` (PK), `room_id` (FK), `booking_id`, `user_id`, `user_name`, `rating` (1–5), `comment`, `verified_booking`, `created_at` | Lưu đánh giá thật của sinh viên đã xem phòng thực tế |

*Bảng 3.5. Cấu trúc bảng `bookings` và `reviews`*

### 3.4.5. Bảng `ekyc_requests` & `violation_reports`

| Bảng | Các trường chính | Mô tả |
|---|---|---|
| `ekyc_requests` | `id` (PK), `landlord_id`, `landlord_name`, `phone`, `cccd_number`, `address`, `property_doc`, `cccd_image_url`, `cccd_back_image_url`, `ownership_doc_url`, `status`, `submitted_at` | Lưu hồ sơ xác thực Chủ trọ (hỗ trợ nhiều địa chỉ cơ sở trọ, ảnh CCCD 2 mặt và giấy tờ sở hữu) |
| `violation_reports` | `id` (PK), `room_id` (FK), `room_title`, `reporter_name`, `reporter_phone`, `reason`, `detail`, `status`, `created_at` | Lưu báo cáo tin sai giá/lừa đảo do sinh viên gửi về Admin |

*Bảng 3.6. Cấu trúc bảng `ekyc_requests` và `violation_reports`*

### 3.4.6. Bảng `roommate_posts` (Tìm bạn ở ghép xác thực Hợp đồng thuê)

| Trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | INTEGER | PK, AUTOINCREMENT | Mã bài ở ghép |
| `tenant_id` | INTEGER | FK → `users(id)` | Mã người thuê đăng bài |
| `tenant_name`, `phone` | TEXT | NOT NULL | Tên và SĐT/Zalo liên hệ |
| `title`, `address`, `district` | TEXT | NOT NULL | Tiêu đề, địa chỉ phòng đang thuê và quận/huyện |
| `monthly_share`, `current_occupants`, `need_count` | INTEGER | NOT NULL | Chi phí chia/người/tháng, số người đang ở và số bạn cần tìm |
| `gender_pref`, `university_name`, `description` | TEXT | DEFAULT | Yêu cầu giới tính, trường ĐH gần nhất, mô tả lối sống |
| `room_image_url` | TEXT | DEFAULT | Ảnh phòng thực tế hiển thị công khai |
| `rental_contract_url` | TEXT | NOT NULL | **Ảnh Hợp đồng thuê phòng bảo mật (chỉ Admin có quyền xem)** |
| `contract_verified`, `status`, `moderation_note` | INTEGER / TEXT | NOT NULL | Trạng thái xác minh hợp đồng, `ACTIVE` / `FOUND` / `FLAGGED` / `REJECTED` |

*Bảng 3.7. Cấu trúc bảng `roommate_posts`*

### 3.4.7. Bảng `blacklist_phones` & `blacklist_keywords`

| Bảng | Các trường chính | Mô tả |
|---|---|---|
| `blacklist_phones` | `id` (PK), `phone` (UNIQUE), `reason`, `created_at` | Danh sách đen số điện thoại lừa đảo/môi giới vi phạm |
| `blacklist_keywords` | `id` (PK), `keyword` (UNIQUE), `category`, `created_at` | Danh sách từ khóa spam/lừa đảo cọc dùng quét tự động tin phòng & tin ở ghép |

*Bảng 3.8. Cấu trúc bảng `blacklist_phones` và `blacklist_keywords`*

## 3.5. Thiết kế API

Hệ thống cung cấp hơn 40 RESTful API endpoints chuẩn hóa (xem đầy đủ tại **Phụ lục C** và **Swagger UI** tại `http://localhost:3000/api-docs`):

| Method | Endpoint | Mô tả | Phân quyền |
|---|---|---|---|
| `POST` | `/api/auth/register` | Đăng ký tài khoản (`tenant` hoặc `landlord`) | Public |
| `POST` | `/api/auth/login` | Đăng nhập & nhận JWT token | Public |
| `GET / PUT` | `/api/auth/me`, `/api/auth/profile` | Xem & cập nhật hồ sơ cá nhân, đổi mật khẩu | Auth |
| `GET` | `/api/geocode/suggest` | Proxy gợi ý địa chỉ Đà Nẵng (Photon + Nominatim) | Public |
| `POST` | `/api/upload` | Tải ảnh phòng, ảnh CCCD, giấy tờ PDF, ảnh hợp đồng | Public / Auth |
| `GET` | `/api/rooms` | Tìm kiếm & lọc phòng theo bán kính Haversine quanh trường | Public |
| `POST / PUT / DELETE` | `/api/rooms`, `/api/rooms/:id` | Đăng tin (kèm kiểm duyệt pHash/Blacklist), sửa, xóa phòng | Landlord / Admin |
| `GET / POST / PATCH` | `/api/bookings`, `/api/bookings/:id/status` | Đặt lịch xem phòng và cập nhật tiến độ hẹn | Tenant / Landlord |
| `GET / POST` | `/api/reviews` | Xem & gửi đánh giá thật sau khi hoàn thành lịch hẹn | Public / Tenant |
| `GET / POST` | `/api/ekyc` | Gửi hồ sơ eKYC 2 mặt CCCD & xem lịch sử xác thực | Landlord / Admin |
| `GET / POST / PATCH / DELETE` | `/api/roommates*` | Xem danh sách ở ghép (ẩn hợp đồng), đăng bài, đổi trạng thái | Public / Tenant |
| `GET` | `/api/admin/roommates` | Admin xem toàn bộ bài ở ghép **kèm ảnh Hợp đồng bảo mật** | **Admin only** |
| `GET / PATCH` | `/api/admin/moderation`, `/api/admin/ekyc/:id` | Hậu kiểm tin gắn cờ, duyệt eKYC đồng bộ tích xanh | **Admin only** |
| `GET / POST / DELETE` | `/api/users*`, `/api/admin/blacklist/*` | Quản lý tài khoản & bộ lọc Blacklist SĐT/từ khóa | **Admin only** |

*Bảng 3.12. Danh sách API endpoints chính*

## 3.6. Giao diện hệ thống

> *Ghi chú: Sinh viên chụp ảnh màn hình thực tế từ `http://localhost:3000` và chèn vào các vị trí tương ứng dưới đây trước khi in/nộp báo cáo.*

- **3.6.1. Màn hình Đăng nhập & Đăng ký (`login.html`, `register.html`):** `[Chèn Hình 3.3 – Màn hình đăng nhập/đăng ký]`
- **3.6.2. Màn hình Trang chủ & Tìm phòng trên bản đồ (`index.html`, `search.html`):** `[Chèn Hình 3.4 – Trang chủ & Bản đồ tìm kiếm bán kính]`
- **3.6.3. Màn hình Chi tiết phòng & Công cụ tính tổng chi phí (`room-detail.html`):** `[Chèn Hình 3.5 – Chi tiết phòng & Bảng tính tổng chi phí]`
- **3.6.4. Màn hình So sánh 2–3 phòng trọ (`compare.html`):** `[Chèn Hình 3.6 – So sánh tổng chi phí thực tế]`
- **3.6.5. Màn hình Đăng tin, Quản lý phòng & Hồ sơ eKYC Chủ trọ (`landlord/post-room.html`, `landlord/manage.html`):** `[Chèn Hình 3.7 – Phân hệ Chủ trọ]`
- **3.6.6. Màn hình Tìm bạn ở ghép xác thực Hợp đồng (`roommates.html`):** `[Chèn Hình 3.8 – Trang Tìm bạn ở ghép]`
- **3.6.7. Màn hình Trung tâm Quản trị & Hậu kiểm Admin (`admin/review.html`):** `[Chèn Hình 3.9 – Trung tâm Quản trị Admin 6 Tab]`

## 3.7. Sơ đồ tuần tự (Sequence Diagrams)

### 3.7.1. Sequence Diagram: Đăng nhập & Phân quyền JWT

```mermaid
sequenceDiagram
    actor User as Người dùng
    participant FE as Frontend (login.html)
    participant API as Express API (/api/auth/login)
    participant DB as SQLite (users)

    User->>FE: Nhập Email & Mật khẩu
    FE->>API: POST /api/auth/login
    API->>DB: SELECT * FROM users WHERE LOWER(email) = ?
    DB-->>API: Bản ghi user
    API->>API: bcrypt.compareSync(password, password_hash)
    alt Thông tin hợp lệ & status = ACTIVE
        API->>API: Ký JWT Token (hạn 7 ngày)
        API-->>FE: 200 OK { token, user }
        FE->>FE: Lưu token & user vào localStorage
        FE-->>User: Điều hướng theo role (Admin / Landlord / Tenant)
    else Sai mật khẩu hoặc tài khoản bị LOCKED
        API-->>FE: 401 Unauthorized / 403 Forbidden
        FE-->>User: Hiển thị thông báo lỗi
    end
```

*Hình 3.10. Sequence Diagram – Đăng nhập & Phân quyền JWT*

### 3.7.2. Sequence Diagram: Đăng tin phòng trọ & Kiểm duyệt tự động

```mermaid
sequenceDiagram
    actor Landlord as Chủ trọ
    participant FE as post-room.html
    participant API as Express API
    participant Mod as geoAndModeration.js
    participant DB as SQLite

    Landlord->>FE: Nhập thông tin, chọn gợi ý địa chỉ & ≥ 3 ảnh
    FE->>API: GET /api/geocode/suggest?q=...
    API-->>FE: Tọa độ (lat, lng) & ghim bản đồ
    Landlord->>FE: Nhấn "Đăng tin phòng trọ"
    FE->>API: POST /api/upload (Upload ảnh thực tế)
    API-->>FE: Danh sách URL ảnh (/uploads/...)
    FE->>API: POST /api/rooms (Bearer JWT + Dữ liệu phòng)
    API->>DB: Kiểm tra blacklist_phones & blacklist_keywords
    API->>Mod: Tính pHash & đối sánh ảnh phòng đang ACTIVE
    alt Không vi phạm Blacklist & không trùng ảnh
        API->>DB: INSERT rooms (status='ACTIVE', verified=user.verified_ekyc)
        API-->>FE: 201 Created (Hiển thị ngay)
    else Dính Blacklist hoặc trùng ảnh pHash
        API->>DB: INSERT rooms (code='FL-...', status='FLAGGED')
        API-->>FE: 201 Created (Chuyển Admin hậu kiểm)
    end
```

*Hình 3.11. Sequence Diagram – Đăng tin phòng trọ & Kiểm duyệt tự động*

### 3.7.3. Sequence Diagram: Đăng bài ở ghép & Bảo mật ảnh Hợp đồng thuê

```mermaid
sequenceDiagram
    actor Tenant as Người thuê phòng
    actor Admin as Quản trị viên
    participant FE as roommates.html
    participant API as Express API
    participant DB as SQLite (roommate_posts)

    Tenant->>FE: Điền tin ở ghép + Ảnh phòng + Ảnh Hợp đồng thuê (bắt buộc)
    FE->>API: POST /api/upload (Tải ảnh phòng & ảnh Hợp đồng)
    API-->>FE: roomImageUrl & rentalContractUrl
    FE->>API: POST /api/roommates (Bearer JWT Tenant)
    API->>DB: Quét blacklist_keywords & blacklist_phones
    API->>DB: INSERT roommate_posts (status='ACTIVE', contract_verified=1)
    API-->>FE: 201 Created (KHÔNG trả rentalContractUrl)
    FE-->>Tenant: Tự động duyệt & hiển thị huy hiệu "✓ Đã xác minh Hợp đồng"

    Note over API,DB: Khi khách/người thuê xem GET /api/roommates -> ẨN rentalContractUrl
    Admin->>API: GET /api/admin/roommates (Bearer JWT Admin)
    API->>DB: SELECT * FROM roommate_posts
    API-->>Admin: 200 OK (Trả đầy đủ rentalContractUrl để hậu kiểm)
```

*Hình 3.12. Sequence Diagram – Đăng bài ở ghép & Bảo mật ảnh Hợp đồng*

### 3.7.4. Sequence Diagram: Đặt lịch xem phòng & Đánh giá thật

```mermaid
sequenceDiagram
    actor Tenant as Sinh viên
    actor Landlord as Chủ trọ
    participant API as Express API
    participant DB as SQLite (bookings, reviews)

    Tenant->>API: POST /api/bookings (Ngày, giờ xem phòng)
    API->>DB: INSERT bookings (status='Chờ xác nhận')
    API-->>Tenant: 201 Created
    Landlord->>API: PATCH /api/bookings/:id/status ("Đã xác nhận")
    API->>DB: UPDATE bookings SET status='Đã xác nhận'
    Landlord->>API: PATCH /api/bookings/:id/status ("Đã hoàn thành")
    API->>DB: UPDATE bookings SET status='Đã hoàn thành'
    Tenant->>API: POST /api/reviews (bookingId, rating, comment)
    API->>DB: Kiểm tra booking status = 'Đã hoàn thành' & reviewed = 0
    API->>DB: INSERT reviews & UPDATE bookings SET reviewed = 1
    API-->>Tenant: 201 Created (Hiển thị đánh giá thật trên chi tiết phòng)
```

*Hình 3.13. Sequence Diagram – Đặt lịch xem phòng & Đánh giá thật*

---

# CHƯƠNG 4: TRIỂN KHAI VÀ KIỂM THỬ

## 4.1. Môi trường phát triển

| Thành phần | Thông tin chi tiết |
|---|---|
| **Hệ điều hành** | Windows 11 (64-bit) |
| **IDE / Trình soạn thảo** | Visual Studio Code |
| **Runtime Backend** | Node.js v24.x (tích hợp sẵn `node:sqlite`) |
| **Cơ sở dữ liệu** | SQLite (`D:\Web\backend\storage\smarttro.db`) |
| **Quản lý mã nguồn** | Git 2.x & GitHub |
| **Trình duyệt kiểm thử** | Google Chrome, Microsoft Edge (Desktop & Mobile DevTools) |

*Bảng 4.1. Môi trường phát triển*

## 4.2. Cấu trúc source code

```text
Web/
├── backend/
│   ├── package.json                  # Khai báo dependencies & scripts (start, seed)
│   ├── storage/
│   │   └── smarttro.db               # File cơ sở dữ liệu SQLite
│   ├── uploads/                      # Thư mục lưu ảnh phòng, CCCD, giấy tờ, hợp đồng
│   └── src/
│       ├── server.js                 # Điểm khởi chạy Express, static files & Swagger UI
│       ├── db/
│       │   ├── database.js           # SQLite adapter (queryOne, queryAll, execute, transaction)
│       │   ├── schema.sql            # Khởi tạo 10 bảng quan hệ & index
│       │   └── seed.js               # Khởi tạo dữ liệu sạch (Admin, 7 trường ĐH, từ khóa cấm)
│       ├── middleware/
│       │   └── auth.js               # JWT signToken, requireAuth, optionalAuth, requireRole
│       ├── services/
│       │   └── geoAndModeration.js   # Thuật toán Haversine, đối sánh pHash, hậu kiểm
│       ├── routes/
│       │   └── apiRoutes.js          # Toàn bộ REST API endpoints (12 phân hệ)
│       └── docs/
│           └── openapi.js            # Cấu hình đặc tả OpenAPI 3.0 cho Swagger UI
└── frontend/
    ├── index.html                    # Trang chủ (Tìm nhanh, Phòng nổi bật, Tìm bạn ở ghép)
    ├── search.html                   # Tìm phòng theo bán kính ĐH & bản đồ Leaflet
    ├── room-detail.html              # Chi tiết phòng, tính tổng chi phí, đặt lịch, đánh giá
    ├── compare.html                  # So sánh tổng chi phí 2-3 phòng trọ
    ├── roommates.html                # Tìm bạn ở ghép & đăng bài xác thực Hợp đồng thuê
    ├── login.html / register.html    # Đăng nhập & Đăng ký tài khoản
    ├── profile.html                  # Hồ sơ cá nhân & đổi mật khẩu
    ├── tenant/my-bookings.html       # Quản lý lịch hẹn & gửi đánh giá thật (Người thuê)
    ├── landlord/
    │   ├── post-room.html            # Đăng tin phòng trọ mới (≥ 3 ảnh, tự ghim bản đồ)
    │   └── manage.html               # Quản lý phòng, sửa tọa độ/giá, lịch hẹn & eKYC Chủ trọ
    ├── admin/review.html             # Trung tâm Quản trị & Hậu kiểm Admin (6 Tab)
    ├── css/                          # bootstrap.css, style.css, responsive.css, custom.css
    ├── js/                           # api.js, auth.js, map.js, cost-calc.js, custom.js
    └── images/                       # Logo SVG & tài nguyên giao diện
```

## 4.3. Hướng dẫn cài đặt

**Yêu cầu hệ thống:**
- Node.js phiên bản `>= 22.5` (khuyến nghị Node.js `v24.x` để hỗ trợ sẵn `node:sqlite`).
- Git.

**Các bước cài đặt và chạy dự án:**

```bash
# 1. Clone mã nguồn từ GitHub
git clone https://github.com/khanh-dau-edu/webtimphongtro.git
cd webtimphongtro/backend

# 2. Cài đặt các thư viện cần thiết
npm install

# 3. (Tùy chọn lần đầu) Khởi tạo CSDL sạch gồm tài khoản Admin & 7 trường ĐH Đà Nẵng
npm run seed

# 4. Khởi chạy server (phục vụ cả Frontend + Backend API + Swagger UI)
npm start
```

Sau khi khởi chạy thành công:
- **Ứng dụng Web:** `http://localhost:3000`
- **Tài liệu Swagger API:** `http://localhost:3000/api-docs`

## 4.4. Sprint Review

### 4.4.1. Sprint 1 Review (Tuần 4 – 6)
**Mục tiêu:** Thiết lập Backend Express + SQLite, xác thực JWT/RBAC, danh mục 7 trường ĐH Đà Nẵng, tìm phòng theo bán kính Haversine và bản đồ Leaflet.

| User Story | Trạng thái | Ghi chú |
|---|---|---|
| US01 – Đăng ký tài khoản (Người thuê / Chủ trọ) | ✅ Done | Chặn tự đăng ký Admin ở tầng API |
| US02 – Đăng nhập JWT & Hồ sơ cá nhân | ✅ Done | Phân luồng menu tự động theo vai trò |
| US03 – Tìm phòng theo bán kính 7 trường ĐH Đà Nẵng | ✅ Done | Tính khoảng cách Haversine + Bản đồ Google Maps Tiếng Việt / Vệ tinh / OSM |
| US04 – Gợi ý địa chỉ tự động Đà Nẵng | ✅ Done | Xây dựng proxy `/api/geocode/suggest` (Photon + Nominatim) |

*Bảng 4.2. Kết quả Sprint 1 Review*

### 4.4.2. Sprint 2 Review (Tuần 7 – 9)
**Mục tiêu:** Hoàn thiện công cụ tính tổng chi phí, so sánh phòng, đặt lịch – đánh giá thật và phân hệ đăng/sửa phòng cho Chủ trọ.

| User Story | Trạng thái | Ghi chú |
|---|---|---|
| US05 – Tính tổng chi phí thực tế & Cảnh báo giá cao | ✅ Done | Hỗ trợ nước theo `m³` hoặc trọn gói/tháng, tiền dịch vụ `0` = Miễn phí |
| US06 – So sánh 2–3 phòng trọ | ✅ Done | Tự động gắn nhãn phòng có tổng chi phí tối ưu nhất |
| US07 – Đăng tin (≥ 3 ảnh) & Sửa thông tin/vị trí phòng | ✅ Done | Đồng bộ đầy đủ 8 tiện ích & tự động ghim lại bản đồ khi sửa địa chỉ |
| US08 – Đặt lịch xem phòng & Đánh giá thật | ✅ Done | Mở khóa đánh giá khi lịch hẹn hoàn thành |

*Bảng 4.3. Kết quả Sprint 2 Review*

### 4.4.3. Sprint 3 Review (Tuần 10 – 12)
**Mục tiêu:** Hoàn thiện kiểm duyệt tự động, eKYC Chủ trọ, Tìm bạn ở ghép bảo mật hợp đồng, Trung tâm Admin 6 Tab và rà soát bảo mật toàn diện.

| User Story | Trạng thái | Ghi chú |
|---|---|---|
| US09 – Kiểm duyệt tự động pHash & Blacklist | ✅ Done | Phát hiện trùng ảnh, SĐT đen & từ khóa lừa đảo cọc |
| US10 – Hồ sơ eKYC Chủ trọ (CCCD 2 mặt, đa cơ sở) | ✅ Done | Tự động đồng bộ tích xanh cho mọi phòng của chủ trọ |
| US11 – Tìm bạn ở ghép xác thực Hợp đồng thuê | ✅ Done | Tự động duyệt; bảo mật tuyệt đối ảnh hợp đồng chỉ Admin thấy |
| US12 – Trung tâm Quản trị Admin 6 Tab & Bảo mật RBAC | ✅ Done | Khóa chặt toàn bộ API quản trị bằng `requireRole(["admin"])` |

*Bảng 4.4. Kết quả Sprint 3 Review*

## 4.5. Kiểm thử

### 4.5.1. Test Cases tiêu biểu

| TC | Tên kịch bản kiểm thử | Kết quả mong đợi | Kết quả thực tế | Trạng thái |
|---|---|---|---|---|
| TC01 | Đăng ký gửi `role: "admin"` trực tiếp qua API | Hệ thống chặn, tự hạ xuống vai trò `tenant` | Trả về `role: "tenant"` | ✅ Pass |
| TC02 | Đăng nhập đúng tài khoản Admin / Chủ trọ / Sinh viên | Cấp JWT hợp lệ, chuyển hướng đúng trang | Đúng như mong đợi | ✅ Pass |
| TC03 | Khách chưa đăng nhập gọi `/api/users`, `/api/ekyc`, `/api/admin/roommates` | Trả về HTTP `401 Unauthorized` | Trả về `401` cho tất cả | ✅ Pass |
| TC04 | Chủ trọ đăng phòng nhập `Tiền dịch vụ = 0` | Lưu `0` và hiển thị *"Miễn phí"* | Đúng trên cả chi tiết & so sánh | ✅ Pass |
| TC05 | Chủ trọ sửa địa chỉ phòng trong Modal quản lý | Bản đồ tự ghim tọa độ mới và lưu `lat`/`lng` mới vào DB | Cập nhật đúng tọa độ mới | ✅ Pass |
| TC06 | Người thuê đăng bài ở ghép **thiếu** ảnh Hợp đồng thuê | API trả về HTTP `400` yêu cầu tải hợp đồng | Trả về `400 Bad Request` | ✅ Pass |
| TC07 | Người thuê đăng bài ở ghép **có** ảnh Hợp đồng thuê hợp lệ | Tự động duyệt `ACTIVE`, `contractVerified = true` | Trả về `201`, `status: "ACTIVE"` | ✅ Pass |
| TC08 | Kiểm tra bảo mật hợp đồng trên `GET /api/roommates` (công khai) | Không chứa trường `rentalContractUrl` | `rentalContractUrl` bị ẩn hoàn toàn | ✅ Pass |
| TC09 | Admin gọi `GET /api/admin/roommates` bằng JWT Admin | Trả về đầy đủ `rentalContractUrl` để hậu kiểm | Trả về chính xác link hợp đồng | ✅ Pass |
| TC10 | Người thuê cố tự đổi bài ở ghép bị `FLAGGED` sang `ACTIVE` | Hệ thống chặn, trả về HTTP `403` | Trả về `403 Forbidden` | ✅ Pass |

*Bảng 4.5. Danh sách Test Cases tiêu biểu (xem đầy đủ 20 Test Cases tại Phụ lục D)*

## 4.6. Link Repository

- **GitHub Repository (Fullstack Frontend + Backend):** `https://github.com/khanh-dau-edu/webtimphongtro.git`
- **Nhánh phát triển chính:** `feat/dot-2-hoan-thien-frontend`

---

# CHƯƠNG 5: KẾT QUẢ VÀ DEMO

## 5.1. Kết quả đạt được

| Hạng mục / Yêu cầu | Kế hoạch | Thực tế đạt được |
|---|---|---|
| Tổng số User Stories hoàn thành | 22 US | **22/22 US (100%)** |
| Xác thực JWT & Phân quyền RBAC (4 vai trò) | Có | ✅ Hoàn thành & kiểm thử bảo mật |
| Tìm phòng theo bán kính 7 trường ĐH Đà Nẵng + Bản đồ Google Maps/OSM | Có | ✅ Hoàn thành |
| Công cụ tính tổng chi phí thực tế & So sánh 2–3 phòng | Có | ✅ Hoàn thành |
| Đặt lịch xem phòng & Đánh giá thật gắn lịch hẹn | Có | ✅ Hoàn thành |
| Đăng tin (≥ 3 ảnh), kiểm duyệt pHash/Blacklist & eKYC Chủ trọ | Có | ✅ Hoàn thành |
| Tìm bạn ở ghép xác thực Hợp đồng thuê bảo mật (chỉ Admin thấy) | Có | ✅ Hoàn thành |
| Trung tâm Quản trị Admin 6 Tab & Swagger API Docs | Có | ✅ Hoàn thành |

*Bảng 5.1. So sánh kết quả thực tế với kế hoạch*

## 5.2. Screenshots sản phẩm

> *Sinh viên chèn bộ ảnh chụp màn hình hoàn chỉnh của sản phẩm đang chạy tại `http://localhost:3000`:*
> 1. `[Ảnh 5.1 – Trang chủ Trọ Thông Minh Đà Nẵng (Phòng nổi bật & Tìm bạn ở ghép)]`
> 2. `[Ảnh 5.2 – Trang Tìm kiếm phòng quanh ĐH Kiến trúc Đà Nẵng trên bản đồ Google Maps]`
> 3. `[Ảnh 5.3 – Trang Chi tiết phòng & Thanh kéo ước tính tổng chi phí thực tế]`
> 4. `[Ảnh 5.4 – Trang So sánh tổng chi phí 2–3 phòng]`
> 5. `[Ảnh 5.5 – Trang Quản lý phòng & Gửi hồ sơ eKYC 2 mặt CCCD của Chủ trọ]`
> 6. `[Ảnh 5.6 – Trang Tìm bạn ở ghép & Modal tải Hợp đồng thuê bảo mật]`
> 7. `[Ảnh 5.7 – Trang Trung tâm Quản trị Admin (Tab Duyệt eKYC & Tab Ở Ghép & Hợp Đồng)]`

## 5.3. Hướng dẫn sử dụng

1. **Dành cho Người thuê phòng / Sinh viên:**
   - Truy cập `http://localhost:3000`, chọn trường Đại học và bán kính để tìm phòng trên bản đồ.
   - Nhấn vào từng phòng để xem đơn giá điện, nước, dịch vụ, kéo thanh mức sử dụng để ước tính tổng chi phí và nhấn **+ So sánh** để đối chiếu 2–3 phòng.
   - Đăng nhập tài khoản Người thuê để **Đặt lịch xem phòng**; sau khi đến xem và được chủ trọ xác nhận hoàn thành, vào mục **Lịch hẹn & Đánh giá** để gửi đánh giá thật.
   - Vào mục **Ở ghép** (`roommates.html`) để tìm bạn ở ghép hoặc đăng bài tìm bạn ở ghép (tải kèm ảnh Hợp đồng thuê phòng bảo mật để được duyệt tự động).
2. **Dành cho Chủ trọ:**
   - Đăng ký/đăng nhập tài khoản Chủ trọ, vào **Đăng tin** (`landlord/post-room.html`) để đăng phòng (nhập địa chỉ tự động ghim bản đồ và tải tối thiểu 3 ảnh).
   - Vào **Quản lý phòng** (`landlord/manage.html`) để sửa thông tin/giá/vị trí, xác nhận lịch hẹn xem phòng và gửi hồ sơ **eKYC cấp tích xanh**.
3. **Dành cho Quản trị viên (Admin):**
   - Đăng nhập tài khoản Admin, truy cập **Trung tâm Quản trị** (`admin/review.html`) để thao tác trên 6 tab: *Tin gắn cờ tự động*, *Báo cáo vi phạm*, *Duyệt hồ sơ eKYC*, *Quản lý tài khoản*, *Bộ lọc Blacklist* và *Ở Ghép & Hợp Đồng*.

## 5.4. Video Demo

- **Link Video Demo (3–5 phút):** `[Điền link YouTube / Google Drive sau khi quay video demo]`

---

# CHƯƠNG 6: KẾT LUẬN VÀ HƯỚNG PHÁT TRIỂN

## 6.1. Kết luận

Sau quá trình phân tích, thiết kế, triển khai và kiểm thử, đồ án **"Trọ Thông Minh Đà Nẵng"** đã hoàn thành 100% các mục tiêu đề ra:
- Xây dựng thành công hệ thống web fullstack hoàn chỉnh kết hợp **Node.js, Express, SQLite, Leaflet/Google Maps** giải quyết sát thực tế các nỗi đau khi tìm trọ của sinh viên Đà Nẵng.
- Đảm bảo tính minh bạch cao nhờ công cụ tính tổng chi phí thực tế, bản đồ khoảng cách Haversine quanh 7 cụm trường Đại học và quy trình đánh giá thật gắn với lịch hẹn.
- Tăng cường độ tin cậy và an toàn cộng đồng thông qua cơ chế kiểm duyệt tự động (pHash chống trùng ảnh, Blacklist SĐT & từ khóa), xác thực eKYC Chủ trọ và tính năng Tìm bạn ở ghép xác thực Hợp đồng thuê bảo mật tuyệt đối.
- Áp dụng hiệu quả quy trình Agile/Scrum, phân quyền bảo mật RBAC và quản lý mã nguồn chuẩn bằng Git/GitHub.

## 6.2. Hạn chế

- File ảnh hợp đồng và hồ sơ eKYC hiện đang lưu trực tiếp trên thư mục máy chủ cục bộ (`/uploads`); khi triển khai thực tế quy mô lớn cần tách sang dịch vụ lưu trữ đám mây có ký URL tạm thời (Signed URL như AWS S3 / Cloudflare R2).
- Hệ thống chưa có cơ chế thông báo đẩy thời gian thực (Email/Zalo OA/WebSocket) khi có lịch hẹn mới hoặc khi Admin duyệt hồ sơ.
- Thuật toán đối sánh pHash hiện chạy theo bộ nhớ cục bộ và chưa sử dụng cơ sở dữ liệu vector chuyên dụng cho hàng trăm nghìn ảnh.

## 6.3. Hướng phát triển

- **Lưu trữ bảo mật đám mây & OCR tự động:** Tích hợp lưu trữ Private Bucket (Signed URL) cho ảnh CCCD/Hợp đồng thuê phòng và tích hợp AI OCR tự động đọc thông tin trên CCCD, hợp đồng.
- **Nhắn tin & Thông báo thời gian thực:** Bổ sung Chat nội bộ (WebSocket) giữa sinh viên – chủ trọ và gửi thông báo tự động qua Email/Zalo khi trạng thái lịch hẹn thay đổi.
- **Tích hợp thanh toán đặt cọc an toàn (Escrow):** Hỗ trợ thanh toán cọc qua VNPay/MoMo có giữ tiền trung gian để bảo vệ sinh viên trước rủi ro lừa đảo cọc.
- **Mở rộng đa nền tảng:** Phát triển ứng dụng di động (React Native / Flutter) dùng chung hệ thống RESTful API hiện tại và mở rộng dữ liệu ra các thành phố đại học lớn khác (Huế, TP.HCM, Hà Nội).

## 6.4. Bài học kinh nghiệm

- **Phân tích nghiệp vụ thực tế là chìa khóa:** Những chi tiết tưởng chừng nhỏ như cách tính nước theo `m³` hay trọn gói/tháng, tiền dịch vụ `0đ = Miễn phí`, hay bảo mật ảnh hợp đồng ở ghép lại quyết định trực tiếp tính ứng dụng của sản phẩm.
- **Đồng bộ xuyên suốt giữa Frontend và Backend:** Việc chuẩn hóa cấu trúc dữ liệu (tiện ích, quận/huyện, tọa độ bản đồ, đơn giá) giữa các màn hình đăng bài – sửa bài – tìm kiếm – so sánh giúp tránh sai lệch logic.
- **Tư duy bảo mật từ đầu (Security by Design):** Không chỉ chặn quyền ở giao diện mà bắt buộc phải kiểm tra `JWT` và `RBAC` chặt chẽ ở mọi API backend, đồng thời tách lọc các trường dữ liệu nhạy cảm ngay tại tầng ánh xạ DTO.

---

# TÀI LIỆU THAM KHẢO

1. Node.js Documentation (including built-in `node:sqlite`). https://nodejs.org/docs/
2. Express.js Official Guide. https://expressjs.com/
3. Leaflet – Open-Source JavaScript Library for Interactive Maps. https://leafletjs.com/
4. OpenStreetMap Nominatim & Komoot Photon Geocoding APIs. https://nominatim.org/ ; https://photon.komoot.io/
5. JSON Web Tokens (RFC 7519) Introduction. https://jwt.io/
6. Bootstrap 4 Documentation. https://getbootstrap.com/docs/4.6/
7. Swagger / OpenAPI 3.0 Specification. https://swagger.io/specification/
8. Ken Schwaber & Jeff Sutherland. *The Scrum Guide*. https://scrumguides.org/

---

# PHỤ LỤC

## A. Product Backlog đầy đủ

| ID | User Story | Priority | Points | Sprint | Status |
|---|---|---|---|---|---|
| US01 | Là khách, tôi muốn đăng ký tài khoản (Người thuê hoặc Chủ trọ) | Must | 3 | 1 | Done |
| US02 | Là người dùng, tôi muốn đăng nhập bằng JWT và phân quyền theo vai trò | Must | 3 | 1 | Done |
| US03 | Là người dùng, tôi muốn xem/sửa hồ sơ cá nhân và đổi mật khẩu | Must | 2 | 1 | Done |
| US04 | Là sinh viên, tôi muốn chọn 1 trong 7 trường ĐH Đà Nẵng và lọc phòng theo bán kính Haversine | Must | 5 | 1 | Done |
| US05 | Là sinh viên, tôi muốn xem phòng trên bản đồ Google Maps Tiếng Việt / Vệ tinh / OSM | Must | 5 | 1 | Done |
| US06 | Là sinh viên, tôi muốn lọc phòng theo quận, giá, loại hình, 8 tiện ích và chủ trọ xác thực | Must | 3 | 1 | Done |
| US07 | Là sinh viên, tôi muốn ước tính tổng chi phí thực tế hàng tháng và nhận cảnh báo giá điện/nước cao | Must | 5 | 2 | Done |
| US08 | Là sinh viên, tôi muốn so sánh trực quan tổng chi phí của 2–3 phòng trọ | Must | 5 | 2 | Done |
| US09 | Là chủ trọ, tôi muốn đăng tin phòng mới (≥ 3 ảnh) với gợi ý địa chỉ & tự động ghim bản đồ | Must | 5 | 2 | Done |
| US10 | Là chủ trọ, tôi muốn sửa thông tin, giá, tiện ích và ghim lại tọa độ bản đồ khi đổi địa chỉ | Must | 5 | 2 | Done |
| US11 | Là chủ trọ, tôi muốn ẩn/hiện phòng (Còn trống / Đã cho thuê) và xóa phòng | Must | 2 | 2 | Done |
| US12 | Là sinh viên, tôi muốn đặt lịch xem phòng và theo dõi trạng thái lịch hẹn | Must | 3 | 2 | Done |
| US13 | Là chủ trọ, tôi muốn xác nhận, hủy hoặc hoàn thành lịch hẹn xem phòng của sinh viên | Must | 3 | 2 | Done |
| US14 | Là sinh viên, tôi muốn gửi đánh giá thật sau khi đã hoàn thành lịch xem phòng | Must | 3 | 2 | Done |
| US15 | Là sinh viên, tôi muốn báo cáo tin đăng sai giá hoặc có dấu hiệu lừa đảo | Should | 2 | 2 | Done |
| US16 | Là hệ thống, tôi muốn tự động kiểm duyệt tin đăng bằng pHash chống trùng ảnh và Blacklist | Must | 5 | 3 | Done |
| US17 | Là chủ trọ, tôi muốn gửi hồ sơ eKYC (CCCD 2 mặt, đa cơ sở trọ, giấy tờ sở hữu) để cấp tích xanh | Must | 5 | 3 | Done |
| US18 | Là người thuê, tôi muốn đăng bài tìm bạn ở ghép kèm Hợp đồng thuê bảo mật (tự động duyệt) | Must | 5 | 3 | Done |
| US19 | Là người thuê, tôi muốn lọc bài ở ghép theo quận/giới tính và tự quản lý trạng thái bài của mình | Must | 3 | 3 | Done |
| US20 | Là Admin, tôi muốn hậu kiểm tin gắn cờ, xử lý báo cáo vi phạm và duyệt hồ sơ eKYC | Must | 5 | 3 | Done |
| US21 | Là Admin, tôi muốn quản lý tài khoản (khóa/mở/cấp tích xanh/xóa) và quản lý Blacklist SĐT/từ khóa | Must | 5 | 3 | Done |
| US22 | Là Admin, tôi muốn xem ảnh Hợp đồng thuê bảo mật của bài ở ghép để hậu kiểm chống lùa gà | Must | 3 | 3 | Done |

## B. Sprint Backlog các Sprint

- **Sprint 1 (Tuần 4–6 – 21 Story Points):** US01, US02, US03, US04, US05, US06 — Thiết lập lõi Express + SQLite, Auth JWT/bcrypt, danh mục 7 trường ĐH, công thức Haversine, bản đồ Leaflet/Google Maps, proxy geocoding.
- **Sprint 2 (Tuần 7–9 – 31 Story Points):** US07, US08, US09, US10, US11, US12, US13, US14, US15 — Công cụ tính tổng chi phí, so sánh 2–3 phòng, phân hệ CRUD phòng của Chủ trọ, quy trình đặt lịch xem phòng, đánh giá thật và báo cáo vi phạm.
- **Sprint 3 (Tuần 10–12 – 26 Story Points):** US16, US17, US18, US19, US20, US21, US22 — Kiểm duyệt tự động pHash/Blacklist, eKYC Chủ trọ 2 mặt CCCD, phân hệ Tìm bạn ở ghép bảo mật hợp đồng thuê, Trung tâm Quản trị Admin 6 Tab và rà soát bảo mật RBAC toàn hệ thống.

## C. API Documentation

Tài liệu API tương tác chuẩn OpenAPI 3.0 được tích hợp trực tiếp tại `http://localhost:3000/api-docs`. Dưới đây là bảng tổng hợp các nhóm API chính:

| Nhóm | Method & Endpoint | Chức năng |
|---|---|---|
| **Hệ thống & Upload** | `GET /api/health` | Kiểm tra trạng thái server & CSDL SQLite |
| | `GET /api/geocode/suggest?q=...` | Gợi ý địa chỉ và tọa độ tại Đà Nẵng |
| | `POST /api/upload` | Tải tệp ảnh/PDF (Multer), trả về đường dẫn `/uploads/...` |
| **Xác thực** | `POST /api/auth/register`, `POST /api/auth/login` | Đăng ký (`tenant`/`landlord`) và đăng nhập JWT |
| | `GET /api/auth/me`, `PUT /api/auth/profile` | Lấy phiên hiện tại, cập nhật thông tin & đổi mật khẩu |
| **Trường ĐH & Phòng** | `GET /api/universities` | Lấy danh sách 7 trường ĐH Đà Nẵng kèm tọa độ |
| | `GET /api/rooms`, `GET /api/rooms/:id` | Lọc phòng theo bán kính Haversine & xem chi tiết phòng |
| | `POST /api/rooms`, `PUT /api/rooms/:id`, `PATCH /api/rooms/:id/status`, `PATCH /api/rooms/:id/pricing`, `DELETE /api/rooms/:id` | Tạo, sửa thông tin/tọa độ/giá, đổi trạng thái và xóa phòng |
| **Đặt lịch & Đánh giá** | `GET /api/bookings`, `POST /api/bookings`, `PATCH /api/bookings/:id/status`, `DELETE /api/bookings/:id` | Quản lý toàn bộ vòng đời lịch hẹn xem phòng |
| | `GET /api/reviews?roomId=...`, `POST /api/reviews` | Xem và gửi đánh giá thật (yêu cầu lịch hẹn đã hoàn thành) |
| **Báo cáo & eKYC** | `GET /api/reports`, `POST /api/reports`, `PATCH /api/reports/:id/status` | Gửi và xử lý báo cáo tin đăng vi phạm |
| | `GET /api/ekyc`, `POST /api/ekyc`, `PUT /api/ekyc/:id`, `DELETE /api/ekyc/:id` | Gửi và quản lý hồ sơ eKYC cấp tích xanh Chủ trọ |
| **Ở ghép** | `GET /api/roommates`, `GET /api/roommates/mine` | Xem bài ở ghép công khai & bài của tôi (ẩn hợp đồng) |
| | `POST /api/roommates`, `PATCH /api/roommates/:id/status`, `DELETE /api/roommates/:id` | Đăng bài ở ghép (bắt buộc ảnh hợp đồng), đổi trạng thái, xóa |
| **Quản trị Admin** | `GET /api/users`, `PUT /api/users/:id`, `PATCH /api/users/:id/status`, `DELETE /api/users/:id` | Quản lý tài khoản người dùng (chỉ Admin) |
| | `GET /api/admin/moderation`, `PATCH /api/admin/flagged/:id`, `PATCH /api/admin/ekyc/:id` | Hậu kiểm tin gắn cờ & duyệt eKYC đồng bộ tích xanh |
| | `GET /api/admin/blacklist`, `POST/DELETE /api/admin/blacklist/phones`, `POST/DELETE /api/admin/blacklist/keywords` | Quản lý danh sách đen SĐT & từ khóa spam/cọc |
| | `GET /api/admin/roommates` | Xem toàn bộ bài ở ghép **kèm ảnh Hợp đồng bảo mật** (chỉ Admin) |

## D. Test Cases chi tiết

| TC | Phân hệ | Thao tác kiểm thử | Kết quả mong đợi | Trạng thái |
|---|---|---|---|---|
| TC01 | Auth | Đăng ký tài khoản `tenant` mới với email hợp lệ | HTTP `201`, lưu mật khẩu dạng bcrypt hash, trả JWT | ✅ Pass |
| TC02 | Auth | Đăng ký gửi kèm `role: "admin"` | Tự động chuyển về `role: "tenant"`, không tạo được Admin | ✅ Pass |
| TC03 | Auth | Đăng nhập sai mật khẩu | HTTP `401`, hiển thị lỗi rõ ràng | ✅ Pass |
| TC04 | Auth | Admin khóa tài khoản rồi người đó đăng nhập | HTTP `403`, từ chối truy cập | ✅ Pass |
| TC05 | Tìm kiếm | Chọn ĐH Kiến trúc (DAU), bán kính 2 km | Chỉ hiển thị phòng có `distanceKm <= 2`, vẽ đúng vòng tròn bản đồ | ✅ Pass |
| TC06 | Tính chi phí | Kéo 120 kWh điện, 6 m³ nước, 2 người ở | Tính đúng tổng tiền tháng và tiền chia mỗi người | ✅ Pass |
| TC07 | Tính chi phí | Phòng có giá điện `4.500đ/kWh` hoặc nước `250.000đ/tháng` | Hiển thị cảnh báo đỏ đơn giá cao bất thường | ✅ Pass |
| TC08 | So sánh | So sánh 2 phòng cùng lúc | Gắn nhãn "🏆 Tổng chi phí tối ưu nhất" cho phòng rẻ thực tế hơn | ✅ Pass |
| TC09 | Chủ trọ | Đăng phòng mới chỉ tải 2 ảnh | Frontend chặn submit, yêu cầu tối thiểu 3 ảnh | ✅ Pass |
| TC10 | Chủ trọ | Đăng phòng nhập Tiền dịch vụ = `0` | Lưu `0`, trang chi tiết & so sánh hiển thị *"Miễn phí"* | ✅ Pass |
| TC11 | Chủ trọ | Sửa địa chỉ phòng trong Modal & bấm "Định vị lại" | Bản đồ cập nhật ghim mới và lưu đúng `lat`/`lng` mới | ✅ Pass |
| TC12 | Kiểm duyệt | Đăng phòng có SĐT nằm trong `blacklist_phones` hoặc chứa từ khóa cấm | Tự động gắn cờ `FLAGGED` chuyển sang Tab Admin hậu kiểm | ✅ Pass |
| TC13 | Đặt lịch | Sinh viên đặt lịch xem phòng | Lưu lịch `Chờ xác nhận`, hiển thị ở cả Sinh viên & Chủ trọ | ✅ Pass |
| TC14 | Đánh giá | Chủ trọ xác nhận lịch `Đã hoàn thành` → Sinh viên gửi đánh giá | Mở khóa đánh giá, lưu 1 đánh giá duy nhất cho lịch hẹn đó | ✅ Pass |
| TC15 | eKYC | Chủ trọ nộp hồ sơ có 2 cơ sở trọ, ảnh CCCD 2 mặt & giấy tờ | Lưu đủ dữ liệu; khi Admin duyệt, mọi phòng của chủ trọ bật tích xanh | ✅ Pass |
| TC16 | Ở ghép | Người thuê đăng bài ở ghép thiếu `rentalContractUrl` | HTTP `400`, chặn đăng bài | ✅ Pass |
| TC17 | Ở ghép | Người thuê đăng bài ở ghép có ảnh hợp đồng hợp lệ | HTTP `201`, tự động duyệt `ACTIVE`, `contractVerified: true` | ✅ Pass |
| TC18 | Bảo mật | Gọi `GET /api/roommates` và `GET /api/roommates/mine` | Không trả về trường `rentalContractUrl` dưới mọi hình thức | ✅ Pass |
| TC19 | Bảo mật | Khách hoặc người thuê gọi `GET /api/admin/roommates` | Trả về `401` / `403`, không xem được hợp đồng | ✅ Pass |
| TC20 | Bảo mật | Admin gọi `GET /api/admin/roommates` bằng JWT Admin | HTTP `200`, hiển thị đầy đủ ảnh hợp đồng thuê để hậu kiểm | ✅ Pass |
