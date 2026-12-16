'use strict';

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

/**
 * chat_history: id, user_id, session_id, sender_type, message, created_at
 */
const ChatHistory = sequelize.define('chat_history', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  session_id: {
    type: DataTypes.STRING(100),
    allowNull: false,
  },
  sender_type: {
    type: DataTypes.ENUM('user', 'bot'),
    allowNull: false,
  },
  message: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
}, {
  tableName: 'chat_history',
  timestamps: true,
  createdAt:  'created_at',
  updatedAt:  false,
});

module.exports = ChatHistory;
