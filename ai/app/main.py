"""
FastAPI Application - Main entry point for AI Service
Exposes REST endpoints for chat, knowledge management, and admin tools
"""
import hmac
import logging
import os
import re
import time
from collections import deque
from contextlib import asynccontextmanager
from typing import List, Optional
from pathlib import Path

from fastapi import FastAPI, HTTPException, UploadFile, File, Form, BackgroundTasks, Depends, Header, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel

from .config import settings
from .rag_engine import rag_engine, remove_accents
from .llm_service import llm_service, is_greeting
from .agent import (
    repair_agent,
    recover_booking_state_from_history,
    ORDER_CODE_PATTERN,
    is_user_inquiry,
    is_followup_booking_request,
    is_affirmative_consent,
    is_negative_booking_consent,
)
from .conversation_memory import ConversationContext, enrich_rag_query, detect_bot_question

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# In-memory session store (for multi-turn conversations, bounded to prevent memory leak)
# In production, use Redis
MAX_SESSIONS = 500
session_store: dict = {}

# Sliding-window rate limiter for direct AI /chat calls (30 req / 5 min per IP)
AI_CHAT_WINDOW_SEC = 300
AI_CHAT_MAX_REQ = 30
_chat_rate_store: dict = {}


def check_ai_chat_rate_limit(http_req: Request):
    cf_ip = http_req.headers.get("cf-connecting-ip")
    xff = http_req.headers.get("x-forwarded-for", "").split(",")[0].strip()
    client_ip = cf_ip or xff or (http_req.client.host if http_req.client else "unknown")
    now = time.time()
    cutoff = now - AI_CHAT_WINDOW_SEC
    dq = _chat_rate_store.get(client_ip)
    if dq is None:
        if len(_chat_rate_store) >= 2000:
            _chat_rate_store.pop(next(iter(_chat_rate_store)))
        dq = deque()
        _chat_rate_store[client_ip] = dq
    while dq and dq[0] <= cutoff:
        dq.popleft()
    if len(dq) >= AI_CHAT_MAX_REQ:
        retry_after = max(1, int(dq[0] + AI_CHAT_WINDOW_SEC - now))
        raise HTTPException(
            status_code=429,
            detail=f"Bạn gửi tin nhắn quá nhanh. Vui lòng thử lại sau {retry_after} giây.",
            headers={"Retry-After": str(retry_after)},
        )
    dq.append(now)


# ─── Startup & Shutdown ───────────────────────────────────────────────────────

@asynccontextmanager
async def lifespan(app: FastAPI):
    """Initialize services on startup"""
    logger.info("🚀 Starting FixMate AI Service...")
    if llm_service.gemini_keys:
        logger.info(
            "✅ Gemini configured: %d key(s), model %s (key values hidden)",
            len(llm_service.gemini_keys), llm_service.gemini_model,
        )
    else:
        logger.warning("⚠️ No Gemini API key loaded; chat will use Ollama fallback")

    # Initialize RAG engine (non-blocking)
    try:
        rag_engine.initialize()
        logger.info("✅ RAG Engine initialized")
    except Exception as e:
        logger.error(f"❌ RAG Engine init failed: {e}")

    # Check LLM availability & prewarm
    try:
        llm_ok = await llm_service.check_availability()
        if llm_ok:
            logger.info(f"✅ LLM is online! Active model: {llm_service.active_model}")
            import asyncio
            asyncio.create_task(llm_service.prewarm())
        else:
            logger.warning(f"⚠️ LLM not available. Using smart fallback responses.")
    except Exception as e:
        logger.warning(f"⚠️ LLM check failed: {e}")

    yield

    logger.info("👋 Shutting down AI Service...")


# ─── FastAPI App ──────────────────────────────────────────────────────────────

app = FastAPI(
    title="FixMate AI Service",
    description="RAG + Agent AI Service for FixMate customer support",
    version="1.0.0",
    lifespan=lifespan
)

# CORS (Strict whitelist - no wildcard '*' when credentials are enabled)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["Content-Type", "Authorization", "X-AI-Admin-Key", "Accept"],
)


# ─── Admin Authentication Dependency ──────────────────────────────────────────

def verify_admin_access(
    x_ai_admin_key: Optional[str] = Header(default=None, alias="X-AI-Admin-Key"),
):
    """
    Protect all Knowledge Base / RAG / LLM admin endpoints on the AI service.
    Requires internal shared secret header X-AI-Admin-Key matching AI_INTERNAL_API_KEY.
    Fails closed if AI_INTERNAL_API_KEY is not configured.
    """
    expected_key = (settings.AI_INTERNAL_API_KEY or "").strip()
    if not expected_key:
        raise HTTPException(
            status_code=503,
            detail="Dịch vụ AI chưa cấu hình AI_INTERNAL_API_KEY cho quyền quản trị",
        )
    if not x_ai_admin_key:
        raise HTTPException(
            status_code=401,
            detail="Vui lòng xác thực quản trị viên để thao tác kho tri thức AI",
        )
    if not hmac.compare_digest(x_ai_admin_key.strip(), expected_key):
        raise HTTPException(
            status_code=403,
            detail="Bạn không có quyền quản trị kho tri thức AI",
        )
    return True


# ─── Request/Response Models ──────────────────────────────────────────────────

class ChatMessage(BaseModel):
    role: str  # 'user' or 'assistant'
    content: str


class ChatRequest(BaseModel):
    message: str
    session_id: Optional[str] = None
    history: Optional[List[ChatMessage]] = []
    user_id: Optional[int] = None


class ChatResponse(BaseModel):
    reply: str
    session_id: str
    intent: Optional[str] = None
    sources: Optional[List[dict]] = []
    model: str = "rag-agent-v1"
    order_code: Optional[str] = None


class KnowledgeItem(BaseModel):
    title: str
    content: str
    source: str = "admin_upload"


class DocumentCreateRequest(BaseModel):
    filename: str
    title: Optional[str] = ""
    content: str


class DocumentUpdateRequest(BaseModel):
    title: Optional[str] = ""
    content: str


# ─── Main Chat Endpoint ───────────────────────────────────────────────────────

@app.post("/chat", response_model=ChatResponse)
async def chat(request: ChatRequest, http_req: Request):
    """
    Main chat endpoint with RAG + Agent pipeline:
    1. Check agent for structured tasks (order lookup, booking)
    2. Retrieve context from RAG
    3. Generate response with LLM (or smart fallback)
    """
    check_ai_chat_rate_limit(http_req)
    message = request.message.strip()
    if not message:
        raise HTTPException(status_code=400, detail="message cannot be empty")

    # Get or create session (evict oldest if cap exceeded)
    session_id = request.session_id or f"sess_{os.urandom(8).hex()}"
    if session_id not in session_store and len(session_store) >= MAX_SESSIONS:
        session_store.pop(next(iter(session_store)))
    session_state = session_store.get(session_id, {})

    # Extract history turns
    history_dicts = [
        {"role": msg.role, "content": msg.content}
        for msg in (request.history or [])
    ]

    # Recover booking flow from history if in-memory session was cleared after restart
    if not session_state and history_dicts:
        recovered = recover_booking_state_from_history(history_dicts)
        if recovered:
            session_state = recovered
            session_store[session_id] = session_state

    # Build multi-turn conversational context
    ctx = ConversationContext.from_history(history_dicts, session_state)

    try:
        order_code = None

        # Fast deterministic bypass: skip LLM intent classification when the turn
        # is already unambiguous (active booking step, order code, consent, greeting, follow-up booking).
        skip_llm_classifier = (
            (session_state.get("flow") == "booking" and not is_user_inquiry(message, step=session_state.get("step")))
            or bool(ORDER_CODE_PATTERN.search(message))
            or bool(
                session_state.get("awaiting_booking_consent")
                and (is_affirmative_consent(message) or is_negative_booking_consent(message))
            )
            or is_followup_booking_request(message, ctx)
            or is_greeting(message)
        )

        # Classify the complete turn and recent history before any structured flow.
        # If classification is unavailable/invalid, skip Agent actions and go to RAG.
        intent_classification = None if skip_llm_classifier else await llm_service.classify_intent(
            message=message,
            history=history_dicts,
            session_state=session_state,
        )
        cancel_booking_with_question = bool(
            intent_classification
            and intent_classification.get("cancel_booking")
            and intent_classification.get("has_question")
            and session_state.get("flow") == "booking"
        )

        # ─── Step 1: Run structured Agent only after validated intent JSON ──
        if cancel_booking_with_question:
            # Exit the form, then answer the customer's other question through RAG.
            agent_response, new_state, handled = "", {}, False
        elif intent_classification is not None:
            agent_response, new_state, handled = repair_agent.handle(
                message=message,
                session_state=session_state,
                context=ctx,
                intent_classification=intent_classification,
            )
        else:
            logger.warning("Intent classification unavailable; falling back to deterministic Agent rules")
            agent_response, new_state, handled = repair_agent.handle(
                message=message,
                session_state=session_state,
                context=ctx,
                intent_classification=None,
            )

        # Update session state
        if new_state != session_state:
            if new_state:
                session_store[session_id] = new_state
            elif session_id in session_store:
                del session_store[session_id]
            session_state = new_state

        if handled:
            # Extract order_code only if a new booking was successfully completed
            if 'Đặt lịch thành công' in agent_response:
                code_match = re.search(r'RP-\d{8}-\d{4}', agent_response)
                if code_match:
                    order_code = code_match.group(0)

            return ChatResponse(
                reply=agent_response,
                session_id=session_id,
                intent="agent_handled",
                order_code=order_code,
                sources=[]
            )

        # ─── Step 2: RAG Retrieval (with query enrichment) ────────────────
        context_docs = []
        try:
            enriched_query = enrich_rag_query(message, ctx)
            context_docs = rag_engine.retrieve(enriched_query, n_results=5)
        except Exception as e:
            logger.warning(f"RAG retrieval failed: {e}")

        # ─── Step 3: LLM / Smart Fallback Generation ──────────────────────
        reply = await llm_service.generate(
            prompt=message,
            context_docs=context_docs,
            history=history_dicts,
            session_state=session_state,
            service_catalog=rag_engine.get_customer_service_docs(),
        )

        # Answer first; only then ask for a clear opt-in to start the repair form.
        offer_booking_after_answer = bool(
            intent_classification
            and not intent_classification.get("cancel_booking")
            and intent_classification.get("has_question")
            and (
                intent_classification.get("explicit_booking_request")
                or intent_classification.get("booking_consent")
            )
        )
        if offer_booking_after_answer:
            reply += (
                "\n\nNếu anh/chị vẫn muốn gửi máy, em có thể ghi nhận yêu cầu sửa chữa. "
                "Anh/chị chỉ cần nhắn **Đồng ý đặt lịch** để bắt đầu nhé ạ."
            )
        if cancel_booking_with_question:
            reply += "\n\nDạ em đã dừng phiếu đặt lịch đang nhập theo yêu cầu của anh/chị ạ."

        # Update conversation memory; retain an active booking during business-info replies.
        if session_state.get('flow') == 'booking':
            # A business-information question can be answered during booking;
            # retain the user's collected booking fields for their next reply.
            updated_state = dict(session_state)
        else:
            updated_state = ctx.to_dict()
            for wf_key in ('flow', 'step', 'data', 'awaiting'):
                updated_state.pop(wf_key, None)
            if offer_booking_after_answer or any(
                marker in reply.lower()
                for marker in (
                    "có muốn chốt đặt lịch gói này luôn",
                    "có muốn chọn gói nào ở trên để em hỗ trợ đặt lịch",
                    "đồng ý đặt lịch",
                    "cho em xin họ tên, số điện thoại",
                )
            ):
                updated_state['awaiting_booking_consent'] = True
            elif session_state.get('awaiting_booking_consent'):
                updated_state.pop('awaiting_booking_consent', None)

        new_bot_q = detect_bot_question(reply)
        if new_bot_q:
            updated_state['last_bot_question'] = new_bot_q
        elif 'last_bot_question' in updated_state and not new_bot_q:
            del updated_state['last_bot_question']

        session_store[session_id] = updated_state

        # Build sources list
        sources = []
        for doc in context_docs[:3]:
            meta = doc.get('metadata', {})
            if meta.get('source'):
                sources.append({
                    "source": meta.get('source'),
                    "type": meta.get('type', meta.get('intent', ''))
                })

        return ChatResponse(
            reply=reply,
            session_id=session_id,
            intent="rag_chat",
            sources=sources,
            model=llm_service.active_model or settings.OLLAMA_MODEL
        )

    except Exception as e:
        logger.error(f"Chat error: {e}", exc_info=True)
        return ChatResponse(
            reply="Xin lỗi, hệ thống đang gặp lỗi khi xử lý tin nhắn. Anh/chị vui lòng thử lại sau ít phút ạ.",
            session_id=session_id,
            intent="error"
        )


# ─── Knowledge Management & Document Files (Admin Protected) ──────────────────

@app.get("/knowledge/documents", dependencies=[Depends(verify_admin_access)])
async def list_documents():
    """List all knowledge documents in knowledge base with stats"""
    files = rag_engine.get_document_files()
    return {
        "success": True,
        "total_files": len(files),
        "documents": files
    }


@app.get("/knowledge/documents/{filename}", dependencies=[Depends(verify_admin_access)])
async def get_document(filename: str):
    """Get full content of a specific knowledge document file"""
    try:
        doc = rag_engine.get_document_file_content(filename)
        return {"success": True, "document": doc}
    except ValueError as ve:
        raise HTTPException(status_code=400, detail=str(ve))
    except FileNotFoundError as fe:
        raise HTTPException(status_code=404, detail=str(fe))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/knowledge/documents", dependencies=[Depends(verify_admin_access)])
async def create_document(req: DocumentCreateRequest):
    """Create a new knowledge document file (Markdown/Text) and index it"""
    if not req.filename or not req.content:
        raise HTTPException(status_code=400, detail="Tên file và nội dung không được để trống")
    try:
        res = rag_engine.save_document_file(req.filename, req.content, req.title or "")
        return res
    except ValueError as ve:
        raise HTTPException(status_code=400, detail=str(ve))
    except Exception as e:
        logger.error(f"Error creating document: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.put("/knowledge/documents/{filename}", dependencies=[Depends(verify_admin_access)])
async def update_document(filename: str, req: DocumentUpdateRequest):
    """Update an existing knowledge document file and re-index it into RAG"""
    if not req.content:
        raise HTTPException(status_code=400, detail="Nội dung không được để trống")
    try:
        res = rag_engine.save_document_file(filename, req.content, req.title or "")
        return res
    except ValueError as ve:
        raise HTTPException(status_code=400, detail=str(ve))
    except Exception as e:
        logger.error(f"Error updating document: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.delete("/knowledge/documents/{filename}", dependencies=[Depends(verify_admin_access)])
async def delete_document(filename: str):
    """Delete a knowledge document file from disk and remove from RAG"""
    try:
        res = rag_engine.delete_document_file(filename)
        return res
    except ValueError as ve:
        raise HTTPException(status_code=400, detail=str(ve))
    except Exception as e:
        logger.error(f"Error deleting document: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/knowledge/upload", dependencies=[Depends(verify_admin_access)])
async def upload_document(
    file: UploadFile = File(...),
    source: str = Form(default="admin_upload")
):
    """Upload a document (PDF, DOCX, TXT, MD) to the knowledge base storage and index it"""
    if not file.filename:
        raise HTTPException(status_code=400, detail="No file provided")

    raw_name = file.filename.strip()
    if "/" in raw_name or "\\" in raw_name or ".." in raw_name or "\x00" in raw_name or ":" in raw_name:
        raise HTTPException(status_code=400, detail="Tên tệp không hợp lệ (chứa ký tự đường dẫn)")

    safe_filename = Path(raw_name).name
    allowed_exts = {'.pdf', '.docx', '.txt', '.md', '.markdown'}
    ext = Path(safe_filename).suffix.lower()
    if ext not in allowed_exts:
        raise HTTPException(status_code=400, detail=f"Định dạng {ext} không được hỗ trợ. Vui lòng tải file PDF, DOCX, TXT hoặc MD.")

    try:
        from .rag_engine import KNOWLEDGE_DOCS_DIR
        target_path = (KNOWLEDGE_DOCS_DIR / safe_filename).resolve()
        if target_path.parent != KNOWLEDGE_DOCS_DIR.resolve():
            raise HTTPException(status_code=400, detail="Đường dẫn lưu trữ tệp không hợp lệ")

        file_bytes = await file.read()
        if len(file_bytes) == 0:
            raise HTTPException(status_code=400, detail="Tệp tải lên bị rỗng")
        if len(file_bytes) > 20 * 1024 * 1024:
            raise HTTPException(status_code=400, detail="Kích thước tệp vượt quá 20MB")

        # Kiểm tra Magic Bytes thực tế
        if ext == '.pdf' and not file_bytes.startswith(b'%PDF-'):
            raise HTTPException(status_code=400, detail="Nội dung tệp không phải tài liệu PDF hợp lệ")
        elif ext == '.docx' and not file_bytes.startswith((b'PK\x03\x04', b'PK\x05\x06', b'PK\x07\x08')):
            raise HTTPException(status_code=400, detail="Nội dung tệp không phải tài liệu DOCX hợp lệ")
        elif ext in {'.txt', '.md', '.markdown'}:
            if b'\x00' in file_bytes[:4096]:
                raise HTTPException(status_code=400, detail="Tệp văn bản chứa dữ liệu nhị phân không hợp lệ")

        target_path.write_bytes(file_bytes)

        # Trigger re-index of all knowledge
        rag_engine.reload_all()

        chunks_count = sum(1 for d in rag_engine.documents if d.get("metadata", {}).get("filename") == safe_filename)

        return {
            "success": True,
            "message": f"Đã lưu và nạp tài liệu '{safe_filename}' vào RAG thành công ({chunks_count} chunks)!",
            "filename": safe_filename,
            "chunks_added": chunks_count,
            "total_documents": len(rag_engine.documents)
        }
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Document upload error: {e}")
        raise HTTPException(status_code=500, detail=f"Upload failed: {str(e)}")


@app.post("/knowledge/add", dependencies=[Depends(verify_admin_access)])
async def add_knowledge_item(item: KnowledgeItem):
    """Add a text knowledge item directly as a persistent markdown file"""
    try:
        safe_filename = f"manual_{re.sub(r'[^a-zA-Z0-9_-]', '_', remove_accents(item.title).lower())[:40]}.md"
        res = rag_engine.save_document_file(
            filename=safe_filename,
            content=item.content,
            title=item.title
        )
        return {"success": True, "filename": safe_filename, "doc_id": res.get("filename")}
    except ValueError as ve:
        raise HTTPException(status_code=400, detail=str(ve))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/knowledge/reindex", dependencies=[Depends(verify_admin_access)])
async def reindex_knowledge():
    """Trigger full re-index of database and document files"""
    try:
        rag_engine.reload_all()
        stats = rag_engine.get_stats()
        return {
            "success": True,
            "message": "Đã đồng bộ và nạp lại toàn bộ tài liệu cho RAG thành công!",
            "stats": stats
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/knowledge/reload-db", dependencies=[Depends(verify_admin_access)])
async def reload_db_knowledge():
    """Reload knowledge from database and document files"""
    try:
        rag_engine.reload_all()
        return {"success": True, "message": "Knowledge base reloaded from database and document files"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/knowledge/stats", dependencies=[Depends(verify_admin_access)])
async def get_knowledge_stats():
    """Get knowledge base statistics"""
    stats = rag_engine.get_stats()
    llm_ok = await llm_service.check_availability()
    return {
        **stats,
        "llm_available": llm_ok,
        "llm_model": settings.OLLAMA_MODEL,
        "active_sessions": len(session_store)
    }


# ─── Admin: Session Management ────────────────────────────────────────────────

@app.delete("/sessions/{session_id}")
async def clear_session(session_id: str):
    """Clear a specific session (reset conversation)"""
    if session_id in session_store:
        del session_store[session_id]
    return {"success": True}


@app.get("/sessions/count", dependencies=[Depends(verify_admin_access)])
async def get_session_count():
    return {"active_sessions": len(session_store)}


# ─── LLM Management (Admin Protected) ─────────────────────────────────────────

@app.post("/llm/pull", dependencies=[Depends(verify_admin_access)])
async def pull_llm_model(background_tasks: BackgroundTasks):
    """Pull/download the Ollama model in background"""
    background_tasks.add_task(llm_service.pull_model_if_needed)
    return {
        "success": True,
        "message": f"Pulling model {settings.OLLAMA_MODEL} in background..."
    }


@app.get("/llm/status", dependencies=[Depends(verify_admin_access)])
async def get_llm_status():
    """Check LLM availability (Gemini LangChain + Ollama fallback)"""
    available = await llm_service.check_availability()
    gemini_keys_count = len(llm_service.gemini_keys)
    return {
        "available": available or gemini_keys_count > 0,
        "ollama_available": available,
        "model": settings.GEMINI_MODEL if gemini_keys_count > 0 else (llm_service.active_model or settings.OLLAMA_MODEL),
        "target_model": settings.OLLAMA_MODEL,
        "base_url": settings.OLLAMA_BASE_URL,
        "langchain_gemini": {
            "enabled": gemini_keys_count > 0,
            "model": settings.GEMINI_MODEL,
            "keys_configured": gemini_keys_count,
        },
    }


# ─── Health Check ─────────────────────────────────────────────────────────────

@app.get("/health")
async def health_check():
    """Health check endpoint"""
    rag_stats = rag_engine.get_stats()
    return {
        "status": "healthy",
        "service": "FixMate AI",
        "version": "1.0.0",
        "llm": {
            "langchain_gemini_keys": len(llm_service.gemini_keys),
            "gemini_model": settings.GEMINI_MODEL,
            "ollama_fallback_model": settings.OLLAMA_MODEL,
        },
        "rag": {
            "initialized": rag_stats.get("initialized", False),
            "documents": rag_stats.get("total_documents", 0),
            "vector_db": rag_stats.get("vector_db", "ChromaDB"),
            "chroma_vectors": rag_stats.get("chroma_vectors", 0),
        }
    }


@app.get("/")
async def root():
    return {
        "message": "🤖 FixMate AI Service",
        "version": "1.0.0",
        "endpoints": {
            "chat": "POST /chat",
            "health": "GET /health",
            "knowledge_upload": "POST /knowledge/upload",
            "knowledge_stats": "GET /knowledge/stats",
            "llm_status": "GET /llm/status"
        }
    }


# ─── Utility Functions ────────────────────────────────────────────────────────

def _split_text(text: str, chunk_size: int = 1000, overlap: int = 100) -> List[str]:
    """Split text into overlapping chunks"""
    if len(text) <= chunk_size:
        return [text]

    chunks = []
    start = 0
    while start < len(text):
        end = start + chunk_size
        if end < len(text):
            # Try to break at a sentence boundary
            for sep in ['\n\n', '\n', '. ', ' ']:
                idx = text.rfind(sep, start, end)
                if idx > start:
                    end = idx + len(sep)
                    break
        chunks.append(text[start:end].strip())
        start = end - overlap

    return [c for c in chunks if c.strip()]
