'use strict';

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Permission = sequelize.define('permissions', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  permission_name: {
    type: DataTypes.STRING(100),
    allowNull: false,
    unique: true,
    comment: 'Tên quyền hạn (vd: orders:read, users:manage)',
  },
  description: {
    type: DataTypes.STRING(255),
    allowNull: true,
  },
}, {
  tableName: 'permissions',
  timestamps: false,
});

module.exports = Permission;
