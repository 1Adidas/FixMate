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
- Truy vấn trực tiếp từ CSDL MySQL Backend (services, spare_parts, chatbot_knowledge_base, settings)
- Tự động đồng bộ dịch vụ, giá tiền, linh kiện và FAQ từ hệ thống
- Hỗ trợ tải thêm tài liệu và đồng bộ tức thời
- Tìm kiếm từ khóa và tiếng Việt có dấu / không dấu siêu tốc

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
- Fallback thông minh khi Ollama không có sẵn
- Smart rule-based responses cho các câu hỏi phổ biến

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
