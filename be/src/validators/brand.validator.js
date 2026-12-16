'use strict';

const Joi = require('joi');

const createBrandSchema = Joi.object({
  name: Joi.string().trim().min(1).max(100).optional(),
  brand_name: Joi.string().trim().min(1).max(100).optional(),
  description: Joi.string().trim().max(1000).optional().allow('', null),
  logo_url: Joi.string().trim().max(500).optional().allow('', null),
  country: Joi.string().trim().max(100).optional().allow('', null),
  is_active: Joi.boolean().default(true),
}).or('name', 'brand_name').unknown(true);

const updateBrandSchema = Joi.object({
  name:        Joi.string().trim().min(1).max(100).optional(),
  brand_name:  Joi.string().trim().min(1).max(100).optional(),
  description: Joi.string().trim().max(1000).optional().allow('', null),
  logo_url:    Joi.string().trim().max(500).optional().allow('', null),
  country:     Joi.string().trim().max(100).optional().allow('', null),
  is_active:   Joi.boolean().optional(),
}).min(1).unknown(true).messages({
  'object.min': 'Phải cung cấp ít nhất một trường cần cập nhật',
});

const brandFilterSchema = Joi.object({
  page:      Joi.number().integer().min(1).default(1),
  limit:     Joi.number().integer().min(1).max(100).default(10),
  keyword:   Joi.string().trim().max(200).optional().allow('', null),
  country:   Joi.string().trim().optional().allow('', null),
  is_active: Joi.boolean().optional(),
  sort_by:   Joi.string().valid('brand_name', 'id').default('id'),
  sort_order:Joi.string().valid('ASC', 'DESC', 'asc', 'desc').default('ASC'),
});

// ---- Category Validator ----
const createCategorySchema = Joi.object({
  name:          Joi.string().trim().min(1).max(100).optional(),
  category_name: Joi.string().trim().min(1).max(100).optional(),
  description:   Joi.string().trim().max(1000).optional().allow('', null),
  icon:          Joi.string().trim().max(100).optional().allow('', null),
  is_active:     Joi.boolean().default(true),
}).or('name', 'category_name').unknown(true);

const updateCategorySchema = Joi.object({
  name:          Joi.string().trim().min(1).max(100).optional(),
  category_name: Joi.string().trim().min(1).max(100).optional(),
  description:   Joi.string().trim().max(1000).optional().allow('', null),
  icon:          Joi.string().trim().max(100).optional().allow('', null),
  is_active:     Joi.boolean().optional(),
}).min(1).unknown(true).messages({
  'object.min': 'Phải cung cấp ít nhất một trường cần cập nhật',
});

module.exports = {
  createBrandSchema,
  updateBrandSchema,
  brandFilterSchema,
  createCategorySchema,
  updateCategorySchema,
};
