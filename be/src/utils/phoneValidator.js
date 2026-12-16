'use strict';

/**
 * Vietnamese Phone Number & Anti-Spam Validator Utility
 * Validates 10-digit mobile numbers against active telecommunication carriers in Vietnam
 * Rejects spam, dummy, sequential, and repetitive fake phone numbers.
 */

// Danh sách các đầu số di động 10 số đang hoạt động tại Việt Nam
const VALID_VN_MOBILE_PREFIXES = new Set([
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

// Danh sách số điện thoại thử nghiệm / dummy / spam kinh điển
const DUMMY_SPAM_PHONES = new Set([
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

/**
 * Kiểm tra tính hợp lệ và chống spam cho số điện thoại Việt Nam
 * @param {string} phone 
 * @returns {{ isValid: boolean, message?: string, cleanPhone?: string }}
 */
function validateVietnamesePhone(phone) {
  if (!phone || typeof phone !== 'string') {
    return {
      isValid: false,
      message: 'Vui lòng cung cấp số điện thoại liên hệ.',
    };
  }

  const raw = phone.trim();

  // Không cho phép chứa chữ cái hoặc ký tự đặc biệt lạ
  if (/[a-zA-Z!@#$%^&*()_={}[\]:;"'<>,?/\\|`~]/.test(raw)) {
    return {
      isValid: false,
      message: 'Số điện thoại chỉ được chứa các chữ số, không được chứa chữ cái hay ký tự đặc biệt.',
    };
  }

  // Làm sạch các khoảng trắng, dấu gạch nối, dấu chấm
  let digitsOnly = raw.replace(/[^0-9]/g, '');

  // Chuẩn hóa đầu +84 / 84 sang 0
  if (digitsOnly.startsWith('84') && digitsOnly.length === 11) {
    digitsOnly = '0' + digitsOnly.slice(2);
  }

  // 1. Kiểm tra độ dài: Đúng 10 chữ số
  if (digitsOnly.length !== 10) {
    return {
      isValid: false,
      message: 'Số điện thoại di động Việt Nam phải gồm đúng 10 chữ số (Ví dụ: 0912345678).',
    };
  }

  // 2. Phải bắt đầu bằng số 0
  if (!digitsOnly.startsWith('0')) {
    return {
      isValid: false,
      message: 'Số điện thoại di động Việt Nam phải bắt đầu bằng chữ số 0.',
    };
  }

  // 3. Kiểm tra đầu số nhà mạng di động
  const prefix = digitsOnly.slice(0, 3);
  if (!VALID_VN_MOBILE_PREFIXES.has(prefix)) {
    return {
      isValid: false,
      message: `Đầu số ${prefix} không thuộc các dải số di động đang hoạt động tại Việt Nam (Viettel, Vina, Mobi, Vietnamobile, Wintel, Itelecom).`,
    };
  }

  // 4. Kiểm tra danh sách số dummy / test mẫu
  if (DUMMY_SPAM_PHONES.has(digitsOnly)) {
    return {
      isValid: false,
      message: 'Số điện thoại này là số mẫu / thử nghiệm hệ thống. Vui lòng cung cấp số điện thoại liên hệ thực tế.',
    };
  }

  // 5. Kiểm tra độ trùng lặp: Số di động thật luôn có ít nhất 4 chữ số khác nhau
  const uniqueDigits = new Set(digitsOnly.split(''));
  if (uniqueDigits.size <= 3) {
    return {
      isValid: false,
      message: 'Số điện thoại có dấu hiệu là số ảo / spam (chỉ gồm 1-3 chữ số lặp lại). Vui lòng cung cấp số điện thoại thực tế.',
    };
  }

  // 6. Kiểm tra chuỗi lặp liên tiếp 5 chữ số giống nhau (vd: 0981111112, 0900000000)
  if (/(\d)\1{4,}/.test(digitsOnly)) {
    return {
      isValid: false,
      message: 'Số điện thoại có chuỗi chữ số lặp bất thường (từ 5 số giống nhau liên tiếp). Vui lòng kiểm tra lại.',
    };
  }

  // 7. Kiểm tra chuỗi tiến/lùi liên tiếp 5 số (vd: 0123456789, 0987654321)
  for (const seq of SEQUENTIAL_PATTERNS) {
    if (digitsOnly.includes(seq)) {
      return {
        isValid: false,
        message: 'Số điện thoại chứa chuỗi số tiến/lùi liên tiếp bất thường dạng số thử nghiệm. Vui lòng cung cấp số thực tế.',
      };
    }
  }

  return {
    isValid: true,
    cleanPhone: digitsOnly,
  };
}

module.exports = {
  VALID_VN_MOBILE_PREFIXES,
  DUMMY_SPAM_PHONES,
  validateVietnamesePhone,
};
