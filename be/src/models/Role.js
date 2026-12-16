'use strict';

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Role = sequelize.define('roles', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  role_name: {
    type: DataTypes.STRING(50),
    allowNull: false,
    unique: true,
    comment: 'Tên vai trò (Admin, Technician, Customer)',
  },
  description: {
    type: DataTypes.STRING(255),
    allowNull: true,
    comment: 'Mô tả vai trò',
  },
}, {
  tableName: 'roles',
  timestamps: false,
});

module.exports = Role;
