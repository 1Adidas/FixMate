'use strict';

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

/**
 * spare_parts: id, part_name, stock_quantity, unit_price
 */
const SparePart = sequelize.define('spare_parts', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  part_name: {
    type: DataTypes.STRING(150),
    allowNull: false,
    comment: 'Tên linh kiện/phụ tùng',
  },
  stock_quantity: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    comment: 'Số lượng tồn kho',
  },
  unit_price: {
    type: DataTypes.DECIMAL(15, 2),
    allowNull: false,
    defaultValue: 0,
    comment: 'Giá bán mỗi đơn vị (VND)',
  },
  image_url: {
    type: DataTypes.STRING(255),
    allowNull: true,
    comment: 'Đường dẫn ảnh linh kiện',
  },
}, {
  tableName: 'spare_parts',
  timestamps: false,
});

module.exports = SparePart;
