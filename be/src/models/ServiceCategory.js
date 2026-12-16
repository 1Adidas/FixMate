'use strict';

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

/**
 * service_categories: id, category_name
 */
const ServiceCategory = sequelize.define('service_categories', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  category_name: {
    type: DataTypes.STRING(100),
    allowNull: false,
    comment: 'Tên danh mục dịch vụ',
  },
}, {
  tableName: 'service_categories',
  timestamps: false,
});

module.exports = ServiceCategory;
