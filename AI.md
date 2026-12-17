# 🤖 BÁO CÁO TỔNG HỢP CHỨC NĂNG AI TRONG HỆ THỐNG FIXMATE

Tài liệu này tổng hợp toàn bộ kiến trúc, luồng xử lý, công nghệ và tính năng Trí tuệ nhân tạo (AI) đang vận hành thực tế trong hệ thống **FixMate**.

---

## 1. Kiến trúc tổng thể tầng AI

Hệ thống AI của FixMate được tách thành một microservice độc lập chạy bằng **Python FastAPI** (cổng `8000`), giao tiếp với **Backend Node.js** (cổng `5000`) qua HTTP Proxy bảo mật bằng `X-AI-Admin-Key` và dùng chung cơ sở dữ liệu **MySQL (`repair_system_db`)**:

```mermaid
flowchart LR
    FE["Frontend (AIChatWidget, Admin AI Knowledge, AiDispatchModal)"]
    BE["Backend Node.js (:5000)<br/>Proxy /api/ai/* + Rate Limit"]
    AI["AI Service FastAPI (:8000)<br/>Agent + Hybrid RAG + Validator"]
    CHROMA[("ChromaDB Vector Store<br/>ai/data/chroma_db/")]
    DB[("MySQL 8.0<br/>repair_system_db")]
    GEMINI["Gemini API (LangChain)<br/>Xoay vòng 4 API Key"]
    OLLAMA["Ollama Local LLM<br/>qwen2.5:1.5b (:11434)"]

    FE <--> BE
    BE <--> AI
    AI <--> CHROMA
    AI <--> DB
    AI -->|"Ưu tiên 1"| GEMINI
    AI -->|"Fallback 1 (nếu hết quota/mất mạng)"| OLLAMA
    AI -->|"Fallback 2"| DB
```

---

## 2. Các công nghệ AI đang sử dụng

| Thành phần | Công nghệ thực tế | File cấu hình / mã nguồn |
| :--- | :--- | :--- |
| **AI Microservice** | Python, FastAPI, Uvicorn, Pydantic | [ai/app/main.py](ai/app/main.py) |
| **Vector Database** | **ChromaDB** (`PersistentClient`, collection `fixmate_knowledge`, Cosine Similarity) | [ai/app/rag_engine.py](ai/app/rag_engine.py) |
| **LLM Framework & API** | **LangChain** (`langchain-core`, `langchain-google-genai`) + **Gemini API** (`gemini-3.5-flash-lite`) | [ai/app/llm_service.py](ai/app/llm_service.py) |
| **Local LLM (Dự phòng)** | **Ollama** (`qwen2.5:1.5b`) tự động khởi động nếu cần | [ai/app/llm_service.py](ai/app/llm_service.py) |
| **CSDL Tri thức trực tiếp** | **PyMySQL** đọc trực tiếp bảng `services`, `spare_parts`, `chatbot_knowledge_base`, `system_settings` | [ai/app/database.py](ai/app/database.py) |

---

## 3. Các chức năng AI chính trong hệ thống

### 3.1. Chatbot Trợ lý Ảo "Linh" (Khách vãng lai & Khách hàng)
Tích hợp tại `AIChatWidget` (góc phải màn hình) và trang Hỗ trợ khách hàng (`/customer/support`).

1. **Truy xuất tri thức lai (Hybrid RAG: ChromaDB + MySQL + Markdown)**
   - Tự động nạp dữ liệu thời gian thực từ MySQL (`services`, `spare_parts`, `chatbot_knowledge_base`, `system_settings`) và 7 tài liệu Markdown trong `ai/data/knowledge_docs/` vào **ChromaDB**.
   - Khi khách hỏi, hệ thống thực hiện **tìm kiếm lai**: kết hợp độ tương đồng Vector Cosine từ **ChromaDB** với bộ chấm điểm từ khóa/bi-gram chuẩn hóa tiếng Việt có dấu & không dấu (`remove_accents`).
   - Giá dịch vụ, linh kiện và chính sách bảo hành được lấy trực tiếp từ dữ liệu thật, hạn chế tối đa việc LLM tự bịa giá.

2. **AI Agent thực hiện tác vụ có cấu trúc (`ai/app/agent.py`)**
   - **Tra cứu tiến độ đơn hàng**: Tự động nhận diện mã đơn (`RP-YYYYMMDD-XXXX`) hoặc số điện thoại để truy vấn trạng thái, kỹ thuật viên phụ trách, lịch sử cập nhật và chi phí.
   - **Đặt lịch sửa chữa hội thoại nhiều lượt (Multi-turn Slot Filling)**:
     - Hỗ trợ cả **đặt lịch 1 câu** (trích xuất đồng thời Tên, SĐT, Thiết bị, Lỗi, Ngày hẹn) và **hội thoại từng bước**.
     - Tự động kiểm tra trùng đơn đang hoạt động cho cùng thiết bị, tạo đơn trực tiếp vào MySQL và gửi thông báo realtime cho Admin/KTV.
   - **Kiểm tra lịch rảnh kỹ thuật viên**: Truy vấn số lượng đơn đang xử lý của từng KTV.

3. **Xử lý ngữ cảnh nhiều lượt (`ai/app/conversation_memory.py`)**
   - Ghi nhớ thiết bị và lỗi khách vừa nhắc ở các câu trước (VD: câu 1 hỏi *"Thay pin iPhone 14 bao nhiêu?"*, câu 2 hỏi *"Mất bao lâu?"* vẫn hiểu là đang hỏi cho iPhone 14).
   - Giới hạn tối đa `500` phiên trong `session_store` để tránh tràn RAM.

4. **Bộ lọc an toàn & Kiểm duyệt đầu vào (`ai/app/validator.py`)**
   - **Cảnh báo khẩn cấp tức thì**: Tự động phát hiện từ khóa *rơi nước / vào nước / phồng pin* để hướng dẫn tắt nguồn, không cắm sạc trước khi xử lý tiếp.
   - **Chặn ngoài phạm vi & nội dung độc hại**: Từ chối khéo léo các câu hỏi không thuộc thiết bị công nghệ số (xe cộ, đồ gia dụng, đồng hồ cơ), chặn yêu cầu vi phạm pháp luật (bẻ khóa iCloud trộm cắp, cài phần mềm nghe lén), chặn prompt injection và kiểm tra định dạng SĐT/ngày hẹn hợp lệ.

---

### 3.2. Cơ chế xoay vòng đa Key Gemini & Dự phòng 3 tầng (`ai/app/llm_service.py`)
- **Xoay vòng 4 API Key (Round-Robin + Cooldown)**:
  - Hệ thống cấu hình 4 key qua biến `GEMINI_API_KEYS` trong `ai/.env`.
  - Mỗi lượt gọi xoay vòng qua key kế tiếp; nếu một key gặp lỗi `429` (hết quota phút) hoặc lỗi kết nối, key đó tự động vào trạng thái tạm nghỉ (`60s` với lỗi mạng/quota, `300s` với lỗi key) và **chuyển ngay sang key tiếp theo**.
- **Chuỗi dự phòng 3 tầng (Resilient Fallback)**:
  1. **Tầng 1:** Gọi **Gemini API** qua **LangChain (`ChatGoogleGenerativeAI`)**.
  2. **Tầng 2:** Nếu hết quota cả 4 key hoặc mất Internet → tự động chuyển sang **Ollama local (`qwen2.5:1.5b`)**.
  3. **Tầng 3:** Nếu Ollama cũng tắt → tự động dùng **Fallback từ dữ liệu ngữ cảnh ChromaDB/MySQL**.

---

### 3.3. Điều phối Kỹ thuật viên thông minh — AI Dispatch (`be/src/services/order.service.js`)
- Sử dụng tại trang Quản lý đơn hàng của Admin (`/admin/orders` qua `AiDispatchModal`).
- Phân tích thiết bị và mô tả lỗi của đơn hàng, đối chiếu với chuyên môn từng kỹ thuật viên (Apple, Android, Laptop/PC, Màn hình/Ép kính) và **trừ điểm theo số lượng đơn đang xử lý** (`activeTasksCount`) để đề xuất danh sách KTV phù hợp nhất kèm tỷ lệ phù hợp (%) và lý do gợi ý.

---

### 3.4. Quản trị tri thức AI cho Admin (`/admin/ai-knowledge` & `/admin/chatbot`)
- **Upload tài liệu đa định dạng**: Hỗ trợ `.pdf`, `.docx`, `.txt`, `.md` (kiểm tra Magic Bytes và chống Path Traversal).
- **Thêm/Sửa/Xóa & Đồng bộ tức thời (Re-index)**: Admin có thể thêm kiến thức thủ công hoặc bấm đồng bộ lại toàn bộ dữ liệu từ MySQL + file tài liệu vào **ChromaDB**.
- **Giám sát trạng thái AI**: Xem số lượng vector trong ChromaDB, trạng thái kết nối Gemini/Ollama (`GET /health`, `GET /llm/status`) và thử nghiệm chat trực tiếp trên trang quản trị.

---

## 4. Bảo mật & Chống Spam cho các API AI
- **Xác thực nội bộ (`X-AI-Admin-Key`)**: Các endpoint quản trị tri thức (`/knowledge/*`, `/llm/*`) bắt buộc có secret key khớp giữa `be/.env` và `ai/.env` (so sánh constant-time `hmac.compare_digest`).
- **Rate Limit 2 lớp (Sliding Window)**:
  - Backend (`/api/ai/chat`, `/api/chatbot`, `/api/chat`): giới hạn `25 tin nhắn / 5 phút / IP`.
  - AI Service (`POST /chat`): giới hạn `30 request / 5 phút / IP`.
  - Tự động đọc đúng IP thật của người dùng qua Cloudflare (`CF-Connecting-IP` → `X-Forwarded-For` → `req.ip`) khi deploy qua tên miền `https://fixmate.top`.
