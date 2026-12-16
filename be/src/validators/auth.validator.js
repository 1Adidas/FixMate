'use strict';

const Joi = require('joi');

const registerSchema = Joi.object({
  full_name: Joi.string().trim().min(2).max(100).required()
    .messages({
      'string.empty': 'Họ tên không được để trống',
      'string.min':   'Họ tên phải có ít nhất 2 ký tự',
      'string.max':   'Họ tên không được vượt quá 100 ký tự',
      'any.required': 'Họ tên là bắt buộc',
    }),

  email: Joi.string().trim().email().max(100).required()
    .messages({
      'string.empty': 'Email không được để trống',
      'string.email': 'Email không đúng định dạng',
      'string.max':   'Email không được vượt quá 100 ký tự',
      'any.required': 'Email là bắt buộc',
    }),

  phone: Joi.string().trim().pattern(/^(0|\+84)[0-9]{9}$/).optional().allow('', null)
    .messages({
      'string.pattern.base': 'Số điện thoại không đúng định dạng (VD: 0912345678)',
    }),

  password: Joi.string().min(6).max(100).required()
    .messages({
      'string.empty': 'Mật khẩu không được để trống',
      'string.min':   'Mật khẩu phải có ít nhất 6 ký tự',
      'string.max':   'Mật khẩu không được vượt quá 100 ký tự',
      'any.required': 'Mật khẩu là bắt buộc',
    }),

  address: Joi.string().trim().max(500).optional().allow('', null)
    .messages({
      'string.max': 'Địa chỉ không được vượt quá 500 ký tự',
    }),
});

const loginSchema = Joi.object({
  email: Joi.string().trim().email().required()
    .messages({
      'string.empty': 'Email không được để trống',
      'string.email': 'Email không đúng định dạng',
      'any.required': 'Email là bắt buộc',
    }),

  password: Joi.string().required()
    .messages({
      'string.empty': 'Mật khẩu không được để trống',
      'any.required': 'Mật khẩu là bắt buộc',
    }),
});

const changePasswordSchema = Joi.object({
  current_password: Joi.string().required()
    .messages({
      'any.required': 'Mật khẩu hiện tại là bắt buộc',
      'string.empty': 'Mật khẩu hiện tại không được để trống',
    }),
  new_password: Joi.string().min(6).max(100).required()
    .messages({
      'string.min':   'Mật khẩu mới phải có ít nhất 6 ký tự',
      'any.required': 'Mật khẩu mới là bắt buộc',
    }),
  confirm_password: Joi.string().valid(Joi.ref('new_password')).required()
    .messages({
      'any.only':     'Xác nhận mật khẩu không khớp',
      'any.required': 'Xác nhận mật khẩu là bắt buộc',
    }),
});

module.exports = { registerSchema, loginSchema, changePasswordSchema };
