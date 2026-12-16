'use strict';

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

/**
 * device_categories: id, category_name
 */
const DeviceCategory = sequelize.define('device_categories', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  category_name: {
    type: DataTypes.STRING(100),
    allowNull: false,
    comment: 'Tên loại thiết bị (Điện thoại, Laptop, Máy tính bảng...)',
  },
}, {
  tableName: 'device_categories',
  timestamps: false,
});

module.exports = DeviceCategory;
