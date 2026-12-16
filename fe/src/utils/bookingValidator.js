/**
 * Frontend Phone & Anti-Spam Validator
 * Used across BookingPage, CustomerBookingPage, and customer forms
 */

export const VALID_VN_MOBILE_PREFIXES = new Set([
  // Viettel: 086, 096, 097, 098, 032, 033, 034, 035, 036, 037, 038, 039
  '086', '096', '097', '098', '032', '033', '034', '035', '036', '037', '038', '039',
  // Mobifone: 089, 090, 093, 070, 079, 077, 076, 078
  '089', '090', '093', '070', '079', '077', '076', '078',
  // Vinaphone: 088, 091, 094, 083, 084, 085, 081, 082
  '088', '091', '094', '083', '084', '085', '081', '082',
  // Vietnamobile: 092, 056, 058, 052
  '092', '056', '058', '052',
  // Gmobile: 099, 059
  '099', '059',
  // Itelecom: 087
  '087',
  // Wintel: 055
  '055',
]);

export const DUMMY_SPAM_PHONES = new Set([
  '0901234567', '0912345678', '0987654321', '0123456789',
  '0900000000', '0911111111', '0922222222', '0933333333',
  '0944444444', '0955555555', '0966666666', '0977777777',
  '0988888888', '0999999999', '0888888888', '0777777777',
  '0333333333', '0555555555', '0123456788', '0987654322',
  '0909090909', '0989898989', '0919191919', '0979797979',
  '0905050505', '0912121212', '0981234567', '0971234567',
  '0909090900', '0911111110', '0988888880', '0900000001',
]);

const SEQUENTIAL_PATTERNS = [
  '01234567', '12345678', '23456789',
  '98765432', '87654321', '76543210',
];

export function validatePhone(phone) {
  if (!phone || typeof phone !== 'string') {
    return { isValid: false, message: 'Vui lòng nhập số điện thoại liên hệ' };
  }

  const raw = phone.trim();
  if (/[a-zA-Z!@#$%^&*()_={}[\]:;"'<>,?/\\|`~]/.test(raw)) {
    return { isValid: false, message: 'Số điện thoại chỉ được chứa các chữ số, không chứa ký tự đặc biệt' };
  }

  let digits = raw.replace(/[^0-9]/g, '');
  if (digits.startsWith('84') && digits.length === 11) {
    digits = '0' + digits.slice(2);
  }

  if (digits.length !== 10) {
    return { isValid: false, message: 'Số điện thoại di động Việt Nam phải gồm đúng 10 chữ số (VD: 0912345678)' };
  }

  if (!digits.startsWith('0')) {
    return { isValid: false, message: 'Số điện thoại di động phải bắt đầu bằng chữ số 0' };
  }

  const prefix = digits.slice(0, 3);
  if (!VALID_VN_MOBILE_PREFIXES.has(prefix)) {
    return { isValid: false, message: `Đầu số ${prefix} không thuộc các dải di động đang hoạt động (Viettel, Vina, Mobi, Vietnamobile, Wintel, Itelecom)` };
  }

  if (DUMMY_SPAM_PHONES.has(digits)) {
    return { isValid: false, message: 'Số điện thoại này là số mẫu / thử nghiệm. Vui lòng nhập số thật của bạn' };
  }

  const uniqueDigits = new Set(digits.split(''));
  if (uniqueDigits.size <= 3) {
    return { isValid: false, message: 'Số điện thoại có dấu hiệu là số spam / ảo (chỉ gồm 1-3 chữ số lặp lại)' };
  }

  if (/(\d)\1{4,}/.test(digits)) {
    return { isValid: false, message: 'Số điện thoại có từ 5 chữ số lặp lại liên tiếp bất thường' };
  }

  for (const seq of SEQUENTIAL_PATTERNS) {
    if (digits.includes(seq)) {
      return { isValid: false, message: 'Số điện thoại có chuỗi số tiến/lùi liên tiếp dạng thử nghiệm' };
    }
  }

  return { isValid: true, cleanPhone: digits };
}

export function validateCustomerName(name) {
  if (!name || typeof name !== 'string') {
    return { isValid: false, message: 'Vui lòng nhập họ và tên của bạn' };
  }

  const clean = name.trim();
  if (clean.length < 2 || clean.length > 50) {
    return { isValid: false, message: 'Họ và tên phải từ 2 đến 50 ký tự' };
  }

  if (/\d/.test(clean)) {
    return { isValid: false, message: 'Họ và tên không được chứa chữ số' };
  }

  if (/[!@#$%^&*()_+=~<>{}[\];:\/\\?|`"']/.test(clean)) {
    return { isValid: false, message: 'Họ và tên không được chứa ký tự đặc biệt' };
  }

  const norm = clean
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase();

  const trollNames = [
    'con cho', 'thang cho', 'do ngu', 'thang ngu', 'thang dien', 'con dien',
    'thang khung', 'con khung', 'mat lon', 'ham lon', 'mat day', 'bien di', 'cut di',
    'oc cho', 'suc vat', 'abc', 'xyz', 'test', 'tester', 'admin', 'root',
    'khong co', 'vo danh', 'khong ten', 'gi cung duoc', 'tuy y', 'tao ne', 'bo may',
    'nguoi dung', 'khach hang', 'khach', 'user', 'anonymous', 'spam', 'asdf', 'qwerty', 'demo'
  ];

  if (trollNames.some((t) => norm === t || norm.includes(t))) {
    return { isValid: false, message: 'Vui lòng cung cấp họ và tên thật để chúng tôi phục vụ chu đáo nhất' };
  }

  if (/[bcdfghjklmnpqrstvwxz]{4,}/.test(norm)) {
    return { isValid: false, message: 'Họ và tên chứa phụ âm bất thường do gõ phím ngẫu nhiên' };
  }

  return { isValid: true, cleanName: clean };
}
