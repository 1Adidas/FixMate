'use strict';

const { Op, fn, col } = require('sequelize');
const { ChatbotKnowledge, ChatHistory, User } = require('../models');
const { getPagination, buildPaginationMeta } = require('../utils/pagination');
const { refreshAiKnowledge } = require('../utils/aiKnowledgeSync');

/**
 * Lấy danh sách tri thức FAQ chatbot (Admin)
 */
const getAllKnowledge = async (query) => {
  const { page, limit, offset } = getPagination(query);
  const { keyword, intent } = query;

  const where = {};
  if (intent) where.intent = intent;
  if (keyword) {
    where[Op.or] = [
      { intent:           { [Op.like]: `%${keyword}%` } },
      { question_pattern: { [Op.like]: `%${keyword}%` } },
      { answer_text:      { [Op.like]: `%${keyword}%` } },
    ];
  }

  const { count, rows } = await ChatbotKnowledge.findAndCountAll({
    where,
    limit,
    offset,
    order: [['id', 'ASC']],
  });

  return {
    knowledge:  rows,
    pagination: buildPaginationMeta(count, page, limit),
  };
};

/**
 * Lấy chi tiết 1 câu hỏi tri thức
 */
const getKnowledgeById = async (id) => {
  const item = await ChatbotKnowledge.findByPk(id);
  if (!item) {
    const err = new Error('Không tìm thấy mục tri thức này');
    err.statusCode = 404;
    throw err;
  }
  return item;
};

/**
 * Tạo câu hỏi tri thức mới (Admin)
 */
const createKnowledge = async (data) => {
  const intent = data.intent || 'general_faq';
  const questionPattern = data.question_pattern || data.question || '';
  const answerText = data.answer_text || data.answer || '';
  if (!intent || !answerText) {
    const err = new Error('Intent và nội dung câu trả lời là bắt buộc');
    err.statusCode = 422;
    throw err;
  }

  const item = await ChatbotKnowledge.create({
    intent:           intent.trim(),
    question_pattern: questionPattern ? questionPattern.trim() : null,
    answer_text:      answerText.trim(),
  });
  await refreshAiKnowledge();
  return item;
};

/**
 * Cập nhật câu hỏi tri thức (Admin)
 */
const updateKnowledge = async (id, data) => {
  const item = await getKnowledgeById(id);
  const updateData = {};
  if (data.intent !== undefined) updateData.intent = data.intent.trim();
  const q = data.question_pattern !== undefined ? data.question_pattern : data.question;
  if (q !== undefined) updateData.question_pattern = q.trim();
  const a = data.answer_text !== undefined ? data.answer_text : data.answer;
  if (a !== undefined) updateData.answer_text = a.trim();

  await item.update(updateData);
  await item.reload();
  await refreshAiKnowledge();
  return item;
};

/**
 * Xóa câu hỏi tri thức (Admin)
 */
const deleteKnowledge = async (id) => {
  const item = await getKnowledgeById(id);
  await item.destroy();
  await refreshAiKnowledge();
  return { message: 'Đã xóa mục tri thức thành công' };
};

/**
 * Lấy danh sách các phiên chat của người dùng với Chatbot (Admin xem audit/giám sát)
 */
const getConversations = async (query) => {
  const { page, limit, offset } = getPagination(query);

  // Nhóm theo session_id
  const sessions = await ChatHistory.findAll({
    attributes: [
      'session_id',
      'user_id',
      [fn('COUNT', col('id')), 'message_count'],
      [fn('MAX', col('created_at')), 'last_activity'],
    ],
    group: ['session_id', 'user_id'],
    order: [[fn('MAX', col('created_at')), 'DESC']],
    limit,
    offset,
    raw: true,
  });

  const totalCount = await ChatHistory.count({
    distinct: true,
    col: 'session_id',
  });

  // Gắn thông tin người dùng nếu có
  const result = [];
  for (const s of sessions) {
    let user = null;
    if (s.user_id) {
      user = await User.findByPk(s.user_id, {
        attributes: ['id', 'full_name', 'email', 'phone'],
      });
    }

    const lastMsg = await ChatHistory.findOne({
      where: { session_id: s.session_id },
      order: [['created_at', 'DESC']],
      attributes: ['sender_type', 'message', 'created_at'],
    });

    result.push({
      session_id:    s.session_id,
      user,
      message_count: parseInt(s.message_count),
      last_activity: s.last_activity,
      last_message:  lastMsg,
    });
  }

  return {
    conversations: result,
    pagination:    buildPaginationMeta(totalCount, page, limit),
  };
};

/**
 * Lấy toàn bộ tin nhắn của 1 phiên trò chuyện
 */
const getConversationMessages = async (sessionId) => {
  const messages = await ChatHistory.findAll({
    where: { session_id: sessionId },
    include: [{ model: User, as: 'user', attributes: ['id', 'full_name', 'email'] }],
    order: [['created_at', 'ASC']],
  });
  return messages;
};

module.exports = {
  getAllKnowledge,
  getKnowledgeById,
  createKnowledge,
  updateKnowledge,
  deleteKnowledge,
  getConversations,
  getConversationMessages,
};
