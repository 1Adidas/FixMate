'use strict';

const Joi = require('joi');

const createServiceSchema = Joi.object({
  category_id: Joi.number().integer().positive().optional().allow(null),
  name: Joi.string().trim().min(1).max(150).optional(),
  service_name: Joi.string().trim().min(1).max(150).optional(),
  description: Joi.string().trim().max(2000).optional().allow('', null),
  base_price: Joi.number().min(0).optional(),
  price: Joi.number().min(0).optional(),
  duration_minutes: Joi.number().optional().allow(null),
  estimated_time_minutes: Joi.number().optional().allow(null),
  estimated_hours: Joi.number().optional().allow(null),
  warranty_days: Joi.number().integer().min(0).default(30),
  warranty_months: Joi.number().optional(),
  is_active: Joi.boolean().default(true),
}).or('name', 'service_name').or('base_price', 'price').unknown(true);

const updateServiceSchema = Joi.object({
  category_id:            Joi.number().integer().positive().optional().allow(null),
  name:                   Joi.string().trim().min(1).max(150).optional(),
  service_name:           Joi.string().trim().min(1).max(150).optional(),
  description:            Joi.string().trim().max(2000).optional().allow('', null),
  base_price:             Joi.number().min(0).optional(),
  price:                  Joi.number().min(0).optional(),
  duration_minutes:       Joi.number().optional().allow(null),
  estimated_time_minutes: Joi.number().optional().allow(null),
  estimated_hours:        Joi.number().optional().allow(null),
  warranty_days:          Joi.number().integer().min(0).optional(),
  warranty_months:        Joi.number().optional(),
  is_active:              Joi.boolean().optional(),
}).min(1).unknown(true).messages({
  'object.min': 'Phải cung cấp ít nhất một trường cần cập nhật',
});

const serviceFilterSchema = Joi.object({
  page:        Joi.number().integer().min(1).default(1),
  limit:       Joi.number().integer().min(1).max(100).default(10),
  category_id: Joi.number().integer().positive().optional(),
  keyword:     Joi.string().trim().max(200).optional().allow('', null),
  min_price:   Joi.number().min(0).optional(),
  max_price:   Joi.number().min(0).optional(),
  is_active:   Joi.boolean().optional(),
  sort_by:     Joi.string().valid('service_name', 'base_price', 'id').default('id'),
  sort_order:  Joi.string().valid('ASC', 'DESC', 'asc', 'desc').default('ASC'),
});

module.exports = { createServiceSchema, updateServiceSchema, serviceFilterSchema };
