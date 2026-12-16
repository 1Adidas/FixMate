'use strict';

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

/**
 * services: id, category_id, service_name, base_price, estimated_time_minutes
 */
const Service = sequelize.define('services', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  category_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
    comment: 'FK đến service_categories',
  },
  service_name: {
    type: DataTypes.STRING(150),
    allowNull: false,
    comment: 'Tên dịch vụ',
  },
  base_price: {
    type: DataTypes.DECIMAL(15, 2),
    allowNull: false,
    defaultValue: 0,
    comment: 'Giá dịch vụ cơ bản (VND)',
  },
  estimated_time_minutes: {
    type: DataTypes.INTEGER,
    allowNull: true,
    comment: 'Thời gian ước tính (phút)',
  },
}, {
  tableName: 'services',
  timestamps: false,
});

module.exports = Service;
