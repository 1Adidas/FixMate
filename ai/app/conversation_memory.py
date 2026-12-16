"""
Conversation Memory & Multi-Turn Context Engine for RepairFlow AI ('Linh')
Enables natural human-like conversation continuity:
- Tracks device model, issue/symptom, store location, and bot questions across dialogue turns.
- Intelligently connects short user answers (e.g. 'iPhone 13', 'chỉ nứt kính', 'ở Quận 1', 'bao nhiêu tiền')
  to previous conversational turns.
- Rewrites search queries for RAG retrieval so database pricing and services are accurately found.
"""
import re
import unicodedata
from typing import List, Dict, Optional, Tuple
from .validator import is_newer_unlisted_device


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
    (r'\b(?:1[1-7])\s*(?:pro\s*max|promax|prm)\b', 'iPhone Pro Max', 'phone'),
    (r'\b(?:1[1-7])\s*pro\b', 'iPhone Pro', 'phone'),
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

    # Bare "16 pro max" / "17 pro max" without "iphone"
    ip_shorthand_m = re.search(r'\b(1[1-7])\s*(pro\s*max|promax|prm|pro|plus|mini|air)\b', t_clean)
    if ip_shorthand_m and not any(lb in t_clean for lb in ['macbook', 'ipad', 'dell', 'asus', 'hp', 'lenovo', 'acer', 'msi', 'xiaomi', 'redmi']):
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


def _format_newer_device_reply(dev_name: str, issue: str) -> str:
    """Honest, helpful reply when customer asks about a real newer device not yet in static catalog prices."""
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
    subject = f"nhu cầu **{need_str}** cho dòng **{dev_name}**" if need_str else f"dòng **{dev_name}**"

    return (
        f"Dạ với {subject}, **RepairFlow có tiếp nhận kiểm tra và hỗ trợ kỹ thuật bình thường** ạ! 📱✨\n\n"
        f"• **Thông tin bảng giá:** Vì **{dev_name}** là dòng máy đời mới, chi phí linh kiện chính hãng thay thế biến động theo từng thời điểm nhập nên hệ thống **chưa niêm yết giá cố định sẵn trên web** _(bảng giá tham khảo sẵn hiện niêm yết đến iPhone 15 Series / Galaxy S24 Series)_.\n"
        f"• **Quy trình minh bạch 100%:** Kỹ thuật viên sẽ kiểm tra trực tiếp tình trạng máy **HOÀN TOÀN MIỄN PHÍ** và báo giá linh kiện chuẩn xác trước khi tiến hành (chỉ làm khi anh/chị đồng ý giá, không sửa không mất phí nào ạ).\n\n"
        + (
            "Anh/chị có muốn em hỗ trợ đặt lịch hẹn kiểm tra trước để kỹ thuật viên tra kho linh kiện và đón tiếp ưu tiên cho mình không ạ? 😊"
            if need_str else
            f"Hiện tại máy **{dev_name}** của mình đang gặp tình trạng gì (vỡ kính, sọc màn, pin yếu, sạc không vào...) hay anh/chị muốn em hỗ trợ đặt lịch kiểm tra miễn phí ạ? 😊"
        )
    )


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

        # Handle economic dilemmas, retail/trade-in questions, or hardware upgrades BEFORE device routing
        pre_reply = cls._resolve_pre_device_intent(msg_norm, cur_dev or context.device_model)
        if pre_reply:
            return pre_reply

        # ─── CASE 1: Device Model Identified (or active device + new issue) ───
        # Customer provided device model in current turn, OR already named a device earlier and now describes a symptom
        has_active_dev_with_issue = bool(
            context.device_model
            and cur_issue
            and last_q != 'ASK_SCREEN_CONDITION'
            and followup not in ('warranty', 'duration')
        )
        if cur_dev or has_active_dev_with_issue:
            dev_name = cur_dev or context.device_model
            dev_cat = cur_cat or context.device_category
            issue = cur_issue or context.issue_category or 'general'

            # Guard: Real newer models (e.g. iPhone 16/17, Galaxy S25/S26) without dedicated catalog price entries
            # Avoid silently quoting older iPhone 14/15 prices as if they belong to the newer device!
            if is_newer_unlisted_device(dev_name) and not _has_catalog_match_for_device(dev_name, context_docs):
                return _format_newer_device_reply(dev_name, issue)

            # 1.1 Issue: Battery
            if issue == 'battery':
                if dev_cat == 'laptop':
                    if 'dell' in dev_name.lower():
                        price_quote = "Thay pin Laptop Dell XPS / Latitude zin: **1,200,000đ** (bảo hành 6 - 12 tháng, thay lấy ngay 45 phút)"
                    elif 'macbook' in dev_name.lower():
                        price_quote = "Thay pin MacBook Air / Pro chính hãng: **1,850,000đ** (bảo hành 12 tháng 1-đổi-1, thay 60 phút)"
                    else:
                        price_quote = f"Thay pin Laptop {dev_name} chính hãng: từ **950,000đ - 1,850,000đ** (bảo hành 6 - 12 tháng)"
                elif dev_cat == 'tablet':
                    price_quote = f"Thay pin {dev_name} chính hãng: từ **650,000đ - 1,250,000đ** tùy đời máy (bảo hành 12 tháng 1-đổi-1, kiểm tra miễn phí)"
                else:
                    price_quote = f"Báo giá thay pin {dev_name}: Chỉ từ **450,000đ - 650,000đ** (đã bao gồm trọn gói công tháo lắp và kiểm tra máy miễn phí, pin Pisen/Deji tiêu chuẩn Apple & Samsung)"

                return (
                    f"Dạ đối với dòng **{dev_name}**, bên em luôn có sẵn pin chính hãng dung lượng chuẩn và pin dung lượng cao ạ! 🔋✨\n\n"
                    f"• **Chi phí:** {price_quote}.\n"
                    f"• **Thời gian thay thế:** Chỉ mất **20 - 45 phút**, anh/chị được ngồi quan sát trực tiếp kỹ thuật viên thao tác và **lấy ngay** tại chỗ (lấy máy ngay trong ngày).\n"
                    f"• **Chính sách bảo hành:** Bảo hành điện tử **12 tháng 1-đổi-1 mới ngay** nếu pin phát sinh bất kỳ lỗi nào từ nhà sản xuất.\n\n"
                    f"Anh/chị có muốn em hỗ trợ đặt lịch hẹn trước để khi ghé cửa hàng được kỹ thuật viên chuẩn bị sẵn pin và ưu tiên thay ngay không ạ? 😊"
                )

            # 1.2 Issue: Screen Display / Cracked Screen
            elif issue == 'screen_display':
                if dev_cat == 'laptop':
                    screen_quote = "Thay màn hình Laptop 15.6 inch FHD 144Hz chính hãng: **2,200,000đ** (bảo hành 6 - 12 tháng, thay lấy ngay 60 - 90 phút)"
                elif 's24' in dev_name.lower():
                    screen_quote = "Thay màn hình Samsung Galaxy S24 Ultra chính hãng: **4,500,000đ** (bảo hành 6 - 12 tháng, thay lấy ngay 60 phút)"
                elif '13 pro' in dev_name.lower():
                    screen_quote = "Thay màn hình iPhone 13 Pro chính hãng: **2,800,000đ** (bảo hành 6 - 12 tháng, thay lấy ngay 60 phút)"
                elif '14 pro' in dev_name.lower():
                    screen_quote = "Thay màn hình iPhone 14 Pro OLED: **3,500,000đ** (bảo hành 6 - 12 tháng, thay lấy ngay 60 phút)"
                elif '15 pro max' in dev_name.lower():
                    screen_quote = "Thay màn hình iPhone 15 Pro Max chính hãng: **4,800,000đ** (bảo hành 6 - 12 tháng, thay lấy ngay 60 phút)"
                else:
                    screen_quote = f"Thay màn hình {dev_name} chính hãng: từ **1,850,000đ - 3,500,000đ** tùy dòng máy và loại màn OLED / Zin bóc máy"

                glass_tip = "" if dev_cat == 'laptop' else (
                    "\n💡 _Lưu ý nhỏ:_ Nếu màn hình vẫn hiển thị đẹp và cảm ứng bình thường (chỉ nứt lớp kính ngoài) thì mình **chỉ cần ép kính** từ **450,000đ - 850,000đ** thôi, tiết kiệm đến 70% đó ạ!\n"
                )
                return (
                    f"Dạ đối với dòng **{dev_name}**, bên em có sẵn cụm màn hình chính hãng và màn OLED cao cấp với độ hiển thị sắc nét 100% ạ! 📱✨\n\n"
                    f"• **Báo giá màn hình {dev_name}:** {screen_quote}.\n"
                    f"• **Thời gian thay:** Kỹ thuật viên thay trực tiếp lấy ngay trong **45 - 60 phút**, anh/chị được quan sát toàn bộ quá trình.\n"
                    f"• **Chính sách bảo hành:** Từ **6 đến 12 tháng**, bao test và đổi mới nếu phát sinh lỗi cảm ứng/hiển thị.\n"
                    f"• **Đặc biệt:** Kiểm tra máy và vệ sinh máy hoàn toàn **MIỄN PHÍ 100%**.\n"
                    f"{glass_tip}\n"
                    f"Anh/chị hiện thấy màn hình có bị sọc/đốm đen không, hay muốn em hỗ trợ đặt lịch hẹn kiểm tra trước không ạ? 😊"
                )

            # 1.3 Issue: Screen Glass (Ép kính)
            elif issue == 'screen_glass':
                return (
                    f"Dạ tuyệt vời ạ! Đối với dòng **{dev_name}**, bên em áp dụng công nghệ ép kính hút chân không tự động hiện đại nhất hiện nay: ✨\n\n"
                    f"• **Chi phí ép kính {dev_name}:** Chỉ từ **850,000đ** (tiết kiệm đến 70% so với việc phải thay cả cụm màn hình đắt đỏ)!\n"
                    f"• **Ưu điểm vượt trội:** Giữ nguyên được màn hình và cảm ứng zin gốc của máy.\n"
                    f"• **Thời gian xử lý:** Từ **60 - 90 phút** lấy ngay trong ngày.\n"
                    f"• **Bảo hành:** Bảo hành keo bọt và bụi màn hình 12 tháng.\n\n"
                    f"Anh/chị có muốn em hỗ trợ đặt lịch hẹn để cửa hàng tiếp nhận máy làm ngay không ạ?"
                )

            # 1.4 Issue: Cleaning / Thermal / Lag (branched between Laptop/PC vs Smartphone/Tablet)
            elif issue == 'cleaning_thermal':
                if _is_laptop_or_pc(dev_name, dev_cat):
                    if 'pc' in dev_name.lower() or dev_name == 'PC Gaming':
                        clean_quote = "Gói vệ sinh chuyên sâu PC Gaming + tra keo tản nhiệt gốm cao cấp: **350,000đ** (thời gian 45 - 60 phút)"
                    else:
                        clean_quote = f"Gói vệ sinh chuyên sâu {dev_name} + tra keo Arctic MX-4: **150,000đ - 250,000đ** (thời gian 30 - 45 phút lấy liền)"

                    return (
                        f"Dạ đối với dòng **{dev_name}** dùng lâu bị nóng, quạt kêu to hoặc chạy chậm đơ lag, nguyên nhân chính là do bụi bẩn bám kín khe tản nhiệt và keo tản nhiệt CPU/GPU đã bị khô cứng ạ! 🛠️\n\n"
                        f"• **Chi phí:** {clean_quote}.\n"
                        f"• **Thời gian thực hiện:** Chỉ **30 - 45 phút**, anh/chị ngồi xem trực tiếp kỹ thuật viên mở máy và vệ sinh.\n"
                        f"• **Tối ưu hệ thống:** Kỹ thuật viên hỗ trợ dọn rác phần mềm và kiểm tra sức khỏe ổ cứng SSD/RAM hoàn toàn **MIỄN PHÍ**.\n\n"
                        f"Anh/chị dự kiến khi nào mang máy ghé qua để em báo kỹ thuật viên chuẩn bị bàn kỹ thuật hỗ trợ mình nhé ạ! 😊"
                    )

                ask_model = (
                    f"Mình đang dùng cụ thể dòng **{dev_name}** nào và tình trạng đơ lag xuất hiện sau khi rơi/cập nhật hay dùng lâu bị nóng nhanh ạ?"
                    if dev_name in ('iPhone', 'Samsung Galaxy', 'Xiaomi / Redmi', 'Oppo', 'Vivo', 'Realme')
                    else f"Tình trạng đơ/lag trên **{dev_name}** xảy ra liên tục hay kèm nóng máy, tụt pin nhanh vậy ạ để em tư vấn đúng nhất cho mình?"
                )
                return (
                    f"Dạ tình trạng **{dev_name}** bị đơ, giật lag hoặc phản hồi chậm thường xuất phát từ một trong các nguyên nhân sau ạ: 📱\n\n"
                    f"• **Phần mềm / bộ nhớ đầy:** Quá nhiều app chạy ngầm, bộ nhớ máy gần đầy hoặc xung đột hệ điều hành iOS/Android.\n"
                    f"• **Pin đã chai yếu:** Pin xuống cấp khiến hệ thống tự giảm hiệu năng để tránh sập nguồn.\n"
                    f"• **Lỗi cảm ứng hoặc phần cứng:** Nếu kèm liệt vuốt/nóng bất thường có thể liên quan đến màn hình hoặc IC trên main.\n\n"
                    f"💡 Tại RepairFlow, kỹ thuật viên sẽ **kiểm tra máy, đo độ chai pin và hỗ trợ tối ưu phần mềm MIỄN PHÍ 100%** (trường hợp pin chai cần thay mới chỉ từ **450,000đ**, lấy ngay 20 - 30 phút).\n\n"
                    f"{ask_model} 😊"
                )

            # 1.5 Issue: Keyboard
            elif issue == 'keyboard':
                return (
                    f"Dạ đối với dòng **{dev_name}**, bên em có sẵn bàn phím thay thế chính hãng với độ nảy êm ái và hành trình phím chuẩn 100% ạ! ⌨️✨\n\n"
                    f"• **Chi phí thay bàn phím {dev_name}:** Chỉ từ **750,000đ** (đã bao gồm trọn gói công tháo lắp).\n"
                    f"• **Thời gian thay thế:** Từ **45 - 60 phút**, lấy ngay trong ngày.\n"
                    f"• **Bảo hành:** Bảo hành 12 tháng 1-đổi-1 nếu kẹt hay liệt phím.\n\n"
                    f"Anh/chị có muốn em hỗ trợ đặt lịch hẹn trước để kỹ thuật viên chuẩn bị sẵn linh kiện tiếp nhận máy ngay không ạ? 😊"
                )

            # 1.6 Issue: Camera
            elif issue == 'camera':
                return (
                    f"Dạ đối với dòng **{dev_name}** bị lỗi camera (mờ, rung, đen hình hay không lấy nét được), bên em có sẵn cụm camera zin chính hãng ạ! 📸✨\n\n"
                    f"• **Chi phí thay cụm Camera {dev_name}:** Chỉ từ **1,600,000đ** (đã bao gồm công tháo lắp).\n"
                    f"• **Thời gian thực hiện:** Khoảng **45 phút**, lấy ngay trong ngày.\n"
                    f"• **Bảo hành:** Bảo hành 6 - 12 tháng chu đáo.\n\n"
                    f"Anh/chị có muốn em đặt lịch hẹn trước cho mình không ạ?"
                )

            # 1.6b Issue: FaceID
            elif issue == 'faceid':
                return (
                    f"Dạ đối với dòng **{dev_name}** bị lỗi FaceID (báo sự cố TrueDepth, di chuyển lên xuống không nhận diện), kỹ thuật viên bên em xử lý khôi phục giữ nguyên linh kiện gốc ạ! 👁️✨\n\n"
                    f"• **Chi phí sửa FaceID {dev_name}:** Chỉ từ **850,000đ** (tiết kiệm hơn rất nhiều so với thay cụm camera/màn hình mới).\n"
                    f"• **Thời gian xử lý:** Từ **60 - 90 phút**, lấy ngay trong ngày.\n"
                    f"• **Bảo hành:** Bảo hành 6 tháng 1-đổi-1.\n\n"
                    f"Anh/chị có muốn em hỗ trợ đặt lịch hẹn trước để kỹ thuật viên chuẩn bị máy đo vi mạch đón tiếp mình chu đáo không ạ? 😊"
                )

            # 1.7 Issue: Charging
            elif issue == 'charging':
                return (
                    f"Dạ đối với lỗi sạc chập chờn hoặc không vào điện trên dòng **{dev_name}**, nguyên nhân thường do cụm chân sạc bị oxy hóa hoặc lỏng chân cáp ạ! 🔌✨\n\n"
                    f"• **Chi phí thay cụm chân sạc:** Chỉ từ **350,000đ** trọn gói.\n"
                    f"• **Thời gian xử lý:** Chỉ **30 - 45 phút**, anh/chị ngồi quan sát trực tiếp và lấy máy ngay.\n"
                    f"• **Bảo hành:** Bảo hành 6 tháng chu đáo.\n\n"
                    f"Anh/chị mang máy qua chi nhánh RepairFlow để kỹ thuật viên kiểm tra chân sạc miễn phí cho mình nhé ạ!"
                )

            # 1.8 Issue: No Power / Motherboard
            elif issue == 'no_power':
                return (
                    f"Dạ đối với dòng **{dev_name}** bị mất nguồn hoặc sập nguồn bật không lên, chi phí xử lý chập nguồn IC PMIC tại RepairFlow là từ **950,000đ** (bảo hành 3 - 6 tháng) ạ!\n\n"
                    f"• Kỹ thuật viên sẽ dùng đồng hồ cấp dòng chuyên dụng để đo vi mạch và xác định chính xác nguyên nhân lỗi (do kiệt pin, chân sạc hay chập IC nguồn).\n"
                    f"• Kiểm tra máy và tư vấn phương án khắc phục là **HOÀN TOÀN MIỄN PHÍ 100%** — anh/chị đồng ý giá mới tiến hành sửa, không sửa không mất phí nào ạ!\n\n"
                    f"Anh/chị đang ở gần chi nhánh Quận 1 (TP.HCM) hay Đống Đa (Hà Nội) hơn ạ?"
                )

            # 1.9 General Device Mention with matching services in context_docs
            service_docs = [
                d for d in context_docs
                if d.get("metadata", {}).get("source") in ("service", "spare_part")
            ]
            if service_docs:
                lines = [f"Dạ với dòng **{dev_name}**, em xin gửi thông tin dịch vụ và linh kiện có sẵn tại hệ thống bên em ạ:\n"]
                for s in service_docs[:3]:
                    meta = s.get("metadata", {})
                    title = s.get("title", "")
                    content = s.get("content", "")
                    price = meta.get("price", "0")
                    try:
                        price_num = int(float(price))
                        price_str = f"{price_num:,}đ" if price_num > 0 else "Liên hệ kiểm tra"
                    except Exception:
                        price_str = "Liên hệ kiểm tra"
                    svc_name = title or (content.splitlines()[0] if content else "Dịch vụ")
                    lines.append(f"• **{svc_name}**: **{price_str}**")

                lines.append("\n💡 **Cam kết tại RepairFlow:**")
                lines.append("- Giá trọn gói công tháo lắp, kiểm tra máy MIỄN PHÍ 100%.")
                lines.append("- Xem trực tiếp kỹ thuật viên thao tác, lấy ngay sau 30 - 60 phút.")
                lines.append("- Bảo hành linh kiện chính hãng chu đáo từ 6 đến 12 tháng.\n")
                lines.append("Anh/chị có muốn em hỗ trợ đặt lịch hẹn trước để nhận ưu đãi giảm 10% công sửa không ạ?")
                return "\n".join(lines)

            # Default device reply (distinguish generic brand name from exact model)
            if dev_name in ('iPhone', 'Samsung Galaxy', 'Xiaomi / Redmi', 'Oppo', 'Vivo', 'Realme'):
                return (
                    f"Dạ bên em nhận kiểm tra và sửa chữa hầu hết các dòng **{dev_name}** ạ! 📱✨\n\n"
                    f"Để em báo giá linh kiện chuẩn và chính xác nhất, anh/chị cho em biết **đời máy cụ thể** _(ví dụ: iPhone 13 Pro, Samsung S23...)_ và **tình trạng máy đang gặp phải** nhé ạ! *(Kiểm tra máy tại RepairFlow hoàn toàn MIỄN PHÍ 100% ạ)* 😊"
                )
            return (
                f"Dạ em đã ghi nhận thông tin dòng máy **{dev_name}** của mình rồi ạ! 📱✨\n\n"
                f"Tại RepairFlow, bên em có sẵn đầy đủ linh kiện chính hãng cho dòng {dev_name} và kiểm tra máy hoàn toàn **MIỄN PHÍ 100%**.\n"
                f"Hiện tại máy của mình đang cần hỗ trợ dịch vụ nào (thay màn hình, thay pin, vệ sinh máy hay sửa chữa phần cứng) để em báo giá chi tiết cho mình nhé ạ!"
            )

        # ─── CASE 1B: Context has device, user replies with ambiguous breakage ('bị vỡ', 'vỡ rồi') ─
        if context.device_model and not cur_issue and any(
            k in msg_norm for k in ['bi vo', 'vo roi', 'bi nut', 'nut roi', 'rot be', 'roi vo']
        ):
            return (
                f"Dạ chia buồn cùng anh/chị ạ! 🥺 Với chiếc **{context.device_model}** bị vỡ/nứt đó, anh/chị cho em hỏi nhanh:\n"
                f"• Màn hình hiện tại **vẫn hiển thị rõ và cảm ứng bình thường** (chỉ rạn nứt lớp kính ngoài), hay đã **bị sọc, đốm mực hoặc đơ/tối đen** rồi ạ?\n\n"
                f"💡 Nếu vẫn hiển thị & vuốt bình thường thì chỉ cần **ép kính** tiết kiệm đến **70%** chi phí so với thay cả cụm màn đó ạ!"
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
                        f"Dạ tuyệt vời ạ! Như vậy máy{dev_str} của anh/chị **CHỈ CẦN ÉP KÍNH** (thay mặt kính ngoài) thôi chứ KHÔNG CẦN phải thay cả cụm màn hình đâu ạ! 🎉✨\n\n"
                        f"• **Tiết kiệm vượt trội:** Chi phí ép kính tiết kiệm đến **70% - 80%** so với thay màn hình (chỉ từ 450,000đ - 850,000đ tùy dòng máy).\n"
                        f"• **Giữ trọn màn zin:** Giữ nguyên được tấm nền hiển thị và cảm ứng ZIN nguyên bản của máy.\n"
                        f"• **Công nghệ hiện đại:** Sử dụng máy ép chân không tiêu chuẩn phòng sạch, lấy ngay sau **60 - 90 phút**.\n"
                        f"• **Bảo hành:** Bảo hành 12 tháng keo bọt và bám bụi màn hình.\n\n"
                        + (f"Anh/chị có muốn em hỗ trợ đặt lịch hẹn trước để khi ghé cửa hàng được kỹ thuật viên ưu tiên ép kính lấy ngay không ạ? 😊"
                           if context.device_model else
                           "Anh/chị đang dùng model máy nào (ví dụ iPhone 11, iPhone 13, Samsung S22...) để em báo giá ép kính trọn gói chính xác nhất cho mình nhé ạ?")
                    )
                elif screen_cond == 'display_broken':
                    return (
                        f"Dạ chia buồn cùng anh/chị, hiện tượng màn hình xuất hiện sọc ngang/dọc, đốm đen chảy mực hoặc đơ liệt cảm ứng là do phôi hiển thị bên trong đã bị tổn thương rồi ạ. 🥺\n\n"
                        f"Trường hợp này giải pháp an toàn và triệt để nhất là **thay nguyên cụm màn hình mới** ạ:\n"
                        f"• Tại RepairFlow, bên em cam kết 100% màn hình chính hãng hoặc màn OLED chuẩn chất lượng cao.\n"
                        f"• Anh/chị được ngồi quan sát **TRỰC TIẾP** kỹ thuật viên thay thế, lấy máy ngay sau **45 - 60 phút**.\n"
                        f"• Bảo hành điện tử từ **6 đến 12 tháng** (1-đổi-1 mới ngay nếu lỗi).\n\n"
                        + (f"Đối với {context.device_model}, anh/chị có muốn em hỗ trợ đặt lịch hẹn để chuẩn bị sẵn màn hình đón tiếp mình chu đáo không ạ?"
                           if context.device_model else
                           "Anh/chị đang dùng model máy nào để em kiểm tra kho và báo giá màn hình chính hãng tốt nhất cho mình nhé ạ!")
                    )

        # ─── CASE 3: Bot asked Location (`ASK_LOCATION`) ─────────────────────────
        # User replied with location / city / district
        loc = classify_location_answer(message)
        if loc:
            if loc == 'hcm':
                return (
                    "Dạ nếu anh/chị ở khu vực TP.HCM, chi nhánh thuận tiện nhất là tại:\n\n"
                    "📍 **RepairFlow Bến Thành — Quận 1:**\n"
                    "- **Địa chỉ:** 123 Nguyễn Trãi, Phường Bến Thành, Quận 1, TP.HCM\n"
                    "- **Giờ mở cửa:** 08:00 - 21:00 (mở cửa xuyên suốt tất cả các ngày trong tuần, kể cả Thứ 7, Chủ Nhật và ngày Lễ)\n"
                    "- **Bãi đỗ xe:** Có chỗ đỗ xe máy và xe ô tô rộng rãi, nhân viên bảo vệ dắt xe MIỄN PHÍ 🚗🛵\n"
                    "- **Hotline:** 1800-6868\n\n"
                    "Anh/chị dự kiến hôm nay hay ngày mai ghé để em báo kỹ thuật viên chuẩn bị đón tiếp mình chu đáo nhé ạ! 😊"
                )
            elif loc == 'hn':
                return (
                    "Dạ nếu anh/chị ở khu vực Hà Nội, chi nhánh thuận tiện nhất là tại:\n\n"
                    "📍 **RepairFlow Đống Đa — Hà Nội:**\n"
                    "- **Địa chỉ:** 456 Lê Duẩn, Phường Phương Liên, Quận Đống Đa, Hà Nội\n"
                    "- **Giờ mở cửa:** 08:00 - 21:00 (làm việc tất cả các ngày, kể cả Thứ 7, Chủ Nhật và Lễ Tết)\n"
                    "- **Bãi đỗ xe:** Có chỗ đỗ ô tô và xe máy rộng rãi, bảo vệ trông coi miễn phí 🚗🛵\n"
                    "- **Hotline:** 1800-6868\n\n"
                    "Anh/chị dự kiến tầm mấy giờ ghé cửa hàng được để em xếp bàn kỹ thuật ưu tiên cho mình nhé ạ! 😊"
                )
            elif loc == 'province':
                return (
                    "Dạ nếu anh/chị đang ở các tỉnh khác ngoài Hà Nội và TP.HCM, mình hoàn toàn có thể gửi máy qua đường bưu điện (Viettel Post, VNPost, GHTK...) về chi nhánh bên em ạ! 📦✨\n\n"
                    "**Quy trình tiếp nhận máy từ xa an tâm tuyệt đối:**\n"
                    "1. Khi bưu kiện đến, nhân viên sẽ quay video khui hộp kiểm tra tình trạng ngoại quan máy.\n"
                    "2. Kỹ thuật viên kiểm tra máy toàn diện và gọi điện báo lỗi kèm chi phí chính xác trước.\n"
                    "3. Anh/chị đồng ý bên em mới tiến hành sửa. Sau khi sửa xong và test kỹ, bên em đóng gói bảo hiểm gửi trả máy về tận nhà cho mình ạ!\n\n"
                    "Anh/chị cần em hướng dẫn thông tin gửi máy đến chi nhánh nào ạ?"
                )

        # ─── CASE 4: User asked follow-up Price / Duration / Warranty / Repairable ───
        if followup and (context.device_model or context.issue_category):
            dev_name = context.device_model or "thiết bị của mình"
            issue = context.issue_category or "dịch vụ"

            if followup == 'price':
                if context.device_model and is_newer_unlisted_device(context.device_model) and not _has_catalog_match_for_device(context.device_model, context_docs):
                    return _format_newer_device_reply(context.device_model, issue)
                if issue == 'battery':
                    return (
                        f"Dạ chi phí thay pin cho dòng **{dev_name}** trọn gói chỉ từ **450,000đ - 650,000đ** (đã bao gồm công tháo lắp và kiểm tra máy miễn phí, không phát sinh chi phí nào khác) ạ! 🔋\n\n"
                        f"Bên em dùng pin chính hãng bảo hành 12 tháng 1-đổi-1. Anh/chị có muốn em đặt lịch hẹn trước cho mình không ạ?"
                    )
                elif issue in ('cleaning_thermal', 'software'):
                    if _is_laptop_or_pc(dev_name, context.device_category):
                        return (
                            f"Dạ gói vệ sinh máy toàn diện + tra keo tản nhiệt cao cấp cho **{dev_name}** chỉ từ **150,000đ - 250,000đ** trọn gói ạ! ❄️\n\n"
                            f"Thời gian làm trực tiếp chỉ 30 - 45 phút lấy liền tại chỗ. Anh/chị ghé giờ nào được ạ?"
                        )
                    return (
                        f"Dạ kiểm tra máy, test độ chai pin và tối ưu phần mềm cho **{dev_name}** tại RepairFlow là **MIỄN PHÍ 100%** ạ! 😊\n\n"
                        f"Nếu kiểm tra ra pin chai cần thay mới để máy mượt lại thì chi phí chỉ từ **450,000đ - 650,000đ** (lấy ngay 30 phút); còn lỗi phần mềm nhẹ thường chỉ **100,000đ - 200,000đ** (chỉ làm khi anh/chị đồng ý giá). Anh/chị có muốn ghé kiểm tra miễn phí không ạ?"
                    )
                elif issue == 'screen_glass':
                    return (
                        f"Dạ chi phí ép mặt kính ngoài cho dòng **{dev_name}** chỉ từ **850,000đ** thôi ạ (tiết kiệm đến 70% so với thay cụm màn hình)! ✨\n\n"
                        f"Bảo hành 12 tháng keo bọt. Anh/chị có muốn em giữ lịch hẹn làm ngay cho mình không ạ?"
                    )
                elif issue == 'screen_display':
                    screen_range = "**2,200,000đ**" if _is_laptop_or_pc(dev_name, context.device_category) else "**1,850,000đ - 3,500,000đ** tùy đời máy và loại màn OLED / zin"
                    return (
                        f"Dạ giá thay màn hình chính hãng cho **{dev_name}** khoảng {screen_range} (bảo hành 6 - 12 tháng) ạ! 📱\n\n"
                        f"Anh/chị ghé chi nhánh để kỹ thuật viên kiểm tra máy miễn phí và tư vấn phương án tiết kiệm nhất cho mình nhé!"
                    )
                else:
                    return (
                        f"Dạ chi phí sửa chữa cho **{dev_name}** còn tùy thuộc vào bộ phận cần xử lý ạ _(ví dụ: thay pin từ 450k, ép kính từ 450k-850k, thay chân sạc từ 350k, kiểm tra lỗi tổng quát **MIỄN PHÍ 100%**)_.\n\n"
                        f"Anh/chị đang muốn em báo giá cụ thể cho bộ phận hay lỗi nào trên **{dev_name}** ạ? 😊"
                    )

            elif followup == 'repairable':
                issue_note = f" (lỗi **{context.issue_category}**)" if context.issue_category else ""
                return (
                    f"Dạ hoàn toàn **kiểm tra và sửa được bình thường** ạ! Với dòng **{dev_name}**{issue_note}, kỹ thuật viên RepairFlow sẽ kiểm tra trực tiếp tình trạng máy **MIỄN PHÍ 100%** rồi báo phương án và giá chính xác trước — anh/chị đồng ý mới làm, không sửa không mất phí nào ạ! 😊\n\n"
                    + ("Anh/chị có muốn đặt lịch ghé cửa hàng kiểm tra ngay không ạ?" if context.issue_category else f"Hiện tại chiếc **{dev_name}** của mình đang bị tình trạng cụ thể như thế nào ạ?")
                )

            elif followup == 'duration':
                return (
                    f"Dạ đối với dịch vụ này trên dòng **{dev_name}**, thời gian xử lý chỉ mất từ **30 đến 60 phút** thôi ạ! ⏱️\n\n"
                    f"Anh/chị được ngồi quan sát TRỰC TIẾP toàn bộ quá trình kỹ thuật viên thao tác và **LẤY MÁY NGAY** trong ngày, hoàn toàn không phải để máy lại qua đêm đâu ạ!\n\n"
                    f"Anh/chị có muốn em hỗ trợ đặt lịch hẹn trước để khi ghé cửa hàng được làm ngay không ạ?"
                )

            elif followup == 'warranty':
                return (
                    f"Dạ chính sách bảo hành tại RepairFlow cho dịch vụ này rất chu đáo ạ:\n\n"
                    f"- Thay pin: Bảo hành **12 tháng 1-đổi-1 mới ngay** nếu chai pin hay sụt nguồn.\n"
                    f"- Thay màn hình / ép kính: Bảo hành từ **6 đến 12 tháng**.\n"
                    f"- Toàn bộ là bảo hành điện tử tiện lợi, tra cứu trực tiếp theo Số điện thoại của anh/chị.\n\n"
                    f"Anh/chị hoàn toàn yên tâm khi sửa chữa tại RepairFlow nhé ạ! 😊"
                )

        # ─── CASE 5: Bot asked Booking (`ASK_BOOKING`), User confirmed ───────────
        if is_affirmative_booking(message):
            dev_str = f" cho máy **{context.device_model}**" if context.device_model else ""
            issue_str = f" ({context.issue_category})" if context.issue_category else ""
            return (
                f"Dạ tuyệt vời ạ! Em sẽ giữ lịch hẹn ưu tiên{dev_str}{issue_str} và áp dụng ngay **ưu đãi giảm 10% công sửa** cho mình nhé! 🎉✨\n\n"
                f"Để em hoàn tất phiếu hẹn và gửi tin nhắn xác nhận, anh/chị cho em xin **Họ và tên** cùng **Số điện thoại** liên hệ của mình nhé ạ! 😊"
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
            dev_note = f" cho dòng **{dev_name}**" if dev_name else " cho hầu hết các dòng Laptop và PC"
            return (
                f"Dạ bên em **CÓ hỗ trợ kiểm tra và nâng cấp RAM / ổ cứng SSD**{dev_note} ạ! 💻✨\n\n"
                f"Vì mỗi máy hỗ trợ chuẩn RAM (DDR4/DDR5, gắn rời hay hàn chết) và chuẩn SSD (NVMe/SATA) khác nhau, "
                + (
                    "anh/chị có muốn ghé cửa hàng để kỹ thuật viên kiểm tra khe cắm và báo giá nâng cấp chính xác miễn phí không ạ? 😊"
                    if dev_name else
                    "anh/chị cho em biết **tên/mã Laptop hoặc PC** mình đang dùng để kỹ thuật viên kiểm tra khả năng nâng cấp và báo giá chi tiết cho mình nhé ạ! 😊"
                )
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
            dev_part = f" trên **{dev_name}**" if dev_name else ""
            return (
                f"Dạ câu hỏi này rất thực tế ạ, bên em luôn tư vấn theo hướng **tiết kiệm và đáng tiền nhất** cho mình: 😊\n\n"
                f"• **Nên sửa:** Nếu tổng chi phí sửa{dev_part} dưới **30% - 40% giá trị máy hiện tại** và các linh kiện chính (mainboard, màn hình) vẫn còn tốt — ví dụ chỉ thay pin (~450k - 650k), ép kính hoặc thay chân sạc — sửa xong dùng ổn định thêm 1 - 2 năm sẽ tiết kiệm hơn nhiều so với mua máy mới.\n"
                f"• **Cân nhắc đổi máy:** Nếu máy đã quá cũ hoặc hư nặng cùng lúc nhiều bộ phận lớn (hư cả màn + main) khiến tiền sửa tiệm cận giá mua máy khác.\n\n"
                f"💡 **Kiểm tra lỗi và báo giá tại RepairFlow hoàn toàn MIỄN PHÍ 100%** — anh/chị cứ mang máy qua hoặc nhắn em **tên máy + tình trạng lỗi**, em ước lượng chi phí luôn để anh/chị dễ cân nhắc nhé ạ!"
            )

        # 3. Trade-in / Selling old device
        if any(k in msg_norm for k in ['thu mua', 'mua lai may', 'ban lai may', 'ban xac', 'thanh ly may', 'thu cu doi moi']):
            return (
                "Dạ cảm ơn anh/chị đã hỏi ạ! Hiện tại **RepairFlow chuyên sâu 100% về kiểm tra, bảo dưỡng và sửa chữa** điện thoại, laptop, tablet nên bên em **chưa triển khai dịch vụ thu mua máy cũ hoặc bán máy mới** ạ. 🙏\n\n"
                "Tuy nhiên, nếu anh/chị cần kiểm tra tình trạng linh kiện máy cũ, thay pin hay ép kính cho đẹp trước khi nhượng lại hoặc để tiếp tục dùng ổn định thì kỹ thuật viên hỗ trợ kiểm tra **MIỄN PHÍ 100%** luôn nhé ạ! 😊"
            )

        # 4. Retail sales / Advice choosing a new phone/laptop
        if any(k in msg_norm for k in [
            'co ban dien thoai', 'ban dien thoai khong', 'ban dien thoai ko', 'ban dien thoai k',
            'co ban iphone', 'co ban laptop', 'co ban may cu', 'co ban may moi',
            'chon mua iphone', 'tu van chon mua', 'tu van mua may moi', 'mua may nao'
        ]):
            return (
                "Dạ hiện tại **RepairFlow là trung tâm kỹ thuật chuyên sửa chữa & bảo dưỡng thiết bị**, bên em không kinh doanh bán lẻ điện thoại hay laptop mới/cũ ạ! 🙏\n\n"
                "Tuy vậy, nếu anh/chị đang định mua máy lướt/cũ bên ngoài và cần thợ check độ zin (pin, màn hình, mainboard), hoặc sau này sử dụng cần thay pin, ép kính, vệ sinh bảo dưỡng thì cứ ghé RepairFlow — kiểm tra **MIỄN PHÍ 100%** rất chu đáo ạ! 😊"
            )

        # 5. Service trust / quality reassurance questions ('uy tín không', 'luộc đồ không', 'linh kiện zin không')
        if any(k in msg_norm for k in [
            'uy tin khong', 'uy tin ko', 'uy tin k', 'co uy tin',
            'luoc do', 'trao do', 'zin khong', 'chinh hang khong', 'tin tuong'
        ]):
            return (
                "Dạ anh/chị hoàn toàn yên tâm khi gửi gắm máy tại **RepairFlow** ạ! 🛡️✨\n\n"
                "• **Minh bạch 100%:** Với các lỗi thay pin, màn hình, ép kính, chân sạc..., anh/chị được **ngồi xem trực tiếp** kỹ thuật viên làm và lấy ngay sau 30 - 60 phút.\n"
                "• **Cam kết không tráo linh kiện:** Nếu cần để máy đo main chuyên sâu, khách hàng được **ký tên & chụp ảnh niêm phong** lên từng linh kiện (bồi thường gấp 10 lần nếu có tráo đổi).\n"
                "• **Linh kiện chuẩn + bảo hành điện tử:** 100% linh kiện chính hãng, bảo hành **6 - 12 tháng 1-đổi-1** và kiểm tra lỗi hoàn toàn **MIỄN PHÍ** ạ!"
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
                "báo giá sửa chữa hay đặt lịch hẹn gì không ạ? Cứ nhắn tự nhiên với em nhé!"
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
                "Khi nào cần kiểm tra máy, báo giá hay đặt lịch sửa chữa cứ nhắn em Linh nhé ạ!"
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
                    "Dạ em cảm ơn anh/chị đã hỏi thăm dễ thương quá ạ! 😊 Em Linh lúc nào cũng sẵn sàng năng lượng hỗ trợ mình 24/7 luôn. "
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

        # 4b. Device model stated standalone without symptom, price ask, or shop question
        # Prevents tiny local LLMs from misclassifying brand names like "Motorola" as motorbikes.
        if cur_dev and not cur_issue and not followup and len(msg_norm.split()) <= 7 and not any(
            k in msg_norm for k in ['bao nhieu', 'gia ', 'sua duoc', 'thay duoc', 'co nhan']
        ):
            display_dev = raw.strip() if len(msg_norm.split()) <= 5 else cur_dev
            return (
                f"Dạ bên em có tiếp nhận kiểm tra và sửa chữa dòng **{display_dev}** ạ! 📱💻\n\n"
                f"Không biết chiếc **{display_dev}** của anh/chị hiện đang gặp tình trạng gì "
                f"_(vỡ kính/màn hình, chai pin, lỗi sạc, đơ lag hay cần báo giá dịch vụ gì)_ để em hỗ trợ tư vấn chuẩn nhất cho mình ạ? 😊\n"
                f"*(Kiểm tra & báo giá tại RepairFlow hoàn toàn **MIỄN PHÍ 100%** ạ)*"
            )

        # 5a. General "is it repairable?" without naming device
        if followup == 'repairable':
            return (
                "Dạ bên em chuyên nhận kiểm tra và sửa chữa hầu hết các dòng **điện thoại (iPhone, Samsung, Oppo, Xiaomi...), Laptop/MacBook, iPad và Smartwatch** ạ! 🔧✨\n\n"
                "Anh/chị đang dùng **máy gì** và máy hiện **đang gặp tình trạng lỗi nào** _(vỡ kính, sọc màn, chai pin, sạc không vào, sập nguồn...)_ "
                "để em kiểm tra khả năng xử lý và báo chi phí dự kiến cho mình nhé ạ! *(Kiểm tra lỗi tại RepairFlow hoàn toàn MIỄN PHÍ 100%)*"
            )

        # 5b. Price inquiry missing device model (when not answered by context)
        is_price_ask = (followup == 'price') or any(k in msg_norm for k in [
            'bao nhieu', 'gia sao', 'het bao nhieu', 'may tien', 'cai do bao nhieu', 'chi phi sao'
        ])
        if is_price_ask and not cur_dev and not dev_ref:
            if cur_issue == 'screen_display' or 'man hinh' in msg_norm or 'man' in msg_norm:
                return (
                    "Dạ chi phí thay màn hình phụ thuộc vào **đời máy** và tình trạng thực tế của phôi hiển thị ạ: 📱\n\n"
                    "• Nếu màn vẫn hiển thị rõ, cảm ứng mượt mà chỉ vỡ kính ngoài: **Chỉ cần ép kính** từ **450,000đ - 850,000đ** (tiết kiệm ~70%).\n"
                    "• Nếu màn bị sọc, đốm mực, đen hoặc liệt cảm ứng cần thay nguyên cụm: Phổ biến từ **1,850,000đ - 4,800,000đ** tùy dòng máy (Laptop từ 2,200,000đ).\n\n"
                    "Anh/chị đang dùng **máy model nào** để em báo giá chính xác nhất cho mình nhé ạ? 😊"
                )
            if cur_issue == 'screen_glass':
                return (
                    "Dạ chi phí ép mặt kính ngoài tại RepairFlow chỉ từ **450,000đ - 850,000đ** tùy đời máy _(giữ nguyên màn zin và bảo hành 12 tháng keo bọt)_ ạ! ✨\n\n"
                    "Anh/chị đang dùng **đời máy nào** để em kiểm tra bảng giá chuẩn gửi mình nhé?"
                )
            if cur_issue == 'battery' or 'pin' in msg_norm:
                return (
                    "Dạ chi phí thay pin chính hãng tại RepairFlow bảo hành **12 tháng 1-đổi-1** và lấy ngay trong ngày ạ: 🔋\n\n"
                    "• **Pin điện thoại (iPhone, Samsung...):** Chỉ từ **450,000đ - 650,000đ**.\n"
                    "• **Pin Laptop / MacBook:** Từ **950,000đ - 1,850,000đ**.\n\n"
                    "Anh/chị đang dùng **máy gì** để em báo mức giá chính xác theo model nhé ạ?"
                )
            if cur_issue == 'charging':
                return (
                    "Dạ thay/vệ sinh chân sạc phổ biến từ **350,000đ - 550,000đ** tùy dòng máy (trường hợp chỉ bám bụi oxy hóa nhẹ bên em vệ sinh **MIỄN PHÍ** luôn ạ)! 🔌\n\n"
                    "Anh/chị đang dùng **máy model nào** vậy ạ?"
                )
            return (
                "Dạ chi phí sửa chữa phụ thuộc vào **đời máy** và **bộ phận cần xử lý** ạ! 😊\n"
                "_(Tham khảo: thay pin điện thoại từ **450k - 650k**, ép kính từ **450k - 850k**, thay chân sạc từ **350k**, vệ sinh laptop/PC **150k - 350k**; kiểm tra lỗi **MIỄN PHÍ 100%**)._\n\n"
                "Anh/chị cho em biết mình đang dùng **máy gì** và **máy đang bị lỗi thế nào** để em tra bảng giá chuẩn gửi mình nhé ạ! 📱💻"
            )

        # 5c. Symptom stated WITHOUT any device model
        if not cur_dev and not dev_ref:
            is_phone_mentioned = bool(re.search(r'\b(dien thoai|dt)\b', msg_norm))
            device_hint = "điện thoại hãng/đời nào _(ví dụ: iPhone 13, Samsung S22, Oppo...)_" if is_phone_mentioned else "**điện thoại hay laptop model nào** _(ví dụ: iPhone 13, Samsung S22, Dell...)_"

            if cur_issue == 'screen_glass':
                return (
                    f"Dạ dịch vụ **ép mặt kính ngoài** (công nghệ hút chân không phòng sạch) giúp giữ nguyên được phôi màn hình + cảm ứng zin của máy "
                    f"và tiết kiệm đến **70% chi phí** so với thay cả cụm màn _(chỉ từ **450,000đ - 850,000đ** tùy dòng máy, bảo hành 12 tháng keo bọt)_ ạ! ✨\n\n"
                    f"Anh/chị đang dùng {device_hint} và màn hình vẫn hiển thị, cảm ứng bình thường chứ ạ?"
                )
            if cur_issue == 'screen_display':
                return (
                    f"Dạ nghe tình trạng màn hình như vậy bất tiện quá ạ! 🥺 Với lỗi màn hình bị sọc, đốm mực hoặc hư hiển thị thường cần **thay nguyên cụm màn hình mới** "
                    f"(còn nếu màn vẫn lên hình đẹp, cảm ứng bình thường chỉ rạn lớp kính ngoài thì **chỉ cần ép kính** tiết kiệm đến **70%** chi phí ạ!).\n\n"
                    f"Anh/chị đang dùng {device_hint} và màn hình hiện có còn hiển thị/cảm ứng được không ạ để em tư vấn đúng nhất?"
                )
            if any(k in msg_norm for k in ['bi vo', 'vo roi', 'bi nut', 'nut roi', 'be roi', 'rot be']):
                return (
                    f"Dạ chia buồn cùng anh/chị ạ, máy bị rơi vỡ vậy lo lắm ạ! 🥺 Anh/chị cho em hỏi nhanh:\n"
                    f"1. Mình đang dùng {device_hint}?\n"
                    f"2. Màn hình **vẫn hiển thị & cảm ứng bình thường** (chỉ nứt lớp kính ngoài), hay đã **sọc màn / chảy mực / tối đen** rồi ạ?\n\n"
                    f"💡 Nếu chỉ vỡ kính ngoài thì mình chỉ cần **ép kính** tiết kiệm đến **70%** chi phí đó ạ!"
                )
            if cur_issue == 'battery':
                return (
                    f"Dạ tình trạng pin chai nhanh tụt hoặc báo bảo trì dùng rất bất tiện ạ (nếu có dấu hiệu phồng nhẹ thì mình nên thay sớm cho an toàn màn hình nhé)! 🔋\n\n"
                    f"Thay pin điện thoại tại RepairFlow từ **450,000đ - 650,000đ** (Laptop từ **950,000đ - 1,850,000đ**), lấy ngay sau **20 - 45 phút** và bảo hành **12 tháng 1-đổi-1**.\n"
                    f"Anh/chị đang dùng {device_hint} để em báo đúng giá pin giúp mình ạ?"
                )
            if cur_issue == 'no_power' or any(k in msg_norm for k in ['tu nhien tat', 'tu tat nguon', 'tat ngum']):
                return (
                    f"Dạ trường hợp máy tự nhiên tắt hoặc bật không lên nguồn thường do **pin kiệt/chai đột ngột, lỏng cáp nguồn, xung đột hệ thống hoặc lỗi IC nguồn** ạ (không hẳn hư nặng đâu nên anh/chị yên tâm nhé). 🔧\n\n"
                    f"Anh/chị tạm thời **không nên cố cắm sạc liên tục** nếu thấy máy nóng bất thường, và cho em biết mình đang dùng {device_hint} "
                    f"(máy trước đó có từng bị rơi hay dính ẩm không ạ)? Bên em hỗ trợ **kiểm tra đo nguồn MIỄN PHÍ 100%** lấy ngay ạ!"
                )
            if cur_issue == 'cleaning_thermal':
                return (
                    f"Dạ tình trạng máy chạy chậm/đơ lag có thể do nhiều nguyên nhân tùy loại thiết bị ạ: 😊\n"
                    f"• **Nếu là điện thoại/tablet:** Thường do bộ nhớ đầy, app chạy ngầm, pin chai gây giảm xung nhịp hoặc lỗi phần mềm.\n"
                    f"• **Nếu là Laptop/PC:** Thường do bụi bám khe tản nhiệt, khô keo tản nhiệt khiến máy nóng và tụt hiệu năng, hoặc ổ cứng/RAM quá tải.\n\n"
                    f"Bên em hỗ trợ **kiểm tra sức khỏe pin, ổ cứng và tối ưu phần mềm MIỄN PHÍ 100%**! Anh/chị đang dùng {device_hint} vậy ạ?"
                )
            if cur_issue in ('charging', 'camera', 'faceid', 'audio', 'keyboard'):
                return (
                    f"Dạ vấn đề này bên em xử lý rất nhanh và **kiểm tra lỗi MIỄN PHÍ 100%** trước khi báo giá ạ! 😊\n\n"
                    f"Anh/chị cho em biết mình đang dùng {device_hint} để em tư vấn đúng linh kiện và chi phí chuẩn cho mình nhé!"
                )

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
