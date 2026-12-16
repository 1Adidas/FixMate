'use strict';

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

/**
 * order_attachments: id, order_id, file_type, file_url, file_name, file_size, mime_type, caption, uploaded_by, created_at, updated_at
 */
const OrderAttachment = sequelize.define('order_attachments', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  order_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    comment: 'FK đến repair_orders',
  },
  file_type: {
    type: DataTypes.ENUM('before_repair', 'after_repair', 'document', 'receipt', 'other'),
    defaultValue: 'before_repair',
    comment: 'Phân loại tệp: trước sửa, sau sửa, tài liệu...',
  },
  file_url: {
    type: DataTypes.STRING(255),
    allowNull: false,
    comment: 'Đường dẫn tệp',
  },
  file_name: {
    type: DataTypes.STRING(255),
    allowNull: false,
    comment: 'Tên gốc của file',
  },
  file_size: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    comment: 'Kích thước byte',
  },
  mime_type: {
    type: DataTypes.STRING(100),
    allowNull: true,
    comment: 'MIME type của file',
  },
  caption: {
    type: DataTypes.STRING(255),
    allowNull: true,
    comment: 'Mô tả / chú thích ảnh',
  },
  uploaded_by: {
    type: DataTypes.INTEGER,
    allowNull: true,
    comment: 'FK đến users người tải lên',
  },
}, {
  tableName: 'order_attachments',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
});

module.exports = OrderAttachment;
