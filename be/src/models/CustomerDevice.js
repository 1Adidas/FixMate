'use strict';

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

/**
 * customer_devices: id, user_id, category_id, brand_id, model_name, serial_number, image_url, imei, color, storage_capacity, created_at
 */
const CustomerDevice = sequelize.define('customer_devices', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    comment: 'FK đến bảng users (khách hàng sở hữu)',
  },
  category_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    comment: 'FK đến device_categories',
  },
  brand_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    comment: 'FK đến device_brands',
  },
  model_name: {
    type: DataTypes.STRING(150),
    allowNull: false,
    comment: 'Tên model thiết bị',
  },
  serial_number: {
    type: DataTypes.STRING(100),
    allowNull: true,
    comment: 'Số Serial',
  },
  image_url: {
    type: DataTypes.STRING(255),
    allowNull: true,
    comment: 'Đường dẫn ảnh thiết bị',
  },
  imei: {
    type: DataTypes.STRING(50),
    allowNull: true,
    comment: 'Số IMEI thiết bị',
  },
  color: {
    type: DataTypes.STRING(50),
    allowNull: true,
    comment: 'Màu sắc thiết bị',
  },
  storage_capacity: {
    type: DataTypes.STRING(50),
    allowNull: true,
    comment: 'Dung lượng bộ nhớ',
  },
}, {
  tableName: 'customer_devices',
  timestamps: true,
  createdAt:  'created_at',
  updatedAt:  false,
});

module.exports = CustomerDevice;
