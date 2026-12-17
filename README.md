# 🔧 FixMate — Hệ Thống Đặt Lịch & Quản Lý Dịch Vụ Sửa Chữa, Bảo Hành Thiết Bị Công Nghệ Tích Hợp AI

> **Đồ án Khóa luận Tốt nghiệp Cử nhân Công nghệ Thông tin**  
> **Trường:** Đại học Duy Tân — Trường Trí tuệ Nhân tạo và Thông tin — Khoa Công nghệ Thông tin  
> **Nhóm thực hiện:** KLTN-04  
> **Giảng viên hướng dẫn:** ThS. Trịnh Quang Tin & ThS. Nguyễn Dũng

---

## 📋 Mục lục

1. [Giới thiệu dự án](#-giới-thiệu-dự-án)
2. [Kiến trúc hệ thống](#-kiến-trúc-hệ-thống)
3. [Tính năng chính theo 4 nhóm tác nhân](#-tính-năng-chính-theo-4-nhóm-tác-nhân)
4. [Công nghệ sử dụng](#-công-nghệ-sử-dụng)
5. [Cấu trúc thư mục](#-cấu-trúc-thư-mục)
6. [Hướng dẫn cài đặt & khởi chạy chi tiết](#-hướng-dẫn-cài-đặt--khởi-chạy-chi-tiết)
7. [Tài khoản dùng thử (Demo)](#-tài-khoản-dùng-thử-demo)
8. [Các lỗi thường gặp & cách xử lý](#-các-lỗi-thường-gặp--cách-xử-lý)
9. [Thành viên thực hiện](#-thành-viên-thực-hiện)

---

## 🌟 Giới thiệu dự án

**FixMate** là nền tảng Web toàn diện giúp số hóa quy trình vận hành cho các trung tâm sửa chữa, bảo hành thiết bị công nghệ (Điện thoại, Laptop, Tablet, PC, Smartwatch). Hệ thống kết nối xuyên suốt **Khách hàng – Kỹ thuật viên – Quản trị viên** trong một quy trình khép kín, minh bạch và thời gian thực:

- **Đặt lịch & tra cứu công khai 24/7**: Khách hàng có thể xem bảng giá, đặt lịch hẹn từ xa, tra cứu tiến độ đơn hàng và kiểm tra thời hạn bảo hành điện tử.
- **Vận hành xưởng sửa chữa chuẩn hóa**: Vòng đời đơn hàng 8 trạng thái, tiếp nhận thiết bị tại quầy (IMEI/Serial, checklist ngoại quan), trừ/hoàn kho linh kiện an toàn chống xung đột (Row-level Locking), nghiệm thu KCS 8 bước và in phiếu A4.
- **Tích hợp AI Chatbot & Điều phối thông minh**: Trợ lý AI hỗ trợ tư vấn lỗi cơ bản, xử lý khẩn cấp (máy rơi nước, phồng pin), tra cứu đơn hàng và đặt lịch hội thoại nhiều lượt; đi kèm tính năng **AI Dispatch** gợi ý phân công kỹ thuật viên theo chuyên môn và tải công việc.

---

## 🏗️ Kiến trúc hệ thống

Hệ thống được thiết kế theo mô hình **3 tầng dịch vụ độc lập** giao tiếp qua REST API, WebSocket và dùng chung CSDL MySQL:

```mermaid
flowchart LR
    FE["Frontend (React 19 + Vite)<br/>http://localhost:5173"]
    BE["Backend API (Node.js + Express + Socket.IO)<br/>http://localhost:5000"]
    AI["AI Service (Python FastAPI)<br/>http://localhost:8000"]
    CHROMA[("ChromaDB<br/>Vector Store")]
    GEMINI["Gemini API (LangChain)<br/>Xoay vòng đa Key"]
    OLLAMA["Ollama Local LLM<br/>qwen2.5:1.5b (:11434)"]
    DB[("MySQL 8.0<br/>repair_system_db (:3306)")]

    FE <-->|"REST API + Socket.IO"| BE
    BE <-->|"Sequelize ORM"| DB
    BE <-->|"Proxy /api/ai/* + X-AI-Admin-Key"| AI
    AI <-->|"Hybrid Vector Search"| CHROMA
    AI <-->|"PyMySQL (Direct Knowledge + Agent)"| DB
    AI -->|"Ưu tiên 1"| GEMINI
    AI -->|"Fallback nếu hết quota/mất mạng"| OLLAMA
```

---

## 🚀 Tính năng chính theo 4 nhóm tác nhân

### 1. Khách vãng lai (Public — không cần đăng nhập)
- Xem trang chủ giới thiệu, danh mục dịch vụ & bảng giá công khai (`/services`), tin tức công nghệ (`/news`).
- **Đặt lịch sửa chữa trực tuyến** (`/booking`) và **Tra cứu tiến độ đơn hàng** bằng Mã đơn / SĐT (`/tracking`).
- **Đăng ký & Khôi phục mật khẩu**: Tự tạo tài khoản khách hàng (`/register` hoặc tab Đăng ký tại `/login`) và gửi yêu cầu khôi phục mật khẩu tới Quản trị viên.
- Tương tác 24/7 với **Trợ lý AI Chatbot** (tư vấn lỗi, báo giá tham khảo, tra cứu đơn, đặt lịch trực tiếp qua chat).

### 2. Khách hàng (`Customer` — `/customer/*`)
- Quản lý hồ sơ cá nhân, đổi mật khẩu (`/customer/settings`).
- Quản lý danh sách thiết bị cá nhân (`/customer/devices`).
- Đặt lịch sửa chữa (`/customer/booking`), theo dõi danh sách & tiến độ đơn hàng, **xác nhận báo giá sửa chữa**, hủy đơn khi còn ở trạng thái cho phép (`/customer/orders`).
- Gửi yêu cầu **hỗ trợ / khiếu nại bảo hành** trực tuyến và chat với Trợ lý AI (`/customer/support`).
- Xem lịch sử sửa chữa & **Sổ bảo hành điện tử** (`/customer/warranty`).
- Đánh giá sao & nhận xét chất lượng dịch vụ sau khi hoàn thành.
- Nhận thông báo tiến độ thời gian thực qua WebSocket (`/customer/notifications`).

### 3. Kỹ thuật viên (`Technician` — `/tech/*`)
- Xem danh sách công việc được phân công (`/tech/tasks`).
- **Tiếp nhận thiết bị tại quầy** (`/tech/intake`): tạo/chọn khách hàng, ghi nhận IMEI/Serial, ngoại quan, phụ kiện kèm theo.
- **Xử lý ca sửa chữa (`TaskProcessModal`)**: cập nhật chẩn đoán, chuyển trạng thái theo State Machine 8 bước, thêm dịch vụ & xuất linh kiện từ kho (tự động tính công, linh kiện, giảm giá, VAT), đính kèm ảnh trước/sau sửa, nghiệm thu KCS và bàn giao/in phiếu A4.
- Tra cứu tồn kho linh kiện (`/tech/stock`), tra cứu dịch vụ (`/tech/services`), tra cứu bảo hành theo IMEI/Serial (`/tech/warranty-lookup`), cẩm nang pan bệnh (`/tech/knowledge`) và xem hiệu suất cá nhân (`/tech/performance`).

### 4. Quản trị viên (`Admin` — `/admin/*`)
- Bảng điều khiển tổng quan (`/admin`) và **Báo cáo doanh thu, hiệu suất KTV, xuất file CSV** (`/admin/reports`).
- Giám sát toàn bộ đơn sửa chữa (`/admin/orders`), phân công KTV thủ công hoặc dùng **AI Dispatch** gợi ý KTV tối ưu.
- Quản lý người dùng (`/admin/users`), đội ngũ KTV (`/admin/technicians`), khách hàng (`/admin/customers`) và cấu hình phân quyền RBAC (`/admin/roles`).
- Quản lý kho linh kiện & nhập kho (`/admin/inventory`), dịch vụ (`/admin/services`), danh mục & thương hiệu (`/admin/categories`), đánh giá khách hàng (`/admin/reviews`).
- **Quản trị tri thức AI Chatbot**: quản lý FAQ (`/admin/chatbot`), upload & đồng bộ tài liệu tri thức `.pdf/.docx/.txt/.md` vào **ChromaDB** (`/admin/ai-knowledge`), theo dõi trạng thái Gemini/Ollama.
- Xem **Nhật ký hoạt động hệ thống** (`/admin/logs`) và cấu hình thông tin cửa hàng, hotline, địa chỉ (`/admin/settings`).

---

## 🛠️ Công nghệ sử dụng

| Phân hệ | Công nghệ & Thư viện |
| :--- | :--- |
| **Frontend (`fe/`)** | React 19, Vite 8, React Router v7, Tailwind CSS 3, Axios, Socket.IO Client, Recharts, Lucide React, React Hot Toast |
| **Backend (`be/`)** | Node.js, Express 4, Sequelize 6, MySQL2, Socket.IO 4, JWT (`jsonwebtoken`), `bcryptjs`, Joi, Multer (kiểm tra Magic Bytes), Rate Limit 2 lớp (Sliding Window + `CF-Connecting-IP`), Helmet, CORS |
| **AI Service (`ai/`)** | Python, FastAPI, Uvicorn, PyMySQL, **ChromaDB**, **LangChain** (`langchain-google-genai`), **Gemini API** (`gemini-3.5-flash-lite` xoay vòng đa key), Ollama Local LLM (`qwen2.5:1.5b` fallback), PyPDF2, `docx2txt` |
| **Cơ sở dữ liệu** | MySQL 8.0 / MariaDB (21 bảng trong `repair_system_db.sql`) |

---

## 📁 Cấu trúc thư mục

```text
KLTN/
├── fe/                         # Frontend React + Vite (port 5173)
│   ├── src/
│   │   ├── api/                # Axios client & các module gọi API
│   │   ├── components/         # UI dùng chung, Layout, Orders, Tech, AI Chat Widget
│   │   ├── context/            # AuthContext, NotificationContext (Socket.IO), SettingsContext
│   │   ├── pages/              # 4 cổng: auth/, customer/, technician/, admin/, common/
│   │   └── routes/             # AppRoutes & RoleGuard
│   └── .env.example
├── be/                         # Backend Node.js + Express + Socket.IO (port 5000)
│   ├── src/
│   │   ├── config/             # Kết nối MySQL/Sequelize, cấu hình JWT
│   │   ├── controllers/        # Tiếp nhận HTTP request
│   │   ├── middlewares/        # Auth JWT, RoleGuard, Upload Magic Bytes, Validate, ErrorHandler
│   │   ├── models/             # 21 Sequelize Models & Associations
│   │   ├── routes/             # REST API routes & AI Service proxy (/api/ai/*)
│   │   ├── services/           # Business logic, Transactions, Socket.IO, AI Dispatch
│   │   └── validators/         # Joi validation schemas
│   ├── server.js & app.js
│   └── .env.example
├── ai/                         # AI Service Python FastAPI (port 8000)
│   ├── app/                    # main.py, agent.py, rag_engine.py, llm_service.py, validator.py...
│   ├── data/knowledge_docs/    # Tài liệu tham khảo RAG và ghi chú quy tắc không nạp vào RAG
│   ├── main.py
│   ├── requirements.txt
│   └── .env.example
├── docs/                       # Bộ tài liệu đồ án KLTN (Proposal, Plan, DB, UI, Test...)
├── repair_system_db.sql        # File dump CSDL đầy đủ (21 bảng + dữ liệu mẫu)
├── taikhoan.txt                # Danh sách tài khoản test theo từng vai trò
└── README.md
```

---

## ⚙️ Hướng dẫn cài đặt & khởi chạy chi tiết

### Yêu cầu môi trường (Prerequisites)
- **Node.js**: v18 trở lên (khuyến nghị v20 hoặc v22/v24) kèm `npm`.
- **Python**: 3.11 – 3.14 kèm `pip`.
- **MySQL**: MySQL Server 8.0+ (hoặc XAMPP / Laragon / MariaDB).
- **Ollama** *(tùy chọn — để chạy LLM cục bộ)*: tải tại [https://ollama.com](https://ollama.com). Nếu không cài Ollama, AI Service vẫn chạy bình thường ở chế độ **Fallback** dựa trên CSDL và tài liệu tri thức.

---

### Bước 1: Clone mã nguồn

```bash
git clone <URL_REPOSITORY_CUA_BAN>
cd KLTN
```

---

### Bước 2: Khởi tạo cơ sở dữ liệu MySQL

> ⚠️ **Lưu ý quan trọng:** Hãy import trực tiếp file `repair_system_db.sql` có sẵn ở thư mục gốc (đã chứa đủ 21 bảng và dữ liệu mẫu chuẩn). **Không** chạy `npm run db:seed` vì file seeder cũ có cấu trúc trạng thái khác.

1. Đảm bảo dịch vụ **MySQL** đang chạy (trên Windows nếu cài MySQL Server 8.0, mở PowerShell quyền Administrator và chạy `Start-Service MySQL80`; nếu dùng XAMPP thì bấm **Start** MySQL).
2. Tạo database `repair_system_db` và import dữ liệu:

**Trên Windows (PowerShell):**
```powershell
# Tạo database (nhập mật khẩu root nếu có; bỏ -p nếu root không có mật khẩu)
& "C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe" -u root -p -e "CREATE DATABASE IF NOT EXISTS repair_system_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"

# Import dữ liệu mẫu
cmd /c '"C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe" -u root -p repair_system_db < repair_system_db.sql'
```

**Trên macOS / Linux (hoặc nếu `mysql` đã có sẵn trong PATH):**
```bash
mysql -u root -p -e "CREATE DATABASE IF NOT EXISTS repair_system_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
mysql -u root -p repair_system_db < repair_system_db.sql
```

*(Ngoài ra, bạn có thể import `repair_system_db.sql` trực tiếp bằng **phpMyAdmin**, **MySQL Workbench** hoặc **DBeaver**).*

---

### Bước 3: Cấu hình biến môi trường (`.env`)

Tạo file `.env` từ `.env.example` ở từng phân hệ:

#### 3.1. Backend (`be/.env`)
```env
NODE_ENV=development
PORT=5000

DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASS=mat_khau_mysql_cua_ban
DB_NAME=repair_system_db
DB_DIALECT=mysql

JWT_SECRET=fixmate_super_secret_jwt_key_2026
JWT_EXPIRES_IN=7d
JWT_REFRESH_SECRET=fixmate_refresh_secret_key_2026
JWT_REFRESH_EXPIRES_IN=30d

CORS_ORIGIN=http://localhost:3000,http://localhost:5173
BCRYPT_SALT_ROUNDS=12

AI_SERVICE_URL=http://localhost:8000
AI_INTERNAL_API_KEY=fixmate_internal_secret_key_match_with_ai_env
```

#### 3.2. AI Service (`ai/.env`)
```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASS=mat_khau_mysql_cua_ban
DB_NAME=repair_system_db

AI_HOST=0.0.0.0
AI_PORT=8000

OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_MODEL=qwen2.5:1.5b

GEMINI_MODEL=gemini-3.5-flash-lite
GEMINI_API_KEYS=key1,key2,key3,key4

BE_API_URL=http://localhost:5000/api
AI_INTERNAL_API_KEY=fixmate_internal_secret_key_match_with_ai_env
CORS_ORIGINS=http://localhost:3000,http://localhost:5173,http://localhost:5000
```

> 🔑 **Bắt buộc:** Giá trị `DB_PASS` và `AI_INTERNAL_API_KEY` trong `be/.env` và `ai/.env` phải **giống hệt nhau**.

#### 3.3. Frontend (`fe/.env` — tùy chọn, mặc định đã trỏ `http://localhost:5000/api`)
```env
VITE_API_URL=http://localhost:5000/api
```

---

### Bước 4: Khởi chạy Backend (Terminal 1)

```bash
cd be
npm install
npm run dev
```
- Khi khởi động, Backend tự động kiểm tra kết nối MySQL và đảm bảo các cột bảo mật bảng `users`.
- Kiểm tra thành công: truy cập `http://localhost:5000/api/health` → trả về `"status": "success"`.

---

### Bước 5: Khởi chạy AI Service (Terminal 2)

```bash
cd ai
python -m venv .venv
```

Kích hoạt môi trường ảo:
- **Windows (PowerShell):** `.\.venv\Scripts\Activate.ps1`
- **Windows (CMD):** `.venv\Scripts\activate.bat`
- **macOS / Linux:** `source .venv/bin/activate`

Cài đặt thư viện và chạy server:
```bash
# Nếu dùng Python 3.11 / 3.12:
pip install -r requirements.txt

# Nếu dùng Python 3.13 / 3.14 (tránh lỗi build pydantic==2.9.2):
pip install fastapi "uvicorn[standard]" pymysql python-dotenv pydantic httpx python-multipart PyPDF2 docx2txt requests chromadb "tokenizers==0.23.3" google-genai langchain-core langchain-google-genai

# Khởi chạy AI Service:
python main.py
```
- Kiểm tra thành công: truy cập `http://localhost:8000/health`.

#### *(Tùy chọn) Bật Ollama LLM cục bộ (Terminal riêng)*
```bash
ollama pull qwen2.5:1.5b
ollama serve
```
*(Nếu không bật Ollama, chatbot vẫn trả lời bình thường bằng chế độ Fallback từ dữ liệu MySQL và 7 tài liệu tri thức `.md`).*

---

### Bước 6: Khởi chạy Frontend (Terminal 3)

```bash
cd fe
npm install
npm run dev
```
- Mở trình duyệt truy cập: **`http://localhost:5173`**

---

## 👤 Tài khoản dùng thử (Demo)

Sau khi import `repair_system_db.sql`, bạn có thể đăng nhập tại `http://localhost:5173/login` bằng các tài khoản mẫu sau (xem đầy đủ trong file [taikhoan.txt](taikhoan.txt)):

| Vai trò | Email | Mật khẩu | Trang sau khi đăng nhập |
| :--- | :--- | :--- | :--- |
| **Quản trị viên (Admin)** | `admin@repairsystem.vn` | `Admin@123` | `/admin` |
| **Kỹ thuật viên (Apple)** | `kythuat1@repairsystem.vn` | `Tech@123` | `/tech/tasks` |
| **Kỹ thuật viên (Android)** | `kythuat2@repairsystem.vn` | `Tech@123` | `/tech/tasks` |
| **Kỹ thuật viên (Laptop/PC)** | `kythuat3@repairsystem.vn` | `Tech@123` | `/tech/tasks` |
| **Khách hàng (Customer)** | `khachhang1@gmail.com` | `Cust@123` | `/customer` |

*(Khách vãng lai cũng có thể tự tạo tài khoản mới tại `http://localhost:5173/register`).*

---

## 🩺 Các lỗi thường gặp & cách xử lý

1. **`Access denied for user 'root'@'localhost' (using password: NO)`**
   - MySQL trên máy bạn có đặt mật khẩu cho user `root`. Hãy điền đúng mật khẩu vào `DB_PASS=` trong cả `be/.env` và `ai/.env`.
2. **Lỗi `pydantic-core` khi chạy `pip install -r requirements.txt` trên Python 3.13 / 3.14**
   - Không dùng bản ghim cũ `pydantic==2.9.2`; hãy chạy lệnh cài phiên bản mới nhất ở Bước 5.
3. **PowerShell chặn chạy `.\.venv\Scripts\Activate.ps1` (ExecutionPolicy)**
   - Chạy một lần lệnh sau trong PowerShell: `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`, sau đó kích hoạt lại `.venv`.
4. **Chatbot phản hồi chậm hoặc báo chưa kết nối LLM**
   - Kiểm tra xem Terminal 2 (`ai`, port `8000`) đã chạy chưa. Nếu muốn phản hồi sinh tự nhiên bằng LLM, hãy chạy `ollama serve` và đảm bảo đã `ollama pull qwen2.5:1.5b`.
5. **Chroma cảnh báo `Tokenizer` không có `enable_truncation` khi đồng bộ vector**
   - Chroma đang dùng API Tokenizers 0.x; Tokenizers 1.x đã bỏ `enable_truncation`. Trong thư mục `ai`, cài đúng bản đã ghim bằng `.\.venv\Scripts\python.exe -m pip install "tokenizers==0.23.3"`, rồi khởi động lại AI Service. Log cần có `ChromaDB synced`; nếu vẫn báo bỏ qua đồng bộ thì kiểm tra package thực tế trong đúng `.venv`.
6. **Admin không thể upload/đồng bộ tài liệu tri thức AI (lỗi 401/503)**
   - Đảm bảo `AI_INTERNAL_API_KEY` trong `be/.env` và `ai/.env` có giá trị giống hệt nhau và không để trống.

---

## 👥 Thành viên thực hiện (Nhóm KLTN-04)

| STT | Họ và tên | Mã sinh viên | Vai trò |
| :-: | :--- | :---: | :--- |
| 1 | **Nguyễn Minh Khôi** | `27211201759` | Nhóm trưởng / Scrum Master |
| 2 | **Nguyễn Anh Huy Toàn** | `28211150107` | Thành viên |
| 3 | **Nguyễn Duy Nghĩa** | `28211152258` | Thành viên |
| 4 | **Nguyễn Ngọc Khánh** | `28214333071` | Thành viên |
| 5 | **Tân Khương Vỹ** | `28211150502` | Thành viên |

---

*Dự án được phát triển phục vụ mục đích học tập và bảo vệ Khóa luận Tốt nghiệp tại Khoa Công nghệ Thông tin — Đại học Duy Tân.*
