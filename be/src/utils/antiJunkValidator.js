'use strict';

/**
 * Anti-Junk & Anti-Spam Validator Utility for Order Booking
 * Prevents orders from being created with meaningless, fake, vulgar, or troll information.
 */

function removeAccents(str) {
  if (!str) return '';
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase();
}

/**
 * Validate Họ và tên khách hàng
 */
function validateCustomerName(name) {
  if (!name || typeof name !== 'string') {
    return { isValid: false, message: 'Vui lòng cung cấp họ và tên khách hàng.' };
  }

  const clean = name.trim();
  const norm = removeAccents(clean);

  if (clean.length < 2 || clean.length > 50) {
    return { isValid: false, message: 'Họ và tên khách hàng phải từ 2 đến 50 ký tự.' };
  }

  // Không chứa chữ số
  if (/\d/.test(clean)) {
    return { isValid: false, message: 'Họ và tên không được chứa chữ số.' };
  }

  // Không chứa ký tự đặc biệt
  if (/[!@#$%^&*()_+=~<>{}[\];:\/\\?|`"']/.test(clean)) {
    return { isValid: false, message: 'Họ và tên không được chứa ký tự đặc biệt.' };
  }

  // Danh sách từ khóa troll, rác, placeholder
  const trollNames = [
    'con cho', 'thang cho', 'do ngu', 'thang ngu', 'thang dien', 'con dien',
    'thang khung', 'con khung', 'mat lon', 'ham lon', 'mat day', 'bien di', 'cut di',
    'oc cho', 'suc vat', 'abc', 'xyz', 'abcxyz', 'test', 'tester', 'testing', 'admin', 'root',
    'khong co', 'ai do', 'nguoi la', 'chua biet', 'vo danh', 'hahaha', 'hihihi',
    'hohoho', 'hehehe', 'blabla', 'tong thong', 'chu tich nuoc', 'nguoi ngoai hanh tinh',
    'batman', 'superman', 'spiderman', 'sat thu', 'dai de', 'chua te', 'than chet',
    'khong ten', 'chua co ten', 'gi cung duoc', 'tuy y', 'tao ne', 'bo may', 'linh tinh',
    'nguoi dung', 'khach hang', 'khach', 'user', 'anonymous', 'null', 'undefined',
    'dat cho vui', 'cho vui', 'choi', 'spam', 'asdf', 'qwerty', 'zxcv', 'asdfgh', 'hjkl',
    'tam', 'khong biet', 'chua ro', 'demo', 'khach vang lai'
  ];

  const words = norm.split(/\s+/);
  if (trollNames.some((t) => norm.includes(t)) || words.some((w) => trollNames.includes(w))) {
    return { isValid: false, message: 'Họ và tên có vẻ không hợp lệ hoặc là tên ảo/troll. Vui lòng cung cấp họ tên thật.' };
  }

  // Phụ âm liên tiếp (keyboard smash)
  if (/[bcdfghjklmnpqrstvwxz]{4,}/.test(norm)) {
    return { isValid: false, message: 'Họ và tên chứa chuỗi phụ âm bất thường do gõ phím ngẫu nhiên.' };
  }

  // Mỗi từ dài >= 2 phải chứa ít nhất 1 nguyên âm
  for (const w of words) {
    const cleanWord = w.replace(/[^a-z]/g, '');
    if (cleanWord.length >= 2 && !/[aeiouy]/.test(cleanWord)) {
      return { isValid: false, message: 'Họ và tên không đúng định dạng ngôn ngữ tự nhiên.' };
    }
  }

  // Ký tự lặp liên tiếp 3+ lần (vd: aaa, xxx)
  if (/(.)\1{2,}/.test(norm)) {
    return { isValid: false, message: 'Họ và tên có ký tự lặp bất thường.' };
  }

  return { isValid: true, cleanName: clean };
}

const LEGACY_FEATURE_PHONES = [
  'nokia 1280', 'nokia 105', 'nokia 106', 'nokia 110', 'nokia 1110', 'nokia 1200',
  'nokia 1202', 'nokia 1208', 'nokia 1600', 'nokia 2600', 'nokia 3310', 'nokia 6300',
  'dien thoai cuc gach', 'may cuc gach', 'cuc gach', 'dien thoai phim bam', 'may phim bam', 'ban phim so'
];

/**
 * Shared plausibility inspection for device model strings / chat queries.
 * Returns { category, message } or null if plausible.
 */
function inspectDeviceModel(text, strictBooking = false) {
  if (!text || typeof text !== 'string') return null;
  const clean = text.trim();
  const norm = removeAccents(clean);
  if (!norm) return null;

  const hasIpNetworkContext = /\b(?:dia\s*chi\s*ip|ip\s*address|static\s*ip|wifi|router|mang)\b/i.test(norm);

  if (!hasIpNetworkContext) {
    const ipM = norm.match(/\b(?:iphone|ip|iporn|ifone)\s*0*(\d{1,5})(?:\s*(pro\s*max|promax|prm|pro|plus|air|mini|ultra|se|e|gs|g|s|c))?\b/i);
    if (ipM) {
      const num = parseInt(ipM[1], 10);
      const rawVar = (ipM[2] || '').trim().toLowerCase();
      const varDisp = rawVar ? (['prm', 'promax', 'pro max'].includes(rawVar) ? ' Pro Max' : ` ${rawVar.charAt(0).toUpperCase() + rawVar.slice(1)}`) : '';
      const disp = `iPhone ${num}${varDisp}`.trim();
      if ([0, 1, 2, 9].includes(num) || num > 17) {
        return {
          category: 'UNREALISTIC_DEVICE_MODEL',
          message: `Dạ em chưa ghi nhận dòng máy **${disp}** trên thị trường ạ (hiện Apple mới phát hành đến **iPhone 17 series**) 😅. Vui lòng kiểm tra lại đúng tên model máy giúp em nhé!`,
        };
      }
    }

    const shortIpM = norm.match(/\b0*(\d{1,4})\s*(pro\s*max|promax|prm|pro|plus)\b(?!\s*(?:gb|tb|mb|inch|hz|w|mah))/i);
    const hasNonApple = /(macbook|mi |redmi|xiaomi|realme|oneplus|oppo|vivo|thinkpad|dell|asus|hp |acer|lenovo|msi|motorola|moto|edge|pixel|huawei|matebook|mate |honor|infinix|tecno|sony|xperia|nokia|surface|samsung|galaxy)/i.test(norm);
    if (shortIpM && !hasNonApple) {
      const num = parseInt(shortIpM[1], 10);
      const rawVar = shortIpM[2].trim().toLowerCase();
      const varDisp = ['prm', 'promax', 'pro max'].includes(rawVar) ? 'Pro Max' : rawVar.charAt(0).toUpperCase() + rawVar.slice(1);
      if ([0, 1, 2, 9].includes(num) || num > 17) {
        return {
          category: 'UNREALISTIC_DEVICE_MODEL',
          message: `Dạ em chưa ghi nhận dòng máy **iPhone ${num} ${varDisp}** trên thị trường ạ (hiện Apple mới phát hành đến **iPhone 17 series**) 😅. Vui lòng nhập lại đúng tên dòng máy nhé!`,
        };
      }
    }
  }

  const ssM = norm.match(/\b(?:(?:samsung|galaxy|ss)\s+)+(?:galaxy\s+)?s0*(\d{1,4})(?:\s*(ultra|plus|\+|fe))?\b/i);
  if (ssM) {
    const num = parseInt(ssM[1], 10);
    if (num === 0 || num === 1 || num === 2 || (num >= 11 && num <= 19) || num > 26) {
      const suf = (ssM[2] || '').trim();
      const disp = `Samsung Galaxy S${num}${suf ? ' ' + suf.toUpperCase() : ''}`;
      return {
        category: 'UNREALISTIC_DEVICE_MODEL',
        message: `Dạ em chưa ghi nhận dòng máy **${disp}** trên thị trường ạ (dòng Samsung Galaxy S chính hãng hiện mới đến **S26 series**) 😅. Vui lòng kiểm tra lại tên máy đúng nhé!`,
      };
    }
  }

  const bareS = norm.match(/\bs0*(\d{2,4})(?:\s*(ultra|plus))?\b/i);
  if (bareS && !/(asus|vivobook|lenovo|ideapad|hp|acer|dell|msi|watch|aw)/i.test(norm)) {
    const num = parseInt(bareS[1], 10);
    const suf = (bareS[2] || '').trim();
    if (num > 26 && (suf || strictBooking)) {
      return {
        category: 'UNREALISTIC_DEVICE_MODEL',
        message: `Dạ em chưa ghi nhận dòng máy **Samsung Galaxy S${num}** trên thị trường ạ (dòng Galaxy S mới đến **S26 series**) 😅. Vui lòng nhập lại tên máy thực tế nhé!`,
      };
    }
  }

  const zM = norm.match(/\bz\s*(fold|flip)\s*0*(\d{1,3})\b/i);
  if (zM) {
    const num = parseInt(zM[2], 10);
    if (num === 0 || num > 8) {
      return {
        category: 'UNREALISTIC_DEVICE_MODEL',
        message: `Dạ dòng máy **Samsung Galaxy Z ${zM[1].toUpperCase()} ${num}** chưa ra mắt trên thị trường ạ. Vui lòng kiểm tra lại tên model máy giúp em nhé!`,
      };
    }
  }

  const macM = norm.match(/\b(?:macbook(?:\s+(?:air|pro))?|mac)\s+m0*(\d{1,3})\b/i);
  if (macM) {
    const num = parseInt(macM[1], 10);
    if (num === 0 || num > 6) {
      return {
        category: 'UNREALISTIC_DEVICE_MODEL',
        message: `Dạ dòng **MacBook M${num}** chưa tồn tại trên thị trường ạ. Vui lòng nhập lại đúng tên máy giúp em nhé!`,
      };
    }
  }

  for (const kw of LEGACY_FEATURE_PHONES) {
    if (new RegExp(`\\b${kw}\\b`).test(norm)) {
      return {
        category: 'LEGACY_FEATURE_PHONE',
        message: 'Hệ thống chuyên về Smartphone, Laptop, Tablet, PC và Smartwatch; các dòng điện thoại phổ thông phím bấm đời cũ (như Nokia 1280) hiện đã ngưng hỗ trợ linh kiện.',
      };
    }
  }

  return null;
}

/**
 * Validate Tên dòng máy / thiết bị
 */
function validateDeviceModel(model) {
  if (!model || typeof model !== 'string') {
    return { isValid: false, message: 'Vui lòng cung cấp tên thiết bị cần kiểm tra/sửa chữa.' };
  }

  const clean = model.trim();
  const norm = removeAccents(clean);

  if (clean.length < 2) {
    return { isValid: false, message: 'Tên thiết bị phải có ít nhất 2 ký tự (Ví dụ: iPhone 14, Dell XPS...).' };
  }

  // Chỉ toàn chữ số hoặc ký tự đặc biệt (vd: "1234", "0000", "???")
  if (/^[\d\s\W_]+$/.test(clean)) {
    return { isValid: false, message: 'Vui lòng nhập tên thiết bị cụ thể (Ví dụ: iPhone 14, Samsung S24, Dell XPS...), không chỉ nhập số hoặc ký tự rời rạc.' };
  }

  // Ký tự lặp bất thường (4+ ký tự giống nhau)
  if (/(.)\1{3,}/.test(norm)) {
    return { isValid: false, message: 'Tên thiết bị chứa ký tự lặp bất thường không hợp lệ.' };
  }

  // Chuỗi gõ phím ngẫu nhiên
  if (/[bcdfghjklmnpqrstvwxz]{5,}/.test(norm)) {
    return { isValid: false, message: 'Tên thiết bị chứa chuỗi ký tự gõ phím ngẫu nhiên không hợp lệ.' };
  }

  // Placeholder / troll / quá chung chung
  const genericOnly = new Set(['may', 'dien thoai', 'dt', 'thiet bi', 'cai may', 'may tinh']);
  if (genericOnly.has(norm)) {
    return { isValid: false, message: 'Vui lòng nêu rõ hãng hoặc dòng máy cụ thể (vd: iPhone 14, Samsung S24, Laptop Dell, iPad Pro...).' };
  }

  const trollDevs = [
    'linh tinh', 'asdf', 'qwerty', 'test', 'tester', 'demo', 'gi cung duoc', 'tuy y',
    'ko biet', 'khong biet', 'thiet bi gi do', 'may gi do', 'do dien tu', 'xxx', 'abc', 'xyz', 'may moc',
    'khong nho ten may', 'ko nho ten may', 'quen ten may', 'khong biet may gi'
  ];
  if (trollDevs.some((t) => norm === t || norm.includes(t))) {
    return { isValid: false, message: 'Vui lòng nhập tên thiết bị hoặc dòng máy cụ thể (vd: iPhone 13, iPad Pro, Dell XPS...).' };
  }

  const inspectErr = inspectDeviceModel(clean, true);
  if (inspectErr) {
    return { isValid: false, message: inspectErr.message };
  }

  // Xe cộ
  const vehicleKws = [
    'xe may', 'xe dap', 'xe dap dien', 'xe dien', 'o to', 'xe hoi', 'xe tai',
    'xe tang', 'tau ngam', 'may bay', 'phi thuyen', 'ten lua', 'wave', 'sh 150',
    'vision', 'air blade', 'exciter', 'winner', 'vespa'
  ];
  for (const k of vehicleKws) {
    if (new RegExp(`\\b${k}\\b`).test(norm)) {
      return { isValid: false, message: 'RepairFlow chỉ sửa chữa thiết bị công nghệ số (Điện thoại, Laptop, Tablet, PC, Smartwatch), không nhận sửa chữa xe cộ.' };
    }
  }

  // Đồ gia dụng / điện lạnh
  const applianceKws = [
    'tu lanh', 'may giat', 'dieu hoa', 'may lanh', 'binh nong lanh', 'lo vi song',
    'noi com dien', 'noi com', 'bep tu', 'bep ga', 'may hut mui', 'may hut bui',
    'may rua bat', 'may loc nuoc', 'quat gio', 'quat tran', 'quat cay', 'tivi'
  ];
  for (const k of applianceKws) {
    if (new RegExp(`\\b${k}\\b`).test(norm) && !norm.includes('quat tan nhiet') && !norm.includes('quat laptop')) {
      return { isValid: false, message: 'RepairFlow không nhận sửa chữa đồ gia dụng / điện lạnh gia đình.' };
    }
  }

  // Đồng hồ cơ truyền thống
  const mechKws = ['dong ho co', 'dong ho co khi', 'chay co', 'automatic', 'rolex', 'seiko co', 'orient co'];
  if (mechKws.some((k) => norm.includes(k)) && !norm.includes('apple watch') && !norm.includes('galaxy watch') && !norm.includes('smartwatch')) {
    return { isValid: false, message: 'RepairFlow chuyên về smartwatch (Apple Watch, Galaxy Watch...) và chưa nhận sửa đồng hồ cơ truyền thống.' };
  }

  return { isValid: true, cleanModel: clean };
}

/**
 * Validate Mô tả lỗi / Tình trạng máy
 */
function validateIssueDescription(issue) {
  if (!issue || typeof issue !== 'string') {
    return { isValid: false, message: 'Vui lòng mô tả tình trạng lỗi hoặc dịch vụ cần thực hiện.' };
  }

  const clean = issue.trim();
  const norm = removeAccents(clean);

  if (clean.length < 4) {
    return { isValid: false, message: 'Mô tả tình trạng lỗi cần ít nhất 4 ký tự để kỹ thuật viên chuẩn bị phương án kiểm tra.' };
  }

  // Chuỗi gõ phím ngẫu nhiên (5+ phụ âm liên tiếp)
  if (/[bcdfghjklmnpqrstvwxz]{5,}/.test(norm)) {
    return { isValid: false, message: 'Mô tả lỗi chứa chuỗi ký tự gõ phím ngẫu nhiên chưa rõ nghĩa.' };
  }

  // Ký tự lặp bất thường (4+ ký tự giống nhau)
  if (/(.)\1{3,}/.test(norm)) {
    return { isValid: false, message: 'Mô tả lỗi có ký tự lặp bất thường.' };
  }

  // Từ ngữ troll / rác
  const trollIssues = [
    'khong co loi', 'ko co loi', 'ko bi sao', 'khong bi sao', 'khong bi gi', 'ko bi gi',
    'thich thi sua', 'ranh roi', 'dat cho vui', 'spam', 'test', 'tester', 'khong biet', 'chua biet',
    'tuy y', 'sao cung duoc', 'sao cung dc', 'di choi', 'hen ho', 'ngam canh', 'linh tinh',
    'nham nhi', 'cho vui', 'nghich', 'thu nghiem', 'asdf', 'qwerty', 'chua ro', 'khong co gi', 'ko co gi'
  ];
  if (trollIssues.some((k) => norm.includes(k))) {
    return { isValid: false, message: 'Vui lòng mô tả cụ thể tình trạng lỗi thực tế của máy (ví dụ: vỡ màn hình, chai pin, sạc không vào, mất nguồn...).' };
  }

  // Từ ngữ chửi thề / thô tục
  if (/\b(dm|dcm|vcl|vkl|cut di|thang cho|thang ngu|oc cho|lon|cac|buoi|deo)\b/.test(norm)) {
    return { isValid: false, message: 'Vui lòng sử dụng ngôn từ lịch sự khi tạo đơn dịch vụ.' };
  }

  // Yêu cầu phạm pháp
  if (/\b(trom|an cap|hack nick|theo doi|nghe len|quay len)\b/.test(norm)) {
    return { isValid: false, message: 'RepairFlow tuân thủ pháp luật và từ chối hỗ trợ các thiết bị trộm cắp, phá khóa bất hợp pháp hay cài phần mềm nghe lén.' };
  }

  return { isValid: true, cleanIssue: clean };
}

/**
 * Trích xuất các token đại diện của thiết bị
 */
function normalizeDeviceTokens(dev) {
  if (!dev) return new Set();
  let norm = removeAccents(dev.toLowerCase());
  norm = norm.replace(/\bip\b/g, 'iphone');
  norm = norm.replace(/\bdt\b/g, 'dien thoai');
  norm = norm.replace(/\bmb\b/g, 'macbook');
  const noise = new Set(['may', 'chiec', 'cai', 'dien', 'thoai', 'dong', 'hang', 'cua', 'em', 'anh', 'chi']);
  const matches = norm.match(/[a-z0-9]+/g) || [];
  return new Set(matches.filter((t) => !noise.has(t)));
}

/**
 * So khớp 2 tên thiết bị xem có phải cùng 1 model hay không
 */
function isSameDevice(dev1, dev2) {
  const t1 = normalizeDeviceTokens(dev1);
  const t2 = normalizeDeviceTokens(dev2);
  if (t1.size === 0 || t2.size === 0) return false;

  // Trùng khớp hoàn toàn
  if (t1.size === t2.size && [...t1].every((x) => t2.has(x))) return true;

  // Tập con của nhau (ví dụ: "iPhone 14" vs "iPhone 14 Pro Max", "Dell XPS" vs "Dell XPS 15")
  const isSubset1 = [...t1].every((x) => t2.has(x));
  const isSubset2 = [...t2].every((x) => t1.has(x));
  if (isSubset1 || isSubset2) return true;

  // Tỷ lệ trùng từ khóa >= 65%
  let overlap = 0;
  for (const x of t1) {
    if (t2.has(x)) overlap++;
  }
  const minLen = Math.min(t1.size, t2.size);
  if (minLen > 0 && (overlap / minLen) >= 0.65) return true;

  return false;
}

module.exports = {
  removeAccents,
  inspectDeviceModel,
  validateCustomerName,
  validateDeviceModel,
  validateIssueDescription,
  isSameDevice,
};

