'use strict';

/**
 * ============================================================
 * RESPONSE UTILITIES
 * Chuẩn hoá định dạng phản hồi API
 * ============================================================
 */

/**
 * 200 - Thành công
 */
const successResponse = (res, message = 'Thành công', data = null) => {
  return res.status(200).json({ status: 'success', message, data });
};

/**
 * 201 - Tạo mới thành công
 */
const createdResponse = (res, message = 'Tạo thành công', data = null) => {
  return res.status(201).json({ status: 'success', message, data });
};

/**
 * 400 - Bad Request
 */
const badRequestResponse = (res, message = 'Yêu cầu không hợp lệ', data = null) => {
  return res.status(400).json({ status: 'error', message, data });
};

/**
 * 401 - Unauthorized
 */
const unauthorizedResponse = (res, message = 'Chưa được xác thực') => {
  return res.status(401).json({ status: 'error', message, data: null });
};

/**
 * 403 - Forbidden
 */
const forbiddenResponse = (res, message = 'Không có quyền truy cập') => {
  return res.status(403).json({ status: 'error', message, data: null });
};

/**
 * 404 - Not Found
 */
const notFoundResponse = (res, message = 'Không tìm thấy') => {
  return res.status(404).json({ status: 'error', message, data: null });
};

/**
 * 409 - Conflict
 */
const conflictResponse = (res, message = 'Dữ liệu đã tồn tại') => {
  return res.status(409).json({ status: 'error', message, data: null });
};

/**
 * 422 - Validation Error
 */
const validationErrorResponse = (res, errors = []) => {
  const firstMsg = Array.isArray(errors) ? errors[0]?.message : null;
  return res.status(422).json({
    status:  'error',
    message: firstMsg || 'Dữ liệu đầu vào không hợp lệ',
    data:    errors,
  });
};

/**
 * 500 - Internal Server Error
 */
const errorResponse = (res, message = 'Lỗi máy chủ', data = null) => {
  return res.status(500).json({ status: 'error', message, data });
};

module.exports = {
  successResponse,
  createdResponse,
  badRequestResponse,
  unauthorizedResponse,
  forbiddenResponse,
  notFoundResponse,
  conflictResponse,
  validationErrorResponse,
  errorResponse,
};
