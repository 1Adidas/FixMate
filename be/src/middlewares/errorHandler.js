'use strict';

/**
 * ============================================================
 * Error Handler Middleware - Xử lý tất cả lỗi tập trung
 * ============================================================
 */

const { errorResponse } = require('../utils/response');

/**
 * 404 Not Found Handler
 */
const notFoundHandler = (req, res, _next) => {
  return res.status(404).json({
    status: 'error',
    message: `Endpoint '${req.method} ${req.originalUrl}' không tồn tại`,
    data: null,
  });
};

/**
 * Global Error Handler
 */
const errorHandler = (err, req, res, _next) => {
  console.error('❌ [Error Handler]:', err.message || err);

  // Lỗi upload Multer (quá dung lượng / sai trường / lỗi định dạng)
  if (err.name === 'MulterError') {
    const multerMessages = {
      LIMIT_FILE_SIZE: 'Kích thước tệp vượt quá giới hạn cho phép (tối đa 20MB)',
      LIMIT_FILE_COUNT: 'Số lượng tệp vượt quá giới hạn cho phép',
      LIMIT_UNEXPECTED_FILE: 'Trường tệp tải lên không hợp lệ',
    };
    return res.status(400).json({
      status: 'error',
      message: multerMessages[err.code] || err.message || 'Lỗi tải tệp lên',
      data: null,
    });
  }

  // Lỗi do code tự throw có statusCode
  if (err.statusCode) {
    return res.status(err.statusCode).json({
      status: 'error',
      message: err.message,
      data: null,
    });
  }

  // Sequelize Validation Error
  if (err.name === 'SequelizeValidationError') {
    const errors = err.errors.map((e) => ({
      field: e.path,
      message: e.message,
    }));
    const firstMsg = errors[0]?.message;
    return res.status(422).json({
      status: 'error',
      message: firstMsg ? `Dữ liệu không hợp lệ (${firstMsg})` : 'Dữ liệu không hợp lệ',
      data: errors,
    });
  }

  // Sequelize Unique Constraint Error
  if (err.name === 'SequelizeUniqueConstraintError') {
    const field = err.errors?.[0]?.path || 'unknown';
    return res.status(409).json({
      status: 'error',
      message: `Giá trị '${field}' đã tồn tại trong hệ thống`,
      data: null,
    });
  }

  // Sequelize Foreign Key Constraint Error
  if (err.name === 'SequelizeForeignKeyConstraintError') {
    return res.status(400).json({
      status: 'error',
      message: 'Dữ liệu tham chiếu không hợp lệ (khóa ngoại không tồn tại)',
      data: null,
    });
  }

  // Sequelize Database Error (query syntax, column not found, etc.)
  if (err.name === 'SequelizeDatabaseError') {
    console.error('SQL Error:', err.parent?.sqlMessage);
    return res.status(500).json({
      status: 'error',
      message: 'Lỗi cơ sở dữ liệu',
      data: process.env.NODE_ENV === 'development' ? err.parent?.sqlMessage : null,
    });
  }

  // JWT Errors
  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({
      status: 'error',
      message: 'Token đã hết hạn, vui lòng đăng nhập lại',
      data: null,
    });
  }
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({
      status: 'error',
      message: 'Token không hợp lệ',
      data: null,
    });
  }

  // Lỗi chung (500)
  return res.status(500).json({
    status: 'error',
    message: process.env.NODE_ENV === 'development'
      ? err.message
      : 'Đã xảy ra lỗi phía server. Vui lòng thử lại sau.',
    data: null,
  });
};

module.exports = { notFoundHandler, errorHandler };
