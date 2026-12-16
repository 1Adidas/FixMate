'use strict';

const Joi = require('joi');

const createUserSchema = Joi.object({
  full_name: Joi.string().trim().min(2).max(100).required()
    .messages({
      'string.min': 'Họ tên phải có ít nhất 2 ký tự',
      'any.required': 'Họ tên là bắt buộc',
    }),
  email: Joi.string().email().required()
    .messages({
      'string.email': 'Email không hợp lệ',
      'any.required': 'Email là bắt buộc',
    }),
  password: Joi.string().min(6).max(100).required()
    .messages({
      'string.min': 'Mật khẩu phải có ít nhất 6 ký tự',
      'any.required': 'Mật khẩu là bắt buộc',
    }),
  phone: Joi.string().pattern(/^(0|\+84)[0-9]{9}$/).optional().allow('', null)
    .messages({ 'string.pattern.base': 'Số điện thoại không hợp lệ' }),
  address: Joi.string().max(500).optional().allow('', null),
  role_id: Joi.number().integer().valid(1, 2, 3).required()
    .messages({ 'any.required': 'Vai trò là bắt buộc', 'any.only': 'Vai trò không hợp lệ (1=Admin, 2=Technician, 3=Customer)' }),
});

const updateUserSchema = Joi.object({
  full_name: Joi.string().trim().min(2).max(100).optional(),
  phone:     Joi.string().pattern(/^(0|\+84)[0-9]{9}$/).optional().allow('', null),
  address:   Joi.string().max(500).optional().allow('', null),
  role_id:   Joi.number().integer().valid(1, 2, 3).optional(),
  is_active: Joi.boolean().optional(),
});

module.exports = { createUserSchema, updateUserSchema };
