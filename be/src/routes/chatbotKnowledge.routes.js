'use strict';

const router = require('express').Router();
const kbCtrl = require('../controllers/chatbotKnowledge.controller');
const { verifyToken, checkRole } = require('../middlewares/auth.middleware');

// Chỉ dành cho Admin
router.use(verifyToken, checkRole(['Admin']));

// GET /api/chatbot-knowledge/conversations - Danh sách các cuộc trò chuyện (phải đặt trước /:id)
router.get('/conversations', kbCtrl.getConversations);

// GET /api/chatbot-knowledge/conversations/:sessionId - Xem chi tiết các tin nhắn trong cuộc trò chuyện
router.get('/conversations/:sessionId', kbCtrl.getConversationMessages);

// GET /api/chatbot-knowledge - Danh sách các mục tri thức FAQ
router.get('/', kbCtrl.getAllKnowledge);

// GET /api/chatbot-knowledge/:id - Chi tiết mục tri thức
router.get('/:id', kbCtrl.getKnowledgeById);

// POST /api/chatbot-knowledge - Tạo mục tri thức mới
router.post('/', kbCtrl.createKnowledge);

// PUT /api/chatbot-knowledge/:id - Cập nhật mục tri thức
router.put('/:id', kbCtrl.updateKnowledge);

// DELETE /api/chatbot-knowledge/:id - Xóa mục tri thức
router.delete('/:id', kbCtrl.deleteKnowledge);

module.exports = router;
