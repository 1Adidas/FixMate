'use strict';

const router       = require('express').Router();
const chatbotCtrl  = require('../controllers/chatbot.controller');
const { verifyToken } = require('../middlewares/auth.middleware');

// POST /api/chatbot hoặc /api/webhook/chatbot
router.post('/', chatbotCtrl.handleWebhook);
router.post('/chatbot', chatbotCtrl.handleWebhook);

// GET /api/chatbot/history/:sessionId hoặc /api/webhook/chatbot/history/:sessionId
router.get('/history/:sessionId', verifyToken, chatbotCtrl.getChatHistory);
router.get('/chatbot/history/:sessionId', verifyToken, chatbotCtrl.getChatHistory);

module.exports = router;
