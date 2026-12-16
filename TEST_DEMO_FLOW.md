# 🧪 KỊCH BẢN TEST & DEMO HỆ THỐNG FIXMATE (TRƯỚC NGÀY BẢO VỆ)

Tài liệu này giúp bạn kiểm thử toàn bộ luồng nghiệp vụ từ đầu đến cuối (End-to-End) cho cả 4 nhóm tác nhân, bao gồm toàn bộ các phần **Nhóm A & Nhóm B vừa hoàn thiện**.

---

## 0. Checklist khởi động nhanh (Chạy trước khi test)

- [ ] **MySQL80** đang chạy (`Start-Service MySQL80` nếu đang tắt) và đã import `repair_system_db.sql`.
- [ ] **Terminal 1 (Backend)**: `cd d:\KLTN\be` → `npm run dev` → kiểm tra `http://localhost:5000/api/health` trả về `success`.
- [ ] **Terminal 2 (AI Service)**: `cd d:\KLTN\ai` → `.\.venv\Scripts\Activate.ps1` → `python main.py` → kiểm tra `http://localhost:8000/health`.
- [ ] **Terminal 3 (Frontend)**: `cd d:\KLTN\fe` → `npm run dev` → mở `http://localhost:5173`.
- [ ] *(Tùy chọn)* **Terminal 4 (Ollama LLM)**: `ollama serve` (nếu không bật, AI Chatbot vẫn hoạt động bình thường ở chế độ Fallback).

**Tài khoản test chuẩn:**
- **Admin**: `admin@repairsystem.vn` / `Admin@123`
- **Kỹ thuật viên 1 (Apple)**: `kythuat1@repairsystem.vn` / `Tech@123`
- **Kỹ thuật viên 2 (Android)**: `kythuat2@repairsystem.vn` / `Tech@123`
- **Khách hàng mẫu**: `khachhang1@gmail.com` / `Cust@123`

---

## Luồng 1: Khách vãng lai → Đăng ký & Quên mật khẩu (`PB01`, `PB04`, `PB05`, `PB06`)

1. **Trang chủ & Dịch vụ công khai**:
   - Mở `http://localhost:5173` → bấm vào **Dịch vụ** (`/services`) → tìm kiếm `"thay pin"` hoặc `"màn hình"` → xác nhận hiển thị đúng bảng giá từ MySQL.
2. **Test AI Chatbot (Widget góc phải dưới)**:
   - Hỏi: `"Máy iPhone 14 bị rơi nước phải làm sao?"` → nhận hướng dẫn xử lý khẩn cấp ngay lập tức.
   - Hỏi: `"Đặt lịch sửa iPhone 13 bị chai pin, tên Nguyễn Minh Tâm, SĐT 0912345679, ngày mai"` → xác nhận AI **không còn chặn nhầm tên Tâm** (`validator.py` đã fix) và tạo lịch thành công.
3. **Test Đăng ký tài khoản mới (`PB01`)**:
   - Vào `http://localhost:5173/register` (hoặc bấm **Đăng Nhập** → chọn tab **Đăng Ký**).
   - Điền: Họ tên `Nguyễn Văn Test`, SĐT `0981112233`, Email `testdemo@gmail.com`, Mật khẩu `Test@123`, Xác nhận `Test@123`.
   - Bấm **Đăng Ký Tài Khoản** → Kết quả mong đợi: Tự động đăng nhập và chuyển thẳng vào `/customer`.
4. **Test Quên mật khẩu (`PB04`)**:
   - Đăng xuất → quay lại `/login` → bấm **Quên mật khẩu?**.
   - Nhập `khachhang1@gmail.com` + SĐT `0934567890` → bấm **Gửi yêu cầu khôi phục**.
   - Kết quả mong đợi: Hiện thông báo thành công; khi đăng nhập **Admin**, chuông thông báo nhận ngay thông báo realtime *"Yêu cầu khôi phục mật khẩu..."* và xuất hiện trong **Nhật ký hệ thống** (`/admin/logs`).
5. **Test Tra cứu đơn công khai (`/tracking`)**:
   - Tra cứu một mã đơn đang xử lý (VD: `RP-20260917-4126`) → xem tiến trình 5 bước.
   - Nếu tra cứu một đơn **Đã hủy (`status_id = 8`)** → xác nhận hiện banner đỏ *"Đơn hàng này đã bị hủy"* (không còn hiện nhầm Bước 1).

---

## Luồng 2: Khách hàng đặt lịch → Hỗ trợ / Khiếu nại bảo hành (`PB08`, `PB11`, `PB30`)

*(Đăng nhập bằng `khachhang1@gmail.com` / `Cust@123` hoặc tài khoản vừa đăng ký)*

1. **Test phân quyền `RoleGuard` (đã fix vòng lặp 403)**:
   - Gõ trực tiếp URL `http://localhost:5173/admin` → hiện màn hình **403 Truy cập bị từ chối** → bấm nút **Trở về trang được cấp phép** → quay đúng về `/customer` (không bị lặp 403 nữa).
2. **Đặt lịch sửa chữa (`/customer/booking`)**:
   - Chọn thiết bị (hoặc nhập mới: Apple / iPhone 14 Pro Max), mô tả lỗi `"Màn hình bị sọc xanh"`, chọn ngày hẹn → bấm đặt lịch → nhận mã đơn `RP-...`.
3. **Gửi yêu cầu Hỗ trợ / Khiếu nại bảo hành (`PB30`)**:
   - Trên Sidebar bấm **Hỗ trợ & Trợ lý AI** (`/customer/support`) → xác nhận **không còn bị đá sang Cài đặt**.
   - Bên phải màn hình, điền form **Gửi yêu cầu hỗ trợ / Bảo hành**:
     - Loại: `Khiếu nại / Bảo hành`
     - Mã đơn: nhập mã đơn vừa tạo (hoặc để trống)
     - Tiêu đề: `"Kiểm tra bảo hành màn hình"`
     - Nội dung: `"Màn hình mới thay được 2 tuần có dấu hiệu bị tối góc trái, nhờ kỹ thuật kiểm tra giúp."`
   - Bấm **Gửi Yêu Cầu Hỗ Trợ** → báo thành công; Admin sẽ nhận thông báo realtime trên chuông + lưu trong `/admin/logs`.

---

## Luồng 3: Admin điều phối AI Dispatch & Giám sát (`PB21–PB28`)

*(Đăng nhập bằng `admin@repairsystem.vn` / `Admin@123`)*

1. **Kiểm tra Dashboard số liệu thật (`/admin`)**:
   - Xác nhận doanh thu, tổng đơn, tỷ lệ hoàn tất, biểu đồ trạng thái và phân bổ hãng là **dữ liệu thật từ DB** (không còn số cứng `28.500.000đ` hay `Apple 45%` giả).
2. **Điều phối đơn bằng AI Dispatch (`/admin/orders`)**:
   - Tìm đơn hàng vừa tạo ở Luồng 2 → bấm **AI Dispatch** → xem hệ thống chấm điểm gợi ý KTV phù hợp nhất (VD: `kythuat1` cho iPhone) → bấm **Xác nhận phân công**.
   - KTV được phân công sẽ nhận thông báo realtime ngay lập tức.
3. **Kiểm tra Nhật ký hệ thống (`/admin/logs` — `PB28`)**:
   - Trên Sidebar (nhóm **CẤU HÌNH**) bấm **Nhật ký hệ thống**.
   - Thử chuyển qua 4 tab: **Tất cả hoạt động**, **Biến động đơn hàng**, **Nhật ký AI Chatbot**, **Thông báo & Hỗ trợ**.
   - Xác nhận thấy ngay: yêu cầu quên mật khẩu, yêu cầu bảo hành của khách, lịch sử tạo/phân công đơn, và log chat AI.
4. **Xuất báo cáo CSV (`/admin/reports`)**:
   - Chọn khoảng thời gian → bấm **Xuất CSV** → mở bằng Excel xác nhận hiển thị đúng tiếng Việt (UTF-8 BOM).
5. **Quản trị tri thức AI (`/admin/ai-knowledge`)**:
   - Kiểm tra danh sách 7 file `.md` (đều đã mang tên **FixMate**), thử bấm **Đồng bộ lại** và chat thử trong khung kiểm thử.

---

## Luồng 4: Kỹ thuật viên xử lý ca sửa → Báo giá → Bảo mật `FUNC-CNTD04` (`PB16–PB19`)

*(Đăng nhập bằng `kythuat1@repairsystem.vn` / `Tech@123`)*

1. **Nhận đơn & Kiểm tra báo giá (`/tech/tasks`)**:
   - Mở đơn hàng vừa được Admin phân công → bấm **Xử lý đơn** (`TaskProcessModal`).
   - Chuyển trạng thái sang **Đang kiểm tra** (`status_id = 3`).
   - Thêm 1 dịch vụ (VD: Thay màn hình / Thay pin) + 1 linh kiện từ kho → xác nhận tổng chi phí tự tính lại và tồn kho linh kiện bị trừ đúng số lượng.
2. **Kiểm tra bảo mật `FUNC-CNTD04` (nếu Hội đồng hỏi về ownership)**:
   - KTV 2 (`kythuat2@repairsystem.vn`) không thể gọi `PUT /api/orders/:id/status` lên đơn được gán cho KTV 1 → Backend trả về **403 Forbidden** (*"Bạn không được phân công xử lý đơn sửa chữa này"*).

---

## Luồng 5: Khách hàng duyệt báo giá → KTV hoàn tất & Bàn giao → Khách đánh giá (`PB13`, `PB15`)

1. **Khách hàng xác nhận báo giá (`PB13`)**:
   - Đăng nhập lại tài khoản **Khách hàng** có đơn đang ở trạng thái **Đang kiểm tra** (`status_id = 3`) → vào `/customer/orders` → mở chi tiết đơn.
   - Trong khung màu vàng **Báo Giá Sửa Chữa Chờ Bạn Xác Nhận**, bấm **Xác Nhận Duyệt Báo Giá**.
   - Kết quả mong đợi:
     - Gọi API `POST /api/orders/:id/confirm-quote` thành công.
     - Ghi lịch sử vào `order_status_history` (thấy ngay trong `/admin/logs` của Admin).
     - Bắn thông báo realtime tới KTV phụ trách và Admin.
2. **KTV hoàn tất & Bàn giao + In phiếu A4**:
   - Quay lại tài khoản **KTV** → chuyển đơn sang **Đang sửa chữa (5)** → **Hoàn thành (6)** (tick checklist KCS) → **Bàn giao & Thanh toán (7)** (chọn phương thức thanh toán).
   - Bấm **In Phiếu A4** kiểm tra phiếu hiển thị sạch đẹp, đúng thương hiệu **FixMate**.
3. **Khách hàng đánh giá dịch vụ (`PB15`)**:
   - Quay lại tài khoản **Khách hàng** → vào `/customer/orders` → chọn đơn đã hoàn thành → bấm **Đánh giá** (chọn 5 sao + nhận xét) → gửi thành công.
   - Admin kiểm tra tại `/admin/reviews` thấy đánh giá mới xuất hiện.

---

## 💡 Gợi ý trả lời nhanh các câu hỏi "xoáy" của Hội đồng

1. **Hỏi về công nghệ AI (tại sao trong tóm tắt ghi ChromaDB/Gemini nhưng code dùng Ollama + MySQL)?**
   > *"Ban đầu ở giai đoạn đề xuất nhóm dự kiến dùng ChromaDB và Gemini API. Tuy nhiên khi triển khai thực tế, dữ liệu bảng giá và trạng thái đơn hàng thay đổi liên tục theo thời gian thực, đồng thời API ngoài có rủi ro chi phí và độ trễ mạng. Vì vậy nhóm đã tối ưu sang kiến trúc **Hybrid Local** (truy xuất trực tiếp MySQL + tài liệu Markdown kết hợp mô hình LLM cục bộ `Ollama qwen2.5:1.5b` và cơ chế Fallback) để vừa đảm bảo giá/đơn luôn chuẩn xác 100%, vừa vận hành ổn định ngay cả khi không có Internet."*
2. **Hỏi về thanh toán trực tuyến (VNPay/MoMo)?**
   > *"Như nhóm đã trình bày trong mục Hạn chế của báo cáo (Trang 21), ở phiên bản khóa luận hiện tại hệ thống ghi nhận đầy đủ phương thức thanh toán (Tiền mặt, Chuyển khoản, Quẹt thẻ) và khấu trừ tiền cọc khi bàn giao; việc tích hợp cổng thanh toán trực tuyến VNPay/MoMo chính thức sẽ nằm ở giai đoạn mở rộng tiếp theo."*
3. **Hỏi về điểm mạnh kỹ thuật của Backend?**
   > Nhấn mạnh 3 điểm: **(1)** Trừ/hoàn kho dùng Transaction + khóa dòng `SELECT ... FOR UPDATE` chống bán âm kho khi nhiều KTV thao tác cùng lúc; **(2)** Upload ảnh/tài liệu kiểm tra **Magic Bytes** thực tế chống giả mạo đuôi file; **(3)** Thông báo realtime bằng **Socket.IO** kết hợp thu hồi JWT ngay lập tức qua `token_version` khi đổi mật khẩu hoặc khóa tài khoản.
