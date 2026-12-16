'use strict';

const { Sequelize } = require('sequelize');
require('dotenv').config();

const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASS || null,
  {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT) || 3306,
    dialect: process.env.DB_DIALECT || 'mysql',
    logging: false,
    timezone: '+07:00',
    pool: {
      max: 10,
      min: 0,
      acquire: 30000,
      idle: 10000,
    },
    define: {
      timestamps: true,
      underscored: true,
      freezeTableName: true,
    },
  }
);

/**
 * Đảm bảo các cột bảo mật (is_active, token_version, password_changed_at) luôn tồn tại trong bảng users
 */
const ensureSecuritySchema = async () => {
  try {
    const [cols] = await sequelize.query("SHOW COLUMNS FROM users");
    const existing = new Set(cols.map((c) => c.Field));
    if (!existing.has('is_active')) {
      await sequelize.query(
        'ALTER TABLE users ADD COLUMN is_active TINYINT(1) NOT NULL DEFAULT 1 AFTER avatar_url'
      );
      await sequelize.query("UPDATE users SET is_active = 0 WHERE email LIKE '%@blocked'");
    }
    if (!existing.has('token_version')) {
      await sequelize.query(
        'ALTER TABLE users ADD COLUMN token_version INT(11) NOT NULL DEFAULT 0 AFTER is_active'
      );
    }
    if (!existing.has('password_changed_at')) {
      await sequelize.query(
        'ALTER TABLE users ADD COLUMN password_changed_at TIMESTAMP NULL DEFAULT NULL AFTER token_version'
      );
    }
    if (!existing.has('last_login')) {
      await sequelize.query(
        'ALTER TABLE users ADD COLUMN last_login DATETIME NULL DEFAULT NULL AFTER password_changed_at'
      );
    }
  } catch (err) {
    console.warn('⚠️ Không thể tự động đồng bộ cột bảo mật bảng users:', err.message);
  }
};

/**
 * Kiểm tra kết nối database
 */
const connectDB = async () => {
  try {
    await sequelize.authenticate();
    await ensureSecuritySchema();
    console.log('✅ Kết nối MySQL thành công!');
  } catch (error) {
    console.error('❌ Lỗi kết nối MySQL:', error.message);
    process.exit(1);
  }
};

module.exports = { sequelize, connectDB, ensureSecuritySchema };
