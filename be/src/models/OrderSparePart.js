'use strict';

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

/**
 * order_spare_parts: order_id, part_id, quantity, price_applied
 */
const OrderSparePart = sequelize.define('order_spare_parts', {
  order_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    primaryKey: true,
    comment: 'FK đến repair_orders',
  },
  part_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    primaryKey: true,
    comment: 'FK đến spare_parts',
  },
  quantity: {
    type: DataTypes.INTEGER,
    defaultValue: 1,
    comment: 'Số lượng linh kiện',
  },
  price_applied: {
    type: DataTypes.DECIMAL(15, 2),
    allowNull: false,
    comment: 'Giá linh kiện tại thời điểm sử dụng',
  },
}, {
  tableName: 'order_spare_parts',
  timestamps: false,
});

module.exports = OrderSparePart;
