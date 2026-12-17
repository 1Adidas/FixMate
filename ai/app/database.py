"""
Database connection module for AI service
Connects directly to MySQL (same DB as BE)
"""
import logging
import re
import pymysql
import pymysql.cursors
from typing import Optional, List, Dict, Any
from .config import settings

logger = logging.getLogger(__name__)


def get_connection():
    """Get a MySQL connection"""
    return pymysql.connect(
        host=settings.DB_HOST,
        port=settings.DB_PORT,
        user=settings.DB_USER,
        password=settings.DB_PASS,
        database=settings.DB_NAME,
        charset='utf8mb4',
        cursorclass=pymysql.cursors.DictCursor,
        autocommit=True,
        connect_timeout=5
    )


def query_db(sql: str, params: tuple = None) -> List[Dict]:
    """Execute a SELECT query and return results"""
    conn = get_connection()
    try:
        with conn.cursor() as cursor:
            cursor.execute(sql, params or ())
            return cursor.fetchall()
    finally:
        conn.close()


def execute_db(sql: str, params: tuple = None) -> int:
    """Execute an INSERT/UPDATE/DELETE and return lastrowid or rowcount"""
    conn = get_connection()
    try:
        with conn.cursor() as cursor:
            cursor.execute(sql, params or ())
            conn.commit()
            return cursor.lastrowid
    finally:
        conn.close()


# ─── Knowledge Base Loaders ───────────────────────────────────────────────────

def load_faq_knowledge() -> List[Dict]:
    """Load FAQ from chatbot_knowledge_base"""
    return query_db("""
        SELECT id, intent, question_pattern, answer_text
        FROM chatbot_knowledge_base
        ORDER BY id
    """)


def load_services() -> List[Dict]:
    """Load all services with prices"""
    return query_db("""
        SELECT s.id, s.service_name, s.base_price, s.estimated_time_minutes,
               sc.category_name as service_category
        FROM services s
        LEFT JOIN service_categories sc ON s.category_id = sc.id
        ORDER BY s.id
    """)


def load_spare_parts() -> List[Dict]:
    """Load spare parts inventory"""
    return query_db("""
        SELECT id, part_name, unit_price, stock_quantity
        FROM spare_parts
        ORDER BY part_name
    """)


def load_technicians() -> List[Dict]:
    """Load technician info with their current workload"""
    return query_db("""
        SELECT u.id, u.full_name, u.phone, u.email,
               COUNT(ro.id) as active_orders
        FROM users u
        LEFT JOIN repair_orders ro ON ro.technician_id = u.id
            AND ro.status_id NOT IN (7, 8)
        WHERE u.role_id = 2 AND u.is_active = 1
        GROUP BY u.id, u.full_name, u.phone, u.email
        ORDER BY active_orders ASC
    """)


def load_order_statuses() -> List[Dict]:
    """Load all order status definitions"""
    return query_db("SELECT id, status_name FROM order_statuses ORDER BY id")


def load_system_settings() -> List[Dict]:
    """Load system settings (store info)"""
    return query_db("SELECT setting_key, setting_value FROM system_settings")


# ─── Order Lookup ─────────────────────────────────────────────────────────────

def find_order_by_code(order_code: str) -> Optional[Dict]:
    """Find repair order by order code (supports exact code, with/without #, with/without hyphens/spaces, with/without RP)"""
    if not order_code:
        return None
    raw = order_code.strip().upper().lstrip('#')
    clean = re.sub(r'[^A-Z0-9]', '', raw)
    norm_code = raw
    if clean.startswith('RP') and len(clean) == 14:
        norm_code = f"RP-{clean[2:10]}-{clean[10:]}"
    elif not clean.startswith('RP') and len(clean) == 12:
        norm_code = f"RP-{clean[:8]}-{clean[8:]}"

    rows = query_db("""
        SELECT ro.id, ro.order_code, ro.issue_description, ro.total_cost,
               ro.expected_completion, ro.created_at,
               os.status_name,
               u_cust.full_name as customer_name,
               u_cust.phone as customer_phone,
               u_tech.full_name as technician_name,
               cd.model_name as device_model,
               db.brand_name,
               dc.category_name
        FROM repair_orders ro
        LEFT JOIN order_statuses os ON ro.status_id = os.id
        LEFT JOIN users u_cust ON ro.customer_id = u_cust.id
        LEFT JOIN users u_tech ON ro.technician_id = u_tech.id
        LEFT JOIN customer_devices cd ON ro.device_id = cd.id
        LEFT JOIN device_brands db ON cd.brand_id = db.id
        LEFT JOIN device_categories dc ON cd.category_id = dc.id
        WHERE ro.order_code = %s OR ro.order_code = %s OR ro.order_code = %s
        ORDER BY ro.id DESC
        LIMIT 1
    """, (norm_code, raw, order_code.strip()))
    return rows[0] if rows else None


def find_orders_by_phone(phone: str) -> List[Dict]:
    """Find orders by customer phone number (cleans spaces, dots, dashes automatically)"""
    clean_digits = re.sub(r'[^0-9]', '', phone or '')
    if clean_digits.startswith('84') and len(clean_digits) == 11:
        clean_digits = '0' + clean_digits[2:]

    intl_phone = '+84' + clean_digits[1:] if clean_digits.startswith('0') else clean_digits

    return query_db("""
        SELECT ro.id, ro.order_code, ro.issue_description, ro.total_cost,
               ro.expected_completion, ro.created_at,
               os.status_name,
               u_tech.full_name as technician_name,
               cd.model_name as device_model,
               db.brand_name
        FROM repair_orders ro
        LEFT JOIN order_statuses os ON ro.status_id = os.id
        LEFT JOIN users u_cust ON ro.customer_id = u_cust.id
        LEFT JOIN users u_tech ON ro.technician_id = u_tech.id
        LEFT JOIN customer_devices cd ON ro.device_id = cd.id
        LEFT JOIN device_brands db ON cd.brand_id = db.id
        WHERE u_cust.phone = %s OR u_cust.phone = %s OR u_cust.phone = %s
        ORDER BY ro.created_at DESC
        LIMIT 5
    """, (clean_digits, intl_phone, phone.strip()))


def find_order_status_history(order_id: int) -> List[Dict]:
    """Get full status history of an order"""
    return query_db("""
        SELECT osh.note, osh.created_at, os.status_name,
               u.full_name as updated_by_name
        FROM order_status_history osh
        LEFT JOIN order_statuses os ON osh.status_id = os.id
        LEFT JOIN users u ON osh.updated_by = u.id
        WHERE osh.order_id = %s
        ORDER BY osh.created_at ASC
    """, (order_id,))


# ─── Duplicate Active Order Checking ──────────────────────────────────────────

def _remove_accents_device(text: str) -> str:
    if not text:
        return ""
    import unicodedata
    text = unicodedata.normalize('NFD', text)
    text = re.sub(r'[\u0300-\u036f]', '', text)
    return text.replace('đ', 'd').replace('Đ', 'D').lower()


def _normalize_device_tokens(dev: str) -> set:
    norm = _remove_accents_device(dev)
    norm = re.sub(r'\bip\b', 'iphone', norm)
    norm = re.sub(r'\bdt\b', 'dien thoai', norm)
    norm = re.sub(r'\bmb\b', 'macbook', norm)
    noise = {'may', 'chiec', 'cai', 'dien', 'thoai', 'dong', 'hang', 'cua', 'em', 'anh', 'chi'}
    tokens = [t for t in re.findall(r'[a-z0-9]+', norm) if t not in noise]
    return set(tokens)


def is_same_device(dev1: str, dev2: str) -> bool:
    """So khớp 2 tên thiết bị xem có phải cùng 1 model hay không"""
    t1 = _normalize_device_tokens(dev1)
    t2 = _normalize_device_tokens(dev2)
    if not t1 or not t2:
        return False
    if t1 == t2:
        return True
    if t1.issubset(t2) or t2.issubset(t1):
        return True
    overlap = len(t1 & t2)
    min_len = min(len(t1), len(t2))
    if min_len > 0 and (overlap / min_len) >= 0.65:
        return True
    return False


def find_active_order_for_device(
    phone: str,
    device_model: Optional[str] = None,
    serial_number: Optional[str] = None
) -> Optional[Dict]:
    """
    Kiểm tra xem số điện thoại này (hoặc serial/IMEI này) đã có đơn đặt lịch / sửa chữa
    đang hoạt động (chưa hoàn thành / chưa hủy - status_id NOT IN (7, 8)) cho cùng thiết bị hay chưa.
    Trả về Dict thông tin đơn hàng nếu đã tồn tại, hoặc None nếu hợp lệ để đặt tiếp.
    """
    if not phone and not serial_number:
        return None

    clean_digits = re.sub(r'[^0-9]', '', phone or '')
    if clean_digits.startswith('84') and len(clean_digits) == 11:
        clean_digits = '0' + clean_digits[2:]

    # 1. Kiểm tra theo số serial / IMEI nếu có và không phải dummy
    clean_serial = (serial_number or '').strip()
    dummy_serials = {'dang tiep nhan', 'chua co', 'none', 'null', 'khong co', ''}
    if clean_serial and _remove_accents_device(clean_serial) not in dummy_serials:
        try:
            serial_rows = query_db("""
                SELECT ro.id, ro.order_code, ro.issue_description, ro.total_cost,
                       ro.expected_completion, ro.created_at, ro.status_id,
                       os.status_name,
                       u_cust.id as customer_id,
                       u_cust.full_name as customer_name,
                       u_cust.phone as customer_phone,
                       u_tech.full_name as technician_name,
                       u_tech.phone as technician_phone,
                       cd.model_name as device_model,
                       cd.serial_number,
                       db.brand_name,
                       dc.category_name
                FROM repair_orders ro
                LEFT JOIN order_statuses os ON ro.status_id = os.id
                LEFT JOIN users u_cust ON ro.customer_id = u_cust.id
                LEFT JOIN users u_tech ON ro.technician_id = u_tech.id
                LEFT JOIN customer_devices cd ON ro.device_id = cd.id
                LEFT JOIN device_brands db ON cd.brand_id = db.id
                LEFT JOIN device_categories dc ON cd.category_id = dc.id
                WHERE ro.status_id NOT IN (7, 8)
                  AND (cd.serial_number = %s OR ro.imei = %s)
                ORDER BY ro.id DESC
                LIMIT 1
            """, (clean_serial, clean_serial))
            if serial_rows:
                return serial_rows[0]
        except Exception as e:
            logger.warning(f"find_active_order_for_device serial lookup skipped due to DB error: {e}")

    # 2. Kiểm tra theo số điện thoại khách hàng
    if clean_digits:
        try:
            active_orders = query_db("""
                SELECT ro.id, ro.order_code, ro.issue_description, ro.total_cost,
                       ro.expected_completion, ro.created_at, ro.status_id,
                       os.status_name,
                       u_cust.id as customer_id,
                       u_cust.full_name as customer_name,
                       u_cust.phone as customer_phone,
                       u_tech.full_name as technician_name,
                       u_tech.phone as technician_phone,
                       cd.model_name as device_model,
                       cd.serial_number,
                       db.brand_name,
                       dc.category_name
                FROM repair_orders ro
                LEFT JOIN order_statuses os ON ro.status_id = os.id
                LEFT JOIN users u_cust ON ro.customer_id = u_cust.id
                LEFT JOIN users u_tech ON ro.technician_id = u_tech.id
                LEFT JOIN customer_devices cd ON ro.device_id = cd.id
                LEFT JOIN device_brands db ON cd.brand_id = db.id
                LEFT JOIN device_categories dc ON cd.category_id = dc.id
                WHERE ro.status_id NOT IN (7, 8)
                  AND (u_cust.phone = %s OR u_cust.phone = %s)
                ORDER BY ro.id DESC
            """, (clean_digits, '+84' + clean_digits[1:] if clean_digits.startswith('0') else clean_digits))
        except Exception as e:
            logger.warning(f"find_active_order_for_device phone lookup skipped due to DB error: {e}")
            return None

        if not active_orders:
            return None

        # Nếu không truyền device_model, hoặc device_model rỗng: trả về đơn đầu tiên đang active
        if not device_model or not device_model.strip():
            return active_orders[0]

        # So khớp device_model với các đơn đang xử lý
        cand_model = device_model.strip()
        for order in active_orders:
            existing_model = order.get('device_model') or ''
            if is_same_device(cand_model, existing_model):
                return order

    return None



# ─── Agent Actions ────────────────────────────────────────────────────────────

def get_available_technicians() -> List[Dict]:
    """Get technicians sorted by workload (for scheduling)"""
    return query_db("""
        SELECT u.id, u.full_name, u.phone,
               COUNT(ro.id) as active_orders
        FROM users u
        LEFT JOIN repair_orders ro ON ro.technician_id = u.id
            AND ro.status_id NOT IN (7, 8)
        WHERE u.role_id = 2 AND u.is_active = 1
        GROUP BY u.id, u.full_name, u.phone
        ORDER BY active_orders ASC
    """)


def get_or_create_customer(full_name: str, phone: str, email: str = None) -> Optional[int]:
    """Find existing customer by phone or create new one"""
    # Try to find by phone
    rows = query_db(
        "SELECT id FROM users WHERE phone = %s AND role_id = 3 LIMIT 1",
        (phone,)
    )
    if rows:
        return rows[0]['id']

    # Create new customer account with cryptographically random unguessable password hash
    safe_email = email or f"{phone}@guest.fixmate.vn"
    import secrets, hashlib
    random_secret = secrets.token_bytes(32)
    salt = secrets.token_bytes(16)
    temp_pass = f"$pbkdf2-sha256$260000${salt.hex()}${hashlib.pbkdf2_hmac('sha256', random_secret, salt, 260000).hex()}"

    # We'll insert directly for guest booking
    new_id = execute_db("""
        INSERT INTO users (role_id, full_name, email, password_hash, phone, created_at, updated_at)
        VALUES (3, %s, %s, %s, %s, NOW(), NOW())
    """, (full_name, safe_email, temp_pass, phone))
    return new_id


def get_device_brands() -> List[Dict]:
    return query_db("SELECT id, brand_name FROM device_brands ORDER BY brand_name")


def get_device_categories() -> List[Dict]:
    return query_db("SELECT id, category_name FROM device_categories ORDER BY category_name")


def create_booking(
    customer_id: int,
    device_model: str,
    brand_id: int,
    category_id: int,
    issue_description: str,
    expected_completion: str = None,
) -> Optional[dict]:
    """Create a repair order booking from chat with automatic technician assignment"""
    import time, random
    from datetime import datetime

    # Create device entry
    device_id = execute_db("""
        INSERT INTO customer_devices (user_id, category_id, brand_id, model_name,
                                       serial_number, created_at)
        VALUES (%s, %s, %s, %s, %s, NOW())
    """, (customer_id, category_id, brand_id, device_model, "Đang tiếp nhận"))

    if not device_id:
        return None

    # Lấy thông tin hãng và danh mục thiết bị để AI phân công KTV phù hợp
    brand_rows = query_db("SELECT brand_name FROM device_brands WHERE id = %s", (brand_id,))
    brand_name = brand_rows[0]['brand_name'] if brand_rows else ""
    category_rows = query_db("SELECT category_name FROM device_categories WHERE id = %s", (category_id,))
    category_name = category_rows[0]['category_name'] if category_rows else ""

    # Thuật toán AI lựa chọn kỹ thuật viên phù hợp nhất
    technicians = query_db("SELECT id, full_name, email, phone FROM users WHERE role_id = 2 AND is_active = 1 ORDER BY id ASC")
    best_tech = None

    if technicians:
        brand_l = (brand_name or "").lower()
        cat_l = (category_name or "").lower()
        model_l = (device_model or "").lower()
        issue_l = (issue_description or "").lower()

        is_apple = any(k in brand_l or k in model_l for k in ['apple', 'iphone', 'ipad', 'macbook', 'apple watch', 'airpods'])
        is_android = any(k in brand_l or k in model_l for k in ['samsung', 'xiaomi', 'oppo', 'vivo', 'realme', 'galaxy', 'redmi'])
        is_laptop = any(k in cat_l or k in brand_l or k in model_l for k in ['laptop', 'pc', 'máy tính', 'dell', 'hp', 'lenovo', 'asus', 'acer', 'msi', 'thinkpad'])
        is_screen = any(k in issue_l for k in ['ép kính', 'vỡ kính', 'màn hình', 'cảm ứng', 'oled', 'amoled', 'sọc màn', 'vỡ màn'])

        candidates = []
        for tech in technicians:
            t_id = tech['id']
            # Đếm số ca đang xử lý (status_id in 2, 3, 4, 5)
            tasks_res = query_db(
                "SELECT COUNT(*) AS cnt FROM repair_orders WHERE technician_id = %s AND status_id IN (2, 3, 4, 5)",
                (t_id,)
            )
            active_cnt = tasks_res[0]['cnt'] if tasks_res else 0

            t_name = (tech.get('full_name') or "").lower()
            t_email = (tech.get('email') or "").lower()

            specialty = "Kỹ thuật viên đa năng"
            skill_score = 75

            if 'kythuat1' in t_email or 'apple' in t_name or t_id in (6, 2):
                specialty = "Chuyên viên Apple (iPhone, iPad, MacBook)"
                if is_apple:
                    skill_score = 98
            elif 'kythuat2' in t_email or 'android' in t_name or t_id == 3:
                specialty = "Chuyên viên Android (Samsung, Xiaomi, Oppo)"
                if is_android:
                    skill_score = 98
            elif 'kythuat3' in t_email or 'nam' in t_name or t_id in (21, 4):
                specialty = "Chuyên viên Laptop & PC (Mainboard, Phần cứng)"
                if is_laptop:
                    skill_score = 98
            elif 'kythuat4' in t_email or 'tuấn' in t_name or t_id in (22, 5):
                specialty = "Chuyên viên Màn hình & Ép kính chân không"
                if is_screen:
                    skill_score = 98

            # Phạt tải việc: mỗi ca đang làm trừ 6 điểm
            penalty = active_cnt * 6
            final_score = max(30, min(100, skill_score - penalty))

            candidates.append({
                'id': t_id,
                'full_name': tech.get('full_name'),
                'email': tech.get('email'),
                'phone': tech.get('phone'),
                'specialty': specialty,
                'active_tasks': active_cnt,
                'skill_match_score': skill_score,
                'final_score': final_score,
            })

        candidates.sort(key=lambda x: x['final_score'], reverse=True)
        best_tech = candidates[0]

    date_str = datetime.now().strftime("%Y%m%d")
    order_id = None
    order_code = None
    tech_id = best_tech['id'] if best_tech else None
    status_id = 2 if best_tech else 1
    tech_internal_notes = (
        f"[AI Phân công tự động qua Chatbot] KTV: {best_tech['full_name']} ({best_tech['specialty']}) | Điểm phù hợp: {best_tech['skill_match_score']}%"
        if best_tech else None
    )

    for _ in range(10):
        rand_num = random.randint(1000, 9999)
        candidate_code = f"RP-{date_str}-{rand_num}"
        # Check if already exists
        exists = query_db("SELECT id FROM repair_orders WHERE order_code = %s", (candidate_code,))
        if not exists:
            order_code = candidate_code
            try:
                order_id = execute_db("""
                    INSERT INTO repair_orders (
                        order_code, customer_id, technician_id, device_id, status_id,
                        issue_description, internal_tech_notes, expected_completion, created_at, updated_at
                    ) VALUES (%s, %s, %s, %s, %s, %s, %s, %s, NOW(), NOW())
                """, (order_code, customer_id, tech_id, device_id, status_id, issue_description, tech_internal_notes, expected_completion))
                if order_id:
                    break
            except Exception as e:
                logger.warning(f"Retrying order code insertion due to: {e}")
                continue

    if not order_id:
        return None

    # Ghi nhận lịch sử trạng thái ban đầu
    execute_db("""
        INSERT INTO order_status_history (order_id, status_id, updated_by, note, created_at)
        VALUES (%s, 1, %s, %s, NOW())
    """, (order_id, customer_id, "Khách hàng đặt lịch qua AI Chat"))

    # Nếu đã tự động gán KTV, ghi nhận lịch sử tiếp nhận
    if best_tech:
        execute_db("""
            INSERT INTO order_status_history (order_id, status_id, updated_by, note, created_at)
            VALUES (%s, 2, %s, %s, NOW())
        """, (order_id, customer_id, f"Hệ thống AI tự động phân công kỹ thuật viên: {best_tech['full_name']} ({best_tech['specialty']})"))

    # Thông báo cho admin
    admin_title = f"Đơn đặt lịch mới qua AI Chat #{order_code}" + (" (Đã tự động phân KTV)" if best_tech else "")
    admin_msg = f"Khách hàng vừa đặt lịch sửa {device_model} qua AI Chat" + (f" - Đã tự động phân KTV {best_tech['full_name']}" if best_tech else "")
    execute_db("""
        INSERT INTO notifications (user_id, role, title, message, type, order_id, link, created_at, updated_at)
        VALUES (NULL, 'admin', %s, %s, 'order_created', %s, '/admin/orders', NOW(), NOW())
    """, (admin_title, admin_msg, order_id))

    # Thông báo cho kỹ thuật viên được phân công
    if best_tech:
        tech_title = f"Có đơn đặt lịch mới qua AI Chat #{order_code}"
        tech_msg = f"Hệ thống AI đã tự động phân công bạn phụ trách đơn sửa thiết bị {device_model}"
        execute_db("""
            INSERT INTO notifications (user_id, role, title, message, type, order_id, link, created_at, updated_at)
            VALUES (%s, 'technician', %s, %s, 'order_assigned', %s, '/tech/tasks', NOW(), NOW())
        """, (best_tech['id'], tech_title, tech_msg, order_id))

        # Thông báo cho khách hàng
        cust_title = f"Đơn đặt lịch #{order_code} đã có kỹ thuật viên tiếp nhận"
        cust_msg = f"Kỹ thuật viên {best_tech['full_name']} ({best_tech['specialty']}) đã được tự động phân công phụ trách máy của bạn."
        execute_db("""
            INSERT INTO notifications (user_id, role, title, message, type, order_id, link, created_at, updated_at)
            VALUES (%s, 'customer', %s, %s, 'order_assigned', %s, '/customer/orders', NOW(), NOW())
        """, (customer_id, cust_title, cust_msg, order_id))

    return {
        'order_code': order_code,
        'order_id': order_id,
        'technician': best_tech,
    }
