'use strict';

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

/**
 * order_status_history: id, order_id, status_id, updated_by, note, created_at
 */
const OrderStatusHistory = sequelize.define('order_status_history', {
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
  status_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    comment: 'FK đến order_statuses',
  },
  updated_by: {
    type: DataTypes.INTEGER,
    allowNull: true,
    comment: 'FK đến users (người thay đổi trạng thái)',
  },
  note: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: 'Ghi chú khi chuyển trạng thái',
  },
}, {
  tableName: 'order_status_history',
  timestamps: true,
  createdAt:  'created_at',
  updatedAt:  false,
});

module.exports = OrderStatusHistory;
