"""
Agent Module - Handles structured tasks:
- Order lookup (by code or phone)
- Intelligent Booking creation (multi-turn and one-shot entity extraction)
- Saves real orders to MySQL repair_orders, customer_devices, users
- Technician availability
- Status history
"""
import re
import logging
import unicodedata
from typing import Dict, List, Optional, Tuple
from datetime import datetime, timedelta

from .database import (
    find_order_by_code, find_orders_by_phone, find_order_status_history,
    get_available_technicians, get_device_brands, get_device_categories,
    get_or_create_customer, create_booking, find_active_order_for_device
)
from .validator import (
    detect_invalid_or_misleading, validate_customer_name,
    validate_phone_number, validate_device_model,
    validate_issue_description, validate_expected_date,
)
from .conversation_memory import is_affirmative_booking

logger = logging.getLogger(__name__)

# ─── Patterns ─────────────────────────────────────────────────────────────────

ORDER_CODE_PATTERN = re.compile(r'#?(?:RP[-_\s]?)?\d{8}[-_\s]?\d{4}\b', re.IGNORECASE)
# Vietnamese 10-digit mobile phone pattern with active carriers, allowing human formatting with spaces, dots, dashes: 0984 928 172, 0984.928.172, 0984-928-172, +84 984 928 172
PHONE_PATTERN = re.compile(r'(?:\+84|0)(?:[\s.\-]?[35789])(?:[\s.\-]?[0-9]){8}\b')
DATE_PATTERN = re.compile(r'\d{1,2}[/\-]\d{1,2}(?:[/\-]\d{2,4})?')


def clean_phone_digits(raw: str) -> str:
    """Normalize phone number to 10 standard digits: 0xxxxxxxxx"""
    if not raw:
        return ""
    digits = re.sub(r'[^0-9]', '', str(raw))
    if digits.startswith('84') and len(digits) == 11:
        digits = '0' + digits[2:]
    return digits


def normalize_order_code(code_str: str) -> str:
    """Normalize various order code formats (e.g. #RP-20261002-9617, RP202610029617, 20261002-9617) into RP-YYYYMMDD-XXXX"""
    cleaned = re.sub(r'[^A-Za-z0-9]', '', code_str).upper()
    if cleaned.startswith('RP') and len(cleaned) == 14:
        return f"RP-{cleaned[2:10]}-{cleaned[10:]}"
    elif not cleaned.startswith('RP') and len(cleaned) == 12:
        return f"RP-{cleaned[:8]}-{cleaned[8:]}"
    return code_str.strip().upper().lstrip('#')

# ─── Device/Brand Maps ────────────────────────────────────────────────────────

DEVICE_CATEGORIES = {
    '1': (1, 'Điện thoại thông minh'),
    '2': (2, 'Laptop & Máy tính xách tay'),
    '3': (3, 'Máy tính bảng (Tablet)'),
    '4': (4, 'Máy tính để bàn (PC)'),
    '5': (5, 'Đồng hồ thông minh'),
    '6': (6, 'Thiết bị khác'),
}

BRAND_MAP = {
    'apple': (1, 'Apple'), 'iphone': (1, 'Apple'), 'ipad': (1, 'Apple'), 'macbook': (1, 'Apple'),
    'apple watch': (1, 'Apple'), 'applewatch': (1, 'Apple'), 'aw': (1, 'Apple'),
    'samsung': (2, 'Samsung'), 'galaxy': (2, 'Samsung'), 'galaxy watch': (2, 'Samsung'),
    'xiaomi': (3, 'Xiaomi'), 'redmi': (3, 'Xiaomi'), 'poco': (3, 'Xiaomi'),
    'oppo': (4, 'Oppo'),
    'vivo': (5, 'Vivo'),
    'dell': (6, 'Dell'), 'xps': (6, 'Dell'), 'latitude': (6, 'Dell'), 'inspiron': (6, 'Dell'), 'vostro': (6, 'Dell'),
    'hp': (7, 'HP'), 'pavilion': (7, 'HP'), 'envy': (7, 'HP'), 'victus': (7, 'HP'), 'omen': (7, 'HP'),
    'lenovo': (8, 'Lenovo'), 'thinkpad': (8, 'Lenovo'), 'ideapad': (8, 'Lenovo'), 'legion': (8, 'Lenovo'),
    'asus': (9, 'Asus'), 'rog': (9, 'Asus'), 'tuf': (9, 'Asus'), 'zenbook': (9, 'Asus'), 'vivobook': (9, 'Asus'),
    'sony': (10, 'Sony'),
    'acer': (11, 'Acer'), 'nitro': (11, 'Acer'), 'aspire': (11, 'Acer'), 'predator': (11, 'Acer'),
    'msi': (12, 'MSI'),
    'garmin': (1, 'Garmin'),
    'huawei': (1, 'Huawei'),
    'amazfit': (1, 'Amazfit'),
}


def remove_accents(text: str) -> str:
    """Normalize Vietnamese accents for fuzzy keyword matching"""
    if not text:
        return ""
    text = unicodedata.normalize('NFD', text)
    text = ''.join(c for c in text if unicodedata.category(c) != 'Mn')
    return text.lower().replace('đ', 'd').replace('Đ', 'd')


def extract_clean_person_name(text: str) -> str:
    """Strip conversational prefixes/suffixes from a human customer's name input"""
    if not text:
        return ""
    raw = text.strip()
    prefix_pat = re.compile(
        r'^(?:dạ|da|vâng|vang)?\s*(?:(?:họ\s+)?tên(?:\s+(?:tôi|em|mình|anh|chị|khách))?(?:\s+là)?|(?:tôi|mình|em|anh|chị)\s+(?:tên\s+)?(?:là)?|ghi\s+tên|đặt\s+cho|cứ\s+ghi\s+tên|anh|chị|em|mình|tôi)\s+[:\-]?\s*',
        flags=re.IGNORECASE,
    )
    for _ in range(3):
        updated = prefix_pat.sub('', raw).strip()
        if updated == raw:
            break
        raw = updated

    suffix_patterns = [
        r'\s+(?:giúp\s+anh|giup\s+anh|giúp\s+em|giup\s+em|giúp\s+mình|giup\s+minh|hộ\s+anh|ho\s+anh|hộ\s+em|ho\s+em|nhe|nhé|nha|ạ|a|em\s+ơi|em\s+nhe|em\s+nhé|em\s+nha|nhé\s+em|nhe\s+em|nha\s+em|đây|day|nè|ne|luôn\s+nhe|luôn\s+nhé|nhé\s+shop|nha\s+shop)$',
    ]
    for pat in suffix_patterns:
        raw = re.sub(pat, '', raw, flags=re.IGNORECASE).strip()

    return raw.strip().title()


_BRAND_CASING_MAP = {
    'iphone': 'iPhone', 'ipad': 'iPad', 'macbook': 'MacBook', 'airpods': 'AirPods',
    'apple': 'Apple', 'watch': 'Watch', 'samsung': 'Samsung', 'galaxy': 'Galaxy',
    'dell': 'Dell', 'xps': 'XPS', 'asus': 'Asus', 'rog': 'ROG', 'tuf': 'TUF',
    'zenbook': 'ZenBook', 'vivobook': 'VivoBook', 'lenovo': 'Lenovo',
    'thinkpad': 'ThinkPad', 'ideapad': 'IdeaPad', 'hp': 'HP', 'acer': 'Acer',
    'msi': 'MSI', 'pc': 'PC', 'oppo': 'OPPO', 'vivo': 'Vivo', 'xiaomi': 'Xiaomi',
    'redmi': 'Redmi', 'poco': 'POCO', 'garmin': 'Garmin', 'se': 'SE',
    'xs': 'XS', 'xr': 'XR', 'x': 'X', 'pro': 'Pro', 'max': 'Max',
    'plus': 'Plus', 'mini': 'Mini', 'air': 'Air', 'ultra': 'Ultra', 'e': 'e',
}


def _apply_brand_casing(model_str: str) -> str:
    """Apply canonical Apple/PC/Android brand & suffix capitalization."""
    words = []
    for w in model_str.split():
        lw = w.lower()
        if lw in _BRAND_CASING_MAP:
            words.append(_BRAND_CASING_MAP[lw])
        elif re.fullmatch(r's\d{1,2}', lw) or re.fullmatch(r'a\d{2}', lw) or re.fullmatch(r'm\d{1,2}', lw):
            words.append(w.upper())
        else:
            words.append(w.title() if w.isalpha() else w.upper() if len(w) <= 3 and w.isalnum() else w.title())
    return " ".join(words)


def clean_device_input(text: str) -> str:
    """Clean and standardize conversational device descriptions (e.g. 'con 14 prm', 'IPHONE 17', 'máy dell xps')"""
    if not text:
        return ""
    raw = text.strip()
    raw = re.sub(r'^(?:con|cái|chiếc|máy|thiết bị|em|anh|mình)\s+', '', raw, flags=re.IGNORECASE).strip()
    raw = re.sub(r'\s+(?:của\s+anh|của\s+em|của\s+mình|của\s+tôi|nhé|nha|ạ|a|đây|ne|nè|nhé\s+shop)$', '', raw, flags=re.IGNORECASE).strip()

    # Common typos / shorthand spacing fixes
    raw = re.sub(r'\b(?:iporn|ifone)\b', 'iPhone', raw, flags=re.IGNORECASE)
    raw = re.sub(r'\bpromax\b', 'Pro Max', raw, flags=re.IGNORECASE)
    raw = re.sub(r'\bprm\b', 'Pro Max', raw, flags=re.IGNORECASE)

    shorthands = [
        (r'\b(?:ip|iphone)?\s*(1[1-7])\s*(?:prm|promax|pro\s*max)\b', lambda m: f"iPhone {m.group(1)} Pro Max"),
        (r'\b(?:ip|iphone)?\s*(1[1-7])\s*(pro|plus|mini|air)\b', lambda m: f"iPhone {m.group(1)} {m.group(2).title()}"),
        (r'\b(?:ip|iphone)\s*(\d{1,2}(?:e)?(?:\s*(?:pro\s*max|pro|plus|mini|air|gs|g|s|c))?)\b',
         lambda m: "iPhone " + " ".join(m.group(1).split())),
        (r'\b(?:ip|iphone)\s*(xs\s*max|xs|xr|x|se(?:\s*\d)?)\b', lambda m: f"iPhone {m.group(1)}"),
        (r'\b(?:(?:samsung|galaxy|ss)\s+)*(s2[0-6])(?:\s*(ultra|plus|\+|fe))?\b',
         lambda m: f"Samsung Galaxy {m.group(1).upper()}{(' ' + ('Plus' if m.group(2) == '+' else m.group(2).title())) if m.group(2) else ''}"),
        (r'\b(?:samsung\s+|ss\s+)?(z\s*(?:fold|flip)\s*\d?)\b', lambda m: f"Samsung Galaxy {m.group(1)}"),
        (r'\b(?:laptop\s+)?dell\s+(inspiron|xps|latitude|vostro)\b', lambda m: f"Dell {m.group(1).title()}"),
        (r'\b(?:laptop\s+)?asus\s+(zenbook|vivobook|rog|tuf)\b', lambda m: f"Asus {m.group(1).title()}"),
        (r'\b(?:laptop\s+)?lenovo\s+(thinkpad|ideapad|legion|yoga)\b', lambda m: f"Lenovo {m.group(1).title()}"),
    ]
    for pat, rep in shorthands:
        if re.search(pat, raw, re.IGNORECASE):
            raw = re.sub(pat, rep, raw, flags=re.IGNORECASE).strip()
            break

    return _apply_brand_casing(raw)


# ─── Smart Entity Extraction for Booking ──────────────────────────────────────

_EXPLICIT_DATE_PHRASE_RE = re.compile(
    r'\b(?:hom nay|ngay hom nay|ngay bay gio|ngay lap tuc|chieu nay|sang nay|trua nay|toi nay|lat nua|ti nua|'
    r'ngay mai|sang mai|chieu mai|toi mai|trua mai|mai|tomorrow|'
    r'ngay kia|ngay mot|mot|som nhat|asap|cang som cang tot|tuan sau|'
    r'thu\s*[2-7]|thu\s*(?:hai|ba|tu|nam|sau|bay)|chu nhat|cuoi tuan)\b',
    re.IGNORECASE,
)


def _has_explicit_date_phrase(msg_no_acc: str) -> bool:
    """Word-boundary date phrase check so substrings like 'mainboard'/'motorola' never match 'mai'/'mot'."""
    return bool(_EXPLICIT_DATE_PHRASE_RE.search(msg_no_acc or ''))


def _extract_time_and_branch(message: str) -> dict:
    """Extract optional preferred time slot (e.g. '10h sáng', '14:30') and FixMate branch."""
    if not message:
        return {}
    extra = {}
    msg_norm = remove_accents(message.lower())

    time_m = re.search(
        r'\b(\d{1,2})\s*(?::|h|g|giờ|gio)\s*(\d{0,2})?\s*(sáng|sang|trưa|trua|chiều|chieu|tối|toi)?\b',
        message,
        re.IGNORECASE,
    )
    if time_m:
        hour = int(time_m.group(1))
        minute = time_m.group(2) or '00'
        period = (time_m.group(3) or '').strip().lower()
        if 0 <= hour <= 23 and (not time_m.group(2) or 0 <= int(minute) <= 59):
            extra['time_slot'] = f"{hour}h{minute if minute != '00' else ''}" + (f" {period}" if period else '')
    elif re.search(r'\b(buoi sang|sang mai|buoi chieu|chieu mai|buoi toi|toi mai|trua mai)\b', msg_norm):
        for kw, lbl in [('buoi sang', 'Buổi sáng'), ('sang mai', 'Buổi sáng'), ('trua mai', 'Buổi trưa'),
                        ('buoi chieu', 'Buổi chiều'), ('chieu mai', 'Buổi chiều'), ('buoi toi', 'Buổi tối'), ('toi mai', 'Buổi tối')]:
            if kw in msg_norm:
                extra['time_slot'] = lbl
                break

    branch_map = [
        (['cau giay', 'dich vong'], '123 Cầu Giấy, Q. Cầu Giấy, Hà Nội'),
        (['le duan', 'hai ba trung', 'hbt'], '456 Lê Duẩn, Q. Hai Bà Trưng, Hà Nội'),
        (['cmt8', 'cach mang thang 8', 'quan 10', 'q10', 'q.10'], '789 Cách Mạng Tháng 8, Quận 10, TP.HCM'),
        (['ha noi', 'hn'], '123 Cầu Giấy, Hà Nội'),
        (['tphcm', 'tp hcm', 'tp.hcm', 'sai gon', 'hcm'], '789 Cách Mạng Tháng 8, Q.10, TP.HCM'),
    ]
    for kws, label in branch_map:
        if any(re.search(r'\b' + re.escape(kw) + r'\b', msg_norm) for kw in kws):
            extra['branch'] = label
            break

    return extra


def extract_booking_info(message: str) -> dict:
    """
    Intelligently extracts customer booking parameters from a natural Vietnamese message:
    - phone, name, brand, model, category, issue, expected_date, time_slot, branch
    """
    msg = message.strip()
    msg_lower = msg.lower()
    msg_no_acc = remove_accents(msg_lower)
    info = {}

    # 1. Phone number
    phone_match = PHONE_PATTERN.search(msg)
    if phone_match:
        cand_phone = phone_match.group(0)
        is_ok, _ = validate_phone_number(cand_phone)
        if is_ok:
            digits = re.sub(r'[^0-9]', '', cand_phone)
            if digits.startswith('84') and len(digits) == 11:
                digits = '0' + digits[2:]
            info['phone'] = digits

    # 2. Date, Time Slot & Branch (delegates to validate_expected_date for consistency)
    if _has_explicit_date_phrase(msg_no_acc) or DATE_PATTERN.search(msg):
        is_dt_ok, dt_val, _ = validate_expected_date(msg)
        if is_dt_ok and dt_val:
            info['expected_date'] = dt_val
    info.update(_extract_time_and_branch(msg))

    # 3. Customer Name
    name_patterns = [
        r'(?:đặt lịch\s+(?:cho|giúp\s+tôi)?\s*[:\-]\s*)([A-ZÀ-Ỹa-zà-ỹ\s]{2,25}?)(?:,|\.|\b(?:sđt|sdt|phone|ngày|ngay|laptop|iphone|samsung|0)\b)',
        r'(?:tên\s+(?:tôi\s+là|em\s+là|mình\s+là|là|tôi|em|mình|khách)?\s*[:\-]?\s*)([A-ZÀ-Ỹa-zà-ỹ\s]{2,25})',
        r'(?:mình\s+tên\s*(?:là)?\s*)([A-ZÀ-Ỹa-zà-ỹ\s]{2,25})',
        r'\b(?:anh|chị|tôi|mình|em)\s+là\s+([A-ZÀ-Ỹa-zà-ỹ\s]{2,20})',
        r'\b(?:anh|chị)\s+([A-ZÀ-Ỹ][a-zà-ỹ]{1,10})\s+(?:đây|nè|nhé|nha|ạ|ơi)\b',
        r'(?:khách(?:\s+hàng)?\s*[:\-]?\s*)([A-ZÀ-Ỹa-zà-ỹ\s]{2,25})',
        r'(?:họ\s+tên\s*[:\-]?\s*)([A-ZÀ-Ỹa-zà-ỹ\s]{2,25})',
        r'(?:cho\s+(?:anh|chị|em|bạn)?\s*)([A-ZÀ-Ỹ][a-zà-ỹ]{1,10}(?:\s+[A-ZÀ-Ỹ][a-zà-ỹ]{1,10}){0,3})',
    ]
    for pat in name_patterns:
        m = re.search(pat, msg, re.IGNORECASE)
        if m:
            raw_name = m.group(1).strip()
            raw_name = re.split(r'\b(?:chứ|chu|ko|không|khong|thay vì|thay vi|sđt|sdt|phone|so|số|ngày|ngay|vao|vào|đt|dt|cho|lúc|ở)\b', raw_name, flags=re.IGNORECASE)[0].strip()
            raw_name = re.sub(r'[,.\-:]', '', raw_name).strip()
            raw_name = re.sub(
                r'^(?:(?:tôi|em|mình|anh|chị)\s+(?:tên\s+)?là|là|tên|tôi|em|mình|anh|chị)\s+',
                '',
                re.sub(r'^(?:anh|chị|tôi|mình|em)\s+là\s+', '', raw_name, flags=re.IGNORECASE).strip(),
                flags=re.IGNORECASE,
            ).strip()
            raw_name = re.sub(r'^(?:là)\s+', '', raw_name, flags=re.IGNORECASE).strip()
            invalid_words = [
                'đặt lịch', 'sửa máy', 'iphone', 'samsung', 'ngày', 'laptop', 'muốn', 'cần',
                'bao nhiêu', 'giá', 'hỏi', 'không', 'ở đâu', 'thay', 'máy', 'tiền', 'sao', 'được',
                'hết', 'bảo hành', 'kiểm tra', 'quạt', 'pin', 'màn hình', 'nguồn', 'rè', 'treo',
                'bị', 'gặp', 'có', 'hỏng', 'hư', 'lỗi', 'đang', 'sẽ', 'nhờ', 'xem', 'lấy', 'cho',
                'về', 'sọc', 'vỡ', 'nứt', 'liệt', 'cháy', 'chai', 'nóng', 'kêu', 'chờ', 'bi',
                'mang', 'dem', 'gui', 'qua', 'ghe', 'toi', 'den', 'di', 'co', 'biet', 'bao', 'nho', 'dinh',
                'gói', 'goi', 'dịch vụ', 'dich vu', 'combo'
            ]
            raw_no_acc = remove_accents(raw_name.lower())
            verb_exclusions = [
                'mang', 'dem', 'gui', 'qua', 'ghe', 'toi', 'den', 'di', 'co', 'biet', 'bao', 'nho',
                'muon', 'can', 'dinh', 'lay', 'chay', 'bi', 'gap', 'hong', 'hu', 'loi', 'dang', 'se',
                'xem', 'cho', 've', 'soc', 'vo', 'nut', 'liet', 'chai', 'nong', 'keu', 'tam',
                'minh', 'anh', 'chi', 'em', 'ban', 'goi', 'goi do', 'goi do di', 'goi nay', 'dich vu', 'dich vu do'
            ]
            if (len(raw_name) >= 2 
                and not any(w in raw_name.lower() for w in invalid_words)
                and not any(w == raw_no_acc for w in verb_exclusions)):
                is_name_ok, _ = validate_customer_name(raw_name)
                if is_name_ok:
                    info['name'] = raw_name.title()
                    break

    if 'name' not in info and 'phone' in info and phone_match:
        cand_left = msg.replace(phone_match.group(0), ' ')
        cand_left = DATE_PATTERN.sub(' ', cand_left)
        cand_left = re.sub(r'\b(?:sđt|sdt|phone|đt|dt|số|ngày|ngay|hôm\s+nay|hom\s+nay|ngày\s+mai|ngay\s+mai)\b', ' ', cand_left, flags=re.IGNORECASE)
        cand_left = re.sub(r'[,.\-:/;]+', ' ', cand_left)
        cand_left = re.sub(r'\s+', ' ', cand_left).strip()
        cand_words = cand_left.split()
        if 2 <= len(cand_words) <= 4:
            cand_lower = cand_left.lower()
            cand_no_acc = remove_accents(cand_lower)
            if (
                not any(w in cand_lower for w in ['đặt lịch', 'sửa máy', 'iphone', 'samsung', 'laptop', 'thay', 'pin', 'màn hình', 'vệ sinh', 'kiểm tra'])
                and not any(w == cand_no_acc for w in ['ok', 'oke', 'chot', 'dat lich'])
            ):
                is_name_ok, _ = validate_customer_name(cand_left)
                if is_name_ok:
                    info['name'] = cand_left.title()

    # 4. Device Brand
    brand_id, brand_name = None, None
    for b_kw, (b_id, b_name) in BRAND_MAP.items():
        if b_kw in msg_no_acc:
            brand_id = b_id
            brand_name = b_name
            break
    if brand_id:
        info['brand_id'] = brand_id
        info['brand_name'] = brand_name

    # 5. Device Model
    model_patterns = [
        r'\b(apple\s*watch\s*(?:series\s*\d+|ultra\s*\d?|se\s*\d?|\d+)?)\b',
        r'\b(galaxy\s*watch\s*(?:\d+(?:\s*(?:classic|pro))?)?)\b',
        r'\b(garmin\s+[a-z0-9\-]+)\b',
        r'\b((?:iphone|ip)\s*(?:\d{1,2}(?:e)?(?:\s*(?:pro\s*max|promax|prm|pro|plus|mini|air))?|xs\s*max|xs|xr|x|se))\b',
        r'(?<![/\-\d])\b((?:1[1-7]|xs\s*max|xs|xr|x|se)\s+(?:pro\s*max|promax|prm|pro|plus|mini|air))\b',
        r'\b(samsung\s+(?:galaxy\s+)?(?:s\d{2}(?:\s*ultra|\s*plus|\s*\+)?|z\s*fold\s*\d|z\s*flip\s*\d|a\d{2}|m\d{2}))\b',
        r'\b((?:samsung\s+)?s2[0-6](?:\s*(?:ultra|plus|\+))?)\b',
        r'\b(galaxy\s+(?:s\d{2}(?:\s*ultra|\s*plus|\s*\+)?|z\s*fold\s*\d|z\s*flip\s*\d|a\d{2}|m\d{2}))\b',
        r'\b(redmi\s*note\s*\d+(?:\s*pro|\s*plus)?)\b',
        r'\b(xiaomi\s+(?:redmi\s*note\s*\d+|\d{1,2}[a-z]?|mi\s*\d+))\b',
        r'\b(oppo\s+(?:reno\s*\d+|find\s*[a-z0-9]+|a\d{2}))\b',
        r'\b(macbook\s+(?:air|pro)(?:\s+m[1-6]|\s+\d{2,4})?)\b',
        r'\b(dell\s+(?:inspiron|xps|latitude|vostro|precision|g\d+)(?:\s+[a-z0-9\-]+)?)\b',
        r'\b(dell\s+[a-z0-9\-]+)\b',
        r'\b(asus\s+(?:rog|tuf|zenbook|vivobook|expertbook)(?:\s+[a-z0-9\-]+)?)\b',
        r'\b(asus\s+[a-z0-9\-]+)\b',
        r'\b(hp\s+(?:pavilion|envy|spectre|victus|omen|probook|elitebook)(?:\s+[a-z0-9\-]+)?)\b',
        r'\b(hp\s+[a-z0-9\-]+)\b',
        r'\b(lenovo\s+(?:thinkpad|ideapad|legion|yoga)(?:\s+[a-z0-9\-]+)?)\b',
        r'\b(lenovo\s+[a-z0-9\-]+|thinkpad\s+[a-z0-9\-]+)\b',
        r'\b(acer\s+(?:nitro|aspire|predator|swift)(?:\s+\d+)?)\b',
        r'\b(ipad\s+(?:pro|air|mini|\d{1,2}))\b',
    ]
    detected_model = None
    for pat in model_patterns:
        m = re.search(pat, msg, re.IGNORECASE)
        if m:
            detected_model = clean_device_input(m.group(1))
            break

    if detected_model:
        m_lower = detected_model.lower()
        non_iphone_brands = ('iphone', 'apple', 'macbook', 'ipad', 'samsung', 'galaxy', 'dell', 'asus', 'hp', 'lenovo', 'thinkpad', 'acer', 'msi', 'xiaomi', 'redmi', 'oppo', 'vivo', 'garmin')
        if re.search(r'\b(?:1[1-7]|xs|xr|x|se)\b', detected_model, re.IGNORECASE) and not any(b in m_lower for b in non_iphone_brands):
            detected_model = clean_device_input(f"iPhone {detected_model}")
            brand_id, brand_name = 1, 'Apple'
            info['brand_id'] = brand_id
            info['brand_name'] = brand_name
        elif re.search(r'\bs2[0-6]\b', detected_model, re.IGNORECASE) and not m_lower.startswith(('samsung', 'galaxy')):
            detected_model = clean_device_input(f"Samsung Galaxy {detected_model}")
            brand_id, brand_name = 2, 'Samsung'
            info['brand_id'] = brand_id
            info['brand_name'] = brand_name

    # 6. Category
    is_mech_watch = any(k in msg_no_acc for k in ['dong ho co', 'chay co', 'co khi', 'co tay', 'automatic', 'rolex', 'seiko co', 'orient co'])
    if is_mech_watch:
        info['is_mechanical_watch'] = True

    category_id, category_name = None, None
    if any(k in msg_no_acc for k in ['laptop', 'macbook', 'may tinh xach tay']) or (brand_id and brand_id in (6, 7, 8, 9, 11)):
        category_id, category_name = 2, 'Laptop & Máy tính xách tay'
    elif any(k in msg_no_acc for k in ['ipad', 'tablet', 'may tinh bang']):
        category_id, category_name = 3, 'Máy tính bảng (Tablet)'
    elif any(k in msg_no_acc for k in ['pc', 'may ban', 'may tinh de ban', 'desktop', 'case']):
        category_id, category_name = 4, 'Máy tính để bàn (PC)'
    elif any(k in msg_no_acc for k in ['watch', 'dong ho', 'smartwatch']) and not is_mech_watch:
        category_id, category_name = 5, 'Đồng hồ thông minh'
    elif any(k in msg_no_acc for k in ['dien thoai', 'dtdd', 'phone']) or (detected_model and detected_model.startswith(('iPhone', 'Samsung Galaxy'))) or (brand_id and brand_id in (1, 2, 3, 4, 5) and not any(k in msg_no_acc for k in ['watch', 'macbook', 'ipad'])):
        category_id, category_name = 1, 'Điện thoại thông minh'

    if category_id:
        info['category_id'] = category_id
        info['category_name'] = category_name

    if detected_model:
        is_dev_ok, _ = validate_device_model(detected_model)
        if is_dev_ok:
            info['device_model'] = detected_model
    elif brand_name and not category_id:
        is_dev_ok, _ = validate_device_model(brand_name)
        if is_dev_ok:
            info['device_model'] = brand_name

    # 7. Issue Description
    issue_map = [
        (['thay man hinh', 'thay man', 'sua man hinh', 'sua man', 'vo man hinh', 'vo man', 'soc man', 'hong man', 'be man'], 'Thay / Sửa màn hình'),
        (['thay pin', 'chai pin', 'pin chai', 'pin yeu', 'pin hao', 'pin sut', 'phu pin', 'hong pin', 'loi pin', 'tut pin'], 'Thay / Kiểm tra pin'),
        (['ep kinh', 'vo kinh', 'be kinh', 'thay kinh', 'nut kinh', 'vo mat kinh', 'nut mat kinh'], 'Ép kính màn hình'),
        (['hong phim', 'thay ban phim', 'ket phim', 'liet phim', 'ban phim'], 'Thay / Sửa bàn phím'),
        (['ve sinh', 'tra keo'], 'Vệ sinh máy & Tra keo tản nhiệt'),
        (['quat', 'tan nhiet', 'nong may', 'keu to', 'quat keu'], 'Sửa / Thay quạt tản nhiệt, làm mát'),
        (['ban le', 'gay ban le', 'ban le bi gay', 'vo vo'], 'Hàn / Thay bản lề, sửa vỏ máy'),
        (['o cung', 'ssd', 'hdd', 'nang cap ram', 'nang cap ssd', 'thay o cung'], 'Nâng cấp / Thay ổ cứng SSD, RAM'),
        (['wifi', 'song yeu', 'khong bat duoc wifi', 'mat song', 'bluetooth'], 'Sửa lỗi Wifi, Sóng, Bluetooth'),
        (['liet cam ung', 'do cam ung', 'loan cam ung', 'cam ung'], 'Sửa / Thay cảm ứng'),
        (['treo logo', 'treo tao', 'khong khoi dong', 'bootloop', 'khoi dong lai'], 'Xử lý lỗi treo logo / Treo phần mềm'),
        (['nap lung', 'kinh lung', 'vo lung', 'thay vo'], 'Thay mặt kính lưng / Vỏ máy'),
        (['cai win', 'cai lai win', 'cai macos'], 'Cài đặt hệ điều hành & Phần mềm'),
        (['faceid', 'face id', 'truedepth'], 'Sửa lỗi FaceID'),
        (['mat nguon', 'khong len', 'sap nguon', 'ic nguon'], 'Sửa chữa mất nguồn / IC nguồn'),
        (['hong loa', 're loa', 'mat tieng', 'loa re'], 'Sửa / Thay loa'),
        (['hong camera', 'camera mo', 'vo cam'], 'Thay / Sửa camera'),
        (['chan sac', 'khong sac', 'khong vao pin'], 'Sửa cụm chân sạc'),
        (['vo nuoc', 'vao nuoc', 'roi nuoc'], 'Sấy và xử lý máy rơi nước'),
        (['cuu du lieu', 'bad sector'], 'Cứu dữ liệu ổ cứng')
    ]
    matched_issues = []
    for kws, label in issue_map:
        if any(remove_accents(k) in msg_no_acc for k in kws):
            matched_issues.append(label)

    # Natural descriptive issue fallback
    if not matched_issues:
        issue_m = re.search(r'\b(?:bị|lỗi|hỏng|hư|kêu|bị lỗi|gặp lỗi)\s+([^,.\n]{3,60})', msg, re.IGNORECASE)
        if issue_m:
            desc = issue_m.group(1).strip()
            desc_no_acc = remove_accents(desc.lower())
            if not any(k in desc_no_acc for k in ['sdt', 'phone', 'dat lich', 'ngay mai', 'hom nay', 'mai', 'chieu', 'toi', 'sang']):
                matched_issues.append(f"Bị {desc}" if not desc.lower().startswith(('bị', 'lỗi', 'hỏng', 'hư')) else desc)

    if matched_issues:
        info['issue'] = ', '.join(matched_issues)

    return info


def is_booking_cancellation(message: str, step: Optional[str] = None) -> bool:
    """
    Check if user wants to cancel, abort, postpone, or exit the booking flow.
    Covers natural Vietnamese phrases like:
    - 'thôi', 'hủy', 'cancel', 'thoát', 'dừng lại', 'bỏ qua'
    - 'không đặt nữa', 'không book nữa', 'không hẹn nữa', 'không sửa nữa'
    - 'thôi anh không đặt nữa', 'thôi em ơi', 'thôi khỏi', 'khỏi cần'
    - 'để khi khác', 'để hôm khác', 'để bữa khác', 'để dịp khác', 'lúc khác'
    - 'chưa cần', 'chưa muốn đặt', 'từ từ đã', 'khoan đã'
    """
    if not message:
        return False
    msg_raw = message.strip().lower()
    msg_no_acc = remove_accents(msg_raw)

    # Don't treat affirmations as cancel
    if is_booking_confirmation(message):
        return False

    # Guard 1: Time queries like 'thời gian', 'thời điểm', 'thời lượng', 'thời tiết'
    if any(k in msg_no_acc for k in ['thoi gian', 'thoi diem', 'thoi luong', 'thoi khoa', 'thoi tiet']):
        return False

    # 1. Accented "hủy", "huỷ" or "thôi" are ALWAYS cancellation - Vietnamese names never have "hủy"!
    if re.search(r'\b(hủy|huỷ)\b', msg_raw) or re.search(r'\bthôi\b', msg_raw):
        return True

    # Guard 2: Customer name 'Huy' when user says 'Tên Huy', 'Nguyễn Văn Huy' at step get_name
    if step == 'get_name':
        if re.search(r'\b(?:ten\s+la\s+|ten\s+|anh\s+|minh\s+la\s+)?huy\b', msg_no_acc) and not any(k in msg_no_acc for k in ['lich', 'don', 'khong dat', 'thoi', 'huy lich', 'huy don', 'huy di', 'huy giup']):
            return False

    # 2. Multi-word cancellation and postponement phrases
    multi_word_cancels = [
        'khong dat nua', 'khong dat', 'khong book nua', 'khong book', 'khong hen nua', 'khong hen',
        'khong sua nua', 'khong lam nua', 'khong can nua', 'khong can dat', 'khong can dau', 'khong can',
        'chua dat', 'chua book', 'chua hen', 'chua sua', 'chua can', 'chua muon dat', 'chua muon',
        'de khi khac', 'de hom khac', 'de bua khac', 'de dip khac', 'de luc khac', 'de bua sau', 'de lan sau',
        'luc khac', 'hom khac nhe', 'bua khac nhe', 'khi khac nhe', 'hom khac anh qua', 'hom khac em qua',
        'thoi khoi', 'khoi can', 'khoi dat', 'dung dat nua', 'dung dat', 'dung len lich',
        'tam thoi chua', 'khoan da', 'tu tu da', 'tu tu',
        'thoi anh khong', 'thoi em khong', 'thoi chi khong', 'thoi minh khong',
        'khong muon dat', 'khong muon sua', 'khong co nhu cau',
        'dep di', 'bo di', 'thoi nhe', 'thoi nha', 'thoi nhe em', 'thoi nha em', 'thoi em oi', 'thoi shop',
        'huy lich', 'huy hen', 'huy don', 'huy nhe', 'huy giup', 'huy ho', 'huy di', 'huy bo', 'huy thao tac',
        'de sau', 'de suy nghi', 'suy nghi lai', 'chua muon sua', 'thoi de sau', 'thoi de khi khac',
        'dung lai', 'bo qua'
    ]
    if any(p in msg_no_acc for p in multi_word_cancels):
        return True

    # 3. Standalone cancel words
    if re.search(r'\bthoi\b', msg_no_acc):
        return True
    if re.search(r'\b(cancel|stop|thoat)\b', msg_no_acc):
        return True
    if re.search(r'\bhuy\b', msg_no_acc) and step != 'get_name':
        if not re.search(r'\b(ten|la|ho)\s+huy\b', msg_no_acc):
            return True

    return False


def is_order_tracking_query(message: str) -> bool:
    """
    Check if the user is asking to track, check status, or check completion of a repair order
    using natural human language without requiring exact keywords.
    E.g. 'Xem máy tôi sửa xong chưa em', 'Máy tao sửa tới đâu rồi', 'Khi nào thì lấy máy được vậy'
    """
    if not message:
        return False
    msg_raw = message.strip().lower()
    msg_no_acc = remove_accents(msg_raw)

    tracking_phrases = [
        'sua xong chua', 'xong chua em', 'xong chua shop', 'xong chua ad', 'xong chua ban',
        'lam xong chua', 'da xong chua', 'da sua xong chua', 'sua duoc chua', 'xong chua nhi',
        'sua toi dau roi', 'sua den dau roi', 'toi dau roi', 'den dau roi', 'tien do the nao',
        'tien do ra sao', 'tinh hinh the nao', 'tinh hinh ra sao', 'tinh hinh may',
        'tinh trang don', 'tinh trang sua', 'trang thai don', 'trang thai may',
        'xem may', 'check may', 'xem don', 'check don', 'tra cuu don', 'kiem tra don',
        'tra cuu may', 'kiem tra may', 'tra cuu lich', 'kiem tra lich', 'tra cuu tien do',
        'xem tien do', 'theo doi tien do', 'theo doi don', 'don cua toi', 'don cua anh',
        'don cua chi', 'don cua em',
        'lay may', 'khi nao lay', 'khi nao xong', 'may gio lay',
        'hom qua gui sua', 'hom no gui sua', 'bua truoc gui sua', 'may dang sua',
        'hoi tham may', 'hoi tham don', 'hoi don hang', 'tra cuu', 'kiem tra tien do'
    ]
    if any(p in msg_no_acc for p in tracking_phrases):
        return True

    # "máy của anh/tôi/chị" or "tình trạng máy" only means order tracking when paired
    # with a tracking/status cue or when NOT describing a fresh device symptom.
    if any(p in msg_no_acc for p in ('may cua toi', 'may cua anh', 'may cua chi', 'tinh trang may')):
        has_symptom = bool(re.search(
            r'\b(?:tu nhien|bi|do|lag|cham|hong|loi|vo|nut|chai|pin|man hinh|man|khong len|sac|nong|nuoc|loa|mic|camera|ban phim|keu|tat nguon|sap nguon|soc|muc)\b',
            msg_no_acc,
        ))
        has_tracking_cue = any(c in msg_no_acc for c in (
            'xong', 'tien do', 'trang thai', 'toi dau', 'den dau', 'tra cuu',
            'kiem tra', 'xem', 'lay', 'gui sua', 'sao roi', 'chua', 'bao gio'
        ))
        if has_tracking_cue or not has_symptom:
            return True

    # Combination or regex
    if re.search(r'\b(?:khi\s+nao|bao\s+gio|may\s+gio)\s+(?:thi\s+)?(?:lay|xong|duoc)\b', msg_no_acc):
        return True

    verbs = ['kiem tra', 'tra cuu', 'xem', 'check', 'theo doi', 'hoi']
    nouns = ['may', 'don', 'tien do', 'tinh hinh', 'tinh trang', 'thiet bi', 'lich hen']
    for v in verbs:
        for n in nouns:
            if f"{v} {n}" in msg_no_acc:
                return True

    return False


def is_booking_capability_question(message: str) -> bool:
    """A question about whether/when visiting is needed is not a booking command."""
    if not message:
        return False
    normalized = remove_accents(message.lower())
    asks_capability = any(term in normalized for term in (
        'duoc khong', 'duoc ko', 'duoc k', 'co duoc khong', 'co the khong',
        'co nhan khong', 'co nhan ko', 'co ho tro khong', 'co can khong',
        'co nen khong', 'co phai khong',
        'lam sao', 'huong dan', 'cach dat lich', 'cach nao', 'nhu the nao',
    )) or bool(re.search(
        r'\b(?:co can|co nen|co phai|lieu co)\b.*?\b(?:dat lich|dat hen|hen lich)\b.*?\b(?:khong|ko|k)\b',
        normalized,
    ))
    if not asks_capability:
        return False
    # Polite direct commands remain booking requests: "đặt lịch giúp mình được không".
    direct_request = any(term in normalized for term in (
        'giup minh', 'giup anh', 'giup chi', 'giup em', 'cho minh dat',
        'cho anh dat', 'cho chi dat', 'cho em dat', 'hay dat lich',
    ))
    return not direct_request


def is_natural_booking_request(message: str) -> bool:
    """
    Check if the user wants to book or bring their device in for repair using natural human language.
    E.g. 'Mai anh mang máy qua sửa được không', 'Chiều nay bên em có mở cửa không anh ghé thay pin',
    'Em ơi muốn qua thay màn hình iphone 14', 'Mình muốn đem con laptop dell qua vệ sinh tra keo', 'Mai anh ghé tiệm nhé'
    """
    if not message:
        return False
    msg_raw = message.strip().lower()
    msg_no_acc = remove_accents(msg_raw)

    if is_order_tracking_query(message):
        return False

    if is_booking_capability_question(message):
        return False

    # Questions about whether a repair/visit is needed are consultations,
    # not consent to create a repair-intake request. Punctuation is optional
    # because chat users often omit question marks or use teencode.
    is_consultation_about_visit = bool(re.search(
        r'\b(?:co can|co nen|co phai|lieu co|can phai|co bat buoc|nen|can)\b'
        r'.{0,90}\b(?:mang|dem|dua|gui|ghe|kiem tra|sua|thay)\b'
        r'.{0,45}\b(?:khong|ko|k|chua)\b',
        msg_no_acc,
    )) or bool(re.search(
        r'\b(?:co can|co nen|co phai|lieu co|can phai|co bat buoc)\b',
        msg_no_acc,
    ))
    if is_consultation_about_visit:
        return False

    explicit_booking_phrases = [
        'dat lich', 'dat hen', 'book lich', 'booking', 'len lich', 'tao don', 'len don',
        'hen lich', 'dang ky lich', 'dang ky sua', 'hen sua', 'hen ngay mang qua',
        'hen gio mang qua', 'dat cho', 'dat mot lich', 'dat 1 lich', 'book mot lich',
        'book 1 lich', 'hen truoc', 'dat truoc', 'tao ma hen', 'tao phieu hen',
        'len lich hen', 'cho toi dat lich', 'cho em dat lich', 'cho anh dat lich',
        'cho minh dat lich', 'muon dat lich', 'can dat lich', 'muon book', 'can book'
    ]
    if any(p in msg_no_acc for p in explicit_booking_phrases):
        return True

    bring_verbs = [
        'mang qua sua', 'mang den sua', 'mang toi sua', 'dem qua sua', 'dem den sua',
        'dem toi sua', 'gui may sua', 'gui sua may', 'dem may qua', 'mang may qua',
        'dem may toi', 'mang may toi', 'ghe sua', 'qua sua', 'ghe tiem sua', 'qua tiem sua',
        'ghe shop sua', 'qua shop sua', 'mang qua kiem tra', 'dem qua kiem tra',
        'dem qua ve sinh', 'mang qua ve sinh', 'dem qua thay', 'mang qua thay'
    ]
    if any(p in msg_no_acc for p in bring_verbs):
        return True

    # Flexible bring / deliver / visit patterns
    if re.search(r'\b(?:dem|mang|gui)\b.*?\b(?:qua|den|toi)\b.*?\b(?:sua|thay|kiem\s+tra|ve\s+sinh|bao\s+duong)\b', msg_no_acc):
        return True

    # Intent to visit or bring: "muốn qua thay", "muốn qua sửa", "định qua sửa".
    # "Cần mang đi kiểm tra không?" was filtered above as a consultation.
    if re.search(r'\b(?:muon|dinh)\b.*?\b(?:dem|mang|qua|ghe)\b.*?\b(?:sua|thay|kiem\s+tra|ve\s+sinh|cai)\b', msg_no_acc):
        has_price_query = any(k in msg_no_acc for k in ['bao nhieu', 'bao tien', 'gia ca', 'gia bao nhieu', 'het bao nhieu', 'bang gia'])
        if not has_price_query:
            return True

    # Visiting store intent with time: "mai ghé tiệm", "chiều nay ghé thay pin"
    if re.search(r'\b(?:mai|chieu\s+nay|sang\s+mai|chieu\s+mai|toi\s+mai|ngay\s+mai|cuoi\s+tuan)\b.*?\b(?:ghe|qua)\s+(?:tiem|shop|cua\s+hang|thay|sua)\b', msg_no_acc):
        return True

    return False


def is_followup_booking_request(message: str, context: Optional[object] = None) -> bool:
    """
    Detect follow-up booking phrases referring to a service/package discussed in prior turns,
    e.g. 'lấy cho mình gói đó đi', 'chốt gói đó', 'đặt dịch vụ đó', 'làm gói này nhé'.
    """
    if not message:
        return False
    has_prior_context = bool(
        context and (
            getattr(context, 'issue_category', None)
            or getattr(context, 'device_category', None)
            or getattr(context, 'device_model', None)
        )
    )
    if not has_prior_context:
        return False

    msg_no_acc = remove_accents(message.strip().lower())
    # Do not hijack price/info questions like "lấy gói đó thì bao nhiêu tiền?"
    if any(k in msg_no_acc for k in [
        'bao nhieu', 'bao tien', 'gia ', 'bang gia', 'het bao nhieu',
        'duoc khong', 'duoc ko', 'co bao hanh', 'bao lau', 'mat may phut'
    ]):
        return False

    followup_patterns = [
        r'\b(?:lay|chon|chot|dat|book|lam|dang\s+ky)\b.{0,24}\b(?:goi|dich\s+vu|combo)\s+(?:do|nay|kia|tren|vua\s+roi)\b',
        r'\b(?:lay|chon|chot|dat|lam)\s+(?:cho\s+(?:minh|anh|em|toi|chi)\s+)?(?:goi|dich\s+vu)\s+(?:do|nay)\b',
        r'\b(?:ok|oke|duoc|vay)\s*(?:,|\s)?\s*(?:lay|chot|dat|lam)\s+(?:goi\s+(?:do|nay)|vay\s+di|luon|nha|nhe|di)\b',
        r'^(?:ok|oke|duoc|vay|da|vang)?\s*(?:chot|lay|dat|lam)\s+(?:vay\s+di|vay\s+nha|vay\s+nhe|luon\s+di|di|nha|nhe|don)?[.!?]*$',
        r'^(?:lay|chon|chot|dat|lam)\s+(?:goi|dich\s+vu)\s+(?:do|nay)(?:\s+(?:di|nha|nhe|giup\s+\w+|cho\s+\w+))*[.!?]*$',
    ]
    return any(re.search(p, msg_no_acc) for p in followup_patterns)


def is_affirmative_consent(message: str) -> bool:
    """Detect short affirmative replies when bot asked for booking confirmation."""
    if is_affirmative_booking(message):
        return True
    m_norm = remove_accents((message or "").strip().lower())
    m_norm = re.sub(r'[.!?,~]+', '', m_norm).strip()
    return m_norm in {
        'chot', 'ok chot', 'oke chot', 'chot luon', 'chot nha', 'chot nhe',
        'dat luon', 'ok dat', 'lam luon', 'tao don', 'ok tao don', 'vang dat di'
    }


def is_negative_booking_consent(message: str) -> bool:
    """Detect short polite decline when asked whether to book the current service."""
    if not message:
        return False
    m_norm = remove_accents(message.strip().lower())
    m_norm = re.sub(r'[.!?,~]+', '', m_norm).strip()
    return m_norm in {
        'khong', 'ko', 'k', 'khong a', 'khong nha', 'khong nhe', 'da khong',
        'thoi', 'thoi a', 'thoi nhe', 'de sau', 'thoi de sau', 'de sau di',
        'chua can', 'khong dat', 'khong dat dau', 'thoi khong dat',
        'chua dat', 'chua muon dat', 'khong can', 'thoi khong can'
    }


def is_user_inquiry(message: str, step: Optional[str] = None) -> bool:
    """
    Check if the user is asking a question or seeking technical/service consultation
    or chatting about a different topic, rather than answering a booking field prompt.
    """
    if not message:
        return False
    msg_raw = message.strip().lower()
    msg_no_acc = remove_accents(msg_raw)

    if is_booking_confirmation(message) or is_booking_edit_request(message):
        return False

    if is_booking_cancellation(message, step=step):
        return False

    # Order code lookup is NEVER treated as a general inquiry
    if ORDER_CODE_PATTERN.search(message):
        return False

    # Tracking orders and natural booking are NEVER treated as general FAQ chat
    if is_order_tracking_query(message) or is_natural_booking_request(message):
        return False

    # In active issue/device booking steps, saying "chưa biết" / "không nhớ" without asking price/branch/warranty
    # is answering the prompt — keep the user inside booking so step validation coaches them warmly!
    if step in ('get_issue', 'get_device') and '?' not in message:
        if any(k in msg_no_acc for k in ['khong biet', 'chua biet', 'chua ro', 'khong ro', 'khong nho']):
            if not any(k in msg_no_acc for k in ['bao nhieu', 'gia ', 'dia chi', 'o dau', 'may gio', 'bao hanh']):
                return False

    # Question mark explicitly indicates a question
    if '?' in message:
        return True

    question_kws = [
        # Price inquiries
        'bao nhieu', 'bao tien', 'gia ', 'gia ca', 'bang gia', 'chi phi', 'het bao nhieu',
        'co dat khong', 'gia sao', 'phi sao', 'tam bao nhieu', 'khoang bao nhieu', 'tinh phi',
        # Store / Hours / Location
        'o dau', 'dia chi', 'chi nhanh', 'may gio', 'gio lam viec', 'mo cua', 'dong cua',
        'o ha noi', 'o tphcm', 'o sai gon', 'gan day', 'chi nhanh nao', 'co cho do xe', 'tim duong',
        # Policies / Speed / Warranty
        'bao hanh', 'chinh sach', 'khuyen mai', 'giam gia', 'uu dai', 'tra gop',
        'mat bao lau', 'bao lau', 'may tieng', 'may ngay', 'co lay ngay', 'lay lien', 'lay lien duoc khong',
        'ngoi xem', 'xem truc tiep', 'quan sat', 'thao may', 'luoc do', 'mat du lieu',
        # Consultation / Technical / Troubleshooting
        'co duoc', 'co the', 'co khong', 'khong em', 'khong shop', 'khong ad', 'duoc khong',
        'nhu the nao', 'the nao', 'sao vay', 'sao the', 'tai sao', 'vi sao',
        'co bi', 'co phai', 'la sao', 'sao lai', 'nguyen nhan', 'cach khac phuc',
        'tu van', 'cho hoi', 'cho anh hoi', 'cho em hoi', 'cho minh hoi', 'cho toi hoi',
        'co sua duoc', 'co thay duoc', 'co ban khong', 'co nhan khong', 'sua duoc khong',
        'thay duoc khong', 'khong biet', 'chua biet', 'nen sua', 'nen thay',
        'bi sao', 'bi lam sao', 'sao hong', 'sao loi', 'co nguy hiem', 'co anh huong'
    ]
    return any(kw in msg_no_acc for kw in question_kws)


def _is_catalog_or_policy_question(message: str) -> bool:
    """Let the catalog-aware RAG path answer business questions during a booking."""
    normalized = remove_accents((message or "").lower())
    business_terms = (
        'danh muc dich vu', 'dich vu nao', 'bao nhieu', 'bao tien', 'bao gia',
        'chi phi', 'gia ', 'bao hanh', 'phi kiem tra', 'mien phi', 'khuyen mai',
        'giam gia', 'uu dai', 'tra gop', 'thanh toan', 'linh kien', 'chinh hang',
        'mat du lieu', 'giu du lieu', 'dia chi', 'chi nhanh', 'o dau', 'gio mo cua',
        'gio lam viec', 'mo cua', 'dong cua', 'hotline', 'co nhan sua', 'nhan sua',
        'nhan thay', 'shop nhan', 'fixmate nhan', 'co sua', 'co thay', 'co lam',
        'thay duoc', 'sua duoc', 'co ep kinh', 'thay cuong luc',
    )
    if any(term in normalized for term in business_terms):
        return True
    return (
        any(mark in normalized for mark in ('?', ' duoc khong', ' duoc ko', ' co khong'))
        and any(term in normalized for term in ('sua', 'thay', 'ep kinh', 'man hinh', 'pin', 'chan sac', 'dich vu'))
    )


# ─── Intent Detection ─────────────────────────────────────────────────────────

def detect_intent(message: str, session_state: dict) -> str:
    """Detect user intent from message and session context with high human natural-language support"""
    msg_lower = message.lower().strip()
    msg_no_acc = remove_accents(msg_lower)

    # Priority 0: Order Code Lookup (Absolute highest priority)
    # When user sends an order code or inquires with an order code,
    # ALWAYS query database directly regardless of booking/awaiting state!
    if ORDER_CODE_PATTERN.search(message):
        return 'order_lookup_by_code'

    # Check session state first (multi-turn flows)
    if session_state.get('flow') == 'booking':
        current_step = session_state.get('step')
        # Priority 1: User explicitly cancels booking
        if is_booking_cancellation(message, step=current_step):
            return 'booking_cancel'

        # Priority 2: User asks a question or chats about something else -> exit booking flow!
        if is_user_inquiry(message, step=current_step):
            return 'general_chat'

        return 'booking_flow'

    # If waiting for lookup input (code or phone) after prompting
    if session_state.get('awaiting') in ('phone_for_lookup', 'lookup_input'):
        if is_booking_cancellation(message):
            return 'lookup_cancel'
        if is_user_inquiry(message):
            return 'general_chat'
        if PHONE_PATTERN.search(message):
            return 'order_lookup_by_phone_direct'
        return 'order_lookup_prompt_retry'

    # Priority 1: Check complaints / angry customers / repair dissatisfaction FIRST
    complaint_kws = [
        'hong them', 've hong', 'hong lai', 'te qua', 'lua dao', 'khieu nai',
        'phan anh', 'doi tien', 'tra tien', 'buc', 'tuc', 'lam an kieu',
        'hỏng thêm', 'về hỏng', 'hỏng lại', 'tệ quá', 'lừa đảo', 'khiếu nại',
        'phản ánh', 'đòi tiền', 'trả tiền', 'bực', 'tức', 'làm ăn kiểu', 'thất vọng'
    ]
    if any(kw in msg_lower for kw in complaint_kws):
        return 'general_chat'

    # Priority 2: Check urgent water damage FIRST
    water_kws = [
        'vo nuoc', 'vao nuoc', 'roi nuoc', 'dinh nuoc', 'ngap nuoc',
        'vô nước', 'vào nước', 'rơi nước', 'dính nước', 'ngập nước', 'máy ướt'
    ]
    if any(kw in msg_lower for kw in water_kws):
        return 'general_chat'

    # Priority 3: Phone number detection (Tracking vs Booking vs Direct lookup)
    phone_m = PHONE_PATTERN.search(message)
    if phone_m:
        # If user includes tracking intent with phone number
        if is_order_tracking_query(message):
            return 'order_lookup_by_phone'

        # If user includes booking info along with phone number
        extracted_trial = extract_booking_info(message)
        if extracted_trial.get('phone') and (extracted_trial.get('name') or extracted_trial.get('device_model') or extracted_trial.get('issue')):
            return 'booking_start'

        # Standalone phone number or short phone message
        clean_p = clean_phone_digits(phone_m.group(0))
        if len(clean_p) == 10 and len(re.sub(r'[\s.\-]', '', message)) <= 16:
            return 'order_lookup_by_phone'

    # Priority 4: Natural human tracking query (e.g., "Xem máy tôi sửa xong chưa em", "Máy tao sửa tới đâu rồi")
    if is_order_tracking_query(message):
        return 'order_lookup_prompt'

    # Priority 5: Booking requests
    # Price inquiry check: If user asks for price, let RAG/price handler take it unless explicitly booking
    has_price_query = any(k in msg_lower for k in [
        'bao nhiêu', 'bao nhieu', 'giá', 'gia ', 'chi phí', 'chi phi',
        'bao tiền', 'bao tien', 'bảng giá', 'bang gia', 'hết bao nhiêu'
    ])
    # Check discount/promotions query about booking
    has_discount_query = any(k in msg_lower for k in [
        'giam gia', 'giảm giá', 'uu dai', 'ưu đãi', 'khuyen mai', 'khuyến mãi',
        'duoc gi khong', 'được gì không', 'co duoc', 'có được', 'loi ich', 'lợi ích', 'uu tien gi'
    ])
    if has_discount_query:
        return 'general_chat'

    if is_booking_capability_question(message):
        return 'general_chat'

    if is_natural_booking_request(message):
        return 'booking_start'

    booking_kws = [
        'đặt lịch', 'đặt hẹn', 'booking', 'book lịch', 'lên lịch',
        'tạo đơn', 'lên đơn', 'đặt một lịch', 'hẹn lịch', 'cho tôi đặt lịch',
        'cho em đặt lịch', 'đăng ký lịch', 'hẹn ngày mang qua', 'đặt lịch sửa',
        'dat lich', 'dat hen', 'book lich', 'len lich', 'tao don', 'len don',
        'cho toi dat lich', 'cho em dat lich', 'dang ky lich', 'hẹn sửa', 'hen sua'
    ]
    if not has_price_query and any(kw in msg_lower for kw in booking_kws):
        return 'booking_start'

    # Priority 6: Technician availability (guard against transparency / live observation questions)
    has_watch_live = any(k in msg_lower for k in [
        'xem truc tiep', 'xem trực tiếp', 'ngoi xem', 'ngồi xem', 'quan sat', 'quan sát', 'mo may', 'mở máy', 'thao tac'
    ])
    if has_watch_live:
        return 'general_chat'

    tech_kws = ['kỹ thuật viên', 'ktv', 'nhân viên', 'lịch trống', 'ai sửa',
                'có người không', 'technician', 'thợ', 'nhân sự']
    if any(kw in msg_lower for kw in tech_kws):
        return 'technician_check'

    return 'general_chat'


# ─── Order Lookup ─────────────────────────────────────────────────────────────

def handle_order_lookup_by_code(message: str) -> str:
    """Look up order by code and return formatted response directly from database"""
    order_code_match = ORDER_CODE_PATTERN.search(message)
    if not order_code_match:
        return "Dạ mã đơn hàng thường có dạng **RP-YYYYMMDD-XXXX** _(ví dụ: RP-20261002-9617)_. Anh/chị kiểm tra lại giúp em nhé ạ! 😊"

    raw_code = order_code_match.group(0)
    code = normalize_order_code(raw_code)
    order = find_order_by_code(code)

    if not order:
        return (
            f"Dạ, em đã tra cứu trên hệ thống nhưng không tìm thấy đơn hàng mang mã **{code}** ạ. 🔍\n\n"
            "Anh/chị vui lòng kiểm tra lại mã đơn hoặc gửi **số điện thoại** đã đăng ký để em kiểm tra danh sách đơn cho mình nhé! 📱"
        )

    # Get status history
    history = find_order_status_history(order['id'])
    latest_note = history[-1]['note'] if history else "Đang cập nhật"

    # Format dates
    created_at = order.get('created_at')
    created_str = created_at.strftime("%d/%m/%Y %H:%M") if isinstance(created_at, datetime) else str(created_at)[:16] if created_at else "N/A"

    expected = order.get('expected_completion')
    expected_str = expected.strftime("%d/%m/%Y") if isinstance(expected, datetime) else str(expected)[:10] if expected else "Đang xác nhận"

    total_cost = order.get('total_cost', 0)
    cost_val = float(total_cost) if total_cost is not None else 0
    cost_str = f"{int(cost_val):,}đ" if cost_val > 0 else "Chưa phát sinh / Báo giá sau kiểm tra"

    device_str = f"{order.get('brand_name', '')} {order.get('device_model', 'N/A')}".strip()
    status = order.get('status_name', 'Chờ xác nhận')
    display_code = order.get('order_code', code)

    # Status badge icon
    status_icon = "⏳"
    if any(k in status for k in ['Hoàn thành', 'Đã sửa xong', 'Chờ giao']):
        status_icon = "🎉"
    elif any(k in status for k in ['Bàn giao', 'Đã trả khách']):
        status_icon = "✅"
    elif any(k in status for k in ['Đang sửa', 'Đang xử lý']):
        status_icon = "🔧"
    elif 'Đang kiểm tra' in status:
        status_icon = "🔍"
    elif 'Chờ linh kiện' in status:
        status_icon = "📦"
    elif 'Hủy' in status:
        status_icon = "❌"

    response = (
        f"📋 **THÔNG TIN ĐƠN HÀNG {display_code}**\n\n"
        f"📱 **Thiết bị:** {device_str}\n"
        f"📌 **Trạng thái:** {status_icon} `{status}`\n"
        f"🔧 **KTV phụ trách:** {order.get('technician_name') or 'Chưa phân công'}\n"
        f"📝 **Mô tả lỗi:** {order.get('issue_description', 'N/A')}\n"
        f"💬 **Cập nhật mới nhất:** {latest_note}\n"
        f"📅 **Ngày tiếp nhận:** {created_str}\n"
        f"🗓️ **Dự kiến hoàn thành:** {expected_str}\n"
        f"💰 **Chi phí:** {cost_str}"
    )

    # Status-specific advice
    if 'Chờ xác nhận' in status:
        response += "\n\n⏳ _Trạng thái trên hệ thống là đang chờ xác nhận. Thông tin này chưa xác nhận thời gian hoặc địa điểm tiếp nhận._"
    elif 'Đang sửa' in status or 'Đang kiểm tra' in status:
        response += "\n\n🔧 _Theo trạng thái hệ thống, phiếu đang được kiểm tra hoặc xử lý._"
    elif 'Chờ linh kiện' in status:
        response += "\n\n📦 _Theo trạng thái hệ thống, phiếu đang chờ linh kiện. Nguồn hiện tại không nêu xuất xứ linh kiện hoặc ngày dự kiến có hàng._"
    elif any(k in status for k in ['Hoàn thành', 'Đã sửa xong', 'Chờ giao']):
        response += "\n\n🎉 _Theo trạng thái hệ thống, phiếu đã hoàn thành. Anh/chị vui lòng xác nhận thời gian và địa điểm nhận máy với cửa hàng trước khi ghé._"
    elif any(k in status for k in ['Bàn giao', 'Đã trả khách']):
        response += "\n\n✅ _Đơn hàng đã bàn giao hoàn tất cho quý khách. Cảm ơn anh/chị đã tin tưởng dịch vụ FixMate!_ 🙏"
    elif 'Hủy' in status:
        response += "\n\n❌ _Theo trạng thái hệ thống, phiếu này đã bị hủy. Nếu thông tin chưa đúng, anh/chị vui lòng trao đổi với nhân viên qua kênh liên hệ chính thức của cửa hàng._"

    return response


def handle_order_lookup_by_phone(phone: str) -> str:
    """Look up orders by customer phone number with human-friendly auto detail if single order found"""
    phone_match = PHONE_PATTERN.search(phone)
    if not phone_match:
        return (
            "Dạ em chưa nhận diện được số điện thoại của mình. 📱\n"
            "Anh/chị nhắn lại giúp em 10 số điện thoại liên hệ nhé ạ! _(VD: **0901234567**)_"
        )

    phone_num = phone_match.group(0)
    clean_p = clean_phone_digits(phone_num)
    orders = find_orders_by_phone(clean_p)

    if not orders:
        return (
            f"Dạ, em không tìm thấy đơn hàng nào cho SĐT **{phone_num}** trong hệ thống ạ. 🔍\n\n"
            "Anh/chị kiểm tra lại số điện thoại hoặc gửi **mã đơn hàng** _(dạng RP-YYYYMMDD-XXXX)_ để em tra cứu trực tiếp nhé!"
        )

    # Human-friendly instant detail: If customer has exactly 1 order, directly show the full progress card!
    if len(orders) == 1:
        return handle_order_lookup_by_code(orders[0]['order_code'])

    response = f"📋 **Tìm thấy {len(orders)} đơn hàng cho SĐT {phone_num}:**\n\n"
    for i, order in enumerate(orders, 1):
        created_at = order.get('created_at')
        date_str = str(created_at)[:10] if created_at else "N/A"
        total = order.get('total_cost', 0)
        cost_val = float(total) if total is not None else 0
        cost_str = f"{int(cost_val):,}đ" if cost_val > 0 else "Chưa phát sinh"
        response += (
            f"**{i}. Mã đơn: `{order['order_code']}`**\n"
            f"   📱 Thiết bị: {order.get('brand_name', '')} {order.get('device_model', 'N/A')}\n"
            f"   📌 Trạng thái: `{order.get('status_name', 'N/A')}`\n"
            f"   📅 Ngày tạo: {date_str} | 💰 Chi phí: {cost_str}\n\n"
        )

    response += f"💡 _Anh/chị có thể gửi mã đơn (ví dụ: `{orders[0]['order_code']}`) để xem chi tiết tiến độ từng khâu nhé!_"
    return response


def handle_technician_check() -> str:
    """Avoid treating technician workload as a confirmed appointment calendar."""
    technicians = get_available_technicians()

    if not technicians:
        return "Dạ hiện em chưa lấy được dữ liệu kỹ thuật viên, nên chưa thể xác nhận lịch trống ạ."

    return (
        "Dạ hệ thống có danh sách kỹ thuật viên, nhưng số đơn đang xử lý không phải lịch trống theo giờ. "
        "Vì vậy em chưa thể xác nhận khung giờ tiếp nhận; cửa hàng cần xác nhận yêu cầu cụ thể của anh/chị ạ."
    )


# ─── Booking Flow (One-shot & Multi-turn) ─────────────────────────────────────

def format_duplicate_booking_warning(order: dict, clean_phone: str, device_model: str) -> str:
    """Tạo thông báo chi tiết khi phát hiện thiết bị đã có đơn đặt lịch đang hoạt động"""
    order_code = order.get('order_code', 'N/A')
    db_dev = order.get('device_model') or device_model or 'Thiết bị'
    status_name = order.get('status_name', 'Đang xử lý')
    tech_name = order.get('technician_name') or 'Kỹ thuật viên FixMate'
    issue = order.get('issue_description', 'Kiểm tra và sửa chữa')
    expected = order.get('expected_completion', '')
    expected_disp = ""
    if expected:
        try:
            expected_disp = f"• **Ngày dự kiến hoàn thành ghi trong phiếu:** {expected}\n"
        except Exception:
            pass

    return (
        "⚠️ **Thiết bị đã có phiếu tiếp nhận đang xử lý**\n\n"
        f"Hệ thống tìm thấy số điện thoại **{clean_phone}** đã có phiếu cho thiết bị **{db_dev}**:\n\n"
        f"📋 **Thông tin đơn hàng hiện tại:**\n"
        f"• **Mã đơn hàng:** `{order_code}`\n"
        f"• **Thiết bị:** **{db_dev}**\n"
        f"• **Tình trạng máy:** {issue}\n"
        f"• **Trạng thái hiện tại:** 🟡 **{status_name}**\n"
        f"• **Kỹ thuật viên phụ trách:** **{tech_name}**\n"
        f"{expected_disp}\n"
        "💡 **Để tránh tạo phiếu trùng, hệ thống chưa tạo phiếu mới cho thiết bị này.**\n\n"
        f"Anh/chị có thể nhắn **\"Tra cứu {order_code}\"** để xem thông tin phiếu. Vui lòng xác nhận với cửa hàng trước khi mang máy đến.\n"
        "_(Nếu anh/chị cần đặt lịch cho một thiết bị khác, vui lòng nhắn tên thiết bị mới giúp em ạ!)_"
    )


def advance_booking_flow(data: dict, state: dict, prefix_ack: str = "") -> Tuple[str, dict, Optional[str]]:
    """Determine the next step and formulate a natural, empathetic response without rigid menus"""
    # 0. Kiểm tra trùng đơn ngay khi cả SĐT và Thiết bị đã được nhận diện
    clean_p = data.get('phone')
    dev_m = data.get('device_model') or data.get('category_name')
    if clean_p and dev_m:
        clean_p_digits = re.sub(r'[^0-9]', '', str(clean_p))
        if clean_p_digits.startswith('84') and len(clean_p_digits) == 11:
            clean_p_digits = '0' + clean_p_digits[2:]
        try:
            existing_active = find_active_order_for_device(phone=clean_p_digits, device_model=str(dev_m))
        except Exception as db_err:
            logger.warning(f"Duplicate booking check skipped due to DB error: {db_err}")
            existing_active = None
        if existing_active:
            return format_duplicate_booking_warning(existing_active, clean_p_digits, str(dev_m)), {}, None

    # 1. Missing Customer Name
    if not data.get('name'):
        state['step'] = 'get_name'
        state['data'] = data
        dev_note = f" cho **{data.get('device_model') or data.get('category_name')}**" if (data.get('device_model') or data.get('category_name')) else ""
        return (
            f"{prefix_ack}Dạ em có thể ghi nhận yêu cầu tiếp nhận{dev_note} ạ. 🎯\n\n"
            "Anh/chị cho em xin **họ và tên** để lưu vào phiếu nhé ạ. 😊"
        ), state, None

    # 2. Missing Phone
    if not data.get('phone'):
        state['step'] = 'get_phone'
        state['data'] = data
        dev_note = f" cho thiết bị **{data.get('device_model')}**" if data.get('device_model') else ""
        return (
            f"{prefix_ack}Dạ em chào anh/chị **{data['name']}**! Em đang ghi nhận yêu cầu{dev_note} ạ. 😊\n\n"
            "Anh/chị cho em xin **số điện thoại** để lưu vào thông tin phiếu tiếp nhận nhé ạ? 📱"
        ), state, None

    # 3. Missing Device Model
    if not data.get('device_model') and not data.get('category_name'):
        state['step'] = 'get_device'
        state['data'] = data
        name_str = f" anh/chị **{data['name']}**" if data.get('name') else ""
        return (
            f"{prefix_ack}Dạ{name_str}, thiết bị anh/chị cần kiểm tra hoặc sửa chữa là máy gì vậy ạ? 😊\n"
            "_(Ví dụ: iPhone 14 Pro, laptop Dell Inspiron, MacBook Air, iPad Pro... anh/chị cứ nhắn tên máy hoặc loại máy là được ạ)_"
        ), state, None

    # 4. Missing Issue
    if not data.get('issue'):
        state['step'] = 'get_issue'
        state['data'] = data
        dev = data.get('device_model') or data.get('category_name') or 'thiết bị'
        return (
            f"{prefix_ack}✅ Dạ em đã ghi nhận thiết bị: **{dev}**!\n\n"
            "Anh/chị cho em biết máy đang gặp tình trạng lỗi hay cần bảo dưỡng/thay thế gì nhé ạ? 🔧\n"
            "_(Ví dụ: Chai pin, vỡ màn hình, quạt kêu to, không lên nguồn...)_"
        ), state, None

    # 5. Missing Expected Date
    if not data.get('expected_date'):
        state['step'] = 'get_date'
        state['data'] = data
        tomorrow = (datetime.now() + timedelta(days=1)).strftime("%d/%m/%Y")
        dev = data.get('device_model') or data.get('category_name') or 'thiết bị'
        issue_str = f" — {data['issue']}" if data.get('issue') else ""
        return (
            f"{prefix_ack}✅ Dạ em đã ghi nhận: **{dev}**{issue_str}!\n\n"
            "📅 **Anh/chị muốn ghi nhận ngày mong muốn nào trong phiếu tiếp nhận ạ?**\n"
            f"_(Ví dụ: hôm nay hoặc ngày mai {tomorrow}. Đây là ngày mong muốn, chưa xác nhận lịch trống tại cửa hàng.)_"
        ), state, None

    # 6. All information collected! Move to confirmation
    state['step'] = 'confirm'
    state['data'] = data
    return (prefix_ack + format_confirmation_summary(data)), state, None


def start_booking_flow(initial_message: str = "", context: Optional[object] = None) -> Tuple[str, dict]:
    """
    Start the booking conversation flow.
    If initial_message contains booking entities (Name, Phone, Device, Issue, Date),
    they are automatically extracted. Also inherits prior context from previous chat turns!
    """
    state = {'flow': 'booking', 'data': {}}
    extracted = extract_booking_info(initial_message) if initial_message else {}

    if context:
        if 'device_model' not in extracted and getattr(context, 'device_model', None):
            extracted['device_model'] = context.device_model
            for b_kw, (b_id, b_name) in BRAND_MAP.items():
                if b_kw in remove_accents(context.device_model.lower()):
                    extracted['brand_id'] = b_id
                    extracted['brand_name'] = b_name
                    break
        if 'category_name' not in extracted and getattr(context, 'device_category', None):
            cat_map = {
                'laptop': (2, 'Laptop & Máy tính xách tay'),
                'phone': (1, 'Điện thoại thông minh'),
                'tablet': (3, 'Máy tính bảng (Tablet)'),
                'pc': (4, 'Máy tính để bàn (PC)'),
                'smartwatch': (5, 'Đồng hồ thông minh'),
            }
            if context.device_category in cat_map:
                cid, cname = cat_map[context.device_category]
                extracted['category_id'] = cid
                extracted['category_name'] = cname
        if 'issue' not in extracted and getattr(context, 'issue_category', None):
            issue_labels = {
                'battery': 'Thay / Kiểm tra pin',
                'screen_display': 'Thay / Sửa màn hình',
                'screen_glass': 'Ép kính màn hình',
                'cleaning_thermal': 'Vệ sinh máy & Tra keo tản nhiệt',
                'no_power': 'Sửa chữa mất nguồn / IC nguồn',
                'charging': 'Sửa cụm chân sạc',
                'water_damage': 'Sấy và xử lý máy rơi nước',
                'camera': 'Thay / Sửa camera',
                'keyboard': 'Thay / Sửa bàn phím',
                'audio': 'Sửa / Thay loa',
                'faceid': 'Sửa lỗi FaceID',
                'software': 'Cài đặt hệ điều hành & Phần mềm'
            }
            if context.issue_category in issue_labels:
                extracted['issue'] = issue_labels[context.issue_category]

    resp, new_state, _ = advance_booking_flow(extracted, state)
    return resp, new_state


def format_confirmation_summary(data: dict, updated_field: str = None) -> str:
    """Format booking confirmation summary preview"""
    expected_display = data.get('expected_date', '')
    try:
        expected_display = datetime.strptime(expected_display, "%Y-%m-%d").strftime("%d/%m/%Y")
    except Exception:
        pass
    prefix = f"✅ Dạ em đã cập nhật **{updated_field}** thành công rồi ạ!\n\n" if updated_field else ""
    branch_line = f"• **Chi nhánh dự kiến:** {data['branch']}\n" if data.get('branch') else ""
    time_line = f"• **Giờ mong muốn:** {data['time_slot']}\n" if data.get('time_slot') else ""

    return (
        f"{prefix}📋 **Thông tin yêu cầu tiếp nhận:**\n\n"
        f"• **Khách hàng:** {data.get('name', 'N/A')}\n"
        f"• **Số điện thoại:** {data.get('phone', 'N/A')}\n"
        f"• **Thiết bị:** {data.get('category_name', 'Thiết bị')} — {data.get('device_model', 'N/A')}\n"
        f"• **Tình trạng lỗi:** {data.get('issue', 'Kiểm tra máy')}\n"
        f"• **Ngày mong muốn:** {expected_display}\n"
        f"{time_line}"
        f"{branch_line}\n"
        "Anh/chị xem lại giúp em nhé. Nếu xác nhận, hệ thống sẽ tạo phiếu tiếp nhận; ngày, chi nhánh và giờ trong phiếu là thông tin mong muốn, chưa xác nhận lịch trống hoặc khả năng nhận dịch vụ ạ."
    )


def format_edit_menu(data: dict) -> str:
    """Format edit options menu for booking info"""
    expected_display = data.get('expected_date', '')
    try:
        expected_display = datetime.strptime(expected_display, "%Y-%m-%d").strftime("%d/%m/%Y")
    except Exception:
        pass

    return (
        "Dạ, anh/chị muốn điều chỉnh thông tin nào ạ?\n\n"
        f"• **Khách hàng:** {data.get('name', 'Chưa có')}\n"
        f"• **Số điện thoại:** {data.get('phone', 'Chưa có')}\n"
        f"• **Thiết bị:** {data.get('category_name', '')} — {data.get('device_model', 'Chưa có')}\n"
        f"• **Tình trạng lỗi:** {data.get('issue', 'Chưa có')}\n"
        f"• **Ngày mong muốn:** {expected_display}\n\n"
        "Anh/chị cần thay đổi mục nào cứ nhắn trực tiếp nội dung mới cho em nhé! Nếu thông tin đã đúng, nhắn \"Đúng rồi\" để hệ thống tạo phiếu tiếp nhận. Phiếu chưa xác nhận lịch trống hoặc khả năng nhận dịch vụ ạ."
    )


def is_booking_confirmation(message: str) -> bool:
    """
    Check if user message expresses confirmation, agreement, satisfaction with current info,
    finished editing, or a command to create/finalize the booking.
    """
    msg_raw = message.strip().lower()
    msg_no_acc = remove_accents(msg_raw)

    # Guard against questions (e.g. 'Màn hình bị sọc sửa hết bao lâu em?', 'Bao nhiêu tiền?')
    if '?' in message:
        return False

    # 1. Negative guard: If message contains negative qualifiers, it's NOT confirmation
    negative_guards = [
        'khong dung', 'chua dung', 'sai roi', 'sai thong tin', 'sai nhe', 'nham roi',
        'nham thong tin', 'chua chinh xac', 'khong chinh xac', 'chua duoc', 'khong duoc',
        'chua xong', 'chua sua xong', 'khong phai', 'khong dong y', 'khong ok', 'chua ok',
        'dung sua', 'dung doi', 'dung thay'
    ]
    if any(neg in msg_no_acc for neg in negative_guards):
        return False

    words = msg_no_acc.split()
    if any(w in ('sai', 'nham') for w in words):
        return False

    # 2. Comprehensive positive confirmation phrases
    confirm_phrases = [
        # Accuracy / Correctness
        'dung thong tin roi', 'thong tin dung roi', 'dung thong tin', 'dung roi', 'dung vay',
        'dung nhe', 'dung day', 'chuan thong tin roi', 'chuan thong tin', 'chuan roi',
        'chuan day', 'chuan nhe', 'chuan luon', 'chuan xac', 'chinh xac roi', 'chinh xac day',
        'chinh xac nhe', 'chinh xac luon', 'thong tin chinh xac', 'thong tin chuan',
        'chinh xac roi nhe', 'thong tin dung', 'chuan luon shop', 'chinh xac do',
        'u dung roi', 'dung roi do em', 'dung roi do', 'chuan roi em', 'ok em nhe',
        'ok nhe em', 'chot don nha', 'len don nha', 'tao don nha', 'duoc roi nha',
        'the nhe em', 'vay nhe em', 'vay di em', 'vay nha em', 'len don luon em',
        'chot don luon em', 'chuan khong can chinh', 'dung het roi', 'chinh xac het roi',
        'chuan het roi', 'u em', 'uh em', 'da dung', 'da dung roi', 'the thoi', 'the la duoc',
        # Finished editing / Satisfied
        'sua xong roi', 'da sua xong', 'da sua roi', 'da sua', 'sua xong', 'sua dung roi',
        'sua thong tin dung roi', 'sua thong tin chinh xac roi', 'sua thong tin chinh xac',
        'sua the la duoc', 'sua the la ok', 'sua vay la duoc', 'sua vay la ok',
        'xong roi', 'da xong', 'xong nhe', 'xong roi nhe', 'the la duoc roi', 'the la duoc',
        'the la ok roi', 'the la ok', 'nhu the la duoc', 'nhu the la ok', 'nhu vay la duoc',
        'nhu vay la ok', 'vay la duoc', 'vay la ok', 'the duoc roi', 'duoc roi nhe',
        'duoc roi day', 'duoc roi', 'nhu the nhe', 'nhu vay nhe', 'giu nguyen', 'nhu cu',
        # No more edits needed
        'khong can sua nua', 'khong sua nua', 'khong sua gi nua', 'khong can sua',
        'khong doi nua', 'khong can doi nua', 'khong can sua gi', 'khong can sua thong tin nua',
        'khong doi gi nua', 'het roi', 'khong chinh nua', 'khong can chinh nua',
        # Order creation commands
        'len don di', 'len don giup', 'len don cho', 'len don luon', 'len don nhe', 'len don',
        'tao don di', 'tao don giup', 'tao don cho', 'tao don luon', 'tao don nhe', 'tao don',
        'dat lich di', 'dat lich luon', 'dat luon di', 'dat luon', 'dat lich nhe', 'dat nhe',
        'chot don di', 'chot don giup', 'chot don', 'chot luon', 'chot nhe', 'chot lich',
        'duyet don di', 'duyet don', 'duyet di', 'duyet nhe', 'len lich di', 'len lich nhe',
        # Agreement & Confirm
        'xac nhan dat lich', 'xac nhan don', 'xac nhan lich', 'xac nhan thong tin',
        'xac nhan nhe', 'xac nhan giup', 'xac nhan', 'dong y nhe', 'dong y',
        'nhat tri', 'ok shop', 'oke shop', 'ok em', 'oke em', 'ok a', 'oke a',
        'ok roi', 'oke roi', 'ok nhe', 'oke nhe', 'ok ban', 'oke ban',
        'tat ca deu dung', 'tat ca dung roi', 'day du roi', 'day du thong tin',
        'the la chuan', 'the la dung', 'vay la chuan', 'vay la dung',
        'the nhe', 'the nha', 'vay nhe', 'vay nha', 'tao ma giup', 'tao ma hen',
        'chot lich di', 'chot lich giup', 'chot lich nha', 'chuan roi nha',
        'chuan roi do', 'dung roi nha', 'chinh xac do em', 'dung roi em oi', 'chuan roi em oi'
    ]

    for p in confirm_phrases:
        if re.search(r'\b' + re.escape(p) + r'\b', msg_no_acc):
            return True

    # 3. Short single/double word confirmation
    if len(words) <= 2:
        short_positives = [
            'ok', 'oke', 'okey', 'yes', 'yep', 'confirm', 'chot', 'duyet', 'dung',
            'chuan', 'chinh xac', 'roi', 'xong', 'duoc'
        ]
        if any(w == msg_no_acc for w in short_positives):
            return True

    return False


def is_booking_edit_request(message: str) -> bool:
    """Check if user wants to edit/correct booking information"""
    if is_booking_confirmation(message):
        return False

    msg_no_acc = remove_accents(message.strip().lower())
    edit_kws = [
        'sua thong tin', 'chinh lai', 'sua lai', 'nham roi', 'nham thiet bi',
        'doi lai', 'khong phai', 'sai roi', 'chua dung', 'chua chinh xac',
        'chon lai', 'doi may', 'doi thiet bi', 'doi sdt', 'doi so dien thoai',
        'doi ten', 'doi ngay', 'nham sdt', 'sao lai la', 'sao lai'
    ]
    if any(kw in msg_no_acc for kw in edit_kws):
        return True

    words = msg_no_acc.split()
    if len(words) <= 2 and any(k == msg_no_acc for k in ['sua', 'chinh', 'doi', 'nham', 'sai', 'sua thong tin']):
        return True

    return False


def execute_final_booking(data: dict) -> Tuple[str, dict, Optional[str]]:
    """Create customer and repair order in MySQL, return success message with order code"""
    # 1. Bắt buộc validate Họ tên thật (loại bỏ tên rác, troll, test, vô nghĩa)
    raw_name = (data.get('name') or '').strip()
    is_name_ok, err_name = validate_customer_name(raw_name)
    if not is_name_ok:
        data.pop('name', None)
        return (
            err_name or "Dạ, để em tạo đơn ngay cho mình, anh/chị cho em xin **Họ và tên đầy đủ** nhé! 😊"
        ), {'flow': 'booking', 'step': 'get_name', 'data': data}, None

    # 2. Bắt buộc validate Số điện thoại (Chặn hoàn toàn SĐT không hợp lệ, đầu số ảo, số spam/dummy)
    raw_phone = (data.get('phone') or '').strip()
    is_phone_ok, err_phone = validate_phone_number(raw_phone)
    if not is_phone_ok:
        data.pop('phone', None)
        return (
            err_phone or f"Dạ cảm ơn anh/chị **{data.get('name')}**! Anh/chị cho em xin **số điện thoại** để lưu vào phiếu yêu cầu nhé ạ. 📱"
        ), {'flow': 'booking', 'step': 'get_phone', 'data': data}, None

    # Chuẩn hóa số điện thoại về 10 chữ số sạch
    clean_digits = re.sub(r'[^0-9]', '', raw_phone)
    if clean_digits.startswith('84') and len(clean_digits) == 11:
        clean_digits = '0' + clean_digits[2:]
    data['phone'] = clean_digits

    # 3. Bắt buộc validate Thiết bị (Chặn đồ gia dụng, xe cộ, đồng hồ cơ, gõ phím rác)
    device_model = (data.get('device_model') or data.get('category_name') or '').strip()
    if not device_model:
        return (
            "Dạ anh/chị cho em xin **tên dòng máy hoặc loại thiết bị** cần sửa (vd: iPhone 14, Dell Inspiron, iPad...) nhé! 📱💻"
        ), {'flow': 'booking', 'step': 'get_device', 'data': data}, None

    is_dev_ok, err_dev = validate_device_model(device_model)
    if not is_dev_ok:
        data.pop('device_model', None)
        return err_dev, {'flow': 'booking', 'step': 'get_device', 'data': data}, None

    # 4. Bắt buộc validate Tình trạng lỗi (Chặn câu rác 'không có lỗi', 'đặt cho vui', 'linh tinh', 'asdfgh')
    issue = (data.get('issue') or '').strip()
    if not issue:
        return (
            "Dạ anh/chị cho em biết máy đang gặp tình trạng lỗi hay sự cố gì nhé! 🔧"
        ), {'flow': 'booking', 'step': 'get_issue', 'data': data}, None

    is_issue_ok, err_issue = validate_issue_description(issue)
    if not is_issue_ok:
        data.pop('issue', None)
        return err_issue, {'flow': 'booking', 'step': 'get_issue', 'data': data}, None

    # 5. Kiểm tra thiết bị đã được đặt bởi số điện thoại này chưa (Chặn trùng đơn đang hoạt động)
    existing_active = find_active_order_for_device(phone=clean_digits, device_model=device_model)
    if existing_active:
        return format_duplicate_booking_warning(existing_active, clean_digits, device_model), {}, None

    if not data.get('expected_date'):
        data['expected_date'] = (datetime.now() + timedelta(days=1)).strftime("%Y-%m-%d")

    brand_id = data.get('brand_id', 1)
    category_id = data.get('category_id', 1)
    expected_date = data.get('expected_date')

    try:
        customer_id = get_or_create_customer(full_name=data['name'], phone=data['phone'])
        if not customer_id:
            return "❌ Hệ thống chưa lưu được thông tin khách hàng, nên chưa tạo phiếu tiếp nhận. Anh/chị vui lòng thử lại sau ạ.", {}, None

        extra_booking_tags = []
        if data.get('time_slot'):
            extra_booking_tags.append(f"Giờ mong muốn: {data['time_slot']}")
        if data.get('branch'):
            extra_booking_tags.append(f"Chi nhánh mong muốn: {data['branch']}")
        issue_for_db = f"{issue} [{' | '.join(extra_booking_tags)}]" if extra_booking_tags else issue

        booking_result = create_booking(
            customer_id=customer_id,
            device_model=device_model,
            brand_id=brand_id,
            category_id=category_id,
            issue_description=issue_for_db,
            expected_completion=expected_date
        )
        if not booking_result:
            return "❌ Hệ thống chưa tạo được phiếu tiếp nhận. Anh/chị vui lòng thử lại sau ạ.", {}, None

        # Trích xuất mã phiếu; thông tin phân công nội bộ không cần đưa vào chat khách hàng.
        order_code = None
        if isinstance(booking_result, dict):
            order_code = booking_result.get('order_code')
        elif isinstance(booking_result, tuple):
            order_code = booking_result[0]
        else:
            order_code = booking_result

        expected_display = expected_date
        try:
            expected_display = datetime.strptime(expected_date, "%Y-%m-%d").strftime("%d/%m/%Y")
        except Exception:
            pass
        branch_summary_line = f"📍 Chi nhánh mong muốn: **{data['branch']}**\n" if data.get('branch') else ""
        time_summary_line = f"🕒 Giờ mong muốn: **{data['time_slot']}**\n" if data.get('time_slot') else ""

        return (
            "✅ **Đã tạo phiếu tiếp nhận yêu cầu sửa chữa**\n\n"
            f"📋 **Mã phiếu:** `{order_code}`\n\n"
            f"👤 Khách hàng: **{data['name']}**\n"
            f"📞 SĐT: **{data['phone']}**\n"
            f"📱 Thiết bị: **{data.get('category_name', 'Thiết bị')}** — {device_model}\n"
            f"🔧 Lỗi / Nhu cầu: {issue}\n"
            f"📅 Ngày dự kiến hoàn thành mong muốn: **{expected_display}**\n"
            f"{time_summary_line}"
            f"{branch_summary_line}\n"
            "Ngày, giờ và chi nhánh được ghi nhận là mong muốn; phiếu này chưa xác nhận lịch trống hoặc xác nhận cửa hàng nhận đúng dịch vụ. "
            "Anh/chị vui lòng liên hệ cửa hàng qua kênh chính thức để xác nhận trước khi mang máy đến.\n\n"
            "Anh/chị nên sao lưu dữ liệu quan trọng trước khi gửi máy.\n\n"
            "Cảm ơn anh/chị đã tin dùng **FixMate**!"
        ), {}, order_code

    except Exception as e:
        logger.error(f"Booking error: {e}")
        return "❌ Hệ thống gặp sự cố khi tạo phiếu; hiện chưa thể xác nhận phiếu đã được lưu. Anh/chị vui lòng thử lại sau ạ.", {}, None


def process_booking_step(message: str, state: dict) -> Tuple[str, dict, Optional[str]]:
    """Process each step of the booking flow dynamically. Returns (response, new_state, order_code_if_done)"""
    step = state.get('step', 'get_name')
    data = state.get('data', {})
    msg = message.strip()
    msg_lower = msg.lower()
    msg_no_acc = remove_accents(msg_lower)

    # ─── Priority 1: Cancellation at any step ─────────────────────────────────
    if not is_booking_confirmation(msg) and is_booking_cancellation(msg, step=step):
        return (
            "Dạ em đã huỷ quá trình đặt lịch cho mình rồi ạ! 😊\n\n"
            "Anh/chị cần tư vấn thêm về tình trạng máy, kiểm tra chi phí sửa chữa hay cần hỗ trợ gì khác cứ nhắn cho em nhé.\n"
            "Bất cứ khi nào muốn đặt lịch lại, anh/chị chỉ cần nhắn **\"Đặt lịch\"** là em sẵn sàng hỗ trợ ngay ạ! 🎯"
        ), {}, None

    # ─── Priority 2: Frustration / AI complaint handling ───────────────────────
    complaint_ai_kws = [
        'tra loi ngu', 'tra loi nhu may', 'giong lap trinh', 'tra loi vo van',
        'noi gi ky', 'tra loi ky', 'bot ngu', 'ai ngu', 'sao ngu the', 'sao ngu vay',
        'chua thong minh', 'rap khuon', 'cung nhac', 'khong hieu tieng viet', 'khong hieu ngu canh',
        'noi ngon ngu tu nhien', 'hieu ngu canh', 'sao chat tra loi ngu the'
    ]
    if any(kw in msg_no_acc for kw in complaint_ai_kws):
        dev_note = f" (anh/chị đang chọn sửa {data.get('category_name', 'thiết bị')})" if data.get('category_name') else ""
        return (
            "Dạ em xin chân thành xin lỗi anh/chị vì đã phản hồi rập khuôn khiến anh/chị phiền lòng ạ! 🙏\n\n"
            "Em xin ghi nhận ngay để trò chuyện linh hoạt hơn. Anh/chị cứ trao đổi bằng ngôn ngữ tự nhiên theo cách của mình, "
            "em sẽ cố gắng ghi nhận đúng thông tin vào phiếu yêu cầu ạ. 😊\n\n"
            f"Hiện tại{dev_note}, anh/chị đang dùng thiết bị nào và máy gặp lỗi gì ạ?"
        ), state, None

    # ─── Priority 2.5: Immediate Order Confirmation at ANY step ───────────────
    if is_booking_confirmation(msg):
        has_all_required = bool(
            data.get('name') and data.get('phone')
            and (data.get('device_model') or data.get('category_name'))
            and data.get('issue') and data.get('expected_date')
        )
        if step in ('confirm', 'select_edit_field') or has_all_required:
            return execute_final_booking(data)

    # ─── Priority 5: Edit / Correction Request at ANY step ───────────────────
    is_explicit_edit = is_booking_edit_request(msg)

    if is_explicit_edit:
        # A. Direct phone update
        phone_m = PHONE_PATTERN.search(msg)
        if phone_m and any(k in msg_no_acc for k in ['sdt', 'phone', 'so', 'dt']):
            cand_p = phone_m.group(0)
            is_phone_ok, err_phone = validate_phone_number(cand_p)
            if not is_phone_ok:
                return err_phone, state, None
            clean_digits = re.sub(r'[^0-9]', '', cand_p)
            if clean_digits.startswith('84') and len(clean_digits) == 11:
                clean_digits = '0' + clean_digits[2:]
            data['phone'] = clean_digits
            state['data'] = data
            return format_confirmation_summary(data, f"Số điện thoại thành {data['phone']}"), state, None

        # B. Direct date update
        if any(k in msg_no_acc for k in ['ngay', 'mai', 'hom nay', 'mot', 'tuan sau']) or DATE_PATTERN.search(msg):
            is_date_ok, date_res, err_date = validate_expected_date(msg)
            if is_date_ok and date_res:
                data['expected_date'] = date_res
                state['data'] = data
                disp = datetime.strptime(date_res, "%Y-%m-%d").strftime("%d/%m/%Y")
                return format_confirmation_summary(data, f"Ngày mong muốn thành {disp}"), state, None
            elif not is_date_ok and err_date:
                return err_date, state, None

        # C. Direct device category / model / brand change
        extracted = extract_booking_info(msg)
        if 'category_id' in extracted or 'brand_id' in extracted or 'device_model' in extracted:
            if 'category_id' in extracted:
                data['category_id'] = extracted['category_id']
                data['category_name'] = extracted['category_name']
            if 'brand_id' in extracted:
                data['brand_id'] = extracted['brand_id']
                data['brand_name'] = extracted['brand_name']
            if 'device_model' in extracted:
                data['device_model'] = extracted['device_model']
            state['data'] = data
            dev_desc = data.get('device_model') or data.get('category_name') or 'thiết bị'
            return (
                f"✅ Dạ em đã chỉnh lại thiết bị thành: **{dev_desc}** rồi ạ! 😊\n\n"
                "Anh/chị cho em biết mô tả lỗi máy đang gặp phải nhé? 🔧\n"
                "_(VD: Vỡ màn hình, chai pin, sạc không vào...)_"
            ), state, None

        # D. Direct name change
        name_m = re.search(r'(?:đổi|sửa|chỉnh)\s+(?:họ\s+tên|tên)\s*(?:thành|là|:)?\s*([A-ZÀ-Ỹa-zà-ỹ\s]{2,25})', msg, re.IGNORECASE)
        if name_m:
            new_name = name_m.group(1).strip().title()
            data['name'] = new_name
            state['data'] = data
            return format_confirmation_summary(data, f"Họ tên thành {new_name}"), state, None

        # E. Direct issue change
        issue_m = re.search(r'(?:đổi|sửa|chỉnh)\s+(?:lỗi|tình trạng|bệnh)\s*(?:thành|là|:)?\s*(.+)', msg, re.IGNORECASE)
        if issue_m:
            new_issue = issue_m.group(1).strip()
            data['issue'] = new_issue
            state['data'] = data
            return format_confirmation_summary(data, f"Mô tả lỗi thành {new_issue}"), state, None

        # F. User just said "sửa thông tin" without details -> Show edit menu!
        state['step'] = 'select_edit_field'
        return (
            "Dạ em xin lỗi anh/chị vì sự nhầm lẫn ạ! 🙏 Em xin phép hỗ trợ chỉnh lại thông tin ngay:\n\n" +
            format_edit_menu(data)
        ), state, None

    # ─── Priority 6: Entity Extraction at Current Turn ────────────────────────
    extracted = extract_booking_info(msg)
    if 'name' in extracted and 'name' not in data:
        is_ok, _ = validate_customer_name(extracted['name'])
        if is_ok:
            data['name'] = extracted['name']
    if 'phone' in extracted and 'phone' not in data:
        is_ok, _ = validate_phone_number(extracted['phone'])
        if is_ok:
            data['phone'] = extracted['phone']
    if 'category_id' in extracted:
        data['category_id'] = extracted['category_id']
        data['category_name'] = extracted['category_name']
    if 'brand_id' in extracted:
        data['brand_id'] = extracted['brand_id']
        data['brand_name'] = extracted['brand_name']
    if 'device_model' in extracted and 'device_model' not in data:
        is_ok, _ = validate_device_model(extracted['device_model'])
        if is_ok:
            data['device_model'] = extracted['device_model']
    if 'issue' in extracted and 'issue' not in data and step != 'get_issue':
        is_ok, _ = validate_issue_description(extracted['issue'])
        if is_ok:
            data['issue'] = extracted['issue']
    prev_time_slot = data.get('time_slot')
    prev_branch = data.get('branch')
    if 'expected_date' in extracted and 'expected_date' not in data and step != 'get_date':
        data['expected_date'] = extracted['expected_date']
    if 'time_slot' in extracted and 'time_slot' not in data:
        data['time_slot'] = extracted['time_slot']
    if 'branch' in extracted and 'branch' not in data:
        data['branch'] = extracted['branch']

    state['data'] = data

    # ─── Step-Specific Execution ──────────────────────────────────────────────
    if step == 'get_name':
        cleaned_name = extract_clean_person_name(msg)
        if len(cleaned_name) < 2:
            return "Dạ, anh/chị cho em xin **họ và tên đầy đủ** của mình nhé ạ? (ít nhất 2 ký tự ạ) 😊", state, None
        if PHONE_PATTERN.search(msg) or re.sub(r'[\s.\-()+]', '', msg).isdigit():
            phone_m = PHONE_PATTERN.search(msg)
            if phone_m:
                cand_p = clean_phone_digits(phone_m.group(0))
                is_p_ok, err_p = validate_phone_number(cand_p)
                if not is_p_ok:
                    return err_p, state, None
                data['phone'] = cand_p
                if extracted.get('name'):
                    data['name'] = extracted['name']
                    return advance_booking_flow(data, state)
                return "Dạ, anh/chị cho em biết **họ tên** của mình trước nhé, số điện thoại em đã lưu rồi ạ!", state, None
            _, err_p = validate_phone_number(msg)
            return err_p or "Dạ số điện thoại chưa đúng 10 số hợp lệ ạ, anh/chị gửi lại giúp em hoặc cho em xin **họ và tên** trước nhé! 📱", state, None

        is_name_ok, err_name = validate_customer_name(cleaned_name)
        if not is_name_ok:
            return err_name, state, None

        # Check if user message is not a question or hardware description
        if not any(k in msg_no_acc for k in ['may', 'laptop', 'iphone', 'samsung', 'sua', 'gia', 'bao nhieu', 'hom nay', 'ngay mai']):
            data['name'] = cleaned_name

        return advance_booking_flow(data, state)

    elif step == 'get_phone':
        phone_match = PHONE_PATTERN.search(msg)
        if phone_match:
            raw_phone = phone_match.group(0)
            clean_digits = clean_phone_digits(raw_phone)
            is_phone_ok, err_phone = validate_phone_number(clean_digits)
            if not is_phone_ok:
                return err_phone, state, None
            data['phone'] = clean_digits
            prefix = f"✅ Đã lưu số điện thoại **{data['phone']}**!\n\n"
            return advance_booking_flow(data, state, prefix_ack=prefix)
        else:
            if any(c.isdigit() for c in msg):
                clean_digits = clean_phone_digits(msg)
                is_phone_ok, err_phone = validate_phone_number(clean_digits)
                if not is_phone_ok:
                    return err_phone, state, None
                data['phone'] = clean_digits
                prefix = f"✅ Đã lưu số điện thoại **{data['phone']}**!\n\n"
                return advance_booking_flow(data, state, prefix_ack=prefix)
            else:
                name_str = f" cho anh/chị **{data.get('name')}**" if data.get('name') else ""
                return (
                    f"Dạ để bên em tiện liên hệ xác nhận tiếp đón{name_str}, "
                    "anh/chị nhắn giúp em **Số điện thoại di động (10 số)** nhé ạ! 📱\n"
                    "_(Ví dụ: **0912345678**)_"
                ), state, None

    elif step in ('get_device', 'get_brand'):
        cleaned_device = clean_device_input(msg)
        is_dev_ok, err_dev = validate_device_model(cleaned_device)
        if not is_dev_ok:
            data.pop('device_model', None)
            return err_dev, state, None

        # Always normalize and store valid device model unless message is purely a date/time
        if not _has_explicit_date_phrase(msg_no_acc) and not DATE_PATTERN.search(msg):
            data['device_model'] = cleaned_device
            for b_kw, (bid, bname) in BRAND_MAP.items():
                if b_kw in remove_accents(cleaned_device.lower()):
                    data['brand_id'] = bid
                    data['brand_name'] = bname
                    break
        elif 'device_model' in extracted:
            data['device_model'] = extracted['device_model']
        return advance_booking_flow(data, state)

    elif step == 'get_issue':
        # Check if user sent purely a date instead of an issue (word-boundary safe so "hỏng main" is NOT mistaken for "mai")
        has_fault_kw = any(k in msg_no_acc for k in ['pin', 'man', 'kinh', 'sac', 'loa', 'mic', 'cam', 'nguon', 'main', 'nuoc', 'vo', 'nut', 'soc', 'liet', 'cham', 'nong', 'keu', 've sinh', 'phan mem', 'wifi', 'faceid', 'ban phim', 'kiem tra'])
        if not has_fault_kw and (_has_explicit_date_phrase(msg_no_acc) or DATE_PATTERN.search(msg)):
            return (
                "Dạ em đã ghi nhận ngày mong muốn rồi ạ! 😊\n"
                "Anh/chị cho em biết thêm máy đang gặp lỗi hoặc tình trạng hư hỏng gì nhé ạ? 🔧"
            ), state, None

        is_issue_ok, err_issue = validate_issue_description(msg)
        if not is_issue_ok:
            data.pop('issue', None)
            return err_issue, state, None
        data['issue'] = msg.strip()
        return advance_booking_flow(data, state)

    elif step == 'get_date':
        is_date_ok, date_res, err_date = validate_expected_date(msg)
        if not is_date_ok:
            data.pop('expected_date', None)
            return err_date, state, None
        data['expected_date'] = date_res
        return advance_booking_flow(data, state)

    elif step == 'confirm':
        if is_booking_confirmation(msg):
            return execute_final_booking(data)

        # Check if user provided new information in their message (e.g. new phone, new date, new model, etc.)
        updated_fields = []
        if 'phone' in extracted and extracted['phone'] != data.get('phone'):
            data['phone'] = extracted['phone']
            updated_fields.append(f"Số điện thoại thành {data['phone']}")
        if 'expected_date' in extracted and extracted['expected_date'] != data.get('expected_date'):
            data['expected_date'] = extracted['expected_date']
            disp = datetime.strptime(data['expected_date'], "%Y-%m-%d").strftime("%d/%m/%Y")
            updated_fields.append(f"Ngày mong muốn thành {disp}")
        if 'time_slot' in extracted and extracted['time_slot'] != prev_time_slot:
            data['time_slot'] = extracted['time_slot']
            updated_fields.append(f"Giờ dự kiến thành {data['time_slot']}")
        if 'branch' in extracted and extracted['branch'] != prev_branch:
            data['branch'] = extracted['branch']
            updated_fields.append(f"Chi nhánh thành {data['branch']}")
        if 'device_model' in extracted and extracted['device_model'] != data.get('device_model') and not any(k in msg_no_acc for k in ['sdt', 'phone']):
            is_dev_ok, err_dev = validate_device_model(extracted['device_model'])
            if not is_dev_ok:
                return err_dev, state, None
            data['device_model'] = extracted['device_model']
            if 'brand_name' in extracted:
                data['brand_name'] = extracted['brand_name']
                data['brand_id'] = extracted['brand_id']
            updated_fields.append(f"Thiết bị thành {data['device_model']}")
        if 'issue' in extracted and extracted['issue'] != data.get('issue') and not any(k in msg_no_acc for k in ['sdt', 'phone']):
            data['issue'] = extracted['issue']
            updated_fields.append(f"Mô tả lỗi thành {data['issue']}")
        if 'name' in extracted and extracted['name'] != data.get('name') and any(k in msg_no_acc for k in ['ten', 'ho ten']):
            data['name'] = extracted['name']
            updated_fields.append(f"Họ tên thành {data['name']}")

        if updated_fields:
            state['step'] = 'confirm'
            state['data'] = data
            return format_confirmation_summary(data, ', '.join(updated_fields)), state, None

        if is_booking_edit_request(msg) or any(kw in msg_no_acc for kw in ['sua', 'lai', 'nham', 'chinh', 'doi', 'sai', 'thay']):
            # If user just asked to edit without specific value, show options menu!
            state['step'] = 'select_edit_field'
            return format_edit_menu(data), state, None

        return (
            "Dạ, thông tin yêu cầu tiếp nhận đã chính xác chưa ạ? 😊\n\n"
            "Anh/chị nhắn **\"Đúng thông tin rồi\"** hoặc **\"Xác nhận\"** để hệ thống tạo phiếu yêu cầu nhé!\n"
            "_(Hoặc nhắn thông tin mới nếu anh/chị muốn thay đổi ạ)_"
        ), state, None

    elif step == 'select_edit_field':
        # 0. User confirms or says info is accurate / done editing
        if is_booking_confirmation(msg):
            return execute_final_booking(data)

        # Option 1: Edit Name
        if msg in ('1', '1.', '1️⃣') or any(k in msg_lower for k in ['ten', 'tên', 'ho ten', 'họ tên']):
            state['step'] = 'edit_name'
            return (
                f"Dạ, họ tên hiện tại là: **{data.get('name', '')}**.\n\n"
                "Anh/chị nhập **họ và tên mới** nhé:"
            ), state, None

        # Option 2: Edit Phone
        elif msg in ('2', '2.', '2️⃣') or any(k in msg_lower for k in ['sdt', 'sđt', 'phone', 'số điện thoại', 'so dien thoai']):
            state['step'] = 'edit_phone'
            return (
                f"Dạ, số điện thoại hiện tại là: **{data.get('phone', '')}**.\n\n"
                "Anh/chị nhập **số điện thoại mới** nhé: _(VD: 0901234567)_"
            ), state, None

        # Option 3: Edit Device
        elif msg in ('3', '3.', '3️⃣') or any(k in msg_lower for k in ['may', 'máy', 'thiet bi', 'thiết bị', 'model']):
            state['step'] = 'edit_device'
            return (
                f"Dạ, thiết bị hiện tại là: **{data.get('device_model', '')}**.\n\n"
                "Anh/chị nhập tên **thiết bị / model mới** cần sửa nhé: _(VD: iPhone 14 Pro, Dell XPS 15...)_"
            ), state, None

        # Option 4: Edit Issue
        elif msg in ('4', '4.', '4️⃣') or any(k in msg_lower for k in ['loi', 'lỗi', 'benh', 'bệnh', 'hong', 'hỏng', 'tình trạng']):
            state['step'] = 'edit_issue'
            return (
                f"Dạ, mô tả lỗi hiện tại là: **{data.get('issue', '')}**.\n\n"
                "Anh/chị mô tả lại **tình trạng lỗi mới** của máy nhé: _(VD: Vỡ màn hình, chai pin, sạc không vào...)_"
            ), state, None

        # Option 5: Edit Date
        elif msg in ('5', '5.', '5️⃣') or any(k in msg_lower for k in ['ngay', 'ngày', 'lich', 'lịch', 'gio', 'giờ', 'thoi gian']):
            state['step'] = 'edit_date'
            tomorrow = (datetime.now() + timedelta(days=1)).strftime("%d/%m/%Y")
            return (
                f"Dạ, ngày mong muốn hiện tại là: **{data.get('expected_date', '')}**.\n\n"
                f"Anh/chị muốn đổi sang ngày nào ạ? _(Gợi ý: **{tomorrow}**, **Sớm nhất** hoặc nhập dạng DD/MM/YYYY)_"
            ), state, None

        # Direct phone input
        phone_match = PHONE_PATTERN.search(msg)
        if phone_match:
            data['phone'] = phone_match.group(0)
            state['step'] = 'confirm'
            state['data'] = data
            return format_confirmation_summary(data, f"Số điện thoại thành {data['phone']}"), state, None

        # Direct date input
        if any(k in msg_lower for k in ['ngay mai', 'ngày mai', 'mai', 'hom nay', 'hôm nay', 'mot', 'mốt', 'sớm nhất']) or DATE_PATTERN.search(msg):
            is_date_ok, date_res, err_date = validate_expected_date(msg)
            if is_date_ok and date_res:
                data['expected_date'] = date_res
                state['step'] = 'confirm'
                state['data'] = data
                disp = datetime.strptime(date_res, "%Y-%m-%d").strftime("%d/%m/%Y")
                return format_confirmation_summary(data, f"Ngày mong muốn thành {disp}"), state, None
            elif not is_date_ok and err_date:
                return err_date, state, None

        # Direct device / issue / entity extraction from natural message
        extracted = extract_booking_info(msg)
        updated_fields = []
        if 'category_id' in extracted:
            data['category_id'] = extracted['category_id']
            data['category_name'] = extracted['category_name']
            updated_fields.append("Loại thiết bị")
        if 'brand_id' in extracted:
            data['brand_id'] = extracted['brand_id']
            data['brand_name'] = extracted['brand_name']
        if 'device_model' in extracted:
            is_dev_ok, err_dev = validate_device_model(extracted['device_model'])
            if not is_dev_ok:
                return err_dev, state, None
            data['device_model'] = extracted['device_model']
            updated_fields.append(f"Thiết bị: {data['device_model']}")
        if 'issue' in extracted:
            data['issue'] = extracted['issue']
            updated_fields.append(f"Lỗi: {data['issue']}")
        if 'name' in extracted and any(k in msg_no_acc for k in ['ten', 'ho ten']):
            data['name'] = extracted['name']
            updated_fields.append(f"Họ tên: {data['name']}")
        if updated_fields:
            state['step'] = 'confirm'
            state['data'] = data
            return format_confirmation_summary(data, ', '.join(updated_fields)), state, None

        disp_date = data.get('expected_date', '')
        try:
            disp_date = datetime.strptime(disp_date, "%Y-%m-%d").strftime("%d/%m/%Y")
        except Exception:
            pass

        return (
            "Dạ anh/chị muốn điều chỉnh thông tin nào (họ tên, số điện thoại, thiết bị, lỗi hay ngày mong muốn) cứ nhắn trực tiếp cho em nhé ạ! 😊\n\n"
            f"• Họ và tên: **{data.get('name', '')}**\n"
            f"• Số điện thoại: **{data.get('phone', '')}**\n"
            f"• Thiết bị: **{data.get('device_model', '')}**\n"
            f"• Mô tả lỗi: **{data.get('issue', '')}**\n"
            f"• Ngày mong muốn: **{disp_date}**\n\n"
            "_(Anh/chị nhắn nội dung cần đổi, hoặc nếu đã chuẩn rồi thì nhắn \"Đúng rồi\" để hệ thống tạo phiếu yêu cầu nhé ạ.)_"
        ), state, None

    elif step == 'edit_name':
        if is_booking_confirmation(msg) and data.get('name'):
            state['step'] = 'confirm'
            return format_confirmation_summary(data), state, None
        cleaned_name = extract_clean_person_name(msg)
        is_name_ok, err_name = validate_customer_name(cleaned_name)
        if not is_name_ok:
            return err_name, state, None
        data['name'] = cleaned_name
        state['step'] = 'confirm'
        state['data'] = data
        return format_confirmation_summary(data, f"Họ tên thành {data['name']}"), state, None

    elif step == 'edit_phone':
        if is_booking_confirmation(msg) and data.get('phone'):
            state['step'] = 'confirm'
            return format_confirmation_summary(data), state, None
        clean_p = clean_phone_digits(msg)
        is_phone_ok, err_phone = validate_phone_number(clean_p)
        if not is_phone_ok:
            return err_phone, state, None
        data['phone'] = clean_p
        state['step'] = 'confirm'
        state['data'] = data
        return format_confirmation_summary(data, f"Số điện thoại thành {data['phone']}"), state, None

    elif step == 'edit_device':
        if is_booking_confirmation(msg) and data.get('device_model'):
            state['step'] = 'confirm'
            return format_confirmation_summary(data), state, None
        cleaned_device = clean_device_input(msg)
        is_dev_ok, err_dev = validate_device_model(cleaned_device)
        if not is_dev_ok:
            return err_dev, state, None
        data['device_model'] = cleaned_device
        for b_kw, (bid, bname) in BRAND_MAP.items():
            if b_kw in remove_accents(cleaned_device.lower()):
                data['brand_id'] = bid
                data['brand_name'] = bname
                break
        state['step'] = 'confirm'
        state['data'] = data
        return format_confirmation_summary(data, f"Thiết bị thành {data['device_model']}"), state, None

    elif step == 'edit_issue':
        if is_booking_confirmation(msg) and data.get('issue'):
            state['step'] = 'confirm'
            return format_confirmation_summary(data), state, None
        is_issue_ok, err_issue = validate_issue_description(msg)
        if not is_issue_ok:
            return err_issue, state, None
        data['issue'] = msg.strip()
        state['step'] = 'confirm'
        state['data'] = data
        return format_confirmation_summary(data, f"Mô tả lỗi thành {data['issue']}"), state, None

    elif step == 'edit_date':
        if is_booking_confirmation(msg) and data.get('expected_date'):
            state['step'] = 'confirm'
            return format_confirmation_summary(data), state, None
        is_date_ok, date_res, err_date = validate_expected_date(msg)
        if not is_date_ok:
            return err_date, state, None
        data['expected_date'] = date_res
        state['step'] = 'confirm'
        state['data'] = data
        disp = datetime.strptime(date_res, "%Y-%m-%d").strftime("%d/%m/%Y")
        return format_confirmation_summary(data, f"Ngày mong muốn thành {disp}"), state, None

    return advance_booking_flow(data, state)


# ─── Main Agent Handler ───────────────────────────────────────────────────────

class RepairAgent:
    """Main agent that routes requests to appropriate handlers"""

    def handle(
        self,
        message: str,
        session_state: dict,
        rag_context: List[Dict] = None,
        context: Optional[object] = None,
        intent_classification: Optional[Dict] = None,
    ) -> Tuple[str, dict, bool]:
        """
        Handle a user message.
        Returns: (response, new_session_state, was_handled_by_agent)
        """
        session_state = dict(session_state) if isinstance(session_state, dict) else {}
        message = (message or "").strip()
        in_booking = (session_state.get('flow') == 'booking')
        current_step = session_state.get('step')
        if intent_classification:
            # Only explicit, validated classifier decisions may enter structured flows.
            if intent_classification.get("cancel_booking") and session_state.get("flow") == "booking":
                intent = "booking_cancel"
            elif intent_classification.get("order_tracking"):
                if ORDER_CODE_PATTERN.search(message):
                    intent = "order_lookup_by_code"
                elif PHONE_PATTERN.search(message):
                    intent = "order_lookup_by_phone"
                else:
                    intent = "order_lookup_prompt"
            elif (
                session_state.get("awaiting_booking_consent")
                and (
                    (intent_classification.get("booking_consent") and not intent_classification.get("has_question"))
                    or is_affirmative_consent(message)
                )
            ):
                intent = "booking_start"
            elif (
                session_state.get("awaiting_booking_consent")
                and is_negative_booking_consent(message)
            ):
                new_state = {k: v for k, v in session_state.items() if k != "awaiting_booking_consent"}
                return (
                    "Dạ vâng ạ, em chưa tạo phiếu đặt lịch nhé. Khi nào anh/chị cần kiểm tra hoặc sửa chữa cứ nhắn lại cho em bất cứ lúc nào ạ! 😊",
                    new_state,
                    True,
                )
            elif (
                session_state.get("flow") == "booking"
                and (
                    not intent_classification.get("has_question")
                    or not is_user_inquiry(message, step=current_step)
                )
            ):
                intent = "booking_flow"
            elif (
                intent_classification.get("explicit_booking_request")
                and not intent_classification.get("has_question")
            ):
                intent = "booking_start"
            elif (
                not intent_classification.get("cancel_booking")
                and is_followup_booking_request(message, context)
            ):
                intent = "booking_start"
            elif (
                not intent_classification.get("cancel_booking")
                and not is_order_tracking_query(message)
                and PHONE_PATTERN.search(message)
                and (
                    extract_booking_info(message).get("name")
                    or extract_booking_info(message).get("device_model")
                    or extract_booking_info(message).get("issue")
                    or (context and (getattr(context, "device_model", None) or getattr(context, "issue_category", None)))
                )
            ):
                intent = "booking_start"
            elif session_state.get("awaiting") and intent_classification.get("cancel_booking"):
                intent = "lookup_cancel"
            else:
                intent = "general_chat"
        else:
            if session_state.get("awaiting_booking_consent"):
                if is_affirmative_consent(message):
                    intent = "booking_start"
                elif is_negative_booking_consent(message):
                    new_state = {k: v for k, v in session_state.items() if k != "awaiting_booking_consent"}
                    return (
                        "Dạ vâng ạ, em chưa tạo phiếu đặt lịch nhé. Khi nào anh/chị cần kiểm tra hoặc sửa chữa cứ nhắn lại cho em bất cứ lúc nào ạ! 😊",
                        new_state,
                        True,
                    )
                else:
                    intent = detect_intent(message, session_state)
            else:
                intent = detect_intent(message, session_state)
            if intent == 'general_chat' and is_followup_booking_request(message, context):
                intent = 'booking_start'

        # Do not hijack informational questions (e.g. "đặt lịch ... được không?", "có sẵn trên bảng giá đúng không?")
        if not in_booking and intent == 'booking_start':
            m_norm = remove_accents(message.lower())
            is_info_q = any(p in m_norm for p in (
                'duoc khong', 'duoc ko', 'dung khong', 'dung ko',
                'co san', 'bang gia', 'gia bao nhieu', 'bao nhieu tien',
                'co nhan', 'co sua', 'co ho tro'
            ))
            is_unsupported_service = any(p in m_norm for p in (
                'son mau', 'son vo', 'son nap lung', 'do vo', 'dan skin',
                'khac laser', 'trang tri', 'may anh', 'ong kinh', 'xe may', 'tu lanh', 'may giat'
            ))
            has_contact = bool(re.search(r'(0|\+84)\d{8,10}', message))
            if (is_info_q or is_unsupported_service) and not has_contact:
                return "", session_state, False

        # Answer service, price, policy, and store-info questions from live sources
        # without discarding the customer's in-progress booking.
        if (
            in_booking
            and intent not in ('booking_cancel', 'order_lookup_by_code', 'order_lookup_by_phone', 'order_lookup_by_phone_direct')
            and not is_booking_cancellation(message, step=current_step)
            and _is_catalog_or_policy_question(message)
        ):
            return "", session_state, False

        # ─── Priority 0.5: Guard against invalid / misleading / out-of-scope / troll inputs ──
        invalid_res = detect_invalid_or_misleading(message)
        if invalid_res:
            category = invalid_res.get("category", "")
            # If severe violation (injection, vulgar abuse, illegal hacking):
            # Immediately reject and cancel booking flow if any
            if category in ('PROMPT_INJECTION', 'VULGAR_ABUSIVE', 'ILLEGAL_REQUEST'):
                return invalid_res["reply"], {}, True

            # If not in booking flow, return standard refusal
            if not in_booking:
                return invalid_res["reply"], session_state, True

            # If in booking flow, guide the user gracefully without dropping their booking data!
            step_prompts = {
                'get_name': 'Anh/chị vui lòng cho em xin **họ và tên** để lưu vào phiếu yêu cầu nhé! 😊',
                'get_phone': 'Anh/chị vui lòng cho em xin **số điện thoại** để lưu vào phiếu yêu cầu nhé! 📱',
                'get_device': 'Anh/chị vui lòng cho em biết tên **thiết bị / dòng máy** (điện thoại, laptop, iPad, Apple Watch...) cần hỗ trợ nhé! 💻',
                'get_brand': 'Anh/chị vui lòng cho em biết **hãng sản xuất** của máy nhé! 📱',
                'get_issue': 'Anh/chị vui lòng mô tả giúp em **tình trạng lỗi / hư hỏng** của máy nhé! 🔧',
                'get_date': 'Anh/chị vui lòng chọn **ngày mong muốn ghi trên phiếu** (ví dụ: Ngày mai hoặc DD/MM/YYYY) nhé! 📅',
                'confirm': 'Anh/chị vui lòng xác nhận **"Đúng thông tin rồi"** để hệ thống tạo phiếu yêu cầu nhé! 🎯',
                'select_edit_field': 'Anh/chị vui lòng chọn thông tin cần chỉnh sửa hoặc nhắn **"Xác nhận"** để hệ thống tạo phiếu nhé! 😊',
                'edit_name': 'Anh/chị vui lòng gửi lại **họ và tên mới** nhé! 😊',
                'edit_phone': 'Anh/chị vui lòng gửi lại **số điện thoại mới** nhé! 📱',
                'edit_device': 'Anh/chị vui lòng gửi lại tên **thiết bị mới** nhé! 💻',
                'edit_issue': 'Anh/chị vui lòng mô tả lại **tình trạng lỗi mới** nhé! 🔧',
                'edit_date': 'Anh/chị vui lòng chọn **ngày mong muốn mới** nhé! 📅',
            }
            reminder = step_prompts.get(current_step, "Để tiếp tục ghi nhận phiếu yêu cầu, anh/chị gửi tiếp thông tin theo yêu cầu nhé! 😊")

            # Out of scope devices: mechanical watch or non-electronic appliances/vehicles
            if category == 'MECHANICAL_WATCH':
                reply_text = (
                    f"{invalid_res['reply']}\n\n"
                    f"📌 **Tiếp tục đặt lịch:**\n{reminder}"
                )
                return reply_text, session_state, True

            if category == 'NON_ELECTRONIC_SERVICE':
                reply_text = (
                    f"{invalid_res['reply']}\n\n"
                    f"📌 **Tiếp tục đặt lịch:**\n{reminder}"
                )
                return reply_text, session_state, True

            # All other off-topic / flirting / trivia / commerce / pawn / traffic questions:
            reply_text = f"{invalid_res['reply']}\n\n📌 **Tiếp tục ghi nhận phiếu yêu cầu:**\n{reminder}"
            return reply_text, session_state, True

        # ─── Priority 1: In Booking Flow & User Cancels ───────────────────
        if in_booking and (intent == 'booking_cancel' or is_booking_cancellation(message, step=current_step)):
            cancel_msg = (
                "Dạ em đã huỷ quá trình đặt lịch cho mình rồi ạ! 😊\n\n"
                "Anh/chị cần tư vấn thêm về tình trạng máy, kiểm tra chi phí sửa chữa hay cần hỗ trợ gì khác cứ nhắn cho em nhé.\n"
                "Bất cứ khi nào muốn đặt lịch lại, anh/chị chỉ cần nhắn **\"Đặt lịch\"** là em sẵn sàng hỗ trợ ngay ạ! 🎯"
            )
            return cancel_msg, {}, True

        # ─── Priority 2: Handle another request without losing booking progress ──
        # A customer may ask about another service or an existing order while filling
        # a repair intake. Keep the collected fields so they can continue afterwards.
        if in_booking and intent != 'booking_flow':
            if intent == 'order_lookup_by_code':
                return handle_order_lookup_by_code(message), session_state, True
            elif intent == 'order_lookup_by_phone':
                phone_match = PHONE_PATTERN.search(message)
                if phone_match:
                    return handle_order_lookup_by_phone(phone_match.group(0)), session_state, True
                return (
                    "Dạ em đã chuyển sang hỗ trợ tra cứu đơn cho mình rồi ạ! 🔍\n"
                    "Anh/chị cho em xin **số điện thoại** đã đăng ký để em kiểm tra tiến độ ngay nhé! 📱"
                ), {**session_state, 'awaiting': 'phone_for_lookup'}, True
            elif intent == 'technician_check':
                return handle_technician_check(), session_state, True
            else:
                # Let RAG/LLM answer while main.py retains this booking state.
                return "", session_state, False

        # ─── Priority 3: Waiting for phone lookup cancellation ────────────
        if intent == 'lookup_cancel':
            return (
                "Dạ vâng ạ! Khi nào cần tra cứu hoặc kiểm tra thông tin gì khác, anh/chị cứ nhắn cho em nhé! 😊"
            ), {}, True

        # ─── Priority 4: Normal Booking Step ──────────────────────────────
        if intent == 'booking_flow':
            response, new_state, order_code = process_booking_step(message, session_state)
            return response, new_state, True

        elif intent == 'order_lookup_by_code':
            clean_state = {k: v for k, v in session_state.items() if k not in ('flow', 'step', 'data', 'awaiting')}
            return handle_order_lookup_by_code(message), clean_state, True

        elif intent == 'order_lookup_by_phone':
            phone_match = PHONE_PATTERN.search(message)
            if phone_match:
                clean_state = {k: v for k, v in session_state.items() if k not in ('flow', 'step', 'data', 'awaiting')}
                return handle_order_lookup_by_phone(phone_match.group(0)), clean_state, True
            new_state = {**session_state, 'awaiting': 'lookup_input'}
            return (
                "Dạ, anh/chị cho em **mã đơn hàng** hoặc **số điện thoại** đã đăng ký để em tra cứu nhé! 📱\n"
                "_(VD: RP-20261002-9617 hoặc 0901234567)_"
            ), new_state, True

        elif intent == 'order_lookup_by_phone_direct':
            phone_match = PHONE_PATTERN.search(message)
            if phone_match:
                clean_state = {k: v for k, v in session_state.items() if k not in ('flow', 'step', 'data', 'awaiting')}
                return handle_order_lookup_by_phone(phone_match.group(0)), clean_state, True

        elif intent == 'order_lookup_prompt_retry':
            return (
                "Dạ em chưa nhận diện được mã đơn hoặc số điện thoại của mình ạ. 🔍\n\n"
                "Anh/chị vui lòng nhập:\n"
                "• **Mã đơn hàng**: dạng `RP-YYYYMMDD-XXXX` _(ví dụ: RP-20261002-9617)_\n"
                "• Hoặc **Số điện thoại** đã đăng ký lúc tạo đơn _(ví dụ: 0901234567)_\n\n"
                "Em sẽ kiểm tra chi tiết đơn hàng cho mình ngay nhé! 😊"
            ), session_state, True

        elif intent == 'booking_start':
            response, new_state = start_booking_flow(message, context=context)
            return response, new_state, True

        elif intent == 'technician_check':
            return handle_technician_check(), session_state, True

        elif intent == 'order_lookup_prompt':
            new_state = {**session_state, 'awaiting': 'lookup_input'}
            return (
                "🔍 Dạ em hỗ trợ tra cứu tiến độ sửa chữa máy cho mình ngay ạ!\n\n"
                "Anh/chị gửi giúp em **mã đơn hàng** _(ví dụ: RP-20261002-9617)_ hoặc **số điện thoại** đã đăng ký để em kiểm tra tiến độ ngay nhé! 😊"
            ), new_state, True

        return "", session_state, False


def recover_booking_state_from_history(history_dicts: List[Dict]) -> dict:
    """
    Reconstruct active booking state from chat history if in-memory session_store
    was cleared (e.g. worker restart) while the user is mid-booking.
    Only activates when the latest assistant turn is explicitly a booking step prompt.
    """
    if not history_dicts:
        return {}

    last_assistant = None
    for item in reversed(history_dicts):
        if item.get('role') == 'assistant' and item.get('content'):
            last_assistant = item['content']
            break
    if not last_assistant:
        return {}

    last_norm = remove_accents(last_assistant.lower())
    last_plain = re.sub(r'[*_`]', '', last_norm)
    if any(k in last_plain for k in ['dat lich thanh cong', 'da huy qua trinh dat lich', 'khong tao them don moi']):
        return {}

    step_markers = [
        ('confirm', ['thong tin lich hen da chinh xac chua', 'xac nhan dat lich']),
        ('get_date', ['du kien mang may den cua hang vao ngay nao']),
        ('get_issue', ['dang gap tinh trang loi hay can bao duong', 'da ghi nhan thiet bi:']),
        ('get_device', ['thiet bi anh/chi can kiem tra hoac sua chua la may gi', 'ten thiet bi / dong may']),
        ('get_phone', ['cho em xin so dien thoai de he thong gui thong bao', 'so dien thoai di dong (10 so)']),
        ('get_name', ['cho em xin ho va ten', 'ho va ten day du']),
    ]
    detected_step = None
    for step_name, markers in step_markers:
        if any(m in last_plain for m in markers):
            detected_step = step_name
            break
    if not detected_step:
        return {}

    data: dict = {}
    for item in history_dicts:
        content = item.get('content', '') or ''
        role = item.get('role')
        if role == 'assistant':
            # Extract already-confirmed fields from previous bot acknowledgements
            name_m = re.search(r'(?:em chào|dạ)\s+anh/chị\s+\*\*([^*]{2,40})\*\*', content, re.IGNORECASE)
            if name_m:
                cand_name = name_m.group(1).strip()
                ok_n, _ = validate_customer_name(cand_name)
                if ok_n:
                    data['name'] = cand_name
            phone_m = re.search(r'số điện thoại\s+\*\*((?:\+84|0)\d{9})\*\*', content, re.IGNORECASE)
            if phone_m:
                data['phone'] = clean_phone_digits(phone_m.group(1))
            dev_m = re.search(r'ghi nhận thiết bị:\s*\*\*([^*]+)\*\*', content, re.IGNORECASE)
            if dev_m:
                cand_dev = clean_device_input(dev_m.group(1).strip())
                ok_d, _ = validate_device_model(cand_dev)
                if ok_d:
                    data['device_model'] = cand_dev
        elif role == 'user':
            extracted = extract_booking_info(content)
            for k in ('phone', 'brand_id', 'brand_name', 'category_id', 'category_name'):
                if k in extracted and k not in data:
                    data[k] = extracted[k]

    return {'flow': 'booking', 'step': detected_step, 'data': data}


# Global singleton
repair_agent = RepairAgent()
