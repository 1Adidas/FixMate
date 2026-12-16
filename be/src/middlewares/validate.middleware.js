'use strict';

const { validationErrorResponse } = require('../utils/response');

/**
 * Middleware validate dữ liệu đầu vào bằng Joi schema
 * @param {Joi.Schema} schema - Joi validation schema
 * @param {string} source - Nguồn dữ liệu: 'body', 'query', 'params'
 */
const validate = (schema, source = 'body') => {
  return (req, res, next) => {
    const data = source === 'body' ? req.body
      : source === 'query' ? req.query
        : req.params;

    const { error, value } = schema.validate(data, {
      abortEarly: false,         // Trả về tất cả lỗi, không dừng ở lỗi đầu tiên
      allowUnknown: true,        // Cho phép các field không khai báo (tránh lỗi khi client gửi thêm)
      stripUnknown: false,
    });

    if (error) {
      // Format lỗi thành mảng dễ đọc (tiếng Việt)
      const errors = error.details.map((detail) => ({
        field: detail.path.join('.'),
        message: detail.message,
      }));
      return validationErrorResponse(res, errors);
    }

    // Gắn dữ liệu đã validate vào req
    if (source === 'body')  req.body  = value;
    if (source === 'query') req.query = value;
    next();
  };
};

module.exports = { validate };
