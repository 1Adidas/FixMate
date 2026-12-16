'use strict';

const jwt = require('jsonwebtoken');
const jwtConfig = require('../config/jwt');
const { User } = require('../models');
const chatbotSvc = require('../services/chatbot.service');
const { successResponse } = require('../utils/response');

/**
 * Nhận webhook từ AI chatbot (chỉ tin user_id từ JWT còn hiệu lực, không tin user_id trong body)
 */
const handleWebhook = async (req, res, next) => {
  try {
    let authenticatedUserId = null;
    try {
      const authHeader = req.headers['authorization'];
      if (authHeader && authHeader.startsWith('Bearer ')) {
        const decoded = jwt.verify(authHeader.slice(7), jwtConfig.secret);
        if (decoded?.id) {
          const dbUser = await User.findByPk(decoded.id, {
            attributes: ['id', 'is_active', 'token_version'],
          });
          if (
            dbUser &&
            dbUser.is_active &&
            Number(decoded.token_version ?? 0) === Number(dbUser.token_version ?? 0)
          ) {
            authenticatedUserId = dbUser.id;
          }
        }
      }
    } catch (_) {
      authenticatedUserId = null;
    }

    const safePayload = { ...(req.body || {}), user_id: authenticatedUserId };
    const result = await chatbotSvc.handleChatbotWebhook(safePayload);

    // Trả về theo chuẩn Dialogflow Fulfillment
    return res.status(200).json({
      fulfillmentText:     result.fulfillmentText,
      fulfillmentMessages: [
        {
          text: {
            text: [result.fulfillmentText],
          },
        },
      ],
      // Thêm data tùy chỉnh
      payload: {
        status: 'success',
        data:   result.data || null,
      },
    });
  } catch (err) { next(err); }
};

/**
 * Lấy lịch sử chat theo session
 */
const getChatHistory = async (req, res, next) => {
  try {
    const { sessionId } = req.params;
    const history = await chatbotSvc.getChatHistory(sessionId, req.user);
    return successResponse(res, 'Lấy lịch sử chat thành công', history);
  } catch (err) { next(err); }
};

module.exports = { handleWebhook, getChatHistory };
