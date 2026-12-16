/**
 * Helper định dạng tiền tệ Việt Nam (VNĐ)
 */
export const formatCurrency = (amount) => {
  if (amount === null || amount === undefined || isNaN(amount)) return '0 ₫';
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    maximumFractionDigits: 0,
  }).format(amount);
};

/**
 * Helper định dạng thời gian đẹp
 */
export const formatDate = (dateString) => {
  if (!dateString) return '—';
  try {
    const d = new Date(dateString);
    if (isNaN(d.getTime())) return '—';
    return new Intl.DateTimeFormat('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    }).format(d);
  } catch {
    return '—';
  }
};

export const formatDateTime = (dateString) => {
  if (!dateString) return '—';
  try {
    const d = new Date(dateString);
    if (isNaN(d.getTime())) return '—';
    return new Intl.DateTimeFormat('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(d);
  } catch {
    return '—';
  }
};

/**
 * Ghép thương hiệu và tên dòng máy mà không lặp từ (VD: "Samsung" + "Samsung Galaxy S24" -> "Samsung Galaxy S24").
 */
export const formatDeviceDisplayName = (brandName, modelName, fallback = 'Thiết bị') => {
  const brand = (brandName || '').trim();
  const model = (modelName || '').trim();
  if (!brand && !model) return fallback;
  if (!brand) return model;
  if (!model) return brand;
  const bLow = brand.toLowerCase();
  const mLow = model.toLowerCase();
  if (mLow.startsWith(bLow) || mLow.includes(bLow)) return model;
  return `${brand} ${model}`;
};

/**
 * Trả về YYYY-MM-DD theo giờ địa phương (tránh lệch ngày khi UTC trước 07:00 sáng tại VN).
 */
export const formatLocalDateIso = (date = new Date()) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

/**
 * Trích xuất thông điệp lỗi rõ ràng từ Axios interceptor (reject Error(message)) hoặc object lỗi gốc.
 */
export const getApiErrorMessage = (err, fallback = 'Đã có lỗi xảy ra. Vui lòng thử lại.') => {
  return err?.response?.data?.message || err?.message || fallback;
};
