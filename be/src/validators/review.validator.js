'use strict';

const Joi = require('joi');

const createReviewSchema = Joi.object({
  order_id: Joi.number().integer().positive().required()
    .messages({
      'number.base':  'ID đơn hàng phải là số',
      'any.required': 'ID đơn hàng là bắt buộc',
    }),
  rating: Joi.number().integer().min(1).max(5).required()
    .messages({
      'number.min':   'Đánh giá tối thiểu 1 sao',
      'number.max':   'Đánh giá tối đa 5 sao',
      'any.required': 'Điểm đánh giá là bắt buộc',
    }),
  comment: Joi.string().trim().max(1000).optional().allow('', null)
    .messages({
      'string.max': 'Nội dung nhận xét tối đa 1000 ký tự',
    }),
});

module.exports = { createReviewSchema };
