'use strict';

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Notification = sequelize.define('notifications', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
    comment: 'ID người nhận (nếu null là cho toàn bộ role)',
  },
  role: {
    type: DataTypes.ENUM('admin', 'technician', 'customer', 'all'),
    allowNull: true,
    comment: 'Phân quyền nhận thông báo',
  },
  title: {
    type: DataTypes.STRING(255),
    allowNull: false,
  },
  message: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
  type: {
    type: DataTypes.ENUM('order_created', 'order_assigned', 'status_changed', 'low_stock', 'review_received', 'system'),
    defaultValue: 'system',
  },
  order_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  link: {
    type: DataTypes.STRING(255),
    allowNull: true,
  },
  is_read: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },
  read_at: {
    type: DataTypes.DATE,
    allowNull: true,
  },
}, {
  tableName: 'notifications',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
});

module.exports = Notification;
