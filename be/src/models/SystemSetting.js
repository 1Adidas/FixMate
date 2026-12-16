'use strict';

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const SystemSetting = sequelize.define(
  'SystemSetting',
  {
    setting_key: {
      type: DataTypes.STRING(100),
      primaryKey: true,
      field: 'setting_key',
    },
    setting_value: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'setting_value',
    },
    setting_group: {
      type: DataTypes.STRING(50),
      defaultValue: 'general',
      field: 'setting_group',
    },
    description: {
      type: DataTypes.STRING(255),
      allowNull: true,
      field: 'description',
    },
  },
  {
    tableName: 'system_settings',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
  }
);

module.exports = SystemSetting;
