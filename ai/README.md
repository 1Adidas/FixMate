# FixMate AI Service

## 🤖 Kiến trúc hệ thống

```
FE (React) ←→ BE (Node.js :5000) ←proxy→ AI Service (Python FastAPI :8000)
                                               ├── Knowledge Engine (Direct MySQL DB)
                                               ├── LLM (Ollama local)
                                               └── Agent (Order/Booking)
```

## 🚀 Khởi động

### 1. Cài đặt dependencies
```powershell
# Tạo môi trường ảo nếu chưa có
if (-not (Test-Path .venv\Scripts\python.exe)) { python -m venv .venv }
```

- Python 3.11/3.12: cài từ `requirements.txt`:
  ```powershell
  .\.venv\Scripts\python.exe -m pip install -r requirements.txt
  ```
- Python 3.13/3.14: dùng lệnh cài package tương thích ở `../README.md`, Bước 5; file requirements đang ghim bản Pydantic cũ.

### 2. (Tùy chọn) Cài Ollama và model LLM
```bash
# Tải Ollama từ https://ollama.ai
ollama pull qwen2.5:1.5b  # Model nhẹ, nhanh (~1GB)
# Hoặc: ollama pull llama3.2:3b  # Model cân bằng (~2GB)
```

### 3. Khởi động AI Service
```powershell
# Luôn chạy bằng Python trong .venv
.\.venv\Scripts\python.exe -m uvicorn app.main:app --host 0.0.0.0 --port 8000

# Hoặc chạy entry point
.\.venv\Scripts\python.exe main.py
```

### 4. Windows: Click đúp vào start.bat

## 📡 API Endpoints

| Method | Endpoint | Mô tả |
|--------|----------|-------|
| POST | `/chat` | Chat với RAG + Agent |
| GET | `/health` | Kiểm tra trạng thái |
| POST | `/knowledge/upload` | Upload tài liệu (PDF, DOCX, TXT) |
| POST | `/knowledge/add` | Thêm kiến thức thủ công |
| POST | `/knowledge/reload-db` | Đồng bộ từ database |
| GET | `/knowledge/stats` | Thống kê knowledge base |
| GET | `/llm/status` | Kiểm tra Ollama |
| POST | `/llm/pull` | Pull model Ollama |

## 🧠 Tính năng AI

### Knowledge Engine (MySQL Direct)
- Nạp dữ liệu từ MySQL Backend (services, spare_parts, chatbot_knowledge_base, settings) khi khởi động hoặc reload, rồi dùng snapshot trong bộ nhớ cho các lượt chat
- Tự động đồng bộ dịch vụ, giá tiền, linh kiện và FAQ từ hệ thống
- Hỗ trợ tải thêm tài liệu và đồng bộ tức thời
- Tìm kiếm từ khóa và ChromaDB; nếu ChromaDB lỗi, hệ thống còn tìm từ khóa nhưng tìm kiếm ngữ nghĩa sẽ yếu hơn

### Agent (Structured Tasks)
- **Tra cứu đơn hàng**: Theo mã RP-YYYYMMDD-XXXX hoặc SĐT
- **Đặt lịch sửa chữa**: Multi-turn conversation flow
  - Thu thập: Tên, SĐT, thiết bị, lỗi, ngày hẹn
  - Tự động tạo đơn hàng trong CSDL
  - Gửi notification cho admin
- **Kiểm tra KTV**: Xem lịch trống kỹ thuật viên
- **Xem lịch sử**: Full status history của đơn

### LLM (Ollama Local)
- Model mặc định: `qwen2.5:1.5b` (nhẹ, nhanh, tiếng Việt tốt)
- Nếu có Gemini API key, thử Gemini trước; sau đó mới thử Ollama
- Câu hỏi dịch vụ/giá được đối chiếu với danh mục MySQL trước khi gọi LLM
- Tài liệu Markdown chỉ được truy xuất để cung cấp thông tin tham khảo cho khách; không phải dữ liệu huấn luyện model
- Bốn tệp `01`, `02`, `03`, `05` là ghi chú quy tắc vận hành, được loại khỏi RAG/ChromaDB; quy tắc áp dụng nằm trong System Prompt và các xử lý xác định trong mã

## Nguồn dữ liệu và thứ tự xử lý câu hỏi

```text
Tin nhắn khách
  → Lọc lời chào / câu hỏi an toàn khẩn cấp
  → Câu hỏi dịch vụ, khả năng nhận, giá, thời gian: đối chiếu các dòng services trong MySQL
  → Câu hỏi chính sách: chỉ trả lời nếu có cấu hình hiện hành đã xác nhận
  → Câu hỏi kỹ thuật: tra tài liệu tham khảo, rồi dùng Gemini/Ollama để giải thích
  → Không đủ dữ liệu: hỏi thêm model hoặc nói rõ chưa xác nhận
```

- `services` trong MySQL là nguồn chính thức cho tên dịch vụ, model được nêu, giá niêm yết và thời gian dự kiến. Không áp giá cho model chưa được xác nhận.
- Sau khi sửa `services`, `system_settings` hoặc FAQ trong MySQL, khởi động lại AI Service hoặc gọi endpoint quản trị `POST /knowledge/reload-db` để nạp snapshot mới; endpoint này cần quyền admin.
- `spare_parts` chỉ thể hiện dữ liệu linh kiện; không tự chứng minh cửa hàng có dịch vụ lắp/thay.
- `system_settings` là nguồn cho địa chỉ, hotline và giờ mở cửa. Nếu không có bản ghi thì chatbot phải nói chưa xác nhận.
- Chỉ các tài liệu có thông tin tham khảo hướng tới khách mới được nạp vào RAG. Các tệp `01_chinh_sach_bao_hanh_toan_dien.md`, `02_quy_trinh_sua_chua_minh_bach.md`, `03_bang_gia_dich_vu_va_linh_kien.md` và `05_chinh_sach_khuyen_mai_uu_dai.md` bị loại khỏi chỉ mục vì chứa quy tắc/hướng dẫn nội bộ; quy tắc tương ứng được áp dụng từ System Prompt và mã xử lý.
- Khi đồng bộ ChromaDB, các vector cũ không còn trong tài liệu RAG hiện hành được xóa khỏi collection.
- Các dòng có tên `Test`, `Demo`, `Sample`, `Dummy` hoặc `Internal` bị loại khỏi danh sách khách hàng.
- Khi danh mục không có mục khớp, chatbot không kết luận cửa hàng chắc chắn có hoặc không làm; nhân viên cần xác nhận.

## Cập nhật môi trường khi triển khai

Sau khi cập nhật mã nguồn, cài dependencies bằng đúng Python trong `.venv`:

```powershell
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
```

Với Python 3.13/3.14, dùng lệnh cài thủ công ở `../README.md` → Bước 5 (để tránh lỗi bản Pydantic đã ghim); lệnh đó cũng ghim `tokenizers==0.23.3`.

Trong log khởi động, tìm `ChromaDB synced`. Nếu thấy `ChromaDB sync skipped`, ChromaDB chưa lập chỉ mục ngữ nghĩa thành công; hệ thống vẫn có tìm kiếm từ khóa nhưng nên xử lý lỗi package trước khi đánh giá chất lượng RAG. `requirements.txt` ghim `tokenizers==0.23.3` vì ONNX embedder của Chroma gọi API Tokenizers 0.x.

## ⚙️ Cấu hình (.env)

```env
OLLAMA_MODEL=qwen2.5:1.5b    # Model Ollama
DB_HOST=localhost              # MySQL host
DB_NAME=repair_system_db       # CSDL Backend
```

## 🔗 Tích hợp BE (Node.js)

BE proxy `/api/ai/*` → AI Service port 8000

FE gọi: `POST /api/ai/chat` → BE → AI Service

## 📊 Models Ollama gợi ý

| Model | Size | Tốc độ | Chất lượng |
|-------|------|--------|------------|
| `qwen2.5:1.5b` | ~1GB | ⚡⚡⚡ | ⭐⭐⭐ |
| `qwen2.5:3b` | ~2GB | ⚡⚡ | ⭐⭐⭐⭐ |
| `llama3.2:3b` | ~2GB | ⚡⚡ | ⭐⭐⭐⭐ |
| `mistral:7b` | ~4GB | ⚡ | ⭐⭐⭐⭐⭐ |
