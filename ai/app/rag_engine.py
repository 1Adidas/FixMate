"""
Direct Database Knowledge & Retrieval Engine
Truy vấn trực tiếp dữ liệu từ cơ sở dữ liệu MySQL (services, spare_parts, FAQ, settings)
và các tệp tri thức cục bộ; chấm điểm token + bi-gram với chuẩn hóa dấu tiếng Việt.
"""
import re
import unicodedata
import logging
import os
from pathlib import Path
from typing import List, Dict, Optional
from datetime import datetime

from .config import settings
from .database import (
    load_faq_knowledge, load_services, load_spare_parts,
    load_system_settings, load_order_statuses
)

logger = logging.getLogger(__name__)

KNOWLEDGE_DOCS_DIR = Path(__file__).resolve().parent.parent / "data" / "knowledge_docs"
KNOWLEDGE_DOCS_DIR.mkdir(parents=True, exist_ok=True)


def extract_text_from_file(file_path: Path) -> str:
    """Extract clean text content from .md, .txt, .pdf, .docx files"""
    ext = file_path.suffix.lower()
    try:
        if ext in ('.txt', '.md', '.markdown'):
            return file_path.read_text(encoding='utf-8', errors='ignore')
        elif ext == '.pdf':
            try:
                try:
                    import pypdf as pdf_lib
                except ImportError:
                    import PyPDF2 as pdf_lib
                reader = pdf_lib.PdfReader(str(file_path))
                pages_text = [page.extract_text() or "" for page in reader.pages]
                return "\n\n".join(t for t in pages_text if t.strip())
            except Exception as pe:
                logger.warning(f"PDF extraction failed for {file_path}: {pe}")
                return ""
        elif ext == '.docx':
            try:
                import docx2txt
                return docx2txt.process(str(file_path))
            except Exception as de:
                logger.warning(f"docx2txt extraction failed for {file_path}: {de}")
                return ""
        else:
            return file_path.read_text(encoding='utf-8', errors='ignore')
    except Exception as e:
        logger.error(f"Error reading file {file_path}: {e}")
        return ""


def chunk_document_text(text: str, max_chunk_chars: int = 1600, overlap: int = 100) -> List[str]:
    """Chunk document by markdown headers or semantic paragraph sliding window"""
    text = text.strip()
    if not text:
        return []
    sections = re.split(r'\n(?=#{1,3}\s)', text)
    chunks = []
    for sec in sections:
        sec = sec.strip()
        if not sec:
            continue
        # Skip isolated title-only header chunks with no body content (e.g. '# Title')
        lines = [l for l in sec.splitlines() if l.strip()]
        if len(lines) <= 1 and sec.startswith('#') and len(sec) < 120:
            continue
        if len(sec) <= max_chunk_chars:
            chunks.append(sec)
        else:
            start = 0
            while start < len(sec):
                end = start + max_chunk_chars
                if end < len(sec):
                    for sep in ['\n\n', '\n', '. ', ' ']:
                        idx = sec.rfind(sep, start, end)
                        if idx > start:
                            end = idx + len(sep)
                            break
                sub = sec[start:end].strip()
                if sub:
                    chunks.append(sub)
                start = end - overlap
    return chunks


VIETNAMESE_STOPWORDS = {
    'chao', 'xin', 'em', 'anh', 'chi', 'shop', 'ban', 'ad', 'bot', 'linh', 'oi', 'da',
    'vang', 'cho', 'minh', 'hoi', 'ti', 'chut', 'co', 'khong', 'ko', 'k', 'dc', 'duoc', 'la', 'va', 'thi',
    'ma', 'o', 'cua', 'nay', 'ay', 'vay', 'v', 'nha', 'nhe', 'thoi', 'luon', 'rui', 'chac',
    'voi', 'gi', 'nao', 'the', 'sao', 'nua', 'nhi', 'a',
    'ha', 'di', 'lai', 've', 'ra', 'vao', 'den', 'tu', 'cac', 'nhung', 'mot', 'hai', 'ba',
    'toi', 'ta', 'se', 'dang', 'roi', 'chua', 'qua', 'rat', 'lam', 'nhieu',
    'it', 'biet', 'hay', 'hoac', 'nhu', 'neu', 'nen', 'vi', 'do', 'bo', 'day', 'kia',
    'cau', 'cau hoi', 'hoan', 'toan', 'hoan toan', 'ngau', 'nhien', 'ngau nhien'
}


def remove_accents(text: str) -> str:
    """Normalize Vietnamese accents for fuzzy keyword matching"""
    if not text:
        return ""
    text = unicodedata.normalize('NFD', text)
    text = ''.join(c for c in text if unicodedata.category(c) != 'Mn')
    return text.lower().replace('đ', 'd').replace('Đ', 'd')


def tokenize(text: str) -> List[str]:
    """Tokenize words and bi-grams for keyword scoring"""
    clean = re.sub(r'[^\w\s]', ' ', text.lower())
    words = [t.strip() for t in clean.split() if len(t.strip()) > 1]
    bigrams = [f"{words[i]} {words[i+1]}" for i in range(len(words)-1)]
    return words + bigrams


class DirectDatabaseKnowledgeEngine:
    """
    Direct Database Knowledge Engine:
    - Truy vấn trực tiếp dữ liệu thời gian thực từ các bảng MySQL (services, spare_parts, chatbot_knowledge_base, settings) và tệp tri thức cục bộ
    - Chuẩn hóa dấu tiếng Việt và chấm điểm khớp token + bi-gram nhanh, chính xác
    - Hỗ trợ đầy đủ tìm kiếm tiếng Việt có dấu, không dấu và từ đồng nghĩa/viết tắt
    """

    def __init__(self):
        self.documents: List[Dict] = []
        self._initialized = False
        self._last_loaded: Optional[datetime] = None
        self._chroma_client = None
        self._chroma_collection = None

    def _init_chroma(self):
        """Initialize persistent ChromaDB vector collection (safe fallback if unavailable)."""
        if self._chroma_collection is not None:
            return
        try:
            import chromadb
            os.makedirs(settings.CHROMA_PERSIST_DIR, exist_ok=True)
            self._chroma_client = chromadb.PersistentClient(path=settings.CHROMA_PERSIST_DIR)
            self._chroma_collection = self._chroma_client.get_or_create_collection(
                name="fixmate_knowledge",
                metadata={"hnsw:space": "cosine"},
            )
            logger.info(f"✅ ChromaDB initialized at {settings.CHROMA_PERSIST_DIR}")
        except Exception as e:
            logger.warning(f"⚠️ ChromaDB unavailable ({e}); using keyword engine only.")
            self._chroma_client = None
            self._chroma_collection = None

    def _sync_chroma(self):
        """Sync current documents into ChromaDB vector store."""
        self._init_chroma()
        if self._chroma_collection is None or not self.documents:
            return
        try:
            ids = []
            docs = []
            metas = []
            for d in self.documents:
                doc_id = str(d.get("id", ""))
                content = str(d.get("content", "")).strip()
                if not doc_id or not content:
                    continue
                raw_meta = d.get("metadata") or {}
                clean_meta = {
                    str(k): str(v) if not isinstance(v, (str, int, float, bool)) else v
                    for k, v in raw_meta.items()
                }
                clean_meta["title"] = str(d.get("title", doc_id))[:200]
                ids.append(doc_id)
                docs.append(content[:4000])
                metas.append(clean_meta)

            # Upsert in batches to avoid SQLite variable limits
            batch_size = 50
            for i in range(0, len(ids), batch_size):
                self._chroma_collection.upsert(
                    ids=ids[i:i + batch_size],
                    documents=docs[i:i + batch_size],
                    metadatas=metas[i:i + batch_size],
                )
            logger.info(f"🧠 ChromaDB synced {len(ids)} vectors into 'fixmate_knowledge'")
        except Exception as e:
            logger.warning(f"⚠️ ChromaDB sync skipped ({e})")

    def _query_chroma(self, query: str, n_results: int = 5) -> Dict[str, float]:
        """Return {doc_id: cosine_similarity_0_to_1} from ChromaDB."""
        if self._chroma_collection is None:
            return {}
        try:
            count = self._chroma_collection.count()
            if count == 0:
                return {}
            res = self._chroma_collection.query(
                query_texts=[query],
                n_results=min(n_results, count),
            )
            ids_list = (res.get("ids") or [[]])[0]
            dists_list = (res.get("distances") or [[]])[0]
            scores = {}
            for doc_id, dist in zip(ids_list, dists_list):
                sim = max(0.0, 1.0 - float(dist))
                scores[str(doc_id)] = sim
            return scores
        except Exception as e:
            logger.warning(f"⚠️ ChromaDB query failed ({e})")
            return {}

    def initialize(self):
        """Load knowledge base directly from MySQL and sync ChromaDB"""
        if self._initialized:
            return

        logger.info("🔄 Initializing Direct Database + ChromaDB Knowledge Engine...")
        self._load_from_mysql()
        self._sync_chroma()
        self._initialized = True
        logger.info(f"✅ Loaded {len(self.documents)} knowledge documents (MySQL + ChromaDB)")

    def _load_from_mysql(self):
        """Fetch all knowledge records from MySQL database"""
        import json
        new_docs = []

        def get_service_aliases(svc_name: str, cat_name: str) -> List[str]:
            s_norm = remove_accents(svc_name).lower()
            aliases = [svc_name]

            if "windows" in s_norm or "cai win" in s_norm:
                aliases.extend(["cai win", "cai windows", "cài win", "cài windows", "cài win 10", "cài win 11", "cài office", "cài lại win", "cài hệ điều hành", "cài máy tính"])
            if "macos" in s_norm:
                aliases.extend(["cai macos", "cài macos", "cài lại macbook", "cài mac", "cài sonoma", "cài ventura"])
            if "cuu du lieu" in s_norm or "bad sector" in s_norm:
                aliases.extend(["cứu dữ liệu", "cuu du lieu", "phục hồi dữ liệu", "lấy dữ liệu ổ cứng", "bad sector", "ổ cứng hỏng", "mất dữ liệu", "ổ cứng ssd", "ổ cứng hdd", "khôi phục file"])
            if "faceid" in s_norm or "truedepth" in s_norm:
                aliases.extend(["sửa faceid", "sua faceid", "sửa face id", "mất faceid", "lỗi faceid", "lỗi truedepth", "truedepth", "nhận diện khuôn mặt", "camera truedepth", "face id"])
            if "cap sac" in s_norm or "type-c" in s_norm or "chan sac" in s_norm:
                aliases.extend(["thay chân sạc", "thay chuôi sạc", "thay cáp sạc", "sạc không vào", "chân sạc lỏng", "chân sạc type c", "chân sạc micro", "không nhận sạc", "chân sạc"])
            if "mat nguon" in s_norm or "pmic" in s_norm:
                aliases.extend(["sửa mất nguồn", "sua mat nguon", "sửa nguồn", "sập nguồn", "chập nguồn", "chập ic nguồn", "ic nguồn pmic", "không lên nguồn", "bật không lên", "mất nguồn", "ic nguồn"])
            if "ve sinh laptop" in s_norm or "arctic" in s_norm:
                aliases.extend(["vệ sinh laptop", "ve sinh laptop", "tra keo tản nhiệt", "tra keo arctic mx-4", "vệ sinh máy tính", "máy nóng quạt kêu", "bảo dưỡng laptop"])
            if "ve sinh pc" in s_norm:
                aliases.extend(["vệ sinh pc", "ve sinh pc", "vệ sinh pc gaming", "vệ sinh máy bàn", "tra keo tản nhiệt gốm", "bảo dưỡng pc"])
            if "hut am" in s_norm or "vo nuoc" in s_norm:
                aliases.extend(["vệ sinh máy rơi nước", "hút ẩm vô nước", "sấy máy vô nước", "sấy điện thoại vô nước", "sấy khô điện thoại", "máy ngấm nước"])
            if "ban phim" in s_norm:
                aliases.extend(["thay bàn phím laptop", "thay ban phim laptop", "thay phím laptop", "liệt bàn phím", "liệt phím", "kẹt phím", "bàn phím dell", "bàn phím asus", "bàn phím"])
            if "camera" in s_norm:
                aliases.extend(["thay camera iphone 14 pro", "thay camera sau", "camera sau iphone 14 pro", "camera sau iphone", "camera bị mờ", "camera rung", "thay camera"])
            if "ep kinh" in s_norm or "man hinh cong" in s_norm:
                aliases.extend(["ép kính", "ep kinh", "thay mặt kính", "nứt kính", "vỡ kính ngoài", "bể kính", "ép kính iphone", "ép kính samsung", "ép kính màn cong", "thay kính"])
            if "15.6" in s_norm:
                aliases.extend(["thay màn hình laptop", "thay man hinh laptop", "màn hình laptop 15.6", "màn hình 144hz", "màn hình laptop fhd"])
            if "15 pro max" in s_norm:
                aliases.extend(["thay màn hình iphone 15 pro max", "thay man hinh iphone 15 pro max", "màn hình 15 pro max", "màn hình iphone 15 pro max", "giá màn hình 15 pro max"])
            if "14 pro" in s_norm and "man hinh" in s_norm:
                aliases.extend(["thay màn hình iphone 14 pro", "thay man hinh iphone 14 pro", "màn hình iphone 14 pro"])
            if "13 pro" in s_norm and "man hinh" in s_norm:
                aliases.extend(["thay màn hình iphone 13 pro", "thay man hinh iphone 13 pro", "màn hình iphone 13 pro"])
            if "s24 ultra" in s_norm and "man hinh" in s_norm:
                aliases.extend(["thay màn hình samsung s24 ultra", "thay man hinh samsung s24 ultra", "thay màn hình s24 ultra", "màn hình s24 ultra", "màn s24 ultra"])
            if "s23 ultra" in s_norm and "man hinh" in s_norm:
                aliases.extend(["thay màn hình samsung s23 ultra", "thay man hinh samsung s23 ultra", "thay màn hình s23 ultra", "màn hình s23 ultra", "màn s23 ultra"])
            if "13/14" in s_norm and "pin" in s_norm:
                aliases.extend(["thay pin iphone 13", "thay pin iphone 14", "thay pin pisen iphone 13", "pin iphone 13", "pin iphone 14", "pin pisen"])
            if "11/12" in s_norm and "pin" in s_norm:
                aliases.extend(["thay pin iphone 11", "thay pin iphone 12", "pin iphone 11", "pin iphone 12"])
            if ("s23" in s_norm or "s24" in s_norm) and "pin" in s_norm:
                aliases.extend(["thay pin samsung s23", "thay pin samsung s24", "thay pin galaxy s23", "pin samsung s23", "pin galaxy s24"])
            if "dell" in s_norm and "pin" in s_norm:
                aliases.extend(["thay pin dell xps", "thay pin dell latitude", "thay pin laptop dell", "pin dell xps", "pin dell"])
            if "macbook" in s_norm and "pin" in s_norm:
                aliases.extend(["thay pin macbook", "thay pin macbook air", "thay pin macbook pro", "pin macbook"])

            return aliases

        def get_part_aliases(p_name: str) -> List[str]:
            p_norm = remove_accents(p_name).lower()
            aliases = [p_name]
            if "kingkong" in p_norm or "cuong luc" in p_norm:
                aliases.extend(["kính cường lực", "kinh cuong luc", "dán cường lực", "kính kingkong", "dán màn hình", "miếng dán chống nhìn trộm", "kính chống nhìn trộm"])
            if "arctic" in p_norm or "keo tan nhiet" in p_norm:
                aliases.extend(["keo tản nhiệt", "keo tan nhiet", "arctic mx-4", "keo mx4", "tuýp keo tản nhiệt", "keo tản nhiệt laptop"])
            if "xps" in p_norm and "ban phim" in p_norm:
                aliases.extend(["bàn phím dell xps", "bàn phím xps 9520", "phím dell xps", "thay bàn phím dell"])
            if "quat" in p_norm or "zephyrus" in p_norm:
                aliases.extend(["quạt tản nhiệt", "quạt laptop asus", "quạt cpu asus rog", "quạt zephyrus", "thay quạt laptop"])
            if "cap chan sac" in p_norm or "chan sac iphone 13" in p_norm:
                aliases.extend(["chân sạc iphone 13", "chân sạc iphone 14", "cáp chân sạc iphone 13", "cáp sạc iphone 14", "thay chân sạc iphone"])
            if "bo sac type-c" in p_norm:
                aliases.extend(["bo sạc samsung s23", "chân sạc samsung s23", "bo sạc type c", "chân sạc type c samsung"])
            if "faceid" in p_norm or "dot projector" in p_norm:
                aliases.extend(["cáp faceid", "cảm biến faceid", "dot projector", "cáp cảm biến faceid"])
            if "pmic" in p_norm or "ic nguon" in p_norm:
                aliases.extend(["ic nguồn iphone 13", "ic nguồn iphone 14", "ic nguồn pmic", "thay ic nguồn"])
            if "loa trong" in p_norm:
                aliases.extend(["thay loa trong iphone 13", "loa trong iphone 13", "cảm biến tiệm cận iphone 13", "loa trong iphone"])
            if "15 pro max" in p_norm and "man hinh" in p_norm:
                aliases.extend(["màn hình iphone 15 pro max", "màn 15 pro max", "màn hình 15 pro max"])
            if "14 pro" in p_norm and "man hinh" in p_norm:
                aliases.extend(["màn hình iphone 14 pro", "màn 14 pro", "màn hình 14 pro"])
            if "13" in p_norm and "man hinh" in p_norm:
                aliases.extend(["màn hình iphone 13", "màn 13", "màn hình 13 oled"])
            if "s24 ultra" in p_norm and "man hinh" in p_norm:
                aliases.extend(["màn hình s24 ultra", "màn hình samsung s24 ultra", "màn s24 ultra"])
            if "s23 ultra" in p_norm and "man hinh" in p_norm:
                aliases.extend(["màn hình s23 ultra", "màn hình samsung s23 ultra", "màn s23 ultra"])
            if "15 pro" in p_norm and "pin" in p_norm:
                aliases.extend(["pin iphone 15 pro", "pin 15 pro", "pin pisen iphone 15 pro"])
            if "14" in p_norm and "pin" in p_norm:
                aliases.extend(["pin iphone 14", "pin 14"])
            if "13" in p_norm and "pin" in p_norm:
                aliases.extend(["pin iphone 13", "pin 13"])
            if "s23" in p_norm and "pin" in p_norm:
                aliases.extend(["pin samsung s23", "pin galaxy s23 ultra"])
            if "dell xps" in p_norm and "pin" in p_norm:
                aliases.extend(["pin dell xps", "pin laptop dell xps", "pin xps 15"])
            if "macbook air" in p_norm and "pin" in p_norm:
                aliases.extend(["pin macbook air m1", "pin macbook m1", "pin macbook air"])
            return aliases

        # 1. Services & Prices from MySQL `services` table
        try:
            services = load_services()
            for svc in services:
                price = svc.get('base_price')
                price_str = f"{int(price):,}đ" if price is not None else "Liên hệ báo giá"
                time_str = f"{svc['estimated_time_minutes']} phút" if svc.get('estimated_time_minutes') else "Tùy tình trạng"
                cat_name = svc.get('service_category', 'Chung')
                svc_name = svc.get('service_name', '')

                doc_text = (
                    f"Dịch vụ: {svc_name}\n"
                    f"Thuộc nhóm danh mục: {cat_name}\n"
                    f"Giá niêm yết: {price_str}\n"
                    f"Thời gian thực hiện: khoảng {time_str} (lấy ngay tại cửa hàng)\n"
                    f"Bảo hành: từ 6 đến 12 tháng (đổi mới nếu phát sinh lỗi kỹ thuật)\n"
                    f"Đặc điểm: Giá đã trọn gói công tháo lắp và kiểm tra máy MIỄN PHÍ 100%, khách hàng được ngồi quan sát trực tiếp kỹ thuật viên thao tác."
                )

                aliases = get_service_aliases(svc_name, cat_name)
                tokens = set(tokenize(doc_text) + tokenize(remove_accents(doc_text)))
                for a in aliases:
                    tokens.update(tokenize(a) + tokenize(remove_accents(a)))

                new_docs.append({
                    "id": f"service_{svc['id']}",
                    "content": doc_text,
                    "normalized": remove_accents(doc_text),
                    "tokens": tokens,
                    "title": svc_name,
                    "metadata": {
                        "source": "service",
                        "type": "service_price",
                        "service_id": str(svc['id']),
                        "price": str(price or 0),
                        "category": cat_name,
                        "time": time_str,
                    }
                })
            logger.info(f"  -> Loaded {len(services)} services from MySQL")
        except Exception as e:
            logger.error(f"Error loading services from MySQL: {e}")

        # 1.5 Synthesized Catalog of All Services & Categories from MySQL
        try:
            services = load_services()
            cat_groups = {}
            for s in services:
                c = s.get('service_category', 'Chung')
                if c not in cat_groups:
                    cat_groups[c] = []
                p = s.get('base_price')
                p_str = f"{int(p):,}đ" if p is not None else "Liên hệ"
                t_str = f" ({s['estimated_time_minutes']} phút)" if s.get('estimated_time_minutes') else ""
                cat_groups[c].append(f"• {s['service_name']}: {p_str}{t_str}")

            catalog_lines = [
                "BẢNG DANH MỤC TOÀN BỘ CÁC NHÓM DỊCH VỤ SỬA CHỮA NIÊM YẾT TẠI FIXMATE (TỪ CSDL):"
            ]
            for c_name, s_lines in cat_groups.items():
                catalog_lines.append(f"\n📂 Nhóm: {c_name}")
                catalog_lines.extend(s_lines)

            catalog_lines.append("\n🛠️ Dịch vụ bổ sung tại cửa hàng:")
            catalog_lines.append("• Sửa chữa & Hàn phục hồi chân ốc bản lề laptop: 250,000đ - 350,000đ (lấy ngay sau 60 phút)")
            catalog_lines.append("• Thay mới cặp bản lề laptop chính hãng: 350,000đ - 550,000đ")
            catalog_lines.append("• Dán kính cường lực KingKong 9D chống nhìn trộm: 35,000đ")
            catalog_lines.append("\n💡 Quyền lợi: Mọi dịch vụ đều bao gồm công tháo lắp và kiểm tra máy MIỄN PHÍ 100%, bảo hành điện tử 6 - 12 tháng.")

            catalog_content = "\n".join(catalog_lines)
            catalog_aliases = [
                "danh sach dich vu", "cac dich vu", "co nhung dich vu gi", "dich vu sua chua gi",
                "bang gia sua chua", "bang gia chung", "bang gia dich vu", "shop sua nhung gi",
                "ben em sua gi", "nhan sua gi", "cac dich vu ben em", "danh muc dich vu",
                "danh sach sua chua", "dich vu trong csdl", "cac thu co trong csdl"
            ]
            catalog_tokens = set(tokenize(catalog_content) + tokenize(remove_accents(catalog_content)))
            for ca in catalog_aliases:
                catalog_tokens.update(tokenize(ca) + tokenize(remove_accents(ca)))

            new_docs.append({
                "id": "services_catalog_overview",
                "content": catalog_content,
                "normalized": remove_accents(catalog_content),
                "tokens": catalog_tokens,
                "title": "Bảng danh mục toàn bộ dịch vụ sửa chữa niêm yết tại FixMate",
                "metadata": {
                    "source": "service_catalog",
                    "type": "catalog_overview",
                }
            })
            logger.info("  -> Generated comprehensive services catalog overview document")
        except Exception as e:
            logger.error(f"Error creating services catalog overview: {e}")

        # 2. Spare parts inventory from MySQL `spare_parts` table
        try:
            parts = load_spare_parts()
            for part in parts:
                p_name = part.get('part_name', '')
                price = part.get('unit_price')  # column is unit_price in spare_parts table
                try:
                    price_int = int(float(price)) if price is not None else None
                    price_str = f"{price_int:,}đ" if price_int is not None else "Liên hệ"
                except (ValueError, TypeError):
                    price_int = None
                    price_str = "Liên hệ"
                stock = part.get('stock_quantity', 0) or 0
                stock_str = f"còn hàng ({stock} sản phẩm sẵn sàng)" if stock > 0 else "liên hệ đặt hàng"

                doc_text = (
                    f"Linh kiện: {p_name}\n"
                    f"Giá niêm yết: {price_str}\n"
                    f"Tình trạng kho: {stock_str}\n"
                    f"Thời hạn bảo hành: 6 tháng (1-đổi-1 nếu lỗi do nhà sản xuất)\n"
                    f"Cam kết: 100% linh kiện chính hãng hoặc linh kiện cao cấp chuẩn nhà máy, khách hàng được kiểm tra tem mác niêm phong trước khi lắp ráp."
                )

                aliases = get_part_aliases(p_name)
                tokens = set(tokenize(doc_text) + tokenize(remove_accents(doc_text)))
                for a in aliases:
                    tokens.update(tokenize(a) + tokenize(remove_accents(a)))

                new_docs.append({
                    "id": f"part_{part['id']}",
                    "content": doc_text,
                    "normalized": remove_accents(doc_text),
                    "tokens": tokens,
                    "title": p_name,
                    "metadata": {
                        "source": "spare_part",
                        "type": "parts_inventory",
                        "part_id": str(part['id']),
                        "price": str(price_int or 0),
                    }
                })
            logger.info(f"  -> Loaded {len(parts)} spare parts from MySQL")
        except Exception as e:
            logger.error(f"Error loading spare parts from MySQL: {e}")


        # 3. FAQ from MySQL `chatbot_knowledge_base` table
        try:
            faqs = load_faq_knowledge()
            for faq in faqs:
                q = faq.get('question_pattern', '')
                a = faq.get('answer_text', '')
                intent = faq.get('intent', 'faq')
                doc_text = f"Hỏi đáp kỹ thuật: {q}\nTrả lời chi tiết: {a}"

                # Use clean short title so FAQ pattern doesn't hijack specific queries
                short_title = f"Hỏi đáp: {intent.replace('_', ' ').capitalize()}"

                new_docs.append({
                    "id": f"faq_{faq['id']}",
                    "content": doc_text,
                    "normalized": remove_accents(doc_text),
                    "tokens": set(tokenize(doc_text) + tokenize(remove_accents(doc_text))),
                    "title": short_title,
                    "metadata": {
                        "source": "faq",
                        "type": intent,
                        "id": str(faq['id']),
                    }
                })
            logger.info(f"  -> Loaded {len(faqs)} FAQ items from MySQL")
        except Exception as e:
            logger.error(f"Error loading FAQ from MySQL: {e}")

        # 4. System Settings (store location, hotline, hours) from MySQL `system_settings` table
        try:
            sys_settings = load_system_settings()
            if sys_settings:
                settings_dict = {s['setting_key']: s['setting_value'] for s in sys_settings}
                branches_raw = settings_dict.get('branches', '[]')
                try:
                    branches_data = json.loads(branches_raw)
                except Exception:
                    branches_data = []

                branch_lines = ["Hệ thống chi nhánh & Hotline tiếp nhận FixMate:"]
                for b in branches_data:
                    b_name = b.get('name', '')
                    b_addr = b.get('address', '')
                    b_hotline = b.get('hotline', '')
                    b_note = b.get('note', '')
                    branch_lines.append(f"• **{b_name}**: {b_addr}. Hotline: {b_hotline} ({b_note})")

                hours = settings_dict.get('opening_hours', '08:00 – 21:00 mỗi ngày, kể cả Chủ Nhật & Lễ')
                hotline = settings_dict.get('store_hotline', '1900 6868')
                phone = settings_dict.get('store_phone', '024 7300 6868')
                email = settings_dict.get('store_email', 'hotro@fixmate.vn')
                warranty = settings_dict.get('warranty_policy', 'Bảo hành điện tử 6 – 24 tháng theo số điện thoại chính chủ, 1 đổi 1 trong 30 ngày.')

                branch_lines.append(f"\n- **Giờ mở cửa:** {hours}")
                branch_lines.append(f"- **Tổng đài CSKH toàn quốc:** {hotline}")
                branch_lines.append(f"- **Điện thoại bàn:** {phone}")
                branch_lines.append(f"- **Email hỗ trợ:** {email}")
                branch_lines.append(f"- **Chính sách bảo hành:** {warranty}")
                branch_lines.append("- **Tiện ích:** Có bãi đỗ xe ô tô và bãi giữ xe máy rộng rãi, bảo vệ dắt xe miễn phí 100%.")

                settings_text = "\n".join(branch_lines)
                settings_aliases = [
                    "dia chi", "chi nhanh", "o dau", "hotline", "so dien thoai", "sdt", "may gio",
                    "gio mo cua", "gio lam viec", "dong cua", "co cho do xe", "bai do xe", "gui xe",
                    "chi nhanh ha noi", "chi nhanh hcm", "chi nhanh cau giay", "chi nhanh le duan",
                    "chi nhanh quan 10", "cach mang thang 8", "cau giay", "le duan", "tong dai", "lien he"
                ]
                settings_tokens = set(tokenize(settings_text) + tokenize(remove_accents(settings_text)))
                for sa in settings_aliases:
                    settings_tokens.update(tokenize(sa) + tokenize(remove_accents(sa)))

                new_docs.append({
                    "id": "system_settings_db",
                    "content": settings_text,
                    "normalized": remove_accents(settings_text),
                    "tokens": settings_tokens,
                    "title": "Thông tin chi nhánh, giờ mở cửa & liên hệ FixMate",
                    "metadata": {
                        "source": "system_settings",
                        "type": "hours_address",
                    }
                })
        except Exception as e:
            logger.error(f"Error loading system settings from MySQL: {e}")

        # 5. Core store policies & guidelines (warranty, payment, emergency water damage)
        policies = [
            {
                "id": "policy_warranty",
                "title": "Chính sách bảo hành FixMate",
                "content": (
                    "Chính sách bảo hành tại FixMate:\n"
                    "- Thay màn hình điện thoại/laptop: Bảo hành 6 đến 12 tháng\n"
                    "- Thay pin: Bảo hành 12 tháng, lỗi là đổi mới 1-đổi-1\n"
                    "- Sửa chữa mainboard, IC nguồn, vi mạch: Bảo hành 3 đến 6 tháng\n"
                    "- Vệ sinh, tra keo tản nhiệt: Bảo hành 1 tháng\n"
                    "- Toàn bộ bảo hành là bảo hành điện tử theo Số điện thoại hoặc Mã đơn hàng (RP-xxxx)\n"
                    "- Áp dụng đồng bộ tại mọi chi nhánh trên toàn quốc"
                ),
                "type": "warranty"
            },
            {
                "id": "policy_hours_locations",
                "title": "Giờ mở cửa và Chi nhánh FixMate",
                "content": (
                    "Giờ làm việc và địa chỉ các chi nhánh FixMate:\n"
                    "- Giờ mở cửa: 08:00 - 21:00 mỗi ngày (làm việc xuyên suốt cả Thứ 7, Chủ Nhật và ngày Lễ)\n"
                    "- Chi nhánh TP.HCM: 789 Đường Cách Mạng Tháng 8, Phường 15, Quận 10, TP. Hồ Chí Minh (Hotline: 028 7300 6868)\n"
                    "- Chi nhánh Cầu Giấy (Hà Nội): 123 Đường Cầu Giấy, P. Dịch Vọng, Q. Cầu Giấy (Hotline: 024 7300 6868)\n"
                    "- Chi nhánh Hai Bà Trưng (Hà Nội): 456 Phố Lê Duẩn, P. Phương Liên, Q. Hai Bà Trưng (Hotline: 024 7300 6869)\n"
                    "- Tổng đài toàn quốc: 1900 6868\n"
                    "- Email liên hệ: hotro@fixmate.vn"
                ),
                "type": "hours_address"
            },
            {
                "id": "policy_payment",
                "title": "Phương thức thanh toán FixMate",
                "content": (
                    "Phương thức thanh toán tại FixMate:\n"
                    "- Tiền mặt trực tiếp tại quầy\n"
                    "- Quẹt thẻ ngân hàng (ATM, Visa, MasterCard, JCB - không phụ phí)\n"
                    "- Chuyển khoản nhanh qua VietQR 24/7\n"
                    "- Ví điện tử: MoMo, ZaloPay, VNPay-QR\n"
                    "- Hỗ trợ xuất hóa đơn VAT điện tử cho doanh nghiệp"
                ),
                "type": "payment"
            },
            {
                "id": "policy_water_emergency",
                "title": "Hướng dẫn cấp cứu máy rơi nước, vào nước",
                "content": (
                    "CẢNH BÁO KHẨN CẤP - THIẾT BỊ RƠI VÀO NƯỚC / DÍNH NƯỚC:\n"
                    "1. TẮT NGUỒN NGAY LẬP TỨC - Tuyệt đối không bật nguồn thử lại!\n"
                    "2. KHÔNG ĐƯỢC CẮM SẠC - Dễ gây chập cháy nổ IC nguồn!\n"
                    "3. KHÔNG DÙNG MÁY SẤY TÓC - Hơi nóng làm hỏng màn hình và đẩy nước sâu vào bo mạch!\n"
                    "4. KHÔNG CHO VÀO THÙNG GẠO - Bụi gạo bám vào cổng sạc và không hút ẩm kịp!\n"
                    "5. Lau khô bên ngoài bằng khăn mềm, tháo khay SIM và thẻ nhớ.\n"
                    "6. Mang máy đến FixMate CÀNG SỚM CÀNG TỐT (trong 2 giờ đầu) để kỹ thuật viên tháo pin và sấy siêu âm chuyên dụng!"
                ),
                "type": "emergency"
            },
            {
                "id": "policy_free_inspection",
                "title": "Chính sách kiểm tra máy và báo giá miễn phí",
                "content": (
                    "Chính sách kiểm tra máy tại FixMate:\n"
                    "- Kiểm tra máy, chẩn đoán lỗi và báo giá hoàn toàn MIỄN PHÍ 100%.\n"
                    "- Kỹ thuật viên kiểm tra trực tiếp trước mặt khách hàng, chỉ rõ nguyên nhân hư hỏng.\n"
                    "- Khách hàng không đồng ý sửa hoặc mang máy về hoàn toàn KHÔNG MẤT BẤT KỲ KHOẢN PHÍ NÀO.\n"
                    "- Cam kết không vẽ thêm bệnh, báo đúng giá niêm yết."
                ),
                "type": "free_check"
            },
            {
                "id": "policy_data_safety",
                "title": "Chính sách bảo mật và an toàn dữ liệu",
                "content": (
                    "Chính sách bảo mật và an toàn dữ liệu:\n"
                    "- Sửa chữa phần cứng và thay thế linh kiện (màn hình, pin, camera, cáp sạc, ép kính...) HOÀN TOÀN KHÔNG MẤT DỮ LIỆU.\n"
                    "- Dữ liệu cá nhân, danh bạ, hình ảnh, tài khoản của khách hàng được bảo mật và giữ nguyên 100%.\n"
                    "- Chỉ khi sửa chữa liên quan đến ổ cứng hỏng nặng, lỗi treo logo hoặc cài lại hệ điều hành mới có nguy cơ mất dữ liệu, và kỹ thuật viên luôn thông báo để khách hàng sao lưu trước."
                ),
                "type": "data_safety"
            },
            {
                "id": "policy_quick_repair",
                "title": "Thời gian sửa chữa và xem trực tiếp",
                "content": (
                    "Thời gian sửa chữa và xem trực tiếp tại FixMate:\n"
                    "- Thay thế linh kiện thông dụng (màn hình, pin, camera, chân sạc, ép kính, vệ sinh máy...): LẤY NGAY sau 30 - 60 phút.\n"
                    "- Khách hàng được ngồi quan sát TRỰC TIẾP toàn bộ quá trình kỹ thuật viên thao tác.\n"
                    "- Chỉ với các lỗi bo mạch phức tạp cần đo đạc vi mạch thì kỹ thuật viên mới nhận máy lại (1 - 2 ngày), có biên nhận ký tên lên toàn bộ linh kiện máy."
                ),
                "type": "quick_repair"
            },
            {
                "id": "policy_genuine_parts",
                "title": "Cam kết linh kiện chính hãng",
                "content": (
                    "Cam kết linh kiện chính hãng tại FixMate:\n"
                    "- 100% linh kiện là hàng chính hãng hoặc linh kiện cao cấp từ nhà sản xuất uy tín hàng đầu (Pisen, Deji, màn hình GX/OLED, linh kiện bóc máy chuẩn...).\n"
                    "- Khách hàng được kiểm tra tem mác, niêm phong linh kiện mới trước khi thay thế.\n"
                    "- Bảo hành 1-đổi-1 từ 6 đến 12 tháng nếu có bất kỳ lỗi nào từ nhà sản xuất."
                ),
                "type": "genuine_parts"
            },
            {
                "id": "policy_parking",
                "title": "Bãi giữ xe và tiện ích",
                "content": (
                    "Bãi giữ xe và tiện ích tại cửa hàng FixMate:\n"
                    "- Chi nhánh 123 Nguyễn Trãi (Q.1, TP.HCM) và 456 Lê Duẩn (Q.Đống Đa, Hà Nội) đều có bãi giữ xe máy và bãi đỗ xe ô tô rộng rãi.\n"
                    "- Miễn phí giữ xe 100%, có bảo vệ hỗ trợ trông coi và dắt xe chu đáo."
                ),
                "type": "parking"
            },
            {
                "id": "policy_booking_steps",
                "title": "Quy trình đặt lịch sửa chữa",
                "content": (
                    "Quy trình đặt lịch sửa chữa qua AI Chat:\n"
                    "- Bước 1: Khách hàng cung cấp tên và số điện thoại\n"
                    "- Bước 2: Cung cấp loại thiết bị (iPhone, Samsung, MacBook, Dell, Asus...)\n"
                    "- Bước 3: Mô tả tình trạng hư hỏng (bể màn hình, chai pin, mất nguồn...)\n"
                    "- Bước 4: Chọn ngày giờ hẹn mang máy đến cửa hàng\n"
                    "- Bước 5: Hệ thống tự động tạo mã đơn RP-YYYYMMDD-xxxx và gửi thông báo cho KTV tiếp đón"
                ),
                "type": "booking"
            }
        ]

        for p in policies:
            content = p["content"]
            new_docs.append({
                "id": p["id"],
                "content": content,
                "normalized": remove_accents(content),
                "tokens": set(tokenize(content) + tokenize(remove_accents(content))),
                "title": p["title"],
                "metadata": {
                    "source": "policy",
                    "type": p["type"]
                }
            })

        # 6. Load all knowledge document files from storage directory
        file_docs = self._load_from_document_files()
        new_docs.extend(file_docs)

        self.documents = new_docs
        self._last_loaded = datetime.now()

    def _load_from_document_files(self) -> List[Dict]:
        """Automatically scan and ingest all knowledge document files from KNOWLEDGE_DOCS_DIR"""
        file_docs = []
        if not KNOWLEDGE_DOCS_DIR.exists():
            return file_docs

        valid_extensions = {'.md', '.txt', '.pdf', '.docx', '.markdown'}
        file_paths = [
            f for f in KNOWLEDGE_DOCS_DIR.iterdir()
            if f.is_file() and f.suffix.lower() in valid_extensions
        ]

        for file_path in sorted(file_paths, key=lambda p: p.name):
            try:
                raw_text = extract_text_from_file(file_path)
                if not raw_text.strip():
                    continue

                first_line = raw_text.strip().splitlines()[0] if raw_text.strip() else file_path.name
                doc_title = re.sub(r'^#+\s*', '', first_line).strip() or file_path.name

                chunks = chunk_document_text(raw_text)
                stat = file_path.stat()
                mtime = datetime.fromtimestamp(stat.st_mtime)

                for idx, chunk in enumerate(chunks):
                    chunk_title = doc_title
                    c_lines = chunk.strip().splitlines()
                    if c_lines and c_lines[0].startswith('#'):
                        sub_title = re.sub(r'^#+\s*', '', c_lines[0]).strip()
                        chunk_title = f"{doc_title} - {sub_title}"

                    doc_id = f"file_{file_path.name}_chunk_{idx}"
                    norm = remove_accents(chunk)
                    tokens = set(tokenize(chunk) + tokenize(norm))

                    file_docs.append({
                        "id": doc_id,
                        "content": chunk,
                        "normalized": norm,
                        "tokens": tokens,
                        "title": chunk_title,
                        "metadata": {
                            "source": "document_file",
                            "filename": file_path.name,
                            "file_path": str(file_path),
                            "chunk_index": idx,
                            "total_chunks": len(chunks),
                            "updated_at": mtime.isoformat(),
                            "file_size": stat.st_size,
                            "doc_title": doc_title,
                        }
                    })
            except Exception as e:
                logger.error(f"Error loading document file {file_path.name}: {e}")

        logger.info(f"📚 Loaded {len(file_docs)} chunks from {len(file_paths)} document files in {KNOWLEDGE_DOCS_DIR}")
        return file_docs

    def retrieve(self, query: str, n_results: int = 6) -> List[Dict]:
        """
        BM25-inspired retrieval with semantic document tagging.
        Tags each document by its content domain, then matches query intent to domain.
        No hardcoded keyword output — only scoring. LLM generates the answer.
        """
        if not self._initialized:
            self.initialize()

        if not query or not self.documents:
            return []

        q_lower = query.lower().strip()
        q_norm = remove_accents(q_lower)

        # ─── Query intent detection ───
        # Each intent is a set of signal words/phrases
        def has_any(kws): return any(k in q_norm for k in kws)

        intent_branch    = has_any(['dia chi', 'chi nhanh', 'o dau', 'hotline', 'so dien thoai',
                                    'may gio', 'gio mo cua', 'gio lam viec', 'dong cua', 'mo cua',
                                    'ha noi', 'ho chi minh', 'hcm', 'sai gon', 'quan 10', 'cau giay',
                                    'le duan', 'tong dai', 'bai do xe', 'cho do xe', 'bai xe', 'gui xe',
                                    'hn', 'tinh', 'thanh pho', 'mang may den', 'mang den dau'])
        intent_time      = has_any(['bao lau', 'lay ngay', 'thoi gian sua', 'may phut', 'may tieng',
                                    'ngoi doi', 'cho doi', 'lay lien', 'lay ngay duoc khong', 'lau khong',
                                    'co lau khong', 'nhanh khong', 'bao lau thi xong', 'thoi gian'])
        intent_data_safe = has_any(['mat du lieu', 'mat data', 'mat anh', 'mat tin nhan', 'mat tai khoan',
                                    'du lieu co bi mat', 'an toan du lieu', 'giu du lieu', 'sao luu',
                                    'backup', 'thay man co mat data', 'co mat du lieu khong'])
        intent_warranty  = has_any(['bao hanh', 'bao lanh', 'hong lai', 'loi lai', 'sua xong hong',
                                    'che do bao hanh', 'bao hanh may thang', 'bao hanh bao lau',
                                    'co bao hanh khong', 'bao hanh the nao'])
        intent_inspect   = has_any(['kiem tra mien phi', 'phi kiem tra', 'co mat phi khong', 'co mat tien khong',
                                    'kham may', 'xem may', 'co phai tra tien', 'khong sua co mat',
                                    'kiem tra co mat phi', 'xem loi mien phi'])
        intent_genuine   = has_any(['chinh hang', 'hang zin', 'zin khong', 'chat luong linh kien',
                                    'hang gia', 'co phai do zin', 'linh kien nao', 'linh kien chat luong'])
        intent_trust     = has_any(['uy tin', 'co uy tin', 'dang tin', 'minh bach', 'so bi trao do',
                                    'so bi doi do', 'co an toan', 'co so trao linh kien', 'nhin truc tiep',
                                    'xem ktv', 'co duoc xem', 'xem thao tac'])
        intent_payment   = has_any(['thanh toan', 'tra tien', 'quet the', 'chuyen khoan', 'momo',
                                    'tra gop', 'vi dien tu', 'tien mat', 'vnpay', 'zalolpay', 'visa',
                                    'the tin dung', 'hoa don vat', 'cach tra tien'])
        intent_promo     = has_any(['khuyen mai', 'giam gia', 'uu dai', 'hoc sinh', 'sinh vien',
                                    'hssv', 'voucher', 'ma giam gia', 'dat lich truoc', 'uu tien'])
        intent_remote    = has_any(['o xa', 'gui may', 'ship may', 'o tinh', 'buu dien', 'gui qua mang',
                                    'khong den truc tiep duoc', 'o tinh khac'])
        intent_catalog   = has_any(['co nhung dich vu', 'cac dich vu', 'danh muc', 'danh sach dich vu',
                                    'shop sua nhung gi', 'nhan sua nhung gi', 'bang gia chung',
                                    'dich vu co gi', 'co dich vu gi', 'sua duoc nhung gi'])
        intent_price_gen = has_any(['gia', 'bao nhieu', 'tien', 'chi phi', 'phi', 'ton bao nhieu', 'mat bao nhieu'])

        # Technical intent (require concrete part/service/symptom terms — avoid bare 'sua'/'thay' misfires on vague/advisory queries)
        intent_tech = has_any(['thay man', 'thay pin', 'thay kinh', 'thay camera', 'thay loa', 'thay mic',
                               'thay ban phim', 'thay vo', 'thay chan sac', 'sua main', 'sua nguon', 'sua faceid',
                               'ep kinh', 've sinh', 'cai win', 'cai macos',
                               'cuu du lieu', 'man hinh', 'pin', 'camera', 'ban phim', 'faceid',
                               'chan sac', 'nguon', 'mat nguon', 'loa', 'mic', 'soc man', 'chay muc',
                               'nong may', 'quat keu', 'pin phong', 'pin chai', 'sac', 'bad sector',
                               'o cung', 'ssd', 'ram', 'ban le', 'wifi'])
        # Diagnostic/danger queries → should go to tech doc, NOT service/price docs
        intent_danger    = has_any(['nguy hiem', 'co nguy hiem', 'nguy hiem khong', 'nguy co',
                                    'co sao khong', 'co an toan', 'co lo', 'co nguy khong',
                                    'co the chay', 'co no', 'co hoa', 'chay pin', 'no pin'])
        intent_diagnose  = has_any(['nen ep hay thay', 'ep hay thay', 'ep kinh hay thay', 'nen thay man',
                                    'nen lam gi', 'phai lam gi', 'xu ly nhu the nao', 'bien phap',
                                    'nguyen nhan', 'do bi sao', 'bi sao vay', 'vi sao', 'tai sao may',
                                    'trieu chung', 'dau hieu', 'sac khong vao', 'sac khong len',
                                    'pin khong len', 'pin khong tang', 'khong nhan sac',
                                    'pin cu khong len', 'mai khong len', 'sac mai', 'khong len pin'])
        has_charging_issue = any(k in q_norm for k in [
            'sac khong len', 'sac khong vao', 'pin khong len', 'pin cu khong len',
            'sac mai', 'khong nhan sac', 'khong vao pin', 'sac pin khong', 'pin khong vao',
            'khong len pin', 'pin khong tang', 'sac mai ma pin'
        ]) or (('sac' in q_norm or 'pin' in q_norm) and any(k in q_norm for k in ['khong len', 'khong vao', 'khong nhan', 'khong tang', 'khong day', 'cu khong len', 'mai ma']))

        # Device models in query
        models = []
        model_kws = ['iphone 15 pro max', 'iphone 14 pro', 'iphone 13 pro', 'iphone 13', 'iphone 14',
                     'iphone 12', 'iphone 11', 's24 ultra', 's23 ultra', 'galaxy s24', 'galaxy s23',
                     'dell xps', 'macbook air', 'macbook pro', 'macbook', 'laptop 15', '15.6']
        for m in model_kws:
            if m in q_norm:
                models.append(m)

        # Tokenize query
        q_words = [t for t in re.sub(r'[^\w\s]', ' ', q_lower).split() if len(t) > 1]
        q_words_n = [t for t in re.sub(r'[^\w\s]', ' ', q_norm).split() if len(t) > 1]
        q_bg = [f"{q_words[i]} {q_words[i+1]}" for i in range(len(q_words)-1)]
        q_bg_n = [f"{q_words_n[i]} {q_words_n[i+1]}" for i in range(len(q_words_n)-1)]

        meaningful = [t for t in (q_words + q_words_n) if remove_accents(t) not in VIETNAMESE_STOPWORDS]
        meaningful_bg = [b for b in (q_bg + q_bg_n)
                         if not all(remove_accents(p) in VIETNAMESE_STOPWORDS for p in b.split())]
        all_q_tokens = set(meaningful + meaningful_bg)

        if not meaningful and not meaningful_bg:
            return []

        scored = []

        for doc in self.documents:
            score = 0.0
            doc_id = doc.get("id", "")
            content_n = doc["normalized"]
            doc_tokens = doc["tokens"]
            meta = doc.get("metadata", {})
            source = meta.get("source", "")
            filename = meta.get("filename", "")
            doc_type = meta.get("type", "")

            # ─── Domain tagging by filename/source ───
            is_branch_doc  = (doc_id == "system_settings_db" or
                              "06_he_thong" in filename or doc_id == "system_settings_db" or
                              "chi_nhanh" in filename or "chi nhanh" in content_n[:200] or
                              "dia chi" in content_n[:200] or "hotline" in content_n[:200])
            is_policy_doc  = ("01_chinh_sach_bao_hanh" in filename or "bao hanh" in content_n[:100])
            is_process_doc = ("02_quy_trinh" in filename or "quy trinh" in content_n[:100])
            is_price_doc   = ("03_bang_gia" in filename or "bang gia" in content_n[:100])
            is_emergency_doc = (
                "04_huong_dan_cap_cuu" in filename
                or doc_id == "policy_water_emergency"
                or doc_type == "emergency"
                or "cap cuu" in content_n[:120]
            )
            is_promo_doc   = ("05_chinh_sach_khuyen_mai" in filename or "khuyen mai" in content_n[:100])
            is_tech_doc    = ("07_chan_doan" in filename or "chan doan loi" in content_n[:100])
            is_catalog_doc = (doc_id == "services_catalog_overview")
            is_service_doc = (source in ("service", "spare_part", "service_catalog"))
            is_faq_doc     = (source == "faq")

            # ─── Intent → Document domain boost ───
            if intent_branch and is_branch_doc:
                score += 60.0
            if intent_branch and is_branch_doc and any(k in q_norm for k in ['ha noi', 'hn', 'cau giay', 'hai ba trung', 'dong da']):
                if any(k in content_n for k in ['ha noi', 'cau giay', 'le duan', 'hai ba trung']):
                    score += 30.0
            if intent_branch and is_branch_doc and any(k in q_norm for k in ['ho chi minh', 'hcm', 'sai gon', 'quan 10']):
                if any(k in content_n for k in ['ho chi minh', 'quan 10', 'cach mang thang 8']):
                    score += 30.0
            # Also boost inline policy hours/address
            if intent_branch and doc_type == 'hours_address':
                score += 55.0

            if intent_time and is_tech_doc:
                score += 45.0
            if intent_time and is_process_doc:
                score += 40.0
            if intent_time and doc_type == 'quick_repair':  # policy_quick_repair inline doc
                score += 60.0
            if intent_time and is_service_doc and any(k in content_n for k in ['phut', 'thoi gian', 'lay ngay']):
                score += 20.0

            if intent_data_safe and is_tech_doc and 'du lieu' in content_n:
                score += 50.0
            if intent_data_safe and is_process_doc:
                score += 35.0
            if intent_data_safe and doc_type == 'data_safety':  # policy_data_safety inline doc
                score += 65.0

            if intent_warranty and is_policy_doc:
                score += 60.0
            if intent_warranty and doc_type == 'warranty':  # policy_warranty inline doc
                score += 65.0
            if intent_warranty and is_service_doc and 'bao hanh' in content_n:
                score += 20.0

            if intent_inspect and is_process_doc:
                score += 50.0
            if intent_inspect and is_policy_doc:
                score += 40.0
            if intent_inspect and doc_type == 'free_check':  # policy_free_inspection inline
                score += 65.0
            if intent_inspect and is_service_doc and 'mien phi' in content_n:
                score += 15.0

            if intent_genuine and is_process_doc:
                score += 50.0
            if intent_genuine and is_policy_doc:
                score += 40.0
            if intent_genuine and doc_type == 'genuine_parts':  # policy_genuine_parts inline
                score += 65.0

            if intent_trust and is_process_doc:
                score += 55.0
            if intent_trust and is_policy_doc:
                score += 35.0
            if intent_trust and doc_type in ('genuine_parts', 'free_check'):  # trust = genuine + free check
                score += 60.0

            if intent_payment and is_process_doc and 'thanh toan' in content_n:
                score += 55.0
            if intent_payment and is_policy_doc and 'thanh toan' in content_n:
                score += 40.0
            if intent_payment and doc_type == 'payment':  # policy_payment inline
                score += 65.0

            if intent_promo and is_promo_doc:
                score += 60.0

            if intent_remote and is_process_doc and 'gui may' in content_n:
                score += 55.0
            if intent_remote and is_process_doc:
                score += 30.0

            if intent_catalog and is_catalog_doc:
                score += 70.0

            # Danger/diagnostic queries → boost tech doc strongly, suppress service doc
            if (intent_danger or intent_diagnose) and is_tech_doc:
                score += 65.0
            if (intent_danger or intent_diagnose) and is_service_doc:
                score -= 20.0  # Suppress price table for diagnostic queries
            if (intent_danger or intent_diagnose) and is_policy_doc:
                score += 15.0  # Policy info may be relevant too

            # Specific boost for pin danger in tech doc
            if (intent_danger or 'pin phong' in q_norm or 'phu pin' in q_norm) and is_tech_doc and any(k in content_n for k in ['pin phong', 'phu pin', 'nguy hiem', 'cell pin']):
                score += 40.0

            # "Sạc không vào / pin không lên" → boost charging tech doc + charging service docs
            if has_charging_issue:
                if is_tech_doc and any(k in content_n for k in ['sac khong vao', 'chan sac', 'ic nguon', 'ic sac', 'mat nguon']):
                    score += 65.0
                if is_service_doc and any(k in content_n for k in ['chan sac', 'cap sac', 'ic nguon', 'ic sac']):
                    score += 45.0
                if is_service_doc and not any(k in content_n for k in ['chan sac', 'cap sac', 'ic nguon', 'ic sac']):
                    score -= 30.0  # Suppress generic battery docs for charging problem

            # Tech queries → service/part docs + tech knowledge doc
            if intent_tech:
                if is_service_doc:
                    score += 20.0
                if is_tech_doc:
                    score += 15.0
                if is_price_doc:
                    score += 10.0

            if intent_price_gen and is_service_doc:
                score += 12.0
            if intent_price_gen and is_tech_doc:
                score += 8.0
            if intent_price_gen and is_price_doc:
                score += 10.0
            if intent_price_gen and is_catalog_doc:
                score += 5.0

            # ─── Specific service/part domain boosts ───
            if is_service_doc:
                has_vesinh = has_any(['ve sinh', 'nong may', 'quat keu', 'tra keo', 'arctic'])
                has_faceid = has_any(['faceid', 'face id', 'truedepth'])
                has_sac_q  = has_any(['chan sac', 'cap sac', 'sac khong vao', 'khong nhan sac'])
                has_data_q = has_any(['cuu du lieu', 'bad sector', 'mat du lieu', 'o cung', 'khoi phuc'])
                has_power  = has_any(['mat nguon', 'sap nguon', 'ic nguon', 'pmic', 'bat khong len'])
                has_kb     = has_any(['ban phim', 'liet phim', 'ket phim'])
                has_cam_q  = has_any(['camera', 'cam sau', 'cam truoc'])
                has_glass  = has_any(['ep kinh', 'nut kinh', 'vo kinh', 'be kinh'])
                has_win_q  = has_any(['cai win', 'windows', 'office', 'macos', 'cai lai', 'he dieu hanh'])
                has_pin_q  = has_any(['pin', 'chai pin', 'phu pin', 'pin phong'])
                has_man_q  = has_any(['man hinh', 'thay man', 'soc man', 'dom den', 'chay muc'])

                if has_vesinh and any(k in content_n for k in ['ve sinh', 'arctic', 'keo tan nhiet']): score += 35.0
                if has_faceid and any(k in content_n for k in ['faceid', 'truedepth']): score += 35.0
                if has_sac_q  and any(k in content_n for k in ['cap sac', 'chan sac', 'type-c']): score += 35.0
                if has_data_q and any(k in content_n for k in ['cuu du lieu', 'bad sector', 'o cung']): score += 35.0
                if has_power  and any(k in content_n for k in ['mat nguon', 'ic nguon', 'pmic']): score += 35.0
                if has_kb     and any(k in content_n for k in ['ban phim', 'chiclet']): score += 35.0
                if has_cam_q  and any(k in content_n for k in ['camera', 'cam sau']): score += 30.0
                if has_glass  and any(k in content_n for k in ['ep kinh', 'mat kinh']): score += 35.0
                if has_win_q  and any(k in content_n for k in ['windows', 'cai win', 'office', 'macos']): score += 35.0
                # Pin boost suppressed for danger/diagnose/charging queries
                if has_pin_q and not (intent_danger or intent_diagnose or has_charging_issue):
                    if any(k in content_n for k in ['pin', 'pisen', 'deji', 'pin iphone', 'pin laptop']): score += 25.0
                elif has_pin_q and (intent_danger or intent_diagnose or has_charging_issue):
                    if any(k in content_n for k in ['pin', 'pisen', 'deji', 'pin iphone', 'pin laptop']): score -= 15.0
                if has_man_q  and any(k in content_n for k in ['man hinh', 'oled', 'ep kinh', 'thay man']): score += 25.0

                # Model-specific boost
                for m in models:
                    if m in content_n or m in doc.get("title", "").lower():
                        score += 30.0

            # ─── BM25-style token overlap ───
            common = all_q_tokens.intersection(doc_tokens)
            for c in common:
                if remove_accents(c) in VIETNAMESE_STOPWORDS:
                    continue
                if ' ' in c:  # bigram
                    score += 4.0
                else:
                    score += 1.5

            # Exact phrase in content
            if len(q_norm) > 4 and q_norm in content_n:
                score += 10.0
            if len(q_lower) > 4 and q_lower in doc["content"].lower():
                score += 6.0

            # Title overlap
            title_n = remove_accents(doc.get("title", "")).lower()
            title_tok = set(tokenize(title_n))
            for t in all_q_tokens:
                if t in title_tok and remove_accents(t) not in VIETNAMESE_STOPWORDS:
                    score += 3.0

            # Penalty: emergency doc should only surface for water damage
            if is_emergency_doc:
                water_q = has_any(['roi nuoc', 'vo nuoc', 'vao nuoc', 'dich nuoc', 'bi uot', 'may uot', 'ngam nuoc', 'do nuoc', 'nuoc vao'])
                if not water_q:
                    score -= 50.0

            if score >= 6.0:
                scored.append((score, doc))

        # Hybrid Vector Search: query ChromaDB semantic similarity
        chroma_sims = self._query_chroma(query, n_results=max(n_results, 6))
        doc_by_id = {str(d.get("id", "")): d for d in self.documents}
        scored_ids = set()

        # Boost keyword-matched docs that also have strong vector similarity
        boosted_scored = []
        for s, d in scored:
            did = str(d.get("id", ""))
            scored_ids.add(did)
            sim = chroma_sims.get(did, 0.0)
            if sim > 0.35:
                s += round(sim * 10.0, 2)
            boosted_scored.append((s, d))

        # Include pure vector matches from ChromaDB if not already matched
        for did, sim in chroma_sims.items():
            if did not in scored_ids and sim >= 0.42 and did in doc_by_id:
                d = doc_by_id[did]
                # Skip water emergency doc unless water damage query
                if d.get("metadata", {}).get("type") == "emergency" and not has_any(
                    ['roi nuoc', 'vo nuoc', 'vao nuoc', 'dich nuoc', 'bi uot', 'may uot', 'ngam nuoc', 'do nuoc', 'nuoc vao']
                ):
                    continue
                boosted_scored.append((round(sim * 18.0, 2), d))

        boosted_scored.sort(key=lambda x: x[0], reverse=True)

        results = []
        for score, doc in boosted_scored[:n_results]:
            results.append({
                "content": doc["content"],
                "title": doc.get("title", ""),
                "metadata": doc.get("metadata", {}),
                "distance": max(0.01, round(1.0 / (1.0 + score), 4)),
                "id": doc.get("id", ""),
                "_score": round(score, 2)
            })

        return results




    def add_document(self, doc_id: str, content: str, metadata: dict = None):
        """Add custom uploaded or manual document to in-memory store"""
        if not self._initialized:
            self.initialize()

        norm = remove_accents(content)
        tokens = set(tokenize(content) + tokenize(norm))

        # Check if already exists, update if so
        self.documents = [d for d in self.documents if d["id"] != doc_id]

        self.documents.append({
            "id": doc_id,
            "content": content,
            "normalized": norm,
            "tokens": tokens,
            "title": (metadata or {}).get("title", doc_id),
            "metadata": metadata or {"source": "uploaded"}
        })
        if self._chroma_collection is not None:
            try:
                raw_meta = metadata or {"source": "uploaded"}
                clean_meta = {
                    str(k): str(v) if not isinstance(v, (str, int, float, bool)) else v
                    for k, v in raw_meta.items()
                }
                self._chroma_collection.upsert(
                    ids=[str(doc_id)],
                    documents=[content[:4000]],
                    metadatas=[clean_meta],
                )
            except Exception as ce:
                logger.warning(f"ChromaDB upsert failed for {doc_id}: {ce}")
        logger.info(f"✅ Added knowledge document: {doc_id}")

    def _format_size(self, size_bytes: int) -> str:
        if size_bytes < 1024:
            return f"{size_bytes} B"
        elif size_bytes < 1024 * 1024:
            return f"{size_bytes / 1024:.1f} KB"
        else:
            return f"{size_bytes / (1024 * 1024):.1f} MB"

    def get_document_files(self) -> List[Dict]:
        """List all document files in knowledge docs folder with metadata"""
        if not KNOWLEDGE_DOCS_DIR.exists():
            return []

        files = []
        valid_extensions = {'.md', '.txt', '.pdf', '.docx', '.markdown'}
        for f in sorted(KNOWLEDGE_DOCS_DIR.iterdir(), key=lambda p: p.name):
            if f.is_file() and f.suffix.lower() in valid_extensions:
                try:
                    stat = f.stat()
                    content = extract_text_from_file(f)
                    first_line = content.strip().splitlines()[0] if content.strip() else f.name
                    title = re.sub(r'^#+\s*', '', first_line).strip() or f.name
                    chunks_count = sum(1 for d in self.documents if d.get("metadata", {}).get("filename") == f.name)

                    files.append({
                        "filename": f.name,
                        "title": title,
                        "size_bytes": stat.st_size,
                        "size_formatted": self._format_size(stat.st_size),
                        "extension": f.suffix.lower(),
                        "updated_at": datetime.fromtimestamp(stat.st_mtime).strftime("%d/%m/%Y %H:%M:%S"),
                        "chunks_count": chunks_count,
                        "excerpt": content[:250] + ("..." if len(content) > 250 else "")
                    })
                except Exception as e:
                    logger.error(f"Error inspecting document file {f.name}: {e}")
        return files

    def _resolve_safe_doc_path(self, filename: str, allow_all_exts: bool = True) -> Path:
        """Validate filename strictly and ensure target path stays inside KNOWLEDGE_DOCS_DIR."""
        raw = (filename or "").strip()
        if not raw or "/" in raw or "\\" in raw or ".." in raw or "\x00" in raw or ":" in raw:
            raise ValueError("Tên tài liệu không hợp lệ (chứa ký tự đường dẫn nguy hiểm)")
        safe_name = Path(raw).name
        if not safe_name or safe_name in (".", ".."):
            raise ValueError("Tên tài liệu không hợp lệ")
        if not allow_all_exts:
            if not any(safe_name.lower().endswith(ext) for ext in ('.md', '.txt', '.markdown')):
                safe_name = f"{safe_name}.md"
        target = (KNOWLEDGE_DOCS_DIR / safe_name).resolve()
        if target.parent != KNOWLEDGE_DOCS_DIR.resolve():
            raise ValueError("Đường dẫn tài liệu vượt ra ngoài thư mục cho phép")
        return target

    def get_document_file_content(self, filename: str) -> Dict:
        """Get full raw content of a specific document file"""
        target = self._resolve_safe_doc_path(filename, allow_all_exts=True)
        safe_name = target.name
        if not target.exists() or not target.is_file():
            raise FileNotFoundError(f"Tài liệu '{filename}' không tồn tại.")

        content = extract_text_from_file(target)
        stat = target.stat()
        first_line = content.strip().splitlines()[0] if content.strip() else safe_name
        title = re.sub(r'^#+\s*', '', first_line).strip() or safe_name

        return {
            "filename": safe_name,
            "title": title,
            "content": content,
            "size_bytes": stat.st_size,
            "size_formatted": self._format_size(stat.st_size),
            "updated_at": datetime.fromtimestamp(stat.st_mtime).strftime("%d/%m/%Y %H:%M:%S"),
            "extension": target.suffix.lower()
        }

    def save_document_file(self, filename: str, content: str, title: str = "") -> Dict:
        """Create or update a document file, then immediately re-index it into RAG"""
        target = self._resolve_safe_doc_path(filename, allow_all_exts=False)
        safe_name = target.name

        # If title provided and content doesn't start with heading, add heading
        clean_content = content.strip()
        if title and not clean_content.startswith('#'):
            clean_content = f"# {title}\n\n{clean_content}"

        target.write_text(clean_content, encoding='utf-8')
        logger.info(f"💾 Saved document file: {safe_name}")

        # Re-index all documents
        self.reload_all()

        return {
            "success": True,
            "message": f"Đã lưu và nạp tài liệu '{safe_name}' vào RAG thành công!",
            "filename": safe_name,
            "chunks_count": sum(1 for d in self.documents if d.get("metadata", {}).get("filename") == safe_name),
            "total_documents": len(self.documents)
        }

    def delete_document_file(self, filename: str) -> Dict:
        """Delete a document file and remove all its chunks from RAG index"""
        target = self._resolve_safe_doc_path(filename, allow_all_exts=True)
        safe_name = target.name
        if target.exists() and target.is_file():
            target.unlink()
            logger.info(f"🗑️ Deleted document file: {safe_name}")

        # Remove from in-memory documents
        self.documents = [d for d in self.documents if d.get("metadata", {}).get("filename") != safe_name]
        logger.info(f"✅ Removed chunks of {safe_name}. Remaining total: {len(self.documents)}")

        return {
            "success": True,
            "message": f"Đã xóa tài liệu '{safe_name}' khỏi hệ thống và RAG!",
            "total_documents": len(self.documents)
        }

    def reload_all(self):
        """Reload everything: MySQL database + all document files + ChromaDB"""
        logger.info("🔄 Reloading all knowledge (MySQL + Document Files + ChromaDB)...")
        # Preserve user manual upload docs that aren't file-based
        manual_docs = [
            d for d in self.documents
            if d.get("metadata", {}).get("source") == "admin_manual"
        ]
        self._load_from_mysql()
        self.documents.extend(manual_docs)
        self._sync_chroma()
        logger.info(f"✅ RAG fully re-indexed: {len(self.documents)} total documents")

    def reload_db_knowledge(self):
        """Reload all knowledge (alias to reload_all)"""
        self.reload_all()

    def get_stats(self) -> dict:
        """Return knowledge base statistics"""
        if not self._initialized:
            self.initialize()

        services_count = sum(1 for d in self.documents if d.get("metadata", {}).get("source") == "service")
        parts_count = sum(1 for d in self.documents if d.get("metadata", {}).get("source") == "spare_part")
        faqs_count = sum(1 for d in self.documents if d.get("metadata", {}).get("source") == "faq")
        file_chunks_count = sum(1 for d in self.documents if d.get("metadata", {}).get("source") == "document_file")
        files_count = len([f for f in KNOWLEDGE_DOCS_DIR.iterdir() if f.is_file()]) if KNOWLEDGE_DOCS_DIR.exists() else 0

        chroma_count = 0
        if self._chroma_collection is not None:
            try:
                chroma_count = self._chroma_collection.count()
            except Exception:
                chroma_count = 0

        return {
            "total_documents": len(self.documents),
            "initialized": self._initialized,
            "services_count": services_count,
            "parts_count": parts_count,
            "faqs_count": faqs_count,
            "document_files_count": files_count,
            "file_chunks_count": file_chunks_count,
            "vector_db": "ChromaDB" if self._chroma_collection is not None else "In-Memory Keyword",
            "chroma_vectors": chroma_count,
            "storage_dir": str(KNOWLEDGE_DOCS_DIR),
            "source": "MySQL + Document Files + ChromaDB",
            "last_loaded": self._last_loaded.isoformat() if self._last_loaded else None
        }


# Global singleton instance
rag_engine = DirectDatabaseKnowledgeEngine()
