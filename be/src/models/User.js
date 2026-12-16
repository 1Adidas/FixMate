'use strict';

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');
const bcrypt = require('bcryptjs');

/**
 * users: id, role_id, full_name, email, password_hash, phone, address, avatar_url, is_active, token_version, password_changed_at, last_login, created_at, updated_at
 */
const User = sequelize.define('users', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  role_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 3,
    comment: '1=Admin, 2=Technician, 3=Customer',
  },
  full_name: {
    type: DataTypes.STRING(100),
    allowNull: false,
    comment: 'Họ và tên đầy đủ',
  },
  email: {
    type: DataTypes.STRING(100),
    allowNull: false,
    unique: true,
    validate: { isEmail: true },
  },
  password_hash: {
    type: DataTypes.STRING(255),
    allowNull: false,
  },
  phone: {
    type: DataTypes.STRING(15),
    allowNull: true,
  },
  address: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  avatar_url: {
    type: DataTypes.STRING(255),
    allowNull: true,
  },
  is_active: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: true,
    comment: 'Trạng thái hoạt động tài khoản (1=Hoạt động, 0=Đã khóa)',
  },
  token_version: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
    comment: 'Phiên bản JWT token — tăng lên khi đổi mật khẩu hoặc khóa tài khoản để thu hồi phiên cũ',
  },
  password_changed_at: {
    type: DataTypes.DATE,
    allowNull: true,
    comment: 'Thời điểm đổi mật khẩu gần nhất',
  },
  last_login: {
    type: DataTypes.DATE,
    allowNull: true,
    comment: 'Thời điểm đăng nhập gần nhất',
  },
}, {
  tableName: 'users',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
  hooks: {
    beforeCreate: async (user) => {
      if (user.password_hash) {
        const salt = parseInt(process.env.BCRYPT_SALT_ROUNDS) || 12;
        user.password_hash = await bcrypt.hash(user.password_hash, salt);
      }
    },
    beforeUpdate: async (user) => {
      if (user.changed('password_hash')) {
        const salt = parseInt(process.env.BCRYPT_SALT_ROUNDS) || 12;
        user.password_hash = await bcrypt.hash(user.password_hash, salt);
      }
    },
  },
});

User.prototype.comparePassword = async function (password) {
  return bcrypt.compare(password, this.password_hash);
};

User.prototype.toJSON = function () {
  const values = { ...this.get() };
  delete values.password_hash;
  delete values.token_version;
  return values;
};

module.exports = User;
