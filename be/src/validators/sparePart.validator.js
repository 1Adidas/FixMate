'use strict';

const Joi = require('joi');

const createSparePartSchema = Joi.object({
  name: Joi.string().trim().min(1).max(150).optional(),
  part_name: Joi.string().trim().min(1).max(150).optional(),
  part_code: Joi.string().trim().max(50).optional().allow('', null),
  description: Joi.string().trim().max(2000).optional().allow('', null),
  unit_price: Joi.number().min(0).required()
    .messages({
      'number.base':  'Giá linh kiện phải là số',
      'number.min':   'Giá linh kiện không được âm',
      'any.required': 'Giá linh kiện là bắt buộc',
    }),
  stock_quantity: Joi.number().integer().min(0).default(0)
    .messages({
      'number.min': 'Số lượng tồn kho không được âm',
    }),
  unit: Joi.string().trim().max(20).default('cái'),
  compatible_brands: Joi.string().trim().max(500).optional().allow('', null),
  is_active: Joi.boolean().default(true),
}).or('name', 'part_name').unknown(true);

const updateSparePartSchema = Joi.object({
  name:              Joi.string().trim().min(1).max(150).optional(),
  part_name:         Joi.string().trim().min(1).max(150).optional(),
  part_code:         Joi.string().trim().max(50).optional().allow('', null),
  description:       Joi.string().trim().max(2000).optional().allow('', null),
  unit_price:        Joi.number().min(0).optional(),
  stock_quantity:    Joi.number().integer().min(0).optional(),
  unit:              Joi.string().trim().max(20).optional(),
  compatible_brands: Joi.string().trim().max(500).optional().allow('', null),
  is_active:         Joi.boolean().optional(),
}).min(1).unknown(true).messages({
  'object.min': 'Phải cung cấp ít nhất một trường cần cập nhật',
});

const sparePartFilterSchema = Joi.object({
  page:           Joi.number().integer().min(1).default(1),
  limit:          Joi.number().integer().min(1).max(100).default(10),
  keyword:        Joi.string().trim().max(200).optional().allow('', null),
  min_price:      Joi.number().min(0).optional(),
  max_price:      Joi.number().min(0).optional(),
  min_stock:      Joi.number().integer().min(0).optional(),
  is_active:      Joi.boolean().optional(),
  sort_by:        Joi.string().valid('part_name', 'unit_price', 'stock_quantity', 'id').default('id'),
  sort_order:     Joi.string().valid('ASC', 'DESC', 'asc', 'desc').default('ASC'),
});

module.exports = { createSparePartSchema, updateSparePartSchema, sparePartFilterSchema };
