'use strict';

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

/**
 * order_services: order_id, service_id, price_applied
 * (không có PK riêng, composite PK: order_id + service_id)
 */
const OrderService = sequelize.define('order_services', {
  order_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    primaryKey: true,
    comment: 'FK đến repair_orders',
  },
  service_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    primaryKey: true,
    comment: 'FK đến services',
  },
  price_applied: {
    type: DataTypes.DECIMAL(15, 2),
    allowNull: false,
    comment: 'Giá áp dụng tại thời điểm thực hiện',
  },
}, {
  tableName: 'order_services',
  timestamps: false,
});

module.exports = OrderService;
