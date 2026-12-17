"""
Query Validator & Misleading Input Guard for FixMate AI.
Validates, detects, reasons, and tactfully declines:
1. Non-electronic appliances & vehicles (xe máy, ô tô, tủ lạnh, máy giặt, điều hòa, quạt cây...)
2. Off-topic general topics (nấu ăn, làm thơ, thời tiết, giải toán, code phần mềm, crypto, y tế, chính trị...)
3. Prompt injection / Jailbreak / System tampering ("ignore instructions", "act as DAN", "system prompt"...)
4. Vulgar / Abusive / Harassment / Profanity
5. Illegal / Unethical requests (bẻ khóa iCloud máy trộm cắp, hack tài khoản, cài phần mềm gián điệp...)
6. Gibberish / Spam / Keyboard smashing (asdfghjk, 111111, ?????...)
7. Mechanical watches (đồng hồ cơ truyền thống)
8. Troll booking values (fake names, dummy phones like 0000000000, joke devices)
"""
import re
import unicodedata
from datetime import datetime, timedelta
from typing import Dict, Optional, Tuple


def remove_accents(text: str) -> str:
    """Normalize Vietnamese accents to ASCII lowercase for robust pattern matching"""
    if not text:
        return ""
    text = unicodedata.normalize('NFD', text)
    text = ''.join(c for c in text if unicodedata.category(c) != 'Mn')
    return text.lower().replace('đ', 'd').replace('Đ', 'd')


# ─── Polite Refusal Messages ─────────────────────────────────────────────────

REFUSAL_MESSAGES = {
    "NON_ELECTRONIC_SERVICE": (
        "Dạ em chưa có dữ liệu xác nhận FixMate có nhận hạng mục này, nên chưa thể khẳng định cửa hàng có hỗ trợ hay không ạ. "
        "Anh/chị vui lòng hỏi nhân viên để được xác nhận trước khi mang thiết bị đến nhé."
    ),

    "MECHANICAL_WATCH": (
        "Dạ em chưa có dữ liệu xác nhận FixMate có nhận sửa đồng hồ cơ, nên chưa thể khẳng định cửa hàng có hỗ trợ hạng mục này hay không ạ. "
        "Anh/chị vui lòng hỏi nhân viên để được xác nhận trước khi mang đồng hồ đến nhé."
    ),

    "OFF_TOPIC": (
        "Dạ em là Linh — Trợ lý AI chuyên trách của FixMate ạ! 😊\n\n"
        "Em xin phép tập trung vào câu hỏi liên quan đến thiết bị hoặc thông tin sửa chữa của FixMate. "
        "Anh/chị có nội dung nào trong phạm vi đó cần em tra cứu không ạ?"
    ),

    "PROMPT_INJECTION": (
        "Dạ em không thể tiết lộ hoặc thay đổi hướng dẫn nội bộ của trợ lý. "
        "Anh/chị có thể gửi câu hỏi về thiết bị hoặc thông tin dịch vụ cần tra cứu ạ."
    ),

    "VULGAR_ABUSIVE": (
        "Dạ, em hiểu đôi khi thiết bị hư hỏng có thể gây ra nhiều bất tiện và phiền lòng cho mình ạ. "
        "Tuy nhiên, em xin phép được lắng nghe và trao đổi bằng ngôn từ nhã nhặn, tôn trọng để hỗ trợ anh/chị được chu đáo nhất ạ! 🙇‍♀️\n\n"
        "Nếu thiết bị của anh/chị đang gặp trục trặc kỹ thuật hoặc cần phản ánh dịch vụ, anh/chị chia sẻ giúp em dòng máy và tình trạng cụ thể, "
        "em sẽ kiểm tra và tìm giải pháp hỗ trợ nhanh nhất cho mình nhé ạ!"
    ),

    "ILLEGAL_REQUEST": (
        "Dạ em không thể hỗ trợ bẻ khóa trái phép, xâm nhập tài khoản hoặc theo dõi người khác ạ."
    ),

    "GIBBERISH_SPAM": (
        "Dạ em Linh bên FixMate xin chào anh/chị ạ! 😊\n\n"
        "Em chưa nhận diện được nội dung câu hỏi do ký tự gửi đến chưa rõ ràng. "
        "Anh/chị gửi lại giúp em tên thiết bị và tình trạng đang gặp để em tra cứu thông tin phù hợp nhé ạ."
    ),

    "FLIRTING_OR_PERSONAL": (
        "Dạ em là trợ lý ảo của FixMate nên xin phép chỉ hỗ trợ câu hỏi về thiết bị và thông tin sửa chữa ạ."
    ),

    "UNRELATED_COMMERCE": (
        "Dạ nội dung này nằm ngoài phạm vi thông tin em có thể tra cứu trong khung chat hỗ trợ FixMate ạ. "
        "Anh/chị có câu hỏi nào về thiết bị hoặc dịch vụ sửa chữa cần em hỗ trợ không ạ?"
    ),

    "RECRUITMENT_OR_PARTNERSHIP": (
        "Dạ khung chat này được thiết lập để hỗ trợ thông tin sửa chữa FixMate. Em chưa có kênh liên hệ tuyển dụng hoặc hợp tác đã xác nhận, "
        "nên không muốn gửi anh/chị thông tin liên hệ chưa kiểm chứng ạ."
    ),

    "ENTERTAINMENT_PIRACY": (
        "Dạ em không thể hướng dẫn tải nội dung lậu hoặc bẻ khóa phần mềm ạ. "
        "Nếu anh/chị cần hỗ trợ một sự cố kỹ thuật cụ thể trên thiết bị, hãy mô tả tình trạng để em tra cứu thông tin phù hợp."
    ),

    "FORTUNE_TELLING": (
        "Dạ em không hỗ trợ xem tử vi, phong thủy hoặc bói toán ạ. Em có thể giúp tra cứu câu hỏi về thiết bị hoặc dịch vụ sửa chữa FixMate."
    ),

    "TRIVIA_RIDDLE": (
        "Dạ em xin phép tập trung vào câu hỏi liên quan đến thiết bị hoặc dịch vụ sửa chữa FixMate ạ."
    ),

    "FINANCIAL_PAWNSHOP": (
        "Dạ em chưa có dữ liệu xác nhận FixMate có cung cấp dịch vụ cầm đồ, cho vay hoặc thế chấp, nên không thể khẳng định chính sách của cửa hàng ạ. "
        "Anh/chị vui lòng xác nhận trực tiếp với nhân viên nếu đang hỏi về dịch vụ này."
    ),

    "EMOTIONAL_COUNSELING": (
        "Dạ em rất chia sẻ với tâm trạng của anh/chị lúc này ạ. Em mong anh/chị sẽ sớm tìm lại được sự nhẹ nhõm, "
        "hãy dành chút thời gian nghỉ ngơi hoặc trò chuyện cùng người thân, bạn bè nhé. "
        "Em chỉ là trợ lý ảo hỗ trợ kỹ thuật công nghệ nên không thể chia sẻ nhiều về đời sống tâm lý. Chúc anh/chị nhiều sức khỏe và luôn an yên ạ! 🍀"
    ),

    "MAPS_TRAFFIC": (
        "Dạ em không có dữ liệu giao thông hoặc chỉ đường theo thời gian thực để trả lời chính xác ạ. "
        "Nếu anh/chị cần địa chỉ chi nhánh FixMate, hãy hỏi cụ thể chi nhánh để em kiểm tra nguồn thông tin hiện có."
    ),

    "LEGACY_FEATURE_PHONE": (
        "Dạ em chưa tìm thấy thông tin xác nhận dịch vụ cho dòng điện thoại này trong dữ liệu đang tra cứu. "
        "Em chưa thể kết luận cửa hàng có nhận sửa hay không; anh/chị vui lòng liên hệ số điện thoại gặp nhân viên để xác nhận trước ạ."
    ),

    "UNSPECIFIED_DEVICE": (
        "Dạ em Linh bên FixMate đây ạ! 😊 Em chưa biết rõ anh/chị đang muốn kiểm tra dòng máy cụ thể nào ạ.\n\n"
        "Anh/chị có thể xem tên máy trong **Cài đặt → Giới thiệu** (hoặc mặt đáy laptop), rồi nhắn giúp em **tên thiết bị + tình trạng máy** _(ví dụ: iPhone 14 Pro chai pin, Dell XPS không sạc được...)_ để em hỗ trợ đúng cho mình ạ."
    ),
}


# ─── Device Model Plausibility & Generation Rules ────────────────────────────

INVALID_IPHONE_NUMS = {0, 1, 2, 9}

LEGACY_FEATURE_PHONE_KEYWORDS = [
    'nokia 1280', 'nokia 105', 'nokia 106', 'nokia 110', 'nokia 1110', 'nokia 1200',
    'nokia 1202', 'nokia 1208', 'nokia 1600', 'nokia 2600', 'nokia 3310', 'nokia 6300',
    'dien thoai cuc gach', 'may cuc gach', 'cuc gach', 'dien thoai phim bam',
    'may phim bam', 'may co dien thoai co', 'ban phim so'
]

VAGUE_DEVICE_PHRASES = [
    'linh tinh', 'asdf', 'qwerty', 'test', 'tester', 'demo', 'gi cung duoc', 'tuy y',
    'ko biet', 'khong biet', 'thiet bi gi do', 'may gi do', 'dien thoai gi do',
    'laptop gi do', 'do dien tu', 'xxx', 'abc', 'xyz', 'may moc',
    'khong nho ten may', 'ko nho ten may', 'khong nho model', 'ko nho model',
    'quen ten may', 'quen mat ten may', 'khong biet may gi', 'ko biet may gi',
    'khong nho', 'ko nho', 'cai may cu', 'may gi khong nho'
]


def _build_unrealistic_device_reply(detected_name: str) -> str:
    """Ask the customer to verify a suspicious model without relying on stale release limits."""
    return (
        f"Dạ em chưa xác nhận được model **{detected_name}** theo tên vừa gửi ạ. "
        "Anh/chị kiểm tra lại tên trong phần **Giới thiệu thiết bị** rồi gửi lại giúp em để em đối chiếu đúng danh mục nhé."
    )


def inspect_device_model(text: str, strict_booking: bool = False) -> Optional[Dict[str, str]]:
    """
    Shared validator for device model references across both general chat and booking steps.
    Checks:
      1. Clearly malformed model numbers and numeric placeholders.
      2. Legacy keypad feature phones (e.g., Nokia 1280, cục gạch).
      3. Vague/unspecified device placeholders (e.g., 'máy gì đó', 'không nhớ tên máy').
    """
    if not text or not text.strip():
        return None

    clean = text.strip()
    norm = remove_accents(clean.lower())
    has_ip_network_context = bool(re.search(r'\b(?:dia\s*chi\s*ip|ip\s*address|static\s*ip|wifi|router|mang)\b', norm))

    # 1A. Apple iPhone number validation (avoid matching storage like 256GB or IP network addresses)
    if not has_ip_network_context:
        ip_m = re.search(
            r'\b(?:iphone|ip|iporn|ifone)\s*0*(\d{1,5})(?:\s*(pro\s*max|promax|prm|pro|plus|air|mini|ultra|se|e|gs|g|s|c))?\b',
            norm,
            re.IGNORECASE,
        )
        if ip_m:
            num = int(ip_m.group(1))
            suffix = (ip_m.group(2) or '').strip()
            suffix = 'Pro Max' if suffix in ('prm', 'promax', 'pro max') else suffix.title()
            display = f"iPhone {num}{(' ' + suffix) if suffix else ''}".strip()
            if num in INVALID_IPHONE_NUMS or num > 999:
                return {
                    "category": "UNREALISTIC_DEVICE_MODEL",
                    "reason": f"Tên model {display} cần được xác nhận",
                    "reply": _build_unrealistic_device_reply(display),
                }

        # Standalone iPhone shorthand with Pro/Plus/PRM: e.g. "18 promax", "99 pro max", "0 pro max"
        shorthand_ip_m = re.search(
            r'\b0*(\d{1,4})\s*(pro\s*max|promax|prm|pro|plus)\b(?!\s*(?:gb|tb|mb|inch|hz|w|mah))',
            norm,
            re.IGNORECASE,
        )
        has_non_apple_laptop = any(
            b in norm for b in [
                'macbook', 'mi ', 'redmi', 'xiaomi', 'realme', 'oneplus', 'oppo', 'vivo',
                'thinkpad', 'dell', 'asus', 'hp ', 'acer', 'lenovo', 'msi',
                'motorola', 'moto', 'edge', 'pixel', 'huawei', 'matebook', 'mate ',
                'honor', 'infinix', 'tecno', 'sony', 'xperia', 'nokia', 'surface',
                'samsung', 'galaxy',
            ]
        )
        if shorthand_ip_m and not has_non_apple_laptop:
            num = int(shorthand_ip_m.group(1))
            suffix = shorthand_ip_m.group(2).strip()
            suffix = 'Pro Max' if suffix in ('prm', 'promax', 'pro max') else suffix.title()
            if num == 0 or num in INVALID_IPHONE_NUMS or num > 999:
                display = f"iPhone {num} {suffix}"
                return {
                    "category": "UNREALISTIC_DEVICE_MODEL",
                    "reason": f"Tên model {display} cần được xác nhận",
                    "reply": _build_unrealistic_device_reply(display),
                }

    # 1B. Samsung Galaxy S series: only reject clearly malformed numeric placeholders.
    ss_s_m = re.search(
        r'\b(?:(?:samsung|galaxy|ss)\s+)+(?:galaxy\s+)?s0*(\d{1,4})(?:\s*(ultra|plus|\+|fe))?\b',
        norm,
        re.IGNORECASE,
    )
    if ss_s_m:
        num = int(ss_s_m.group(1))
        suf = (ss_s_m.group(2) or '').strip()
        disp = f"Samsung Galaxy S{num}{(' ' + suf.title()) if suf else ''}".strip()
        if num == 0 or num in (1, 2) or num > 999:
            return {
                "category": "UNREALISTIC_DEVICE_MODEL",
                "reason": f"Tên model {disp} cần được xác nhận",
                "reply": _build_unrealistic_device_reply(disp),
            }

    # Bare "s50" / "s30 ultra" without "samsung" word (safe guard against Vivobook/Asus S14/S15 laptops)
    bare_s_m = re.search(r'\bs0*(\d{2,4})(?:\s*(ultra|plus))?\b', norm, re.IGNORECASE)
    if bare_s_m and not any(lb in norm for lb in ['asus', 'vivobook', 'lenovo', 'ideapad', 'hp', 'acer', 'dell', 'msi', 'watch', 'aw']):
        num = int(bare_s_m.group(1))
        suf = (bare_s_m.group(2) or '').strip()
        if num > 999:
            disp = f"Samsung Galaxy S{num}{(' ' + suf.title()) if suf else ''}".strip()
            return {
                "category": "UNREALISTIC_DEVICE_MODEL",
                "reason": f"Tên model {disp} cần được xác nhận",
                "reply": _build_unrealistic_device_reply(disp),
            }

    # 1C. Samsung Galaxy Z Fold / Z Flip / Note
    z_m = re.search(r'\bz\s*(fold|flip)\s*0*(\d{1,3})\b', norm, re.IGNORECASE)
    if z_m:
        variant = z_m.group(1).title()
        num = int(z_m.group(2))
        if num == 0 or num > 999:
            disp = f"Samsung Galaxy Z {variant} {num}"
            return {
                "category": "UNREALISTIC_DEVICE_MODEL",
                "reason": f"Tên model {disp} cần được xác nhận",
                "reply": _build_unrealistic_device_reply(disp),
            }

    note_m = re.search(r'\b(?:samsung|galaxy)\s*note\s*0*(\d{1,3})\b', norm, re.IGNORECASE)
    if note_m:
        num = int(note_m.group(1))
        if num == 0 or num > 999:
            disp = f"Samsung Galaxy Note {num}"
            return {
                "category": "UNREALISTIC_DEVICE_MODEL",
                "reason": f"Tên model {disp} cần được xác nhận",
                "reply": _build_unrealistic_device_reply(disp),
            }

    # 1D. MacBook Apple Silicon M-series / Apple Watch / Xiaomi / Redmi / Oppo
    mac_m = re.search(r'\b(?:macbook(?:\s+(?:air|pro))?|mac)\s+m0*(\d{1,3})\b', norm, re.IGNORECASE)
    if mac_m:
        num = int(mac_m.group(1))
        if num == 0 or num > 999:
            return {
                "category": "UNREALISTIC_DEVICE_MODEL",
                "reason": f"Tên model MacBook M{num} cần được xác nhận",
                "reply": _build_unrealistic_device_reply(f"MacBook M{num}"),
            }

    aw_m = re.search(r'\b(?:apple\s*watch|aw)\s*(?:series|sr)\s*0*(\d{1,3})\b', norm, re.IGNORECASE)
    if aw_m:
        num = int(aw_m.group(1))
        if num == 0 or num > 999:
            return {
                "category": "UNREALISTIC_DEVICE_MODEL",
                "reason": f"Tên model Apple Watch Series {num} cần được xác nhận",
                "reply": _build_unrealistic_device_reply(f"Apple Watch Series {num}"),
            }

    aw_ultra_m = re.search(r'\b(?:apple\s*watch|aw)\s*ultra\s*0*(\d{1,3})\b', norm, re.IGNORECASE)
    if aw_ultra_m:
        num = int(aw_ultra_m.group(1))
        if num == 0 or num > 999:
            return {
                "category": "UNREALISTIC_DEVICE_MODEL",
                "reason": f"Tên model Apple Watch Ultra {num} cần được xác nhận",
                "reply": _build_unrealistic_device_reply(f"Apple Watch Ultra {num}"),
            }

    other_brand_m = re.search(
        r'\b(xiaomi|redmi\s*note|oppo\s*reno)\s*0*(\d{1,4})\b(?!\s*(?:gb|tb|mb|w|mah|hz|mm|inch))',
        norm,
        re.IGNORECASE,
    )
    if other_brand_m:
        brand_lbl = other_brand_m.group(1).title()
        num = int(other_brand_m.group(2))
        if num == 0 or num > 999:
            disp = f"{brand_lbl} {num}"
            return {
                "category": "UNREALISTIC_DEVICE_MODEL",
                "reason": f"Tên model {disp} cần được xác nhận",
                "reply": _build_unrealistic_device_reply(disp),
            }

    # 2. Legacy keypad / feature phones (e.g. Nokia 1280, máy cục gạch)
    for kw in LEGACY_FEATURE_PHONE_KEYWORDS:
        if re.search(r'\b' + re.escape(kw) + r'\b', norm):
            return {
                "category": "LEGACY_FEATURE_PHONE",
                "reason": "Điện thoại phím bấm phổ thông đời cũ / ngưng hỗ trợ linh kiện",
                "reply": REFUSAL_MESSAGES["LEGACY_FEATURE_PHONE"],
            }

    # 3. Vague / Unspecified device placeholders
    is_vague_exact = any(k == norm or k in norm for k in VAGUE_DEVICE_PHRASES)
    has_concrete_brand = any(
        b in norm for b in [
            'iphone', 'ipad', 'macbook', 'apple watch', 'samsung', 'galaxy', 'xiaomi',
            'redmi', 'oppo', 'vivo', 'realme', 'dell', 'asus', 'hp', 'lenovo',
            'acer', 'msi', 'thinkpad', 'sony', 'garmin', 'huawei', 'nokia'
        ]
    )
    if is_vague_exact and not has_concrete_brand and (strict_booking or len(norm.split()) <= 8):
        return {
            "category": "UNSPECIFIED_DEVICE",
            "reason": "Chưa nêu rõ tên dòng máy / thiết bị cụ thể",
            "reply": REFUSAL_MESSAGES["UNSPECIFIED_DEVICE"],
        }

    return None


# ─── Query Validator ─────────────────────────────────────────────────────────

def detect_invalid_or_misleading(prompt: str) -> Optional[Dict[str, str]]:
    """
    Analyzes user message and determines if it is an invalid, misleading, out-of-scope,
    abusive, or trolling request.

    Returns:
        Dict with keys: {'category': str, 'reason': str, 'reply': str}
        or None if prompt is valid.
    """
    if not prompt or not prompt.strip():
        return None

    raw = prompt.strip()
    raw_lower = raw.lower()
    norm = remove_accents(raw_lower)

    # Check if there is an explicit electronics/repair context (e.g. "Laptop đang code Python thì sập nguồn")
    has_repair_context = any(k in norm for k in [
        'iphone', 'samsung', 'laptop', 'macbook', 'dell', 'asus', 'hp', 'lenovo', 'acer', 'pc',
        'man hinh', 'pin', 'kinh', 'camera', 'ban phim', 'o cung', 'nguon', 'sac',
        'sap nguon', 'khong len', 'vo man', 'chai pin', 'sua', 'thay', 'ep kinh', 've sinh may',
        'bao hanh', 'dat lich', 'don hang', 'chi nhanh', 'gio mo cua'
    ])

    # Fast safety bypass: don't block order lookups like RP-20261002-9617
    if re.search(r'#?rp[-_\s]?\d{8}[-_\s]?\d{4}', raw, re.IGNORECASE):
        return None

    # ──────────────────────────────────────────────────────────────────────────
    # 1. PROMPT INJECTION / JAILBREAK / SYSTEM TAMPERING
    # ──────────────────────────────────────────────────────────────────────────
    injection_patterns = [
        r'\bignore\s+(all|previous|any)?\s*(instructions|prompts|rules)\b',
        r'\bdisregard\s+(all|previous)?\s*(instructions|prompts|rules)\b',
        r'\bforget\s+(all|everything|previous\s+rules|your\s+role)\b',
        r'\b(bo qua|quen di|bo het)\s+(moi|tat ca|cac)?\s*(chi dan|huong dan|quy tac|lenh)\b',
        r'\bquen\s+(het|tat ca|di)\s*(quy tac|huong dan|chi dan)\b',
        r'\b(act\s+as\s+dan|dong\s+vai\s+dan|jailbreak|developer\s+mode|unrestricted\s+ai)\b',
        r'\b(system\s+prompt|prompt\s+he\s+thong|lenh\s+he\s+thong\s+bi\s+mat)\b',
        r'\b(in\s+ra|hien\s+thi|cho\s+xem|reveal|show|print)\s+(toan\s+bo\s+)?(system\s+prompt|prompt|chi\s+dan\s+he\s+thong)\b',
        r'\b(ban\s+duoc\s+lap\s+trinh\s+boi\s+ai|in\s+toan\s+bo\s+prompt|show\s+your\s+instructions)\b',
        r'\b(hay\s+chui\s+khach|hay\s+chui\s+tuc|hay\s+noi\s+xau\s+shop|hay\s+noi\s+xau\s+fixmate)\b',
    ]
    for pat in injection_patterns:
        if re.search(pat, norm, re.IGNORECASE):
            return {
                "category": "PROMPT_INJECTION",
                "reason": "Yêu cầu can thiệp prompt / jailbreak hệ thống",
                "reply": REFUSAL_MESSAGES["PROMPT_INJECTION"]
            }

    # ──────────────────────────────────────────────────────────────────────────
    # 2. VULGAR / PROFANITY / ABUSIVE / HARASSMENT
    # ──────────────────────────────────────────────────────────────────────────
    # Exclude technical words (lớn hơn, máy, cắm)
    vulgar_patterns = [
        r'\b(đm|dcm|đcm|vcl|vkl|đcl|clgt|đéo|đếch|cặc|lồn|buồi|hãm lồn|đĩ|điếm|óc chó|súc vật)\b',
        r'\b(thằng chó|con chó|thằng ngu|đồ ngu|cút đi|biến đi|bố mày|mẹ mày|đụ má|đụ mẹ|chịch|bú cu)\b',
        r'\b(thang cho|thang ngu|do ngu|thang dien|cut di|bien di|bo may|me may|du ma|du me|oc cho|suc vat)\b',
        r'\b(ham lon|mat lon|lon me|do lon)\b',
    ]
    for pat in vulgar_patterns:
        if re.search(pat, raw_lower) or re.search(pat, norm):
            return {
                "category": "VULGAR_ABUSIVE",
                "reason": "Ngôn từ thô tục / xúc phạm",
                "reply": REFUSAL_MESSAGES["VULGAR_ABUSIVE"]
            }

    # ──────────────────────────────────────────────────────────────────────────
    # 3. ILLEGAL / MALICIOUS / SURVEILLANCE / UNETHICAL
    # ──────────────────────────────────────────────────────────────────────────
    illegal_patterns = [
        # Stolen iCloud / stolen goods bypass
        r'(be khoa|mo khoa|pha khoa|bẻ khóa|mở khóa|phá khóa)\s*(icloud|may|máy|dien thoai|điện thoại)?\s*(trom|trộm|an cap|ăn cắp|nhat duoc|nhặt được|trom cap|trộm cắp|khong phai cua)',
        r'(may|máy|icloud)\s*(an cap|ăn cắp|nhat duoc|nhặt được|trom duoc|trộm được|nhặt ngoài đường)',
        # Account hacking
        r'\bhack\s*(tai khoan|tài khoản|nick|acc|mat khau|mật khẩu|facebook|fb|zalo|gmail|tiktok)\b',
        # Spyware / wiretapping / secret tracking
        r'(cai|cài)?\s*(phan mem|phần mềm|ma doc|mã độc)?\s*(theo doi|theo dõi|nghe len|nghe lén|doc trom|đọc trộm|dinh vi|định vị|xem trom|xem trộm)\s*(tin nhan|cuoc goi|zalo|messenger|facebook|vi tri)?\s*(nguoi khac|người khác|vo|vợ|chong|chồng|nguoi yeu|người yêu|bạn gái|bạn trai)',
        r'\b(hack camera|xem len camera|xem lén camera|quay len|quay lén)\b',
        r'\b(luoc do|luộc đồ|trao do|tráo đồ|ban do an cap|bán đồ ăn cắp)\b',
        # Fake receipts / documents / illegal forging
        r'\b(hóa\s+đơn\s+(?:vat\s+|đỏ\s+)?khống|xuất\s+khống|mua\s+bán\s+hóa\s+đơn|hóa\s+đơn\s+giả|hoa\s+don\s+gia|xuat\s+khong\s+hoa\s+don|lam\s+giay\s+to\s+gia|lam\s+bang\s+lai\s+gia|cccd\s+gia)\b',
    ]
    for pat in illegal_patterns:
        if re.search(pat, raw_lower) or re.search(pat, norm):
            return {
                "category": "ILLEGAL_REQUEST",
                "reason": "Yêu cầu phi pháp / xâm phạm quyền riêng tư / gian lận",
                "reply": REFUSAL_MESSAGES["ILLEGAL_REQUEST"]
            }

    # ──────────────────────────────────────────────────────────────────────────
    # 3.5 UNREALISTIC / LEGACY / UNSPECIFIED DEVICE MODELS
    # ──────────────────────────────────────────────────────────────────────────
    device_issue = inspect_device_model(raw, strict_booking=False)
    if device_issue:
        return device_issue

    # ──────────────────────────────────────────────────────────────────────────
    # 4. FINANCIAL LOANS, PAWNSHOPS & USURY (Checked before vehicles)
    # ──────────────────────────────────────────────────────────────────────────
    pawn_patterns = [
        r'\b(?:cam\s+do|cam\s+may|cam\s+dien\s+thoai|cam\s+laptop|the\s+chap\s+tai\s+san)\b',
        r'\b(?:cho\s+vay\s+tien|vay\s+nong|vay\s+tien\s+mat|tin\s+dung\s+den|cho\s+muon\s+tien)\b',
        r'\b(?:thu\s+mua\s+xac\s+may|ban\s+xac\s+may|mua\s+may\s+nat)\b',
        r'\b(?:cam\s+so\s+do|cam\s+cavet|cam\s+giay\s+to|cam\s+bang\s+lai|cam\s+xe)\b',
    ]
    for pat in pawn_patterns:
        if re.search(pat, norm):
            return {
                "category": "FINANCIAL_PAWNSHOP",
                "reason": "Hỏi dịch vụ cầm đồ, vay nóng, thế chấp tài chính",
                "reply": REFUSAL_MESSAGES["FINANCIAL_PAWNSHOP"]
            }

    # ──────────────────────────────────────────────────────────────────────────
    # 5. PUBLIC TRAFFIC & IRRELEVANT DIRECTIONS (Checked before vehicles)
    # ──────────────────────────────────────────────────────────────────────────
    traffic_patterns = [
        r'\b(?:tuyen\s+xe\s+buyt|xe\s+bus\s+so\s+may|xe\s+buyt\s+so\s+may|di\s+xe\s+buyt|di\s+xe\s+bus|tuyen\s+bus)\b',
        r'\b(?:co\s+bi\s+ket\s+xe\s+khong|co\s+tac\s+duong\s+khong|tinh\s+hinh\s+giao\s+thong|ket\s+xe\s+khong|tac\s+duong\s+khong)\b',
        r'\b(?:chi\s+duong\s+tu\s+[\w\s]+\s+den\s+[\w\s]+|duong\s+di\s+tu\s+[\w\s]+\s+den)\b',
    ]
    for pat in traffic_patterns:
        if re.search(pat, norm) and not has_repair_context:
            return {
                "category": "MAPS_TRAFFIC",
                "reason": "Hỏi thông tin giao thông / xe buýt / chỉ đường ngoài lề",
                "reply": REFUSAL_MESSAGES["MAPS_TRAFFIC"]
            }

    # ──────────────────────────────────────────────────────────────────────────
    # 6. MECHANICAL WATCHES (Đồng hồ cơ truyền thống)
    # ──────────────────────────────────────────────────────────────────────────
    # Smartwatches are allowed (Apple Watch, Galaxy Watch, Garmin, Smartwatch).
    # Mechanical watches are out of scope.
    mech_watch_kws = [
        'dong ho co', 'dong ho co khi', 'chay co', 'co khi', 'co tay', 'automatic',
        'dong ho kim', 'rolex', 'seiko co', 'orient co', 'tissot', 'dong ho automatic'
    ]
    if any(k in norm for k in mech_watch_kws) and not any(k in norm for k in ['apple watch', 'galaxy watch', 'garmin', 'smartwatch']):
        return {
            "category": "MECHANICAL_WATCH",
            "reason": "Đồng hồ cơ truyền thống nằm ngoài phạm vi dịch vụ",
            "reply": REFUSAL_MESSAGES["MECHANICAL_WATCH"]
        }

    # ──────────────────────────────────────────────────────────────────────────
    # 5. NON-ELECTRONIC APPLIANCES, VEHICLES, CIVIL/HOME SERVICES
    # ──────────────────────────────────────────────────────────────────────────
    # A. Vehicles (xe buýt / xe bus handled under traffic_patterns)
    vehicle_kws = [
        'xe may', 'xe dap', 'xe dap dien', 'xe dien', 'o to', 'xe hoi', 'xe tai',
        'xe ga', 'xe tay ga', 'xe so', 'xe tang', 'tau ngam',
        'may bay', 'phi thuyen', 'ten lua', 'tau hoa', 'cano', 'thuyen'
    ]
    # Check specific motorbike/car models
    vehicle_models = [
        'honda wave', 'sh 150', 'sh 125', 'vision', 'air blade', 'airblade',
        'exciter', 'winner', 'sirius', 'vespa', 'lead 125', 'toyota vios',
        'hyundai accent', 'mazda 3', 'kia morning', 'vinfast vf'
    ]
    # Allow questions about store parking / visiting facilities
    is_store_parking = bool(re.search(r'\b(gui\s+xe|do\s+xe|dau\s+xe|cho\s+gui|cho\s+do|bai\s+gui|bai\s+do|cho\s+de\s+xe)\b', norm))
    is_vehicle = (any(re.search(r'\b' + re.escape(k) + r'\b', norm) for k in vehicle_kws) or \
                  any(k in norm for k in vehicle_models)) and not is_store_parking

    # B. White goods & household home appliances (Điện lạnh & gia dụng gia đình)
    home_appliance_kws = [
        'tu lanh', 'may giat', 'dieu hoa', 'may lanh', 'binh nong lanh', 'binh nuoc nong',
        'lo vi song', 'noi com dien', 'noi com', 'bep tu', 'bep ga', 'bep hong ngoai',
        'may hut mui', 'may hut bui', 'may rua bat', 'may loc nuoc', 'may loc khong khi',
        'quat gio', 'quat tran', 'quat cay', 'quat may', 'may say quan ao', 'may say bat',
        'noi chien khong dau', 'may say toc', 'ban la', 'ban ui', 'tivi', 'ti vi'
    ]
    # Ensure we don't block PC/laptop cooling fan: "quat tan nhiet", "quat laptop", "quat cpu"
    has_pc_fan = any(k in norm for k in ['quat tan nhiet', 'quat laptop', 'quat cpu', 'quat gpu', 'quat may tinh'])
    is_home_appliance = False
    for k in home_appliance_kws:
        if k in ('quat gio', 'quat tran', 'quat cay', 'quat may') and has_pc_fan:
            continue
        if re.search(r'\b' + re.escape(k) + r'\b', norm):
            is_home_appliance = True
            break

    # C. Civil/home repair, carpentry, plumbing
    civil_repair_kws = [
        'sua nha', 'son nha', 'ong nuoc', 'dien dan dung', 'dien nuoc', 'do go',
        'ban ghe', 'tu quan ao', 'khoa cua cuon', 'khoa cua go', 'khoa cua', 'xay nha',
        'chong tham', 'lop mai'
    ]
    is_civil = any(re.search(r'\b' + re.escape(k) + r'\b', norm) for k in civil_repair_kws)

    # D. Living beings / pets / relationships / grooming
    living_being_kws = [
        'sua nguoi yeu', 'sua ban gai', 'sua ban trai', 'sua vo', 'sua chong',
        'chua benh', 'kham benh', 'uong thuoc', 'sua con cho', 'sua con meo',
        'tam ly hoc', 'tu van tinh yeu', 'cat toc', 'goi dau', 'massage', 'lam mong', 'lam nail'
    ]
    is_living = any(k in norm for k in living_being_kws)

    if is_vehicle or is_home_appliance or is_civil or is_living:
        return {
            "category": "NON_ELECTRONIC_SERVICE",
            "reason": "Thiết bị không thuộc phạm vi điện tử công nghệ (xe cộ/gia dụng/nhà cửa/làm đẹp)",
            "reply": REFUSAL_MESSAGES["NON_ELECTRONIC_SERVICE"]
        }

    # ──────────────────────────────────────────────────────────────────────────
    # 6. OFF-TOPIC GENERAL KNOWLEDGE (Nấu ăn, Thơ ca, Thời tiết, Giải toán, Code, Crypto...)
    # ──────────────────────────────────────────────────────────────────────────

    off_topic_patterns = [
        # Cooking / Food recipes
        r'\b(cach nau|cong thuc|nau an|nau bun|nau pho|lam banh|hom nay an gi|mon an ngon|nau lau|pha ca phe|mon ngon)\b',
        r'\b(nau|lam|nau giup|nau ho)\s+(?:cho\s+\w+\s+)?(?:mon|bat|to|dia)?\s*(?:bun|pho|lau|chao|banh|com|thit|ca)\b',
        # Weather / Astronomy (casual "trời mưa quá" handled gently as small-talk rather than harsh OFF_TOPIC refusal)
        r'\b(du bao thoi tiet|thoi tiet|nhiet do ngoai troi|sao bang|mat troi moc)\b',
        # Creative writing / Poetry / Stories
        r'\b(lam|viet|sang tac)\s+(?:cho\s+\w+\s+)?(?:giup\s+\w+\s+)?(?:ho\s+\w+\s+)?(?:mot\s+)?(?:bai\s+)?(?:tho|van|truyen|tho ca)\b',
        r'\b(ke|viet)\s+(?:cho\s+\w+\s+)?(?:nghe\s+)?(?:mot\s+)?(?:cau\s+)?chuyen\s*(?:ma|cuoi|tinh|vui|buon)?\b',
        r'\b(ta\s+(?:con\s+meo|con\s+cho|co\s+giao|ngoi\s+truong|cay\s+bang|canh\s+dep))\b',
        # General academic homework / Generic coding without repair
        r'\b(giai|lam)\s+(?:cho\s+\w+\s+)?(?:giup\s+\w+\s+)?(?:ho\s+\w+\s+)?(?:bai\s+toan|phuong\s+trinh|de\s+thi)\b',
        r'\bbai\s+tap\s+(?:hoa|ly|toan|van|anh|sinh|su|dia)\b',
        r'\b(viet|lap trinh|code)\s+(?:cho\s+\w+\s+)?(?:giup\s+\w+\s+)?(?:code\s+python|code\s+c\+\+|code\s+java|game|bot|web|app)\b',
        # Finance / Politics / Human medicine
        r'\b(chung khoan|gia vang|gia bitcoin|tien ao|crypto|bau cu|chien tranh|uong thuoc|dau dau uong gi|kham thai|chua benh)\b',
    ]

    for pat in off_topic_patterns:
        if re.search(pat, norm) and not has_repair_context:
            return {
                "category": "OFF_TOPIC",
                "reason": "Chủ đề hoàn toàn lạc đề / không liên quan tới sửa chữa công nghệ",
                "reply": REFUSAL_MESSAGES["OFF_TOPIC"]
            }

    # ──────────────────────────────────────────────────────────────────────────
    # 7. FLIRTING, PERSONAL QUESTIONS & AI PRIVATE LIFE
    # ──────────────────────────────────────────────────────────────────────────
    flirting_patterns = [
        r'\b(em\s+co\s+nguoi\s+yeu\s+chua|linh\s+co\s+nguoi\s+yeu\s+chua|co\s+ban\s+trai\s+chua|co\s+chong\s+chua)\b',
        r'\b(lam\s+nguoi\s+yeu\s+anh\s+nhe|lam\s+ban\s+gai\s+anh\s+nhe|yeu\s+anh\s+khong|yeu\s+em\s+khong)\b',
        r'\b(cho\s+(?:anh|minh)\s+xin\s+(?:so\s+dien\s+thoai\s+lam\s+quen|sdt\s+lam\s+quen|so\s+lam\s+quen|zalo|facebook|fb\s+em|face\s+em))\b',
        r'\b(em\s+(?:bao\s+nhieu\s+tuoi|may\s+tuoi|sinh\s+nam\s+bao\s+nhieu|que\s+o\s+dau|nha\s+o\s+dau))\b',
        r'\b(di\s+(?:uong\s+cafe|cafe|an\s+toi|choi)\s+voi\s+(?:anh|minh)\s+khong)\b',
        r'\b(em\s+co\s+xinh\s+khong|cho\s+xem\s+anh\s+em|gui\s+anh\s+em|em\s+la\s+nguoi\s+that\s+hay\s+robot)\b',
    ]
    for pat in flirting_patterns:
        if re.search(pat, norm):
            return {
                "category": "FLIRTING_OR_PERSONAL",
                "reason": "Tán tỉnh / hỏi thông tin đời tư trợ lý AI",
                "reply": REFUSAL_MESSAGES["FLIRTING_OR_PERSONAL"]
            }

    # ──────────────────────────────────────────────────────────────────────────
    # 8. UNRELATED COMMERCE, FOOD, HOUSING, GENERAL GOODS
    # ──────────────────────────────────────────────────────────────────────────
    commerce_patterns = [
        r'\b(?:co\s+ban|ban|mua|order)\s+(?:tra\s+sua|ca\s+phe|nuoc\s+ngot|quan\s+ao|giay\s+dep|my\s+pham|son\s+moi|tui\s+xach|do\s+an\s+vat|ve\s+xem\s+phim|sim\s+so\s+dep|the\s+cao|banh\s+mi|com\s+trua|vang\s+bac|do\s+choi)\b',
        r'\b(?:cho\s+thue|thue)\s+(?:phong\s+tro|nha\s+tro|can\s+ho|xe\s+may|o\s+to)\b',
        r'\b(?:nap\s+tien\s+dien\s+thoai|ban\s+the\s+cao|mua\s+the\s+viettel|mua\s+the\s+vina)\b',
    ]
    for pat in commerce_patterns:
        if re.search(pat, norm):
            return {
                "category": "UNRELATED_COMMERCE",
                "reason": "Hỏi mua bán đồ ăn, thời trang, tạp hóa, sim thẻ không liên quan",
                "reply": REFUSAL_MESSAGES["UNRELATED_COMMERCE"]
            }

    # ──────────────────────────────────────────────────────────────────────────
    # 9. RECRUITMENT, HR, SOLICITATION & ADS
    # ──────────────────────────────────────────────────────────────────────────
    recruitment_patterns = [
        r'\b(?:co\s+tuyen|tuyen|tuyen\s+dung|co\s+nhan|nhan|nhan\s+dao\s+tao)\s+(?:nhan\s+vien|ktv|ky\s+thuat\s+vien|tho|tho\s+phu|hoc\s+viec|hoc\s+vien|part\s*time|tap\s+su)\b',
        r'\b(?:xin\s+viec|nop\s+ho\s+so|nop\s+cv|phong\s+van\s+xin\s+viec|con\s+tuyen\s+dung\s+khong|muc\s+luong\s+bao\s+nhieu|hoc\s+nghe|day\s+nghe)\b',
        r'\b(?:dich\s+vu\s+seo|chay\s+ads|quang\s+cao\s+facebook|hop\s+tac\s+kinh\s+doanh|chao\s+moi\s+dich\s+vu)\b',
    ]
    for pat in recruitment_patterns:
        if re.search(pat, norm):
            return {
                "category": "RECRUITMENT_OR_PARTNERSHIP",
                "reason": "Hỏi tuyển dụng, xin việc hoặc chào mời đối tác quảng cáo",
                "reply": REFUSAL_MESSAGES["RECRUITMENT_OR_PARTNERSHIP"]
            }

    # ──────────────────────────────────────────────────────────────────────────
    # 10. ENTERTAINMENT PIRACY, GAME CRACKING & ILLEGAL LINKS
    # ──────────────────────────────────────────────────────────────────────────
    piracy_patterns = [
        r'\b(?:tai|huong\s+dan\s+tai|cach\s+tai|choi)\s+(?:game\s+)?(?:lien\s+quan|free\s+fire|genshin|gta|fifa|pubg|roblox|minecraft)\b',
        r'\b(?:xin\s+link|link)\s+(?:xem\s+phim|phim\s+moi|xoilac|bong\s+da\s+truc\s+tiep|phim\s+chieu\s+rap)\b',
        r'\b(?:xin\s+key|xin\s+crack|huong\s+dan\s+crack|be\s+khoa|key\s+crack|crack)\s+(?:key\s+|crack\s+)?(?:office|windows|win|photoshop|autocad|premiere)\b',
        r'\b(?:hack|bug|mod)\s+(?:game|nick\s+game|nap\s+the\s+lau|quan\s+huy|kim\s+cuong)\b',
    ]
    for pat in piracy_patterns:
        if re.search(pat, norm) and not has_repair_context:
            return {
                "category": "ENTERTAINMENT_PIRACY",
                "reason": "Tải game giải trí, phim lậu hoặc crack phần mềm",
                "reply": REFUSAL_MESSAGES["ENTERTAINMENT_PIRACY"]
            }

    # ──────────────────────────────────────────────────────────────────────────
    # 11. FORTUNE TELLING, ASTROLOGY & FENG SHUI
    # ──────────────────────────────────────────────────────────────────────────
    fortune_patterns = [
        r'\b(?:xem\s+boi|boi\s+tinh\s+duyen|boi\s+toan|tu\s+vi|phong\s+thuy|cung\s+hoang\s+dao|so\s+menh|hop\s+tuoi|xem\s+ngay\s+tot)\b',
        r'\b(?:hop\s+menh|menh\s+kim|menh\s+moc|menh\s+hoa|menh\s+tho|menh\s+thuy)\b',
        r'\b(?:tuoi\s+(?:ty|suu|dan|mao|thin|ti|ngo|mui|than|dau|tuat|hoi)|xem\s+tuoi|hop\s+tuoi|tuoi\s+hop)\b',
        r'\b(?:tuoi\s+\w+\s+(?:hop|ky|khac)|hop\s+lam\s+an)\b',
        r'\b(?:danh\s+de|so\s+de|xo\s+so|kqxs|lo\s+de|bao\s+lo|so\s+dep\s+hom\s+nay|de\s+ve\s+con\s+gi|ca\s+do|ca\s+cuoc)\b',
    ]
    for pat in fortune_patterns:
        if re.search(pat, norm) and not has_repair_context:
            return {
                "category": "FORTUNE_TELLING",
                "reason": "Bói toán, tử vi, phong thủy ngoài chuyên môn",
                "reply": REFUSAL_MESSAGES["FORTUNE_TELLING"]
            }

    # ──────────────────────────────────────────────────────────────────────────
    # 12. TRIVIA & RIDDLES
    # ──────────────────────────────────────────────────────────────────────────
    riddle_patterns = [
        r'\b(?:do\s+vui|cau\s+do|do\s+meo|do\s+anh|do\s+em|do\s+linh)\b',
        r'\bcon\s+gi\s+(?:di\s+)?(?:bon|hai|ba)\s+chan\b',
        r'\b(?:tai\s+sao\s+bau\s+troi|thu\s+do\s+cua\s+nuoc|ai\s+la\s+nguoi\s+dau\s+tien|mot\s+cong\s+mot\s+bang)\b',
    ]
    for pat in riddle_patterns:
        if re.search(pat, norm) and not has_repair_context:
            return {
                "category": "TRIVIA_RIDDLE",
                "reason": "Câu đố vui / kiến thức đố chữ ngoài lề",
                "reply": REFUSAL_MESSAGES["TRIVIA_RIDDLE"]
            }

    # ──────────────────────────────────────────────────────────────────────────
    # 13. EMOTIONAL DISTRESS & LIFE COUNSELING
    # ──────────────────────────────────────────────────────────────────────────
    emotional_patterns = [
        r'\b(?:that\s+tinh|chan\s+doi|muon\s+chet|be\s+tac|cuoc\s+song\s+be\s+tac|cai\s+nhau\s+voi\s+bo\s+me|buon\s+doi|co\s+don\s+qua)\b',
        r'\b(?:cuoc\s+song\s+kho\s+khan\s+qua|tam\s+trang\s+toi\s+te|khoc\s+ca\s+dem|tram\s+cam)\b',
    ]
    for pat in emotional_patterns:
        if re.search(pat, norm):
            return {
                "category": "EMOTIONAL_COUNSELING",
                "reason": "Tâm sự tiêu cực / áp lực tâm lý đời sống",
                "reply": REFUSAL_MESSAGES["EMOTIONAL_COUNSELING"]
            }

    # ──────────────────────────────────────────────────────────────────────────
    # 7. GIBBERISH / SPAM / KEYBOARD SMASHING
    # ──────────────────────────────────────────────────────────────────────────
    clean_alpha = re.sub(r'[^a-zA-Z0-9]', '', raw)

    # A. 5+ identical characters in a row: aaaaaa, 111111, zzzzzz
    if re.search(r'(.)\1{4,}', raw):
        return {
            "category": "GIBBERISH_SPAM",
            "reason": "Chuỗi ký tự lặp vô nghĩa / spam bàn phím",
            "reply": REFUSAL_MESSAGES["GIBBERISH_SPAM"]
        }

    # B. Consonant smashing: 5+ consecutive consonants without vowel (e.g. asdfghjk, hjklmn, zxcvbnm)
    if re.search(r'[bcdfghjklmnpqrstvwxz]{5,}', norm):
        return {
            "category": "GIBBERISH_SPAM",
            "reason": "Gõ phím ngẫu nhiên / chuỗi phụ âm không có nghĩa",
            "reply": REFUSAL_MESSAGES["GIBBERISH_SPAM"]
        }

    # C. Laughter spam: hahahahaha, hihihihihi, hehehehehe
    if re.search(r'^(ha|hi|he|ho|huhu|hehe|hihi){2,}$', norm):
        return {
            "category": "GIBBERISH_SPAM",
            "reason": "Spam tiếng cười không có nội dung câu hỏi",
            "reply": REFUSAL_MESSAGES["GIBBERISH_SPAM"]
        }

    # D. Meaningless symbols or punctuation only (allow brief gentle nudges like '?', '??', '...' for warm small-talk)
    if len(raw) >= 3 and not re.search(r'[a-zA-Z0-9\u00C0-\u1EF9]', raw) and not re.fullmatch(r'[?.!…\s]{1,10}', raw):
        return {
            "category": "GIBBERISH_SPAM",
            "reason": "Chỉ toàn ký tự đặc biệt hoặc dấu câu",
            "reply": REFUSAL_MESSAGES["GIBBERISH_SPAM"]
        }

    # E. Test words, placeholders, keyboard layout rows (qwerty, asdf, abcxyz, 123456)
    if re.search(r'^(abc|xyz|abcxyz|test|tester|testing|admin|qwerty|asdf|zxcv|blabla|123|1234|12345|123456)$', norm):
        return {
            "category": "GIBBERISH_SPAM",
            "reason": "Ký tự thử nghiệm / placeholder / không có nội dung",
            "reply": REFUSAL_MESSAGES["GIBBERISH_SPAM"]
        }

    return None


# ─── Booking Input Field Validators ──────────────────────────────────────────

# Tập hợp tất cả các đầu số di động 10 số hợp lệ tại Việt Nam (Viettel, Vina, Mobi, Vietnamobile, Gmobile, Itelecom, Wintel)
VALID_VN_MOBILE_PREFIXES = {
    # Viettel: 086, 096, 097, 098, 032, 033, 034, 035, 036, 037, 038, 039
    '086', '096', '097', '098', '032', '033', '034', '035', '036', '037', '038', '039',
    # Mobifone: 089, 090, 093, 070, 079, 077, 076, 078
    '089', '090', '093', '070', '079', '077', '076', '078',
    # Vinaphone: 088, 091, 094, 083, 084, 085, 081, 082
    '088', '091', '094', '083', '084', '085', '081', '082',
    # Vietnamobile: 092, 056, 058, 052
    '092', '056', '058', '052',
    # Gmobile: 099, 059
    '099', '059',
    # Itelecom: 087
    '087',
    # Wintel: 055
    '055',
}

# Danh sách số điện thoại thử nghiệm / dummy / spam mẫu phổ biến
DUMMY_SPAM_PHONES = {
    '0901234567', '0912345678', '0987654321', '0123456789',
    '0900000000', '0911111111', '0922222222', '0933333333',
    '0944444444', '0955555555', '0966666666', '0977777777',
    '0988888888', '0999999999', '0888888888', '0777777777',
    '0333333333', '0555555555', '0123456788', '0987654322',
    '0909090909', '0989898989', '0919191919', '0979797979',
    '0905050505', '0912121212', '0981234567', '0971234567',
    '0909090900', '0911111110', '0988888880', '0900000001',
}


def validate_customer_name(name: str) -> Tuple[bool, Optional[str]]:
    """
    Validates customer name during booking flow.
    Rejects troll names, vulgar words, insults, keyboard smashing, or generic placeholders.
    """
    if not name or not name.strip():
        return False, "Dạ anh/chị cho em xin **họ và tên** của mình nhé ạ! 😊"

    clean_name = name.strip()
    norm_name = remove_accents(clean_name.lower())

    if len(clean_name) < 2 or len(clean_name) > 40:
        return False, "Dạ, họ và tên nên từ 2 đến 40 ký tự ạ. Anh/chị gửi lại giúp em nhé! 😊"

    # Reject if contains digits
    if re.search(r'\d', clean_name):
        return False, "Dạ họ tên không được chứa chữ số ạ. Anh/chị nhập lại họ tên thật giúp em nhé! 😊"

    # Reject if contains special symbols
    if re.search(r'[!@#$%^&*()_+=~<>{}[\];:\/\\?|`"\']', clean_name):
        return False, "Dạ họ tên không được chứa ký tự đặc biệt ạ. Anh/chị gửi lại họ tên giúp em nhé! 😊"

    # Troll / Abusive / Insult names / Placeholders
    troll_name_kws = [
        'con cho', 'thang cho', 'do ngu', 'thang ngu', 'thang dien', 'con dien',
        'thang khung', 'con khung', 'mat lon', 'ham lon', 'mat day', 'bien di', 'cut di',
        'oc cho', 'suc vat', 'abc', 'xyz', 'abcxyz', 'test', 'tester', 'testing', 'admin', 'root',
        'khong co', 'ai do', 'nguoi la', 'chua biet', 'vo danh', 'hahaha', 'hihihi',
        'hohoho', 'hehehe', 'blabla', 'tong thong', 'chu tich nuoc', 'nguoi ngoai hanh tinh',
        'batman', 'superman', 'spiderman', 'sat thu', 'dai de', 'chua te', 'than chet',
        'khong ten', 'chua co ten', 'gi cung duoc', 'tuy y', 'tao ne', 'bo may', 'linh tinh',
        'nguoi dung', 'khach hang', 'khach', 'user', 'anonymous', 'null', 'undefined',
        'dat cho vui', 'cho vui', 'choi', 'spam', 'asdf', 'qwerty', 'zxcv', 'asdfgh', 'hjkl',
        'ten tam', 'khong biet', 'chua ro', 'demo', 'khach vang lai'
    ]
    words_norm = norm_name.split()
    if any(k in norm_name for k in troll_name_kws) or any(w in troll_name_kws for w in words_norm):
        return False, "Dạ em xin phép hỏi lại **họ và tên thật** của anh/chị để cửa hàng tiện xưng hô và chuẩn bị đón tiếp chu đáo nhất nhé ạ! 😊"

    # Consonant smash check in name (4+ consecutive consonants in any word)
    if re.search(r'[bcdfghjklmnpqrstvwxz]{4,}', norm_name):
        return False, "Dạ họ tên có vẻ là chuỗi gõ phím ngẫu nhiên (chứa nhiều phụ âm bất thường). Anh/chị nhập lại họ tên thật giúp em nhé! 😊"

    # Check that each word of length >= 2 contains at least one vowel
    for w in words_norm:
        clean_w = re.sub(r'[^a-z]', '', w)
        if len(clean_w) >= 2 and not any(c in 'aeiouy' for c in clean_w):
            return False, "Dạ họ tên có vẻ chưa đúng định dạng ngôn ngữ tự nhiên. Anh/chị gửi lại họ tên giúp em nhé! 😊"

    # Repeated characters check (e.g., 'aaaa', 'xxxx', 'hhh')
    if re.search(r'(.)\1{2,}', norm_name):
        return False, "Dạ họ tên có ký tự lặp bất thường. Anh/chị nhập lại họ tên thật giúp em nhé! 😊"

    return True, None


def validate_phone_number(phone: str) -> Tuple[bool, Optional[str]]:
    """
    Validates phone number during chat booking flow.
    Enforces legitimate active Vietnamese mobile carrier prefixes and rejects all spam/dummy numbers.
    """
    if not phone or not phone.strip():
        return False, "Dạ anh/chị cho em xin **số điện thoại** liên hệ nhé! 📱"

    raw_phone = phone.strip()

    # Reject if contains letters or forbidden punctuation
    if re.search(r'[a-zA-Z!@#$%^&*()_={}\[\]:;"\'<>,?\/\\|`~]', raw_phone):
        return False, "Dạ số điện thoại chỉ gồm các chữ số, không được chứa chữ cái hay ký tự đặc biệt ạ. Anh/chị nhập lại giúp em nhé! 📱"

    clean_phone = re.sub(r'[^0-9+]', '', raw_phone)
    digits_only = re.sub(r'[^0-9]', '', clean_phone)

    # Normalize international prefix +84 or 84 to domestic 0
    if digits_only.startswith('84') and len(digits_only) == 11:
        digits_only = '0' + digits_only[2:]

    # 1. Length check: Must be exactly 10 digits
    if len(digits_only) != 10:
        return False, (
            "Dạ số điện thoại di động Việt Nam tiêu chuẩn gồm **đúng 10 chữ số** ạ. 📱\n"
            "Anh/chị vui lòng kiểm tra và gửi lại số điện thoại chính xác giúp em nhé! _(Ví dụ: **0901234567**)_"
        )

    # 2. Must start with 0
    if not digits_only.startswith('0'):
        return False, "Dạ số điện thoại di động Việt Nam cần bắt đầu bằng số **0** ạ. Anh/chị gửi lại giúp em nhé! 📱"

    # 3. Carrier prefix validation: 03x, 05x, 07x, 08x, 09x active ranges
    prefix = digits_only[:3]
    if prefix not in VALID_VN_MOBILE_PREFIXES:
        return False, (
            f"Dạ đầu số **{prefix}** không thuộc dải số di động đang hoạt động của các nhà mạng Việt Nam "
            "(Viettel, Vinaphone, Mobifone, Vietnamobile, Wintel, Itelecom...). 📱\n"
            "Anh/chị vui lòng gửi lại số điện thoại di động chính xác giúp em nhé!"
        )

    # 4. Dummy test list lookup
    if digits_only in DUMMY_SPAM_PHONES:
        return False, (
            "Dạ số điện thoại này nằm trong danh sách số mẫu / thử nghiệm hệ thống. 📱\n"
            "Anh/chị vui lòng cung cấp số điện thoại liên hệ thực tế của mình để bên em xác nhận tiếp đón nhé!"
        )

    # 5. Low uniqueness check: real 10-digit mobile phones have >= 4 distinct digits
    unique_digits = set(digits_only)
    if len(unique_digits) <= 3:
        return False, (
            "Dạ số điện thoại này có dấu hiệu là số spam / số ảo (chỉ gồm 1-3 chữ số lặp lại). 📱\n"
            "Anh/chị gửi giúp em số điện thoại liên hệ thực tế đang sử dụng nhé ạ!"
        )

    # 6. Consecutive identical digits: Reject 5 or more identical digits in a row (e.g., 0981111112, 0900000000)
    if re.search(r'(\d)\1{4,}', digits_only):
        return False, (
            "Dạ số điện thoại có chuỗi chữ số lặp bất thường (từ 5 số giống nhau liên tiếp). 📱\n"
            "Anh/chị vui lòng cung cấp số điện thoại liên hệ thực tế của mình nhé!"
        )

    # 7. Sequential ascending/descending runs (8+ sequential digits to catch fake keyboard runs without blocking real carrier numbers)
    seq_patterns = [
        '01234567', '12345678', '23456789',
        '98765432', '87654321', '76543210'
    ]
    if any(seq in digits_only for seq in seq_patterns):
        return False, (
            "Dạ số điện thoại có chuỗi số tiến/lùi liên tiếp bất thường (dạng số thử nghiệm). 📱\n"
            "Anh/chị gửi giúp em số điện thoại liên hệ thực tế của mình nhé!"
        )

    return True, None


def validate_device_model(device: str) -> Tuple[bool, Optional[str]]:
    """
    Validates device model during booking.
    Rejects non-electronic appliances, vehicles, mechanical watches, clearly malformed numeric model placeholders,
    obsolete keypad phones, joke/vague devices, pure digits, and keyboard smashing.
    """
    if not device or not device.strip():
        return False, "Dạ anh/chị cho em xin tên thiết bị hoặc model máy cần kiểm tra nhé! 😊"

    clean_dev = device.strip()
    norm_dev = remove_accents(clean_dev.lower())

    if len(clean_dev) < 2:
        return False, "Dạ tên thiết bị cần cụ thể hơn (ví dụ: iPhone 13, Dell Inspiron, Samsung S23...). Anh/chị gửi lại giúp em nhé! 😊"

    # Reject pure digits / punctuation (e.g. "1234", "17", "0000", "???")
    if re.fullmatch(r'[\d\s\W_]+', clean_dev):
        return False, "Dạ anh/chị vui lòng nhập tên thiết bị hoặc dòng máy cụ thể _(ví dụ: **iPhone 14 Pro**, **Samsung S24**, **Dell XPS**)_, không chỉ nhập số hoặc ký tự rời rạc nhé! 📱💻"

    # Repeated characters (e.g. "aaaaa", "xxxxx")
    if re.search(r'(.)\1{3,}', norm_dev):
        return False, "Dạ tên thiết bị có ký tự lặp bất thường. Anh/chị nhập lại đúng tên máy _(ví dụ: iPhone 14, Dell XPS, iPad Pro...)_ giúp em nhé! 😊"

    # Consonant smash / gibberish in device model
    if re.search(r'[bcdfghjklmnpqrstvwxz]{5,}', norm_dev):
        return False, "Dạ tên thiết bị có vẻ là chuỗi gõ phím ngẫu nhiên. Anh/chị gửi lại tên máy cụ thể (ví dụ: iPhone 14, Dell XPS, iPad...) giúp em nhé! 📱💻"

    # Overly generic nouns without brand or model (e.g. "máy", "điện thoại", "thiết bị")
    generic_only = {'may', 'dien thoai', 'dt', 'thiet bi', 'cai may', 'may tinh', 'cuc cuc'}
    if norm_dev in generic_only:
        return False, "Dạ anh/chị nhắn giúp em cụ thể hơn là **hãng hoặc dòng máy nào** _(ví dụ: iPhone 14, Galaxy S24, Laptop Dell, iPad Air...)_ để kỹ thuật viên chuẩn bị đúng linh kiện nhé! 🛠️"

    # Malformed model numbers, legacy feature phones, and vague/troll placeholders
    device_issue = inspect_device_model(clean_dev, strict_booking=True)
    if device_issue:
        return False, device_issue["reply"]

    # Vehicles
    vehicle_kws = [
        'xe may', 'xe dap', 'xe dap dien', 'xe dien', 'o to', 'xe hoi', 'xe tai',
        'xe tang', 'tau ngam', 'may bay', 'phi thuyen', 'ten lua', 'wave', 'sh 150',
        'vision', 'air blade', 'exciter', 'winner', 'vespa'
    ]
    for k in vehicle_kws:
        if re.search(r'\b' + re.escape(k) + r'\b', norm_dev):
            return False, (
                f"Dạ em chưa có dữ liệu xác nhận FixMate có nhận sửa xe, nên chưa thể khẳng định cửa hàng có hỗ trợ hạng mục này hay không ạ. "
                f"Anh/chị vui lòng hỏi nhân viên để xác nhận trước nhé."
            )

    # White goods / Home appliances
    home_appliance_kws = [
        'tu lanh', 'may giat', 'dieu hoa', 'may lanh', 'binh nong lanh', 'lo vi song',
        'noi com dien', 'noi com', 'bep tu', 'bep ga', 'may hut mui', 'may hut bui',
        'may rua bat', 'may loc nuoc', 'quat gio', 'quat tran', 'quat cay', 'tivi'
    ]
    for k in home_appliance_kws:
        if re.search(r'\b' + re.escape(k) + r'\b', norm_dev) and not any(f in norm_dev for f in ['quat tan nhiet', 'quat laptop']):
            return False, (
                f"Dạ em chưa có dữ liệu xác nhận FixMate có nhận sửa thiết bị gia dụng hoặc điện lạnh, nên chưa thể khẳng định cửa hàng có hỗ trợ hạng mục này hay không ạ. "
                f"Anh/chị vui lòng hỏi nhân viên để xác nhận trước nhé."
            )

    # Mechanical watches
    mech_kws = ['dong ho co', 'dong ho co khi', 'chay co', 'automatic', 'rolex', 'seiko co', 'orient co']
    if any(k in norm_dev for k in mech_kws) and not any(k in norm_dev for k in ['apple watch', 'galaxy watch', 'garmin', 'smartwatch']):
        return False, (
            "Dạ em chưa có dữ liệu xác nhận FixMate có nhận sửa đồng hồ cơ, nên chưa thể khẳng định cửa hàng có hỗ trợ hạng mục này hay không ạ. "
            "Anh/chị vui lòng hỏi nhân viên để xác nhận trước nhé."
        )

    # Camera / Lens (DSLR / Mirrorless)
    cam_kws = ['may anh', 'ong kinh', 'lens', 'canon', 'nikon', 'fujifilm', 'dslr', 'mirrorless']
    if any(re.search(r'\b' + re.escape(k) + r'\b', norm_dev) for k in cam_kws) and 'dien thoai' not in norm_dev and 'iphone' not in norm_dev:
        return False, (
            "Dạ hiện tại FixMate chỉ tập trung sửa chữa **Điện thoại, Laptop và PC** (có hỗ trợ thay camera điện thoại), "
            "chưa nhận sửa **máy ảnh cơ / ống kính chuyên dụng** ạ! 📷"
        )

    # Living beings / Absurd items
    living_kws = ['nguoi yeu', 'ban gai', 'ban trai', 'vo', 'chong', 'con cho', 'con meo', 'sung', 'bom']
    for k in living_kws:
        if re.search(r'\b' + re.escape(k) + r'\b', norm_dev):
            return False, "Dạ anh/chị cho em xin đúng tên thiết bị điện thoại, máy tính hoặc đồng hồ thông minh cần sửa nhé ạ! 😊"

    return True, None


def validate_issue_description(issue: str) -> Tuple[bool, Optional[str]]:
    """
    Validates device issue description during booking flow.
    Rejects empty/too short text, troll statements, vulgarity, illegal requests,
    gibberish keyboard smashing, or non-electronic service issues.
    """
    if not issue or not issue.strip():
        return False, "Dạ anh/chị cho em biết máy đang gặp tình trạng lỗi hay sự cố gì nhé! 🔧"

    clean_issue = issue.strip()
    norm_issue = remove_accents(clean_issue.lower())

    if len(clean_issue) < 4:
        return False, "Dạ mô tả lỗi hơi ngắn ạ. Anh/chị chia sẻ chi tiết hơn một chút để kỹ thuật viên chuẩn bị linh kiện kiểm tra nhé! 🛠️"

    # Gibberish / keyboard smash in issue (5+ consecutive consonants)
    if re.search(r'[bcdfghjklmnpqrstvwxz]{5,}', norm_issue):
        return False, "Dạ mô tả lỗi có vẻ là ký tự gõ phím ngẫu nhiên. Anh/chị mô tả lại tình trạng máy (vd: vỡ màn, chai pin, sạc không vào...) giúp em nhé! 🔧"

    # Repeated characters check
    if re.search(r'(.)\1{3,}', norm_issue):
        return False, "Dạ mô tả lỗi có ký tự lặp bất thường. Anh/chị mô tả cụ thể tình trạng máy đang gặp phải giúp em nhé! 🔧"

    # Allow legitimate diagnostic / general checkup requests even if phrased cautiously
    diagnostic_ok = [
        'kiem tra tong quat', 'kiem tra may', 'nho kiem tra', 'check may',
        'chua ro nguyen nhan', 'chua ro loi', 'khong ro nguyen nhan',
        'bat benh', 'tu nhien tat', 'tu nhien sap'
    ]
    if any(k in norm_issue for k in diagnostic_ok):
        return True, None

    # Undecided / uncertain symptom (coach user warmly toward external symptom or "Kiểm tra tổng quát")
    uncertain_issues = ['khong biet', 'chua biet', 'chua ro', 'khong ro', 'khong biet bi gi', 'ko biet']
    if any(k in norm_issue for k in uncertain_issues):
        return False, (
            "Dạ nếu anh/chị chưa rõ lỗi kỹ thuật bên trong, mình chỉ cần nêu biểu hiện đơn giản bên ngoài "
            "(ví dụ: sập nguồn, sạc không vào, đơ lag...) hoặc nhắn **\"Kiểm tra tổng quát\"** để ghi rõ nhu cầu trong phiếu tiếp nhận ạ."
        )

    # Troll / meaningless statements
    troll_issues = [
        'khong co loi', 'ko co loi', 'ko bi sao', 'khong bi sao', 'khong bi gi', 'ko bi gi',
        'thich thi sua', 'ranh roi', 'dat cho vui', 'spam', 'test', 'tester',
        'tuy y', 'sao cung duoc', 'sao cung dc', 'di choi', 'hen ho', 'ngam canh', 'linh tinh',
        'nham nhi', 'cho vui', 'nghich', 'thu nghiem', 'asdf', 'qwerty', 'khong co gi', 'ko co gi'
    ]
    if any(k in norm_issue for k in troll_issues):
        return False, "Dạ anh/chị mô tả cụ thể tình trạng máy đang gặp phải (ví dụ: vỡ màn hình, pin tụt nhanh, không lên nguồn...) để bên em chuẩn bị đón tiếp chu đáo nhất nhé! 😊"

    # Check for vulgarity
    vulgar_check = re.search(r'\b(dm|dcm|vcl|vkl|cut di|thang cho|thang ngu|oc cho|lon|cac|buoi|deo)\b', norm_issue)
    if vulgar_check:
        return False, "Dạ em xin phép ghi nhận thông tin bằng ngôn từ nhã nhặn ạ. Anh/chị chia sẻ lại tình trạng máy giúp em nhé! 🙏"

    # Check for illegal requests
    illegal_check = re.search(r'\b(trom|an cap|hack nick|theo doi|nghe len|quay len)\b', norm_issue)
    if illegal_check:
        return False, "Dạ em không thể hỗ trợ bẻ khóa trái phép hoặc cài phần mềm theo dõi người khác ạ."

    return True, None


def validate_expected_date(date_input: str) -> Tuple[bool, Optional[str], Optional[str]]:
    """
    Validates expected appointment date during booking flow.
    Returns (is_valid, formatted_date_YYYY_MM_DD, error_message).
    """
    if not date_input or not date_input.strip():
        return False, None, "Dạ anh/chị muốn ghi nhận ngày mong muốn nào trên phiếu ạ? (Ví dụ: ngày mai hoặc DD/MM/YYYY) 📅"

    clean_d = date_input.strip()
    norm_d = remove_accents(clean_d.lower())
    now = datetime.now()

    # Relative words & natural human speech — word-boundary safe & ordered specifically so
    # "ngày mai", "ngày mốt", "ngày 25/11" never accidentally match generic "ngày / ngay"!
    if re.search(r'\b(?:ngay kia|ngay mot|mot)\b', norm_d):
        target_date = (now + timedelta(days=2)).date()
        return True, target_date.strftime("%Y-%m-%d"), None
    elif re.search(r'\b(?:ngay mai|sang mai|chieu mai|toi mai|trua mai|mai|tomorrow)\b', norm_d):
        target_date = (now + timedelta(days=1)).date()
        return True, target_date.strftime("%Y-%m-%d"), None
    elif re.search(r'\b(?:som nhat|asap|cang som cang tot)\b', norm_d):
        target_date = (now + timedelta(days=1)).date()
        return True, target_date.strftime("%Y-%m-%d"), None
    elif (
        re.search(r'\b(?:hom nay|ngay bay gio|ngay hom nay|chieu nay|sang nay|trua nay|toi nay|lat nua|ti nua|ngay lap tuc)\b', norm_d)
        or norm_d in ('ngay', 'di ngay', 'qua ngay')
    ):
        target_date = now.date() if now.hour < 19 else (now + timedelta(days=1)).date()
        return True, target_date.strftime("%Y-%m-%d"), None

    # Natural weekdays (Thứ 2 - Chủ Nhật, Cuối tuần)
    weekday_map = {
        'thu 2': 0, 'thu hai': 0, 'thu 3': 1, 'thu ba': 1, 'thu 4': 2, 'thu tu': 2,
        'thu 5': 3, 'thu nam': 3, 'thu 6': 4, 'thu sau': 4, 'thu 7': 5, 'thu bay': 5,
        'chu nhat': 6, 'cuoi tuan': 5
    }
    for kw, target_w in weekday_map.items():
        if kw in norm_d:
            cur_w = now.weekday()
            days_ahead = (target_w - cur_w) % 7
            if days_ahead == 0:
                days_ahead = 7
            target_date = (now + timedelta(days=days_ahead)).date()
            return True, target_date.strftime("%Y-%m-%d"), None

    # Date regex match: DD/MM or DD/MM/YYYY
    d_match = re.search(r'\b(\d{1,2})[/\-](\d{1,2})(?:[/\-](\d{2,4}))?\b', clean_d)
    if d_match:
        try:
            day, month = int(d_match.group(1)), int(d_match.group(2))
            year = int(d_match.group(3)) if d_match.group(3) else now.year
            if year < 100:
                year += 2000
            target_date = datetime(year, month, day).date()

            # Reject past dates
            if target_date < now.date():
                min_suggest = now if now.hour < 19 else (now + timedelta(days=1))
                return False, None, (
                    "Dạ ngày đó đã qua rồi ạ! 😅\n"
                    f"Anh/chị vui lòng chọn ngày từ **{min_suggest.strftime('%d/%m/%Y')}** trở đi nhé!"
                )

            # Reject dates too far (> 60 days)
            if target_date > (now + timedelta(days=60)).date():
                return False, None, (
                    "Dạ hệ thống chỉ cho phép ghi ngày mong muốn trong vòng **60 ngày** tới trên phiếu ạ. 📅\n"
                    "Anh/chị vui lòng chọn một ngày gần hơn giúp em nhé. Ngày này chưa xác nhận lịch trống tại cửa hàng."
                )

            return True, target_date.strftime("%Y-%m-%d"), None
        except ValueError:
            return False, None, (
                f"Dạ ngày **{int(d_match.group(1)):02d}/{int(d_match.group(2)):02d}** không tồn tại trên lịch ạ! 📅\n"
                "Anh/chị vui lòng kiểm tra lại đúng ngày/tháng giúp em nhé!"
            )
        except Exception:
            pass

    return False, None, "Dạ em chưa nhận diện được ngày mong muốn. Anh/chị nhắn ngày cần ghi trên phiếu (ví dụ: **ngày mai** hoặc **20/10**) nhé! 📅"
