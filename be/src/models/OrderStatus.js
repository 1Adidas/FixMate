'use strict';

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

/**
 * order_statuses: id, status_name
 */
const OrderStatus = sequelize.define('order_statuses', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  status_name: {
    type: DataTypes.STRING(100),
    allowNull: false,
    unique: true,
    comment: 'Tên trạng thái đơn hàng',
  },
}, {
  tableName: 'order_statuses',
  timestamps: false,
});

module.exports = OrderStatus;
