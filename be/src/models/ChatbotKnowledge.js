'use strict';

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

/**
 * chatbot_knowledge_base: id, intent, question_pattern, answer_text
 */
const ChatbotKnowledge = sequelize.define('chatbot_knowledge_base', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  intent: {
    type: DataTypes.STRING(100),
    allowNull: false,
  },
  question_pattern: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: 'Pattern câu hỏi mẫu',
  },
  answer_text: {
    type: DataTypes.TEXT,
    allowNull: false,
    comment: 'Câu trả lời template',
  },
}, {
  tableName: 'chatbot_knowledge_base',
  timestamps: false,
});

module.exports = ChatbotKnowledge;
