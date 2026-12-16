'use strict';

const Joi = require('joi');
const { validateVietnamesePhone } = require('../utils/phoneValidator');

const createOrderSchema = Joi.object({
  device_id: Joi.number().integer().positive().optional().allow(null),
  customer_id: Joi.number().integer().positive().optional(),
  brand_id: Joi.number().integer().positive().optional().allow(null),
  category_id: Joi.number().integer().positive().optional().allow(null),
  model_name: Joi.string().trim().max(150).optional().allow('', null),
  serial_number: Joi.string().trim().max(100).optional().allow('', null),
  imei: Joi.string().trim().max(50).optional().allow('', null),
  device_color: Joi.string().trim().max(50).optional().allow('', null),
  device_capacity: Joi.string().trim().max(50).optional().allow('', null),
  power_status: Joi.string().trim().max(50).optional().allow('', null),
  battery_health: Joi.string().trim().max(20).optional().allow('', null),
  included_accessories: Joi.string().trim().max(500).optional().allow('', null),
  is_urgent: Joi.boolean().optional(),
  customer_backup_consent: Joi.boolean().optional(),
  issue_description: Joi.string().trim().min(1).max(2000).required()
    .messages({
      'string.min':   'Mô tả lỗi phải có ít nhất 1 ký tự',
      'string.max':   'Mô tả lỗi không vượt quá 2000 ký tự',
      'any.required': 'Mô tả lỗi là bắt buộc',
    }),
  passcode: Joi.string().trim().max(100).optional().allow('', null),
  initial_condition_checklist: Joi.any().optional(),
  technician_diagnosis: Joi.string().trim().max(2000).optional().allow('', null),
  repair_method: Joi.string().trim().max(1000).optional().allow('', null),
  estimated_duration_minutes: Joi.number().integer().min(0).optional(),
  labor_cost: Joi.number().min(0).optional(),
  parts_cost: Joi.number().min(0).optional(),
  discount_amount: Joi.number().min(0).optional(),
  total_cost: Joi.number().min(0).optional(),
  estimated_cost: Joi.number().min(0).optional(),
  deposit_amount: Joi.number().min(0).optional(),
  payment_method: Joi.string().optional().allow('', null),
  payment_status: Joi.string().optional().allow('', null),
  customer_sim_card: Joi.boolean().optional(),
  customer_memory_card: Joi.boolean().optional(),
  internal_tech_notes: Joi.string().trim().max(2000).optional().allow('', null),
  warranty_period_months: Joi.number().integer().min(0).max(120).optional(),
  appointment_date: Joi.any().optional().allow(null, ''),
  priority: Joi.string().trim().lowercase().valid('low', 'normal', 'high', 'urgent').default('normal'),
  customer_note: Joi.string().trim().max(1000).optional().allow('', null),
  need_vat: Joi.boolean().optional(),
  vat_tax_percent: Joi.number().min(0).max(100).optional(),
  vat_company_name: Joi.string().trim().max(255).optional().allow('', null),
  vat_tax_code: Joi.string().trim().max(50).optional().allow('', null),
  vat_company_address: Joi.string().trim().max(500).optional().allow('', null),
}).unknown(true);

const updateOrderStatusSchema = Joi.object({
  status_id: Joi.number().integer().positive().required()
    .messages({ 'any.required': 'ID trạng thái là bắt buộc' }),
  note:          Joi.string().trim().max(1000).optional().allow('', null),
  technician_id: Joi.number().integer().positive().optional().allow(null),
  diagnosis_notes: Joi.string().trim().max(2000).optional().allow('', null),
});

const addOrderItemsSchema = Joi.object({
  services: Joi.array().items(Joi.object({
    service_id:    Joi.number().integer().positive().required(),
    price_applied: Joi.number().min(0).optional(),
  })).default([]),

  spare_parts: Joi.array().items(Joi.object({
    spare_part_id: Joi.number().integer().positive().required(),
    quantity:      Joi.number().integer().positive().default(1),
  })).default([]),
}).or('services', 'spare_parts')
  .messages({ 'object.missing': 'Phải cung cấp ít nhất một dịch vụ hoặc linh kiện' });

const orderFilterSchema = Joi.object({
  page:         Joi.number().integer().min(1).default(1),
  limit:        Joi.number().integer().min(1).max(100).default(10),
  status_id:    Joi.number().integer().positive().optional(),
  customer_id:  Joi.number().integer().positive().optional(),
  technician_id:Joi.number().integer().positive().optional(),
  keyword:      Joi.string().trim().max(200).optional().allow('', null),
  from_date:    Joi.date().iso().optional(),
  to_date:      Joi.date().iso().optional(),
  sort_by:      Joi.string().valid('created_at', 'total_cost', 'order_code').default('created_at'),
  sort_order:   Joi.string().valid('ASC', 'DESC', 'asc', 'desc').default('DESC'),
});

const { validateCustomerName, validateDeviceModel, validateIssueDescription } = require('../utils/antiJunkValidator');

const publicBookingSchema = Joi.object({
  full_name: Joi.string().trim().required().custom((value, helpers) => {
    const res = validateCustomerName(value);
    if (!res.isValid) return helpers.message(res.message);
    return res.cleanName;
  }),
  phone: Joi.string().trim().required().custom((value, helpers) => {
    const res = validateVietnamesePhone(value);
    if (!res.isValid) return helpers.message(res.message);
    return res.cleanPhone;
  }),
  email: Joi.string().trim().email().optional().allow('', null),
  address: Joi.string().trim().max(500).optional().allow('', null),
  model_name: Joi.string().trim().required().custom((value, helpers) => {
    const res = validateDeviceModel(value);
    if (!res.isValid) return helpers.message(res.message);
    return res.cleanModel;
  }),
  category_id: Joi.number().integer().positive().optional().allow(null),
  brand_id: Joi.number().integer().positive().optional().allow(null),
  device_color: Joi.string().trim().max(50).optional().allow('', null),
  issue_description: Joi.string().trim().required().custom((value, helpers) => {
    const res = validateIssueDescription(value);
    if (!res.isValid) return helpers.message(res.message);
    return res.cleanIssue;
  }),
  service_ids: Joi.array().items(Joi.number().integer().positive()).optional(),
  receive_method: Joi.string().valid('at_store', 'at_home', 'home_pickup').default('at_store'),
  appointment_date: Joi.string().trim().optional().allow('', null),
  appointment_slot: Joi.string().trim().max(50).optional().allow('', null),
  customer_note: Joi.string().trim().max(1000).optional().allow('', null),
  passcode: Joi.string().trim().max(100).optional().allow('', null),
  is_urgent: Joi.boolean().optional(),
}).unknown(true);

const deliverOrderSchema = Joi.object({
  note: Joi.string().trim().max(1000).optional().allow('', null)
    .messages({
      'string.base': 'Ghi chú bàn giao phải là chuỗi văn bản',
      'string.max': 'Ghi chú bàn giao không vượt quá 1000 ký tự',
    }),
  handover_staff_name: Joi.string().trim().max(100).optional().allow('', null)
    .messages({ 'string.max': 'Tên nhân viên bàn giao không vượt quá 100 ký tự' }),
  handover_receiver_name: Joi.string().trim().min(2).max(100).optional().allow('', null)
    .messages({
      'string.min': 'Tên người nhận máy phải có ít nhất 2 ký tự',
      'string.max': 'Tên người nhận máy không vượt quá 100 ký tự',
    }),
  handover_receiver_phone: Joi.string().trim().max(20).optional().allow('', null)
    .custom((value, helpers) => {
      if (!value) return value;
      // Chỉ chặn ký tự chữ/ký tự đặc biệt, chuẩn hóa 10-11 số để không kẹt số tài khoản mẫu của chủ đơn
      if (/[a-zA-Z!@#$%^&*()_={}[\]:;"'<>,?/\\|`~]/.test(value)) {
        return helpers.message('Số điện thoại người nhận chỉ được chứa chữ số');
      }
      let normalized = value.replace(/[^0-9]/g, '');
      if (normalized.startsWith('84') && normalized.length >= 11) {
        normalized = '0' + normalized.slice(2);
      }
      if (!/^0\d{9,10}$/.test(normalized)) {
        return helpers.message('Số điện thoại người nhận phải gồm 10-11 chữ số hợp lệ (bắt đầu bằng 0)');
      }
      return normalized;
    }),
  is_proxy_receiver: Joi.boolean().optional(),
  receiver_relationship: Joi.string().trim().max(100).optional().allow('', null)
    .messages({ 'string.max': 'Mối quan hệ / ghi chú người nhận hộ không vượt quá 100 ký tự' }),
  handover_checklist: Joi.object({
    function_checked: Joi.boolean().optional(),
    accessories_returned: Joi.boolean().optional(),
    warranty_explained: Joi.boolean().optional(),
  }).optional(),
  handover_notes: Joi.string().trim().max(2000).optional().allow('', null)
    .messages({ 'string.max': 'Biên bản bàn giao không vượt quá 2000 ký tự' }),
  after_repair_advice: Joi.string().trim().max(2000).optional().allow('', null)
    .messages({ 'string.max': 'Lời dặn dò kỹ thuật không vượt quá 2000 ký tự' }),
  payment_status: Joi.string().valid('unpaid', 'partially_paid', 'paid').optional().allow('', null)
    .messages({ 'any.only': 'Trạng thái thanh toán phải là unpaid, partially_paid hoặc paid' }),
  payment_method: Joi.string().valid('cash', 'transfer', 'card').optional().allow('', null)
    .messages({ 'any.only': 'Phương thức thanh toán phải là cash, transfer hoặc card' }),
}).custom((value, helpers) => {
  if (value.is_proxy_receiver) {
    if (!value.handover_receiver_name || value.handover_receiver_name.trim().length < 2) {
      return helpers.message('Vui lòng nhập họ tên người nhận hộ hợp lệ (ít nhất 2 ký tự)');
    }
    if (!value.handover_receiver_phone || !value.handover_receiver_phone.trim()) {
      return helpers.message('Vui lòng nhập số điện thoại liên hệ của người nhận hộ');
    }
    const check = validateVietnamesePhone(value.handover_receiver_phone);
    if (!check.isValid) {
      return helpers.message(check.message || 'Số điện thoại người nhận hộ không hợp lệ');
    }
  }
  return value;
}).unknown(true);

const updateOrderCostSchema = Joi.object({
  total_cost: Joi.number().min(0).optional()
    .messages({ 'number.min': 'Tổng chi phí không được là số âm' }),
  labor_cost: Joi.number().min(0).optional()
    .messages({ 'number.min': 'Tiền công kỹ thuật không được là số âm' }),
  parts_cost: Joi.number().min(0).optional()
    .messages({ 'number.min': 'Tiền linh kiện không được là số âm' }),
  discount_amount: Joi.number().min(0).optional()
    .messages({ 'number.min': 'Số tiền giảm giá không được là số âm' }),
  deposit_amount: Joi.number().min(0).optional()
    .messages({ 'number.min': 'Số tiền đặt cọc không được là số âm' }),
  vat_tax_percent: Joi.number().min(0).max(100).optional()
    .messages({
      'number.min': 'Thuế VAT phải nằm trong khoảng 0% đến 100%',
      'number.max': 'Thuế VAT phải nằm trong khoảng 0% đến 100%',
    }),
  warranty_period_months: Joi.number().integer().min(0).max(120).optional()
    .messages({
      'number.min': 'Thời hạn bảo hành không được là số âm',
      'number.max': 'Thời hạn bảo hành tối đa 120 tháng',
    }),
  estimated_duration_minutes: Joi.number().integer().min(0).optional()
    .messages({ 'number.min': 'Thời gian dự kiến không được là số âm' }),
  payment_status: Joi.string().valid('unpaid', 'partially_paid', 'paid').optional(),
  payment_method: Joi.string().valid('cash', 'transfer', 'card').optional(),
  note: Joi.string().trim().max(2000).optional().allow('', null),
}).unknown(true);

module.exports = {
  createOrderSchema,
  updateOrderStatusSchema,
  addOrderItemsSchema,
  orderFilterSchema,
  publicBookingSchema,
  deliverOrderSchema,
  updateOrderCostSchema,
};
