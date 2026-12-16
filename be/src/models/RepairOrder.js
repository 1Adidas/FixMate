'use strict';

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

/**
 * repair_orders: id, order_code, customer_id, technician_id, device_id, status_id,
 *                issue_description, total_cost, expected_completion, created_at, updated_at
 */
const RepairOrder = sequelize.define('repair_orders', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  order_code: {
    type: DataTypes.STRING(20),
    allowNull: false,
    unique: true,
    comment: 'Mã đơn hàng duy nhất',
  },
  customer_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    comment: 'FK đến users (khách hàng)',
  },
  technician_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
    comment: 'FK đến users (kỹ thuật viên)',
  },
  device_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    comment: 'FK đến customer_devices',
  },
  status_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 1,
    comment: 'FK đến order_statuses',
  },
  issue_description: {
    type: DataTypes.TEXT,
    allowNull: false,
    comment: 'Mô tả lỗi thiết bị',
  },
  total_cost: {
    type: DataTypes.DECIMAL(15, 2),
    defaultValue: 0,
    comment: 'Tổng chi phí (tự động tính)',
  },
  expected_completion: {
    type: DataTypes.DATE,
    allowNull: true,
    comment: 'Ngày hoàn thành dự kiến',
  },
  passcode: {
    type: DataTypes.STRING(100),
    allowNull: true,
    comment: 'Mật khẩu màn hình / mã mở khóa máy',
  },
  warranty_period_months: {
    type: DataTypes.INTEGER,
    defaultValue: 6,
    comment: 'Thời hạn bảo hành (tháng)',
  },
  warranty_expiry_date: {
    type: DataTypes.DATEONLY,
    allowNull: true,
    comment: 'Ngày hết hạn bảo hành',
  },
  initial_condition_checklist: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: 'JSON checklist ngoại quan máy khi tiếp nhận',
  },
  qc_checklist: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: 'JSON checklist kiểm tra KCS xuất xưởng trước khi bàn giao',
  },
  payment_method: {
    type: DataTypes.STRING(50),
    defaultValue: 'cash',
    comment: 'Hình thức thanh toán: cash, transfer, card',
  },
  payment_status: {
    type: DataTypes.STRING(50),
    defaultValue: 'unpaid',
    comment: 'Trạng thái thanh toán: unpaid, partially_paid, paid',
  },
  deposit_amount: {
    type: DataTypes.DECIMAL(12, 2),
    defaultValue: 0,
    comment: 'Số tiền khách đã đặt cọc',
  },
  internal_tech_notes: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: 'Ghi chú kỹ thuật nội bộ',
  },
  handover_notes: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: 'Ghi chú bàn giao nghiệm thu cho khách',
  },
  customer_sim_card: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    comment: 'Có giữ SIM khách không',
  },
  customer_memory_card: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    comment: 'Có giữ thẻ nhớ khách không',
  },
  imei: {
    type: DataTypes.STRING(50),
    allowNull: true,
    comment: 'Số IMEI thiết bị',
  },
  device_color: {
    type: DataTypes.STRING(50),
    allowNull: true,
    comment: 'Màu sắc thiết bị',
  },
  device_capacity: {
    type: DataTypes.STRING(50),
    allowNull: true,
    comment: 'Dung lượng bộ nhớ thiết bị',
  },
  battery_health: {
    type: DataTypes.STRING(20),
    allowNull: true,
    comment: 'Tình trạng pin (%) lúc tiếp nhận',
  },
  power_status: {
    type: DataTypes.STRING(50),
    defaultValue: 'on',
    comment: 'Tình trạng nguồn: on, bootloop, dead, intermittent',
  },
  included_accessories: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: 'Phụ kiện nhận kèm: sạc, cáp, ốp, hộp, bút...',
  },
  customer_backup_consent: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
    comment: 'Khách đã sao lưu dữ liệu / chấp nhận rủi ro dữ liệu',
  },
  is_urgent: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    comment: 'Đơn xử lý hỏa tốc / ưu tiên lấy ngay',
  },
  technician_diagnosis: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: 'Chẩn đoán chi tiết nguyên nhân hỏng hóc',
  },
  repair_method: {
    type: DataTypes.STRING(255),
    allowNull: true,
    comment: 'Phương án sửa chữa đề xuất',
  },
  estimated_duration_minutes: {
    type: DataTypes.INTEGER,
    defaultValue: 60,
    comment: 'Thời gian dự kiến sửa chữa (phút)',
  },
  labor_cost: {
    type: DataTypes.DECIMAL(12, 2),
    defaultValue: 0,
    comment: 'Tiền công kỹ thuật',
  },
  parts_cost: {
    type: DataTypes.DECIMAL(12, 2),
    defaultValue: 0,
    comment: 'Tiền linh kiện thay thế',
  },
  discount_amount: {
    type: DataTypes.DECIMAL(12, 2),
    defaultValue: 0,
    comment: 'Số tiền giảm giá / khuyến mãi',
  },
  vat_tax_percent: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    comment: 'Tỷ lệ thuế VAT (%: 0, 8, 10)',
  },
  vat_company_name: {
    type: DataTypes.STRING(255),
    allowNull: true,
    comment: 'Tên công ty xuất hóa đơn VAT',
  },
  vat_tax_code: {
    type: DataTypes.STRING(50),
    allowNull: true,
    comment: 'Mã số thuế công ty',
  },
  vat_company_address: {
    type: DataTypes.STRING(255),
    allowNull: true,
    comment: 'Địa chỉ công ty xuất hóa đơn VAT',
  },
  warranty_seal_code: {
    type: DataTypes.STRING(100),
    allowNull: true,
    comment: 'Số sê-ri tem niêm phong bảo hành dán trên ốc',
  },
  handover_receiver_name: {
    type: DataTypes.STRING(100),
    allowNull: true,
    comment: 'Họ tên người nhận máy khi bàn giao',
  },
  handover_datetime: {
    type: DataTypes.DATE,
    allowNull: true,
    comment: 'Thời gian bàn giao thực tế',
  },
  after_repair_advice: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: 'Lời dặn dò kỹ thuật sau sửa chữa',
  },
}, {
  tableName: 'repair_orders',
  timestamps: true,
  createdAt:  'created_at',
  updatedAt:  'updated_at',
});

module.exports = RepairOrder;
