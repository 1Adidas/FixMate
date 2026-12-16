'use strict';

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

/**
 * device_brands: id, brand_name
 */
const DeviceBrand = sequelize.define('device_brands', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  brand_name: {
    type: DataTypes.STRING(100),
    allowNull: false,
    unique: true,
    comment: 'Tên hãng (Apple, Samsung, Dell...)',
  },
}, {
  tableName: 'device_brands',
  timestamps: false,
});

module.exports = DeviceBrand;
