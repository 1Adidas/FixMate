# Hướng dẫn Deploy FixMate lên Domain `fixmate.top` (Cloudflare Tunnel)

Tài liệu này tổng hợp đầy đủ quy trình chạy **Frontend + Backend + AI Service + Cloudflare Tunnel** để đưa hệ thống FixMate ra domain công khai `https://fixmate.top`.

---

## 0. Lưu ý quan trọng trước khi bắt đầu

1. **Chỉ chạy `cloudflared` trên 1 máy duy nhất** tại cùng một thời điểm. Nếu máy khác từng chạy tunnel `fixmate`, hãy tắt hoàn toàn bên máy đó trước (xem [Mục 5](#5-cách-tắt-cloudflared-ở-máy-cũ-nếu-chuyển-máy-host)).
2. **Bảo mật:** Không ghi/đẩy Cloudflare Tunnel Token hoặc mật khẩu thật lên GitHub.
3. **Database:** Đảm bảo **MySQL** đang chạy và đã có cơ sở dữ liệu `repair_system_db` (nếu cài trên máy mới thì import file `repair_system_db.sql` ở thư mục gốc `FixMate/`).

---

## 1. Cấu hình & Build Frontend (`FixMate/fe`)

> **Quan trọng:** Khi deploy chung 1 domain `https://fixmate.top` (Backend phục vụ luôn giao diện build `fe/dist`), phải để **trống** `VITE_API_URL` trong `fe/.env`. Nếu để `http://localhost:5000/api`, các máy/điện thoại khác truy cập sẽ bị lỗi **`Network Error`**.

1. Mở file `FixMate/fe/.env` và chỉnh thành:
   ```env
   VITE_API_URL=
   ```
2. Mở terminal tại thư mục `FixMate/fe` và chạy build:
   ```powershell
   cd "D:\CODE KTLN\FixMate\fe"
   npm install
   npm run build
   ```
   Kiểm tra thư mục `FixMate/fe/dist/` đã được tạo thành công (có file `index.html`).

---

## 2. Chạy AI Service (`FixMate/ai`) — *(nếu bật AI Chatbot)*

1. Đảm bảo **Ollama** đang chạy trên máy (nếu dùng LLM local, ví dụ `qwen2.5:1.5b`).
2. Đảm bảo `ai/.venv` đã được tạo và cài dependencies theo `ai/README.md`.
3. Mở **Terminal 1** tại `D:\KLTN\ai`:
   ```powershell
   cd "D:\KLTN\ai"
   .\.venv\Scripts\python.exe -m uvicorn app.main:app --host 0.0.0.0 --port 8000
   ```

---

## 3. Cấu hình & Chạy Backend (`FixMate/be`, cổng `5000`)

1. Kiểm tra file `FixMate/be/.env` có đủ các cấu hình sau (điền đúng `DB_USER`, `DB_PASS` của máy):
   ```env
   PORT=5000
   SERVE_FRONTEND=true
   CORS_ORIGIN=http://localhost:3000,http://localhost:5173,https://fixmate.top,http://fixmate.top
   AI_SERVICE_URL=http://localhost:8000
   ```
   > **Lưu ý:** `nodemon` không tự restart khi sửa `.env`. Mỗi lần sửa `be/.env` hoặc build lại `fe/dist`, nên tắt terminal Backend (`Ctrl + C`) và chạy lại.

2. Mở **Terminal 2** tại `FixMate/be`:
   ```powershell
   cd "D:\CODE KTLN\FixMate\be"
   npm install
   node server.js
   ```
   *(Hoặc `npm run dev` khi cần auto-reload code JS).*

3. **Kiểm tra nhanh tại chỗ:** Mở trình duyệt vào `http://localhost:5000` phải hiển thị **giao diện web FixMate** (không phải dòng JSON `Repair System API v1.0`).

---

## 4. Bật Cloudflare Tunnel đẩy ra `https://fixmate.top`

Nếu máy chưa cài `cloudflared`, mở PowerShell chạy:
```powershell
winget install --id Cloudflare.cloudflared
```
*(Sau khi cài xong, mở cửa sổ PowerShell mới để nhận lệnh).*

Mở **Terminal 3** và chạy **1 trong 2 cách**:

- **Cách A — Trên máy đã từng `cloudflared tunnel login` sẵn:**
  ```powershell
  cloudflared tunnel run --url http://localhost:5000 fixmate
  ```
- **Cách B — Trên bất kỳ máy nào bằng Tunnel Token:**
  *(Lấy Token tại Cloudflare Zero Trust → `Networks` → `Tunnels` / `Connectors` → `fixmate` → `Configure`)*
  ```powershell
  cloudflared tunnel run --url http://localhost:5000 --token <eyJhIjoiNmJkZjUyY2FlMjQ5ZTkyNTI2MzU3Y2QyZjg5ZGMwMTQiLCJ0IjoiZjhlMTlmOTktZTNjZi00NDdkLWJjZjgtMDM4MjFkOTQ4M2YwIiwicyI6Ikx1WUkwS3FIU1ZtMFNqZFFlQnR4UVpSQk9rU3J3WjlhTEhTSjErZG54QnM9In0=>
  ```
  *(Nếu terminal trong IDE chưa nhận lệnh `cloudflared`, gọi trực tiếp file cài đặt:*
  ```powershell
  & "C:\Program Files (x86)\cloudflared\cloudflared.exe" tunnel run --url http://localhost:5000 --token <DAN_TUNNEL_TOKEN_VAO_DAY>
  ```
  *)*

Khi log hiện `Registered tunnel connection`, mở **tab ẩn danh** trên điện thoại hoặc máy khác truy cập `https://fixmate.top` để kiểm tra.

---

## 5. Cách tắt `cloudflared` ở máy cũ (nếu chuyển máy host)

Trên máy Windows đang chạy tunnel cũ:
- Nếu đang mở cửa sổ CMD/PowerShell: bấm **`Ctrl + C`** hoặc đóng cửa sổ đó.
- Nếu chạy ngầm hoặc cài dưới dạng Windows Service (chạy bằng **PowerShell Administrator**):
  ```powershell
  Stop-Service cloudflared -ErrorAction SilentlyContinue
  Set-Service cloudflared -StartupType Disabled -ErrorAction SilentlyContinue
  taskkill /F /IM cloudflared.exe
  ```
Kiểm tra lại trên Cloudflare Dashboard (mục **Tunnels → `fixmate` → Connectors**) để đảm bảo chỉ còn **1 Connector** của máy đang host hoạt động.

---

## 6. Xử lý nhanh các lỗi thường gặp

| Hiện tượng | Nguyên nhân | Cách khắc phục |
|---|---|---|
| Log báo `No ingress rules were defined... return 503` | Chạy thiếu `--url http://localhost:5000` (hoặc chưa cấu hình Public Hostname trên web Cloudflare) | Dừng bằng `Ctrl + C`, chạy lại lệnh có `--url http://localhost:5000` |
| Vào `https://fixmate.top` hiện JSON `{"status":"success","message":"🔧 Repair System API v1.0"}` | Chưa bật `SERVE_FRONTEND=true` trong `be/.env`, chưa build `fe/dist`, hoặc chưa restart Backend sau khi sửa `.env` | Kiểm tra `be/.env` có `SERVE_FRONTEND=true`, kiểm tra có `fe/dist/index.html`, rồi `Ctrl + C` bật lại Backend |
| Máy khác vào đăng ký/đăng nhập bị `Network Error` | Bản `fe/dist` cũ đóng cứng `VITE_API_URL=http://localhost:5000/api`, hoặc trình duyệt đang lưu cache cũ | Đặt `VITE_API_URL=` trống trong `fe/.env` → `npm run build` lại → restart Backend → bên máy khách bấm `Ctrl + Shift + R` hoặc mở tab ẩn danh |
| Trình duyệt báo `cloudflared is not recognized` | Chưa cài `cloudflared` hoặc terminal chưa nạp lại PATH | Chạy `winget install --id Cloudflare.cloudflared` rồi mở terminal mới (hoặc gọi thẳng `"C:\Program Files (x86)\cloudflared\cloudflared.exe"`) |

