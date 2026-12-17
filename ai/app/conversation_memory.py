"""
Conversation Memory & Multi-Turn Context Engine for FixMate AI ('Linh')
Enables natural human-like conversation continuity:
- Tracks device model, issue/symptom, store location, and bot questions across dialogue turns.
- Intelligently connects short user answers (e.g. 'iPhone 13', 'chỉ nứt kính', 'ở Quận 1', 'bao nhiêu tiền')
  to previous conversational turns.
- Rewrites search queries for RAG retrieval so database pricing and services are accurately found.
"""
import re
import unicodedata
from typing import List, Dict, Optional, Tuple


def normalize_vn(text: str) -> str:
    """Normalize Vietnamese accents and lowercase for robust keyword matching"""
    if not text:
        return ""
    text = unicodedata.normalize('NFD', text)
    text = ''.join(c for c in text if unicodedata.category(c) != 'Mn')
    return text.lower().replace('đ', 'd').replace('Đ', 'd').strip()


def match_word(word: str, text: str) -> bool:
    """Match word boundary or substring"""
    w = word.strip().lower()
    t = text.lower()
    if not w:
        return False
    if ' ' in w or '-' in w:
        return w in t
    pattern = r'(?:^|[^\w\u00C0-\u1EF9])' + re.escape(w) + r'(?:[^\w\u00C0-\u1EF9]|$)'
    return bool(re.search(pattern, t))


# ─── Device Extraction ────────────────────────────────────────────────────────

IPHONE_PATTERNS = [
    (r'\b(?:iphone|ip)\s*xs\s*max\b', 'iPhone XS Max', 'phone'),
    (r'\b(?:iphone|ip)\s*xr\b', 'iPhone XR', 'phone'),
    (r'\b(?:iphone|ip)\s*xs\b', 'iPhone XS', 'phone'),
    (r'\b(?:iphone|ip)\s*x\b', 'iPhone X', 'phone'),
    (r'\b(?:iphone|ip)\s*8\s*plus\b', 'iPhone 8 Plus', 'phone'),
    (r'\b(?:iphone|ip)\s*7\s*plus\b', 'iPhone 7 Plus', 'phone'),
    (r'\b(?:iphone|ip)\b', 'iPhone', 'phone'),
]

SAMSUNG_PATTERNS = [
    (r'\b(?:samsung|galaxy|ss)?\s*note\s*20\s*ultra\b', 'Samsung Galaxy Note 20 Ultra', 'phone'),
    (r'\b(?:samsung|galaxy|ss)?\s*note\s*10\b', 'Samsung Galaxy Note 10', 'phone'),
    (r'\b(?:samsung|galaxy|ss)?\s*z\s*fold\s*([1-8])?\b', 'Samsung Galaxy Z Fold', 'phone'),
    (r'\b(?:samsung|galaxy|ss)?\s*z\s*flip\s*([1-8])?\b', 'Samsung Galaxy Z Flip', 'phone'),
    (r'\b(?:samsung|galaxy|ss)\s*a[0-9]{2}\b', 'Samsung Galaxy A-Series', 'phone'),
    (r'\b(?:samsung|galaxy|ss)\b', 'Samsung Galaxy', 'phone'),
]

LAPTOP_PATTERNS = [
    (r'\b(?:dell\s+xps|xps)\b', 'Dell XPS', 'laptop'),
    (r'\b(?:dell\s+latitude|latitude)\b', 'Dell Latitude', 'laptop'),
    (r'\b(?:dell\s+inspiron|inspiron)\b', 'Dell Inspiron', 'laptop'),
    (r'\b(?:dell\s+vostro|vostro)\b', 'Dell Vostro', 'laptop'),
    (r'\b(?:laptop\s+dell|dell)\b', 'Laptop Dell', 'laptop'),
    (r'\b(?:macbook\s+pro|mbp)\b', 'MacBook Pro', 'laptop'),
    (r'\b(?:macbook\s+air|mba)\b', 'MacBook Air', 'laptop'),
    (r'\b(?:macbook\s+(?:m1|m2|m3))\b', 'MacBook M-Series', 'laptop'),
    (r'\bmacbook\b', 'MacBook', 'laptop'),
    (r'\b(?:asus\s+rog|rog)\b', 'Asus ROG Gaming', 'laptop'),
    (r'\b(?:asus\s+tuf|tuf)\b', 'Asus TUF Gaming', 'laptop'),
    (r'\b(?:asus\s+zenbook|zenbook)\b', 'Asus ZenBook', 'laptop'),
    (r'\b(?:asus\s+vivobook|vivobook)\b', 'Asus VivoBook', 'laptop'),
    (r'\b(?:laptop\s+asus|asus)\b', 'Laptop Asus', 'laptop'),
    (r'\b(?:hp\s+pavilion|pavilion)\b', 'HP Pavilion', 'laptop'),
    (r'\b(?:hp\s+envy|envy)\b', 'HP Envy', 'laptop'),
    (r'\b(?:hp\s+victus|victus)\b', 'HP Victus', 'laptop'),
    (r'\b(?:hp\s+omen|omen)\b', 'HP Omen', 'laptop'),
    (r'\b(?:laptop\s+hp|hp)\b', 'HP', 'laptop'),
    (r'\b(?:thinkpad|lenovo\s+thinkpad)\b', 'Lenovo ThinkPad', 'laptop'),
    (r'\b(?:ideapad|lenovo\s+ideapad)\b', 'Lenovo IdeaPad', 'laptop'),
    (r'\b(?:legion|lenovo\s+legion)\b', 'Lenovo Legion', 'laptop'),
    (r'\b(?:laptop\s+lenovo|lenovo)\b', 'Lenovo', 'laptop'),
    (r'\b(?:acer\s+nitro|nitro\s*5)\b', 'Acer Nitro Gaming', 'laptop'),
    (r'\b(?:acer\s+aspire|aspire)\b', 'Acer Aspire', 'laptop'),
    (r'\b(?:laptop\s+acer|acer)\b', 'Acer', 'laptop'),
    (r'\b(?:pc\s+gaming|may\s+tinh\s+de\s+ban|may\s+ban)\b', 'PC Gaming', 'pc'),
    (r'\blaptop\b', 'Laptop', 'laptop'),
]

TABLET_PATTERNS = [
    (r'\b(?:ipad\s+pro)\b', 'iPad Pro', 'tablet'),
    (r'\b(?:ipad\s+air)\b', 'iPad Air', 'tablet'),
    (r'\b(?:ipad\s+mini)\b', 'iPad Mini', 'tablet'),
    (r'\b(?:ipad\s+gen\s*\d+)\b', 'iPad', 'tablet'),
    (r'\bipad\b', 'iPad', 'tablet'),
    (r'\b(?:galaxy\s+tab|tablet)\b', 'Tablet', 'tablet'),
]

OTHER_PHONE_PATTERNS = [
    (r'\b(?:xiaomi|redmi|poco)\b', 'Xiaomi / Redmi', 'phone'),
    (r'\boppo\b', 'Oppo', 'phone'),
    (r'\bvivo\b', 'Vivo', 'phone'),
    (r'\brealme\b', 'Realme', 'phone'),
    (r'\b(?:motorola(?:\s+(?:edge|razr|moto\s*g|moto\s*e|g|e)\s*\d*)?|moto\s+(?:edge|razr|g\d+|e\d+))\b', 'Motorola', 'phone'),
    (r'\b(?:google\s*pixel|pixel\s*\d+(?:\s*(?:pro|xl|a))?)\b', 'Google Pixel', 'phone'),
    (r'\b(?:oneplus|huawei|honor|sony\s*xperia|nothing\s*phone|tecno|infinix|rog\s*phone)\b', 'Smartphone Android', 'phone'),
]

WATCH_PATTERNS = [
    (r'\b(?:apple\s*watch\s*ultra|apple\s*watch\s*series\s*\d+|apple\s*watch|aw\s*s\d+|aw)\b', 'Apple Watch', 'smartwatch'),
    (r'\b(?:galaxy\s*watch\s*\d+|galaxy\s*watch|samsung\s*watch)\b', 'Galaxy Watch', 'smartwatch'),
    (r'\b(?:garmin\s+[a-z0-9\-]+|garmin)\b', 'Garmin Watch', 'smartwatch'),
    (r'\b(?:smartwatch|dong\s*ho\s*thong\s*minh)\b', 'Đồng hồ thông minh', 'smartwatch'),
    (r'\b(?:dong\s*ho)\b', 'Đồng hồ', 'smartwatch'),
]

ALL_DEVICE_PATTERNS = (
    IPHONE_PATTERNS + SAMSUNG_PATTERNS + LAPTOP_PATTERNS +
    TABLET_PATTERNS + OTHER_PHONE_PATTERNS + WATCH_PATTERNS
)


def extract_device_model(text: str) -> Tuple[Optional[str], Optional[str]]:
    """
    Extract device model and category from text.
    Returns: (device_model_name, category) e.g. ('iPhone 13', 'phone')
    """
    t_clean = normalize_vn(text)

    # Numbered iPhone generations (iPhone 11..17 / Pro / Pro Max / Plus / Mini / Air / 16e)
    ip_num_m = re.search(
        r'\b(?:iphone|ip|iporn|ifone)\s*(1[1-7])(?:\s*(pro\s*max|promax|prm|pro|plus|mini|air|e))?\b',
        t_clean,
    )
    if ip_num_m:
        gen = ip_num_m.group(1)
        var = (ip_num_m.group(2) or '').strip()
        if var in ('prm', 'promax', 'pro max'):
            var_disp = ' Pro Max'
        elif var == 'e':
            var_disp = 'e'
        elif var:
            var_disp = f' {var.title()}'
        else:
            var_disp = ''
        return f"iPhone {gen}{var_disp}", 'phone'

    # Keep Redmi Note generations distinct; otherwise a later bare "13 Pro" pattern
    # can mistake "Redmi Note 13 Pro" for an iPhone.
    redmi_note_m = re.search(
        r'\b(?:xiaomi\s+)?redmi\s*note\s*(\d{1,2})(?:\s*(pro\s*\+?|plus|s))?(?:\s*(5g))?\b',
        t_clean,
    )
    if redmi_note_m:
        generation, variant, network = redmi_note_m.groups()
        variant_clean = (variant or '').replace(' ', '').lower()
        variant_display = {
            'pro': ' Pro',
            'pro+': ' Pro+',
            'plus': ' Plus',
            's': ' S',
        }.get(variant_clean, '')
        network_display = ' 5G' if network else ''
        return f"Redmi Note {generation}{variant_display}{network_display}", 'phone'

    # Parse Android models with an explicit manufacturer before the optional
    # iPhone shorthand, so names such as "Oppo Reno 13 Pro" keep their brand.
    oppo_reno_m = re.search(r'\boppo\s+reno\s*(\d{1,2})(?:\s*(pro\s*\+?|f|z))?\b', t_clean)
    if oppo_reno_m:
        generation, variant = oppo_reno_m.groups()
        variant_clean = (variant or '').replace(' ', '').lower()
        variant_display = {'pro': ' Pro', 'pro+': ' Pro+', 'f': ' F', 'z': ' Z'}.get(variant_clean, '')
        return f"Oppo Reno {generation}{variant_display}", 'phone'

    realme_m = re.search(r'\brealme\s*(\d{1,2})(?:\s*(pro\s*\+?|plus|x))?\b', t_clean)
    if realme_m:
        generation, variant = realme_m.groups()
        variant_clean = (variant or '').replace(' ', '').lower()
        variant_display = {'pro': ' Pro', 'pro+': ' Pro+', 'plus': ' Plus', 'x': ' X'}.get(variant_clean, '')
        return f"Realme {generation}{variant_display}", 'phone'

    xiaomi_m = re.search(r'\bxiaomi\s+(?:mi\s*)?(\d{1,2})(?:\s*(pro\s*\+?|ultra|t|lite))?\b', t_clean)
    if xiaomi_m:
        generation, variant = xiaomi_m.groups()
        variant_clean = (variant or '').replace(' ', '').lower()
        variant_display = {'pro': ' Pro', 'pro+': ' Pro+', 'ultra': ' Ultra', 't': 'T', 'lite': ' Lite'}.get(variant_clean, '')
        return f"Xiaomi {generation}{variant_display}", 'phone'

    # Bare "16 pro max" / "17 pro max" without "iphone"
    ip_shorthand_m = re.search(r'\b(1[1-7])\s*(pro\s*max|promax|prm|pro|plus|mini|air)\b', t_clean)
    has_non_apple_brand = bool(re.search(
        r'\b(?:macbook|ipad|dell|asus|hp|lenovo|acer|msi|samsung|galaxy|xiaomi|redmi|poco|oppo|vivo|realme|oneplus|motorola|moto|pixel|huawei|honor|tecno|infinix|sony|xperia|nokia)\b',
        t_clean,
    ))
    if ip_shorthand_m and not has_non_apple_brand and not re.search(r'\b(?:windows|win|office|macos)\b', t_clean):
        gen = ip_shorthand_m.group(1)
        var = ip_shorthand_m.group(2).strip()
        var_disp = 'Pro Max' if var in ('prm', 'promax', 'pro max') else var.title()
        return f"iPhone {gen} {var_disp}", 'phone'

    # Samsung Galaxy S20..S26
    ss_num_m = re.search(r'\b(?:(?:samsung|galaxy|ss)\s+)*(s2[0-6])(?:\s*(ultra|plus|\+|fe))?\b', t_clean)
    if ss_num_m and not any(lb in t_clean for lb in ['asus', 'vivobook', 'lenovo', 'ideapad']):
        gen = ss_num_m.group(1).upper()
        var = (ss_num_m.group(2) or '').strip()
        var_disp = ' Plus' if var == '+' else (f' {var.upper() if var == "fe" else var.title()}' if var else '')
        return f"Samsung Galaxy {gen}{var_disp}", 'phone'

    for pattern, name, cat in ALL_DEVICE_PATTERNS:
        m = re.search(pattern, t_clean)
        if m:
            if 'Z Fold' in name and m.lastindex and m.group(1):
                return f"Samsung Galaxy Z Fold {m.group(1)}", cat
            if 'Z Flip' in name and m.lastindex and m.group(1):
                return f"Samsung Galaxy Z Flip {m.group(1)}", cat
            return name, cat
    return None, None


# ─── Issue Category Extraction ────────────────────────────────────────────────

ISSUE_CATEGORIES = {
    'screen_protector': [
        'cuong luc', 'mieng dan man hinh', 'mieng dan cuong luc',
        'dan kinh man hinh', 'kinh bao ve man hinh'
    ],
    'battery': [
        'thay pin', 'pin', 'chai pin', 'phu pin', 'phong pin', 'tut pin',
        'nong may', 'sut pin', 'bao tri pin', 'pin ao', 'nhanh het pin',
        'mau het pin', 'pin chai', 'pin nong'
    ],
    'screen_glass': [
        'ep kinh', 'nut kinh', 'vo kinh', 'be kinh', 'mat kinh', 'nut mat kinh',
        'vo mat kinh', 'thay mat kinh', 'ep mat kinh'
    ],
    'screen_display': [
        'thay man', 'thay man hinh', 'man hinh', 'soc man', 'bi soc', 'soc hinh', 'soc man hinh',
        'chay muc', 'loang muc', 'dom den', 'liet cam ung', 'loan cam ung', 'den man',
        'nhap nhay man', 'soc xanh', 'soc trang', 'soc hong', 'soc ngang', 'soc doc',
        'hu man', 'be man', 'hong man', 'loi man', 'vo man', 'nut man'
    ],
    'cleaning_thermal': [
        've sinh', 'tra keo', 'keo tan nhiet', 'bao duong may', 'may do', 'do do',
        'may lag', 'chay cham', 'quat keu', 'nong do', 've sinh laptop',
        've sinh pc', 'may bi do', 'bi do do', 'may bi cham', 'may bi lag', 'bi do',
        'bi cham', 'bi lag', 'do qua', 'lag qua', 'cham qua', 'treo may',
        'cham the', 'sao ma cham', 'hoat dong cham', 'hay bi do', 'tu nhien do'
    ],
    'no_power': [
        'mat nguon', 'khong len nguon', 'k len nguon', 'ko len nguon',
        'bat khong len', 'bat k len', 'sap nguon',
        'khong len', 'k len', 'ko len', 'chay nguon', 'treo logo', 'treo tao',
        'tat nguon khong len', 'khong len man'
    ],
    'charging': [
        'chan sac', 'khong sac', 'k sac dc', 'ko sac dc', 'sac cham',
        'khong vao dien', 'k vao dien', 'ko vao dien', 'long chan sac',
        'sac khong vao', 'sac k vao', 'sac ko vao', 'khong nhan sac',
        'khong an sac', 'dut cap sac'
    ],
    'water_damage': [
        'vao nuoc', 'vo nuoc', 'roi nuoc', 'dinh nuoc', 'may uot', 'roi xuong nuoc',
        'nuoc vao', 'do nuoc'
    ],
    'camera': [
        'thay camera', 'camera', 'cam truoc', 'cam sau', 'rung cam', 'mo cam',
        'hong camera', 'camera bi mo'
    ],
    'faceid': [
        'faceid', 'face id', 'truedepth', 'true depth', 'mat faceid', 'mat face id',
        'loi faceid', 'loi face id', 'su co truedepth'
    ],
    'audio': [
        'loa re', 'loa nho', 'hong loa', 'hong mic', 'mic re', 'khong nghe',
        'thay loa', 'thay mic'
    ],
    'software': [
        'cai win', 'cai macos', 'cai lai may', 'cuu du lieu', 'bad sector',
        'mat du lieu', 'cai phan mem'
    ],
    'keyboard': [
        'ban phim', 'bàn phím', 'thay ban phim', 'thay bàn phím', 'liet phim',
        'liệt phím', 'ket phim', 'kẹt phím', 'loan phim', 'loạn phím', 'bong phim'
    ]
}


def extract_issue_category(text: str) -> Optional[str]:
    """Detect which technical issue or repair category is discussed"""
    t_clean = normalize_vn(text)
    for cat, kws in ISSUE_CATEGORIES.items():
        for kw in kws:
            if match_word(kw, t_clean):
                return cat
    return None


# ─── Bot Question Detection ───────────────────────────────────────────────────

def detect_bot_question(bot_message: str) -> Optional[str]:
    """Analyze the last message sent by the bot to know what question it asked the customer"""
    if not bot_message:
        return None

    b_clean = normalize_vn(bot_message)

    # 1. Screen condition triage question
    if any(k in b_clean for k in [
        'hien thi va cam ung co con binh thuong',
        'cam ung co con binh thuong',
        'hien thi co con tot',
        'con binh thuong khong a'
    ]):
        return 'ASK_SCREEN_CONDITION'

    # 2. Device model question
    if any(k in b_clean for k in [
        'model may nao', 'dong may nao', 'may gi de em',
        'dong may nao (dien thoai hay laptop)', 'dang dung may gi',
        'model may chi tiet', 'thiet bi nao a', 'dong thiet bi nao'
    ]):
        return 'ASK_DEVICE_MODEL'

    # 3. Location / Store branch question
    if any(k in b_clean for k in [
        'khu vuc nao de em huong dan duong di',
        'o khu vuc nao', 'dang o dau', 'chi nhanh nao gan'
    ]):
        return 'ASK_LOCATION'

    # 4. Appointment / Booking question
    if any(k in b_clean for k in [
        'dat lich hen truoc', 'ho tro dat lich', 'dat lich truoc',
        'hen truoc de khi ghe', 'xep ban ky thuat'
    ]):
        return 'ASK_BOOKING'

    # 5. Symptom description question
    if any(k in b_clean for k in [
        'gap tinh trang nhu the nao', 'hien tuong cu the',
        'truc trac gi the anh/chi', 'bat benh'
    ]):
        return 'ASK_SYMPTOM'

    return None


# ─── Answer Classification ───────────────────────────────────────────────────

def classify_screen_condition_answer(user_text: str) -> Optional[str]:
    """Classify if user says screen is only cracked on surface or display/touch is damaged"""
    t_clean = normalize_vn(user_text)

    # Screen display damaged indicators - ONLY specific screen display failure terms
    display_bad_kws = [
        'bi soc', 'soc man', 'chay muc', 'loang muc', 'dom den',
        'liet cam ung', 'loan cam ung', 'den thui', 'toi den',
        'nhap nhay man', 'soc xanh', 'soc trang', 'soc hong', 'bi liet',
        'man khong len', 'khong vuot duoc', 'den man', 'loang mau'
    ]
    if any(k in t_clean for k in display_bad_kws):
        return 'display_broken'

    # Surface glass only indicators (display & touch still good)
    glass_ok_kws = [
        'binh thuong', 'van binh thuong', 'van hien thi tot', 'van dung tot',
        'chi nut kinh', 'chi vo kinh', 'chi nut mat kinh', 'chi bi nut',
        'cam ung binh thuong', 'van vuot duoc', 'khong bi soc', 'khong soc',
        'khong chay muc', 'nut nhe', 'kinh vo thoi', 'van hien thi dep',
        'hien thi tot', 'cam ung tot', 'chi nut ben ngoai', 'chi nut ngoai'
    ]
    if any(k in t_clean for k in glass_ok_kws):
        return 'glass_ok'

    return None


def classify_location_answer(user_text: str) -> Optional[str]:
    """Classify location answer (HCM vs Hanoi vs Provinces)"""
    t_clean = normalize_vn(user_text)

    hcm_kws = [
        'quan 1', 'q1', 'bến thành', 'ben thanh', 'nguyen trai', 'hcm', 'tp hcm',
        'tphcm', 'sai gon', 'sài gòn', 'quan 3', 'q3', 'quan 5', 'q5', 'quan 7',
        'q7', 'quan 10', 'q10', 'binh thanh', 'thu duc', 'go vap', 'phu nhuan',
        'tan binh', 'o gan ben thanh', 'gan quan 1'
    ]
    if any(k in t_clean for k in hcm_kws):
        return 'hcm'

    hn_kws = [
        'ha noi', 'hà nội', 'dong da', 'đống đa', 'le duan', 'lê duẩn',
        'cau giay', 'cầu giấy', 'hoan kiem', 'hoàn kiếm', 'ba dinh', 'ba đình',
        'hai ba trung', 'thanh xuan', 'hoang mai', 'tay ho', 'o gan le duan'
    ]
    if any(k in t_clean for k in hn_kws):
        return 'hn'

    province_kws = [
        'o tinh', 'tinh khac', 'o xa', 'da nang', 'hai phong', 'can tho',
        'binh duong', 'dong nai', 'vung tau', 'quang ninh', 'nghe an',
        'bac ninh', 'gui buu dien', 'ship may'
    ]
    if any(k in t_clean for k in province_kws):
        return 'province'

    return None


def is_affirmative_booking(user_text: str) -> bool:
    """Check if user agrees to book an appointment or visit store"""
    t_clean = normalize_vn(user_text)

    # 1. Guard against questions (e.g. 'có lấy ngay không?', 'có lâu không?', 'mất bao lâu')
    question_signals = [
        'khong', 'ko', 'chua', 'sao', 'the nao', 'bao lau', 'bao nhieu',
        'mat bao lau', 'may gio', 'o dau', 'duoc khong', 'co lay ngay'
    ]
    if '?' in user_text:
        return False
    if any(q in t_clean for q in question_signals) or re.search(r'\bk\b', t_clean):
        return False

    # 2. Exact single-word affirmations
    exact_single_words = {'co', 'ok', 'oke', 'duoc', 'vang', 'da', 'yes', 'yep', 'nhat tri', 'dong y'}
    if t_clean in exact_single_words:
        return True

    # 3. Dedicated multi-word booking agreement phrases
    affirm_phrases = [
        'ok em', 'oke em', 'dat cho anh', 'dat cho chi', 'dat cho em',
        'dat lich giup minh', 'dat lich giup anh', 'dat lich giup em', 'dat di',
        'duoc em', 'duoc chu', 'mai anh qua', 'mai anh ghe', 'chieu nay qua',
        'chieu nay ghe', 'hen 3h', 'chieu nay 3h', 'hom nay qua', 'qua luon',
        'dat luon', 'giup anh voi', 'book lich cho anh', 'book lich giup minh',
        'co nhe', 'co dat', 'minh muon dat', 'chieu nay anh qua', 'mai em qua',
        'minh qua sua', 'qua kiem tra', 'dat hen giup minh'
    ]
    return any(p in t_clean for p in affirm_phrases)


def is_followup_question(user_text: str) -> Optional[str]:
    """Check if user is asking a short follow-up question (price, duration, warranty, repairable)"""
    t_clean = normalize_vn(user_text)

    price_kws = ['bao nhieu tien', 'gia sao', 'het bao nhieu', 'gia bao nhieu',
                 'chi phi', 'bao tien', 'nhiu tien', 'phi sao em', 'het nhiu',
                 'may tien', 'tam bao nhieu', 'gia the nao', 'bao nhieu vay', 'bao nhieu em']
    if any(k in t_clean for k in price_kws):
        return 'price'
    if 'bao nhieu' in t_clean and not any(u in t_clean for u in ['gio', 'tieng', 'phut', 'thang', 'ngay', 'chi nhanh', 'lau']):
        return 'price'

    repair_kws = ['co sua duoc khong', 'sua duoc khong', 'sua duoc ko', 'sua duoc k',
                  'sua dc khong', 'sua dc ko', 'sua dc k', 'nhan sua khong', 'nhan sua ko']
    if any(k in t_clean for k in repair_kws):
        return 'repairable'

    # Check warranty BEFORE duration so 'bảo hành bao lâu' matches warranty instead of substring 'bao lâu'
    warranty_kws = ['bao hanh may thang', 'bao hanh bao lau', 'che do bao hanh',
                    'bao hanh sao', 'co bao hanh', 'bao hanh']
    if any(k in t_clean for k in warranty_kws):
        return 'warranty'

    duration_kws = ['sua mat bao lau', 'lay ngay khong', 'co lay ngay duoc khong',
                    'bao lau thi xong', 'co lau khong', 'ngoi doi lay duoc khong',
                    'mat bao lau', 'bao lau']
    if any(k in t_clean for k in duration_kws):
        return 'duration'

    return None


# ─── Context State Accumulation ───────────────────────────────────────────────

class ConversationContext:
    """Maintains multi-turn context extracted from history and active session"""

    def __init__(self, data: Optional[Dict] = None):
        self.data = data or {}

    @classmethod
    def from_history(cls, history: List[Dict], session_store_data: Optional[Dict] = None) -> 'ConversationContext':
        # Only inherit conversational memory entities, not transient agent workflow flags
        state = {k: v for k, v in (session_store_data or {}).items() if k not in ('flow', 'step', 'data', 'awaiting')}

        # Inspect history chronologically
        for msg in (history or []):
            role = msg.get('role', '')
            content = msg.get('content', '')

            if role == 'user':
                dev, cat = extract_device_model(content)
                if dev:
                    state['device_model'] = dev
                    state['device_category'] = cat
                issue = extract_issue_category(content)
                if issue:
                    state['issue_category'] = issue

                loc = classify_location_answer(content)
                if loc:
                    state['user_location'] = loc

            elif role == 'assistant':
                bot_q = detect_bot_question(content)
                if bot_q:
                    state['last_bot_question'] = bot_q

        return cls(state)

    @property
    def device_model(self) -> Optional[str]:
        return self.data.get('device_model')

    @property
    def device_category(self) -> Optional[str]:
        return self.data.get('device_category')

    @property
    def issue_category(self) -> Optional[str]:
        return self.data.get('issue_category')

    @property
    def last_bot_question(self) -> Optional[str]:
        return self.data.get('last_bot_question')

    @property
    def user_location(self) -> Optional[str]:
        return self.data.get('user_location')

    def to_dict(self) -> Dict:
        return dict(self.data)


# ─── Query Rewriter for RAG Retrieval ─────────────────────────────────────────

def enrich_rag_query(message: str, context: ConversationContext) -> str:
    """
    Enriches a short user follow-up message with prior conversational context.
    Example:
      User: 'iPhone 13' + Prior Issue: 'battery' -> 'thay pin iPhone 13'
      User: 'chỉ nứt kính ngoài' + Prior Issue: 'screen' -> 'ép kính màn hình'
      User: 'bao nhiêu tiền' + Prior Device: 'iPhone 13' + Issue: 'battery' -> 'giá thay pin iPhone 13'
    """
    msg_clean = message.strip()
    msg_norm = normalize_vn(msg_clean)

    # 1. Device provided as follow-up to an issue
    dev, _ = extract_device_model(msg_clean)
    if dev and context.issue_category:
        issue_kw_map = {
            'battery': 'thay pin',
            'screen_glass': 'ép kính',
            'screen_display': 'thay màn hình',
            'cleaning_thermal': 'vệ sinh máy tra keo tản nhiệt',
            'no_power': 'sửa nguồn',
            'charging': 'thay chân sạc',
            'camera': 'thay camera',
            'audio': 'thay loa mic',
            'software': 'cài đặt phần mềm'
        }
        prefix = issue_kw_map.get(context.issue_category, '')
        return f"{prefix} {dev}".strip()

    # 2. Screen condition answer
    screen_ans = classify_screen_condition_answer(msg_clean)
    if screen_ans == 'glass_ok':
        dev_suffix = f" {context.device_model}" if context.device_model else ""
        return f"ép kính màn hình{dev_suffix}"
    elif screen_ans == 'display_broken':
        dev_suffix = f" {context.device_model}" if context.device_model else ""
        return f"thay màn hình{dev_suffix}"

    # 3. Follow-up price / duration / warranty
    followup = is_followup_question(msg_clean)
    if followup and (context.device_model or context.issue_category):
        parts = []
        if context.issue_category:
            parts.append(context.issue_category)
        if context.device_model:
            parts.append(context.device_model)
        parts.append(msg_clean)
        return " ".join(parts)

    return msg_clean


# ─── Multi-Turn Response Generator ────────────────────────────────────────────

def _has_catalog_match_for_device(dev_name: str, context_docs: List[Dict]) -> bool:
    """Check whether retrieved service/spare-part catalog docs specifically match this device generation."""
    if not context_docs:
        return False
    dev_norm = normalize_vn(dev_name)
    # Extract concrete generation marker like 'iphone 17', 'iphone 16', 's25', 's26', 'z fold 7', 'm5'
    m = re.search(r'(?:iphone\s+\d{1,2}|s\d{2}|z\s*(?:fold|flip)\s*\d|m\d)\b', dev_norm)
    target_token = m.group(0) if m else dev_norm
    for d in context_docs:
        src = d.get("metadata", {}).get("source", "")
        if src not in ("service", "spare_part"):
            continue
        blob = normalize_vn(f"{d.get('title', '')} {d.get('content', '')}")
        if re.search(r'\b' + re.escape(target_token) + r'\b', blob):
            return True
    return False


def _format_unlisted_device_reply(dev_name: str, issue: str) -> str:
    """Avoid applying another model's price when the exact model is missing from the catalog."""
    issue_labels = {
        'battery': 'thay pin',
        'screen_display': 'thay màn hình',
        'screen_glass': 'ép kính / thay mặt kính',
        'camera': 'kiểm tra / thay camera',
        'faceid': 'sửa FaceID / TrueDepth',
        'charging': 'kiểm tra / thay chân sạc',
        'no_power': 'kiểm tra nguồn / bo mạch',
        'cleaning_thermal': 'vệ sinh / kiểm tra nhiệt',
    }
    need_str = issue_labels.get(issue, '')
    support_subject = f"**{need_str}** cho dòng **{dev_name}**" if need_str else f"dòng **{dev_name}**"

    screen_question = (
        "Màn hình hiện còn hiển thị và cảm ứng bình thường không, hay đã có sọc/đốm đen/mất hiển thị ạ?"
        if issue in ('screen_display', 'screen_glass') else ''
    )
    followup = (
        f"{screen_question} Anh/chị mô tả thêm giúp em để tư vấn đúng hướng ạ?"
        if screen_question else
        "Anh/chị muốn em đối chiếu thêm model cụ thể nào ạ?"
    )
    return (
        f"Dạ em chưa tìm thấy mục dịch vụ và giá khớp chính xác cho {support_subject} trong danh mục đang tra cứu.\n"
        f"Em chưa thể xác nhận cửa hàng có nhận hạng mục này hay áp giá nào cho **{dev_name}**; mình cần nhân viên kiểm tra lại trước khi đặt lịch ạ.\n\n"
        f"{followup}"
    )


def _requires_exact_catalog_price(dev_name: str) -> bool:
    """Require model-specific matches for Android prices rather than a family-wide row."""
    normalized = normalize_vn(dev_name or '')
    has_android_model = bool(re.search(
        r'\b(?:redmi\s+note\s+\d+|xiaomi\s+\d+|oppo\s+reno\s+\d+|realme\s+\d+)\b',
        normalized,
    ))
    return has_android_model


def _is_laptop_or_pc(device_name: str, category: Optional[str]) -> bool:
    """Distinguish laptops/PCs (fans, thermal paste) from phones/tablets."""
    if category in ('laptop', 'pc'):
        return True
    dl = (device_name or '').lower()
    return any(k in dl for k in ('laptop', 'macbook', 'pc', 'dell', 'asus', 'hp', 'lenovo', 'acer', 'msi', 'thinkpad'))


class MultiTurnResolver:
    """
    Resolves conversational turns where user answers bot questions
    or makes short contextual replies.
    """

    @classmethod
    def resolve(
        cls,
        message: str,
        context: ConversationContext,
        context_docs: List[Dict],
        all_services: List[Dict] = None
    ) -> Optional[str]:
        """
        Check if the incoming user message is a conversational continuation.
        Returns formatted response string if handled, or None to fall back.
        """
        msg_norm = normalize_vn(message)
        last_q = context.last_bot_question
        cur_dev, cur_cat = extract_device_model(message)
        cur_issue = extract_issue_category(message)
        followup = is_followup_question(message)

        # Prices, service availability, warranty and timing are resolved against
        # the live catalog in LLMService. Never let these legacy canned branches answer them.
        if followup in ('price', 'repairable', 'warranty', 'duration'):
            return None
        if cur_issue and not (
            last_q == 'ASK_SCREEN_CONDITION'
            and classify_screen_condition_answer(message)
        ):
            return None

        # Handle economic dilemmas, retail/trade-in questions, or hardware upgrades BEFORE device routing
        pre_reply = cls._resolve_pre_device_intent(msg_norm, cur_dev or context.device_model)
        if pre_reply:
            return pre_reply

        # A device name alone does not establish that FixMate offers a matching service.
        screen_condition_reply = (
            last_q == 'ASK_SCREEN_CONDITION'
            and bool(classify_screen_condition_answer(message))
        )
        if cur_dev and not screen_condition_reply:
            return (
                f"Dạ em đã ghi nhận model **{cur_dev}** ạ. Anh/chị mô tả giúp em bộ phận đang gặp vấn đề "
                "để em đối chiếu đúng dịch vụ đã niêm yết nhé."
            )
        # ─── CASE 1B: Context has device, user replies with ambiguous breakage ('bị vỡ', 'vỡ rồi') ─
        if context.device_model and not cur_issue and any(
            k in msg_norm for k in ['bi vo', 'vo roi', 'bi nut', 'nut roi', 'rot be', 'roi vo']
        ):
            return (
                f"Dạ chia buồn cùng anh/chị ạ! 🥺 Với chiếc **{context.device_model}** bị vỡ/nứt đó, anh/chị cho em hỏi nhanh:\n"
                f"• Màn hình hiện tại **vẫn hiển thị rõ và cảm ứng bình thường** (chỉ rạn nứt lớp kính ngoài), hay đã **bị sọc, đốm mực hoặc đơ/tối đen** rồi ạ?\n\n"
                "Thông tin này giúp kỹ thuật viên phân biệt kính ngoài với cụm màn hình; em chưa kết luận phương án hay giá trước khi kiểm tra ạ."
            )

        # ─── CASE 2: Bot asked Screen Condition (`ASK_SCREEN_CONDITION`) ─────────
        # User replied whether display and touch are working or damaged
        # GUARD: Only evaluate screen condition triage if bot asked screen condition
        # or if the message explicitly mentions screen keywords!
        has_screen_word = any(k in msg_norm for k in ['man', 'man hinh', 'kinh', 'mat kinh', 'cam ung'])
        if context.last_bot_question == 'ASK_SCREEN_CONDITION' or has_screen_word:
            screen_cond = classify_screen_condition_answer(message)
            if screen_cond:
                dev_str = f" {context.device_model}" if context.device_model else ""

                if screen_cond == 'glass_ok':
                    return (
                        f"Dạ mô tả này có thể phù hợp với lỗi kính ngoài, nhưng chưa đủ để kết luận chỉ cần ép kính ạ.\n\n"
                        f"Anh/chị cho em xin model máy; kỹ thuật viên cần kiểm tra thực tế để xác định phương án và đối chiếu dịch vụ đang niêm yết."
                    )
                elif screen_cond == 'display_broken':
                    return (
                        f"Dạ sọc/đốm đen/mất hiển thị hoặc lỗi cảm ứng có thể liên quan đến cụm màn hình, nhưng cần kiểm tra máy mới xác định được ạ.\n\n"
                        f"Anh/chị cho em xin model máy để em đối chiếu danh mục; phương án và giá cuối cùng cần kỹ thuật viên xác nhận."
                    )

        # ─── CASE 3: Bot asked Location (`ASK_LOCATION`) ─────────────────────────
        # User replied with location / city / district
        loc = classify_location_answer(message)
        if loc:
            # Branch addresses, hours and shipping support come from verified settings,
            # never from these old hard-coded location replies.
            return None

        # Price, duration, warranty and serviceability followups are answered by
        # LLMService using the live service catalog before this resolver is called.
        # ─── CASE 5: Bot asked Booking (`ASK_BOOKING`), User confirmed ───────────
        if is_affirmative_booking(message):
            issue_labels_vi = {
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
                'software': 'Cài đặt hệ điều hành & Phần mềm',
            }
            dev_str = f" cho máy **{context.device_model}**" if context.device_model else ""
            issue_label = issue_labels_vi.get(context.issue_category, "") if context.issue_category else ""
            issue_str = f" ({issue_label})" if issue_label else ""
            return (
                f"Dạ em ghi nhận anh/chị muốn đặt lịch{dev_str}{issue_str} ạ. Tin nhắn này chưa xác nhận lịch đã được tạo; "
                "anh/chị cho em xin họ tên, số điện thoại và thời gian mong muốn để nhân viên kiểm tra, xác nhận lại nhé ạ."
            )

        return None

    @staticmethod
    def _resolve_pre_device_intent(msg_norm: str, dev_name: Optional[str] = None) -> Optional[str]:
        """Handle economic trade-offs, hardware upgrades, and non-retail sales/trade-in inquiries."""
        # 1. Hardware upgrades (RAM / SSD)
        if any(k in msg_norm for k in [
            'nang cap ram', 'lap them ram', 'them ram', 'thay ram', 'gan them ram', 'nang ram',
            'nang cap ssd', 'nang cap o cung', 'lap them ssd', 'lap ssd', 'them o cung'
        ]):
            return (
                f"Dạ danh mục dịch vụ hiện chưa đủ thông tin để em xác nhận nâng cấp RAM/SSD{(' cho ' + dev_name) if dev_name else ''} ạ. "
                "Anh/chị cho em xin model đầy đủ để nhân viên kiểm tra khả năng hỗ trợ và chi phí trước nhé."
            )

        # 2. Repair vs buy-new economic dilemmas
        is_economic_dilemma = bool(re.search(
            r'\b(nen sua hay|sua hay mua|mua may moi|sua dang khong|sua dang ko|sua dang k|dang sua khong|dang sua ko|co nen sua)\b',
            msg_norm
        )) or (
            any(k in msg_norm for k in ['may cu', 'cui bap', 'doi cu', 'xai lau'])
            and any(k in msg_norm for k in ['sua', 'thay', 'dang', 'nen'])
            and not any(k in msg_norm for k in ['thu mua', 'ban lai', 'thanh ly'])
        )
        if is_economic_dilemma:
            return (
                "Dạ em chưa thể khuyên nên sửa hay đổi máy khi chưa biết model, lỗi và báo giá đã xác nhận. "
                "Anh/chị cho em xin các thông tin đó; mình có thể so sánh chi phí thực tế với giá trị máy trước khi quyết định ạ."
            )

        # 3. Trade-in / Selling old device
        if any(k in msg_norm for k in ['thu mua', 'mua lai may', 'ban lai may', 'ban xac', 'thanh ly may', 'thu cu doi moi']):
            return (
                "Dạ nguồn hiện tại chưa xác nhận FixMate có dịch vụ thu mua, ký gửi hoặc đổi máy cũ. "
                "Em chưa thể khẳng định có hay không; nhân viên cần kiểm tra chính sách đang áp dụng giúp mình ạ."
            )

        # 4. Retail sales / Advice choosing a new phone/laptop
        if any(k in msg_norm for k in [
            'co ban dien thoai', 'ban dien thoai khong', 'ban dien thoai ko', 'ban dien thoai k',
            'co ban iphone', 'co ban laptop', 'co ban may cu', 'co ban may moi',
            'chon mua iphone', 'tu van chon mua', 'tu van mua may moi', 'mua may nao'
        ]):
            return (
                "Dạ em chưa có nguồn hiện hành xác nhận FixMate có kinh doanh bán máy mới/cũ hoặc tư vấn chọn mua. "
                "Anh/chị vui lòng hỏi nhân viên để biết chính xác chính sách cửa hàng ạ."
            )

        # 5. Service trust / quality reassurance questions ('uy tín không', 'luộc đồ không', 'linh kiện zin không')
        if any(k in msg_norm for k in [
            'uy tin khong', 'uy tin ko', 'uy tin k', 'co uy tin',
            'luoc do', 'trao do', 'zin khong', 'chinh hang khong', 'tin tuong'
        ]):
            return (
                "Dạ em chưa có nguồn đã xác nhận về quy trình niêm phong, quyền xem thao tác, xuất xứ linh kiện hoặc điều kiện bảo hành. "
                "Anh/chị có thể yêu cầu nhân viên cung cấp chính sách cụ thể áp dụng cho dịch vụ và linh kiện của mình trước khi sửa ạ."
            )

        return None

    @classmethod
    def resolve_ambiguous(cls, message: str, context: ConversationContext) -> Optional[str]:
        """Handle gentle punctuation, natural small-talk, unclear/underspecified queries, and non-shop ambiguities."""
        raw = (message or '').strip()
        if not raw:
            return None

        # 1. Bare gentle punctuation nudges ('?', '??', '...', 'alo?')
        if re.fullmatch(r'[?.!…,\-\s]{1,10}', raw):
            return (
                "Dạ em Linh nghe đây ạ! 😊 Anh/chị đang cần em hỗ trợ kiểm tra máy, "
                "tra giá dịch vụ hay ghi nhận phiếu yêu cầu sửa chữa không ạ? Cứ nhắn tự nhiên với em nhé!"
            )

        msg_norm = normalize_vn(raw)
        cur_dev, _ = extract_device_model(raw)
        cur_issue = extract_issue_category(raw)

        # 2. Pre-device dilemmas/upgrades/non-retail inquiries (if Resolve wasn't matched earlier)
        pre_reply = cls._resolve_pre_device_intent(msg_norm, cur_dev or context.device_model)
        if pre_reply:
            return pre_reply

        # Never intercept genuine water emergency or explicit software services handled by RAG/policy
        if cur_issue == 'water_damage' or any(k in msg_norm for k in ['cai win', 'cai macos', 'cuu du lieu', 'bad sector']):
            return None

        # Pure gratitude / farewell (only when user isn't also naming a device/issue)
        if not cur_dev and not cur_issue and len(msg_norm.split()) <= 5 and any(
            k in msg_norm for k in ['cam on', 'thank', 'thanks', 'tam biet', 'bye']
        ):
            return (
                "Dạ không có gì đâu ạ! 😊 Rất vui được hỗ trợ anh/chị. "
                "Khi nào cần hỏi về máy, tra giá dịch vụ hay ghi nhận phiếu yêu cầu cứ nhắn em Linh nhé ạ!"
            )

        # 3. Natural human small-talk (only when there's no repair/device/price/branch keyword)
        repair_or_shop_kws = [
            'sua', 'thay', 'ep kinh', 'pin', 'man', 'sac', 'nguon', 'loa', 'mic', 'camera', 'cam ung', 'wifi',
            'iphone', 'samsung', 'macbook', 'laptop', 'ipad', 'pc', 'may', 'dien thoai', 'dt',
            'gia', 'bao nhieu', 'chi nhanh', 'dia chi', 'bao hanh', 'dat lich', 'hen', 'gio',
            'mo cua', 'nuoc', 'uot', 'hong', 'hu', 'vo', 'nut', 'soc', 'cham', 'lag', 'do', 'nong'
        ]
        has_repair_context = any(match_word(k, msg_norm) for k in repair_or_shop_kws)

        if not has_repair_context:
            if any(k in msg_norm for k in [
                'an com chua', 'an gi chua', 'uong nuoc chua', 'ngu chua',
                'khoe khong', 'khoe ko', 'khoe k', 'met khong', 'met ko', 'dang lam gi', 'may tuoi'
            ]):
                return (
                    "Dạ em cảm ơn anh/chị đã hỏi thăm dễ thương quá ạ! 😊 "
                    "Hôm nay điện thoại hay laptop của anh/chị vẫn hoạt động ổn chứ ạ, hay cần em tư vấn kiểm tra gì không ạ?"
                )
            if any(k in msg_norm for k in ['troi mua', 'mua gio', 'mua to', 'troi lanh', 'nang nong', 'nong nuc', 'am uot']):
                return (
                    "Dạ đúng rồi ạ, thời tiết mưa ẩm/nắng nóng thế này anh/chị nhớ bảo quản điện thoại và laptop cẩn thận kẻo ẩm chân sạc hay quá nhiệt nhé! 🌦️ "
                    "Nếu thiết bị có dấu hiệu lạ hay cần kiểm tra gì thì cứ nhắn em Linh hỗ trợ ngay ạ! 😊"
                )
            if any(k in msg_norm for k in ['chan qua', 'buon qua', 'met qua', 'met moi qua', 'stress qua', 'ap luc qua']):
                return (
                    "Dạ nghe thương quá, cố lên anh/chị nhé! 🌸 Nếu ngoài công việc ra mà điện thoại hay laptop dạo này giở chứng đơ lag làm mình mệt đầu thêm "
                    "thì cứ kể em nghe để em Linh hỗ trợ xử lý gọn lẹ cho nhẹ nhàng ạ! 😊"
                )

        # 4. Do not intercept clear shop policy / branch / warranty / promo / booking / order status queries
        is_shop_info_query = any(k in msg_norm for k in [
            'dia chi', 'chi nhanh', 'o dau', 'may gio', 'mo cua', 'dong cua',
            'hotline', 'so dien thoai', 'lien he', 'quy trinh', 'khuyen mai',
            'giam gia', 'uu dai', 'bang gia', 'dich vu nao', 'nhan sua nhung',
            'bao hanh', 'tra cuu', 'don hang', 'lich hen', 'dat lich', 'book',
            'sua xong chua', 'xong chua', 'tien do', 'kiem tra co mat phi', 'phi kiem tra'
        ])
        if is_shop_info_query:
            return None

        # 5. Underspecified / unclear customer questions without device model
        followup = is_followup_question(raw)
        dev_ref = context.device_model

        # Device, service, price and policy requests must be handled by the catalog-aware route.
        if cur_dev or cur_issue or is_followup_question(raw) in ('price', 'repairable', 'warranty', 'duration'):
            return None
        # 5d. Completely vague help / unclear prompt ('em ơi máy anh sao ấy', 'máy bị làm sao ấy nhỉ', 'cứu em với')
        vague_help_kws = [
            'cuu em', 'cuu voi', 'giup em', 'giup anh', 'giup chi', 'tu van cho',
            'sao the', 'sao the nhi', 'sao vay', 'bi sao ay', 'may sao ay', 'may anh sao', 'may chi sao', 'may em sao',
            'bi lam sao', 'lam sao ay', 'lam sao nhi', 'may bi gi', 'bi gi ay',
            'bi hu roi', 'may hu', 'may bi hu', 'bi loi', 'may loi', 'dien thoai loi', 'dt loi',
            'dien thoai bi', 'dt bi', 'khong hieu sao', 'k hieu sao', 'ko hieu sao'
        ]
        if any(k in msg_norm for k in vague_help_kws) or len(msg_norm.split()) <= 2:
            if dev_ref:
                return (
                    f"Dạ em Linh nghe đây ạ! 😊 Với chiếc **{dev_ref}** mình đang trao đổi, hiện tại máy đang có biểu hiện gì lạ "
                    f"hay anh/chị cần em kiểm tra thêm thông tin gì _(giá sửa, thời gian, đặt lịch)_ để em hỗ trợ ngay cho mình ạ?"
                )
            if re.search(r'\b(dien thoai|dt)\b', msg_norm):
                return (
                    "Dạ em Linh nghe đây ạ! 😊 Chiếc điện thoại của anh/chị hiện đang gặp biểu hiện gì lạ vậy ạ "
                    "_(ví dụ: vỡ kính, sọc màn, chai pin, sạc không vào hay không lên nguồn)_ và mình đang dùng **hãng / đời máy nào** "
                    "để em kiểm tra hướng xử lý nhanh cho mình nhé!"
                )
            return (
                "Dạ em Linh nghe đây ạ, anh/chị cứ bình tĩnh kể em nghe cụ thể chút nhé! 😊\n"
                "Máy của mình đang là **điện thoại, laptop hay tablet (hãng/đời nào)** và hiện đang có biểu hiện gì lạ "
                "_(rơi vỡ, không lên nguồn, chậm đơ, pin yếu hay dính nước)_ để em tư vấn phương án hợp lý nhất cho mình ạ!"
            )

        return None
