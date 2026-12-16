/**
 * Helpers dùng chung cho quy trình Bàn Giao & Nghiệm Thu thiết bị
 * Thống nhất dữ liệu Bên Giao, Bên Nhận, Thiết bị & Thanh toán giữa Modal và Phiếu In.
 */

export const PAYMENT_STATUS_OPTIONS = [
  {
    value: 'paid',
    label: 'Đã thanh toán đủ',
    shortLabel: 'Đã thanh toán',
    badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  },
  {
    value: 'partially_paid',
    label: 'Đã cọc một phần',
    shortLabel: 'Cọc một phần',
    badgeClass: 'bg-blue-100 text-blue-800 border-blue-200',
  },
  {
    value: 'unpaid',
    label: 'Chưa thanh toán (Công nợ)',
    shortLabel: 'Công nợ',
    badgeClass: 'bg-rose-100 text-rose-800 border-rose-200',
  },
];

export const PAYMENT_METHOD_OPTIONS = [
  { value: 'cash', label: 'Tiền mặt', hint: 'Thu trực tiếp tại quầy' },
  { value: 'transfer', label: 'Chuyển khoản / VietQR', hint: 'Quét mã QR ngân hàng' },
  { value: 'card', label: 'Quẹt thẻ', hint: 'ATM / Visa / Master' },
];

export const PROXY_RELATION_SUGGESTIONS = [
  'Người thân',
  'Vợ / Chồng',
  'Đồng nghiệp',
  'Shipper / Giao nhận',
];

export function getPaymentStatusMeta(status) {
  return PAYMENT_STATUS_OPTIONS.find((item) => item.value === status) || PAYMENT_STATUS_OPTIONS[2];
}

export function getPaymentMethodLabel(method) {
  return PAYMENT_METHOD_OPTIONS.find((item) => item.value === method)?.label || 'Tiền mặt';
}

export function getRoleDisplayLabel(user) {
  const roleName = user?.role?.role_name || user?.Role?.role_name || user?.role_name || '';
  if (roleName === 'Admin' || user?.role_id === 1) return 'Quản trị / Tiếp nhận';
  if (roleName === 'Technician' || user?.role_id === 2) return 'Kỹ thuật viên';
  return 'Nhân viên trung tâm';
}

/**
 * Chuẩn hóa thông tin Bên Giao, Bên Nhận, Kỹ thuật viên và Thiết bị từ đơn sửa chữa.
 */
export function resolveHandoverParties(order, currentUser = null) {
  const customer = order?.Customer || order?.customer || order?.User || null;
  const technician = order?.Technician || order?.technician || null;
  const historyList = order?.OrderStatusHistories || order?.statusHistory || order?.timeline || [];
  const deliveryHistory = Array.isArray(historyList)
    ? [...historyList].reverse().find((h) => Number(h.status_id) === 7)
    : null;

  const customerName = customer?.full_name || 'Khách hàng';
  const customerPhone = customer?.phone || '';
  const customerEmail = customer?.email || '';

  const techName = technician?.full_name || 'Chưa phân công KTV';
  const techPhone = technician?.phone || '';

  const deliverStaffName =
    deliveryHistory?.updatedBy?.full_name ||
    currentUser?.full_name ||
    (technician?.full_name ? technician.full_name : 'Nhân viên trung tâm');
  const deliverStaffPhone =
    deliveryHistory?.updatedBy?.phone ||
    currentUser?.phone ||
    '';
  const deliverStaffEmail = currentUser?.email || '';
  const deliverRoleLabel = deliveryHistory?.updatedBy
    ? 'Nhân viên xác nhận bàn giao'
    : getRoleDisplayLabel(currentUser);

  const brandName = order?.device?.brand?.brand_name || order?.CustomerDevice?.brand || '';
  const modelName = order?.device?.model_name || order?.CustomerDevice?.device_name || 'Thiết bị';
  const deviceTitle = [brandName, modelName].filter(Boolean).join(' ') || 'Thiết bị sửa chữa';
  const deviceImei = order?.imei || order?.device?.imei || order?.CustomerDevice?.imei || '';
  const deviceSerial = order?.device?.serial_number || order?.CustomerDevice?.serial_number || '';
  const accessories = order?.included_accessories || 'Không ghi nhận phụ kiện kèm theo';
  const warrantyMonths = order?.warranty_period_months || 6;
  const warrantySealCode = order?.warranty_seal_code || '';

  const totalCost = Number(order?.total_cost || 0);
  const depositAmount = Number(order?.deposit_amount || 0);
  const remainingCost = Math.max(0, totalCost - depositAmount);

  return {
    customerName,
    customerPhone,
    customerEmail,
    techName,
    techPhone,
    deliverStaffName,
    deliverStaffPhone,
    deliverStaffEmail,
    deliverRoleLabel,
    deviceTitle,
    deviceImei,
    deviceSerial,
    accessories,
    warrantyMonths,
    warrantySealCode,
    totalCost,
    depositAmount,
    remainingCost,
    deliveryHistory,
  };
}

/**
 * Tách phần tóm tắt có cấu trúc trong handover_notes nếu có, giữ tương thích dữ liệu cũ.
 */
export function parseHandoverNotes(rawNotes) {
  if (!rawNotes || typeof rawNotes !== 'string') {
    return { isStructured: false, fields: {}, raw: '' };
  }

  const trimmed = rawNotes.trim();
  if (!trimmed.startsWith('[Biên bản bàn giao]')) {
    return { isStructured: false, fields: {}, raw: trimmed };
  }

  const fields = {};
  const lines = trimmed.split(/\r?\n/).slice(1);
  for (const line of lines) {
    const cleanLine = line.replace(/^[•-]\s*/, '').trim();
    const colonIdx = cleanLine.indexOf(':');
    if (colonIdx <= 0) continue;
    const key = cleanLine.slice(0, colonIdx).trim();
    const val = cleanLine.slice(colonIdx + 1).trim();
    if (key.includes('Bên giao')) fields.sender = val;
    else if (key.includes('Bên nhận')) fields.receiver = val;
    else if (key.includes('Thiết bị')) fields.device = val;
    else if (key.includes('Thanh toán')) fields.payment = val;
    else if (key.includes('Xác nhận')) fields.checklist = val;
    else if (key.includes('Ghi chú nghiệm thu')) fields.notes = val;
  }

  return { isStructured: true, fields, raw: trimmed };
}

/**
 * Trích xuất SĐT người nhận thực tế từ nội dung Biên bản bàn giao có cấu trúc (hữu ích khi nhận hộ).
 */
export function extractReceiverPhoneFromNotes(parsedHandover) {
  const receiverField = parsedHandover?.fields?.receiver;
  if (!receiverField || typeof receiverField !== 'string') return '';
  const match = receiverField.match(/SĐT:\s*([0-9+][0-9\s.-]{7,14})/);
  return match ? match[1].trim() : '';
}

/**
 * Kiểm tra nhanh số điện thoại di động Việt Nam ở phía UI.
 * Chấp nhận số đã chuẩn hóa của chủ đơn (kể cả số mẫu 10-11 số) khi không ở chế độ nhận hộ.
 */
export function validateVnPhoneBasic(phone, { strict = false } = {}) {
  if (!phone || !phone.trim()) {
    return { valid: true, cleanPhone: '' };
  }
  if (/[a-zA-Z]/.test(phone)) {
    return {
      valid: false,
      cleanPhone: phone.trim(),
      message: 'Số điện thoại người nhận chỉ được chứa chữ số.',
    };
  }
  let normalized = phone.trim().replace(/[\s.\-()]/g, '');
  if (normalized.startsWith('+84')) normalized = '0' + normalized.slice(3);
  else if (normalized.startsWith('84') && normalized.length >= 11) normalized = '0' + normalized.slice(2);

  const pattern = strict ? /^0(3|5|7|8|9)\d{8}$/ : /^0\d{9,10}$/;
  if (!pattern.test(normalized)) {
    return {
      valid: false,
      cleanPhone: normalized,
      message: strict
        ? 'Số điện thoại người nhận hộ không hợp lệ (cần đúng 10 số di động VN, VD: 0978654321).'
        : 'Số điện thoại người nhận phải gồm 10-11 chữ số bắt đầu bằng 0.',
    };
  }
  return { valid: true, cleanPhone: normalized };
}
