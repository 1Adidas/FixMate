'use strict';

const kbSvc = require('../services/chatbotKnowledge.service');
const { successResponse, createdResponse } = require('../utils/response');

const getAllKnowledge = async (req, res, next) => {
  try {
    const result = await kbSvc.getAllKnowledge(req.query);
    return res.status(200).json({
      status:     'success',
      message:    'Lấy danh sách tri thức chatbot thành công',
      data:       result.knowledge,
      pagination: result.pagination,
    });
  } catch (err) { next(err); }
};

const getKnowledgeById = async (req, res, next) => {
  try {
    const item = await kbSvc.getKnowledgeById(req.params.id);
    return successResponse(res, 'Lấy chi tiết tri thức thành công', item);
  } catch (err) { next(err); }
};

const createKnowledge = async (req, res, next) => {
  try {
    const item = await kbSvc.createKnowledge(req.body);
    return createdResponse(res, 'Tạo mục tri thức chatbot thành công', item);
  } catch (err) { next(err); }
};

const updateKnowledge = async (req, res, next) => {
  try {
    const item = await kbSvc.updateKnowledge(req.params.id, req.body);
    return successResponse(res, 'Cập nhật mục tri thức thành công', item);
  } catch (err) { next(err); }
};

const deleteKnowledge = async (req, res, next) => {
  try {
    const result = await kbSvc.deleteKnowledge(req.params.id);
    return successResponse(res, result.message);
  } catch (err) { next(err); }
};

const getConversations = async (req, res, next) => {
  try {
    const result = await kbSvc.getConversations(req.query);
    return res.status(200).json({
      status:     'success',
      message:    'Lấy danh sách các cuộc hội thoại thành công',
      data:       result.conversations,
      pagination: result.pagination,
    });
  } catch (err) { next(err); }
};

const getConversationMessages = async (req, res, next) => {
  try {
    const messages = await kbSvc.getConversationMessages(req.params.sessionId);
    return successResponse(res, 'Lấy lịch sử tin nhắn cuộc hội thoại thành công', messages);
  } catch (err) { next(err); }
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
