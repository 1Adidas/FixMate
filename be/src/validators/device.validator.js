'use strict';

const Joi = require('joi');

const createDeviceSchema = Joi.object({
  category_id: Joi.number().integer().positive().required()
    .messages({ 'any.required': 'Loại thiết bị là bắt buộc' }),
  brand_id: Joi.number().integer().positive().required()
    .messages({ 'any.required': 'Hãng thiết bị là bắt buộc' }),
  model_name: Joi.string().trim().min(1).max(150).optional(),
  device_name: Joi.string().trim().min(1).max(150).optional(),
  model: Joi.string().trim().min(1).max(150).optional(),
  serial_number: Joi.string().trim().max(100).optional().allow('', null),
  image_url: Joi.string().trim().max(255).optional().allow('', null),
  imei: Joi.string().trim().max(50).optional().allow('', null),
  color: Joi.string().trim().max(50).optional().allow('', null),
  storage_capacity: Joi.string().trim().max(50).optional().allow('', null),
}).or('model_name', 'device_name', 'model').unknown(true);

const updateDeviceSchema = Joi.object({
  category_id:   Joi.number().integer().positive().optional(),
  brand_id:      Joi.number().integer().positive().optional(),
  model_name:    Joi.string().trim().min(1).max(150).optional(),
  device_name:   Joi.string().trim().min(1).max(150).optional(),
  model:         Joi.string().trim().min(1).max(150).optional(),
  serial_number: Joi.string().trim().max(100).optional().allow('', null),
  image_url:     Joi.string().trim().max(255).optional().allow('', null),
  imei:          Joi.string().trim().max(50).optional().allow('', null),
  color:         Joi.string().trim().max(50).optional().allow('', null),
  storage_capacity: Joi.string().trim().max(50).optional().allow('', null),
}).min(1).unknown(true).messages({
  'object.min': 'Phải cung cấp ít nhất một trường cần cập nhật',
});

const deviceFilterSchema = Joi.object({
  page:        Joi.number().integer().min(1).default(1),
  limit:       Joi.number().integer().min(1).max(100).default(10),
  keyword:     Joi.string().trim().max(200).optional().allow('', null),
  category_id: Joi.number().integer().positive().optional(),
  brand_id:    Joi.number().integer().positive().optional(),
});

module.exports = { createDeviceSchema, updateDeviceSchema, deviceFilterSchema };
