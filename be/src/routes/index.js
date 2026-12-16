'use strict';

/**
 * ============================================================
 * ROUTES INDEX - Tổng hợp tất cả routes
 * ============================================================
 */

const router = require('express').Router();
const { globalApiLimiter, aiChatLimiter } = require('../middlewares/rateLimit.middleware');

// Áp dụng giới hạn tần suất toàn cục cho toàn bộ /api/* (chống flood/spam)
router.use(globalApiLimiter);

// Auth
router.use('/auth',           require('./auth.routes'));

// User Management
router.use('/users',          require('./user.routes'));

// Master Data
router.use('/brands',         require('./brand.routes'));
router.use('/categories',     require('./category.routes'));
router.use('/services',       require('./service.routes'));
router.use('/spare-parts',    require('./sparePart.routes'));
router.use('/order-statuses', require('./orderStatus.routes'));

// Customer Devices (nested under customers)
router.use('/customers/:customerId/devices', require('./customerDevice.routes'));

// Customers Management (Admin)
router.use('/customers',      require('./customer.routes'));

// My Devices (Customer lấy thiết bị của chính mình từ token)
router.use('/my-devices',     require('./myDevice.routes'));

// Orders
router.use('/orders',         require('./order.routes'));

// Reports (Admin only)
router.use('/reports',        require('./report.routes'));

// Reviews
router.use('/reviews',        require('./review.routes'));

// Roles & Permissions (Admin RBAC Management)
router.use('/roles',             require('./role.routes'));
router.use('/permissions',       require('./permission.routes'));

// Uploads & Attachments
router.use('/upload',            require('./upload.routes'));

// Notifications (Realtime & Inbox)
router.use('/notifications',     require('./notification.routes'));

// Chatbot (Webhook, Direct & Knowledge Base Management)
router.use('/webhook',           aiChatLimiter, require('./chatbot.routes'));
router.use('/chatbot',           aiChatLimiter, require('./chatbot.routes'));
router.use('/chatbot-knowledge', require('./chatbotKnowledge.routes'));

// Public AI Chat Widget (Customer-facing, rate-limited)
router.use('/chat',              aiChatLimiter, require('./chat.routes'));

// AI Service Proxy (RAG + Agent - Python FastAPI)
router.use('/ai',                require('./ai.routes'));

// System Settings & Website Configuration
router.use('/settings',          require('./setting.routes'));

// Health check
router.get('/health', (req, res) => {
  res.json({
    status:    'success',
    message:   'API đang hoạt động bình thường',
    timestamp: new Date().toISOString(),
    version:   '1.0.0',
    endpoints: {
      auth:              '/api/auth',
      users:             '/api/users',
      roles:             '/api/roles',
      permissions:       '/api/permissions',
      customers:         '/api/customers',
      brands:            '/api/brands',
      categories:        '/api/categories',
      services:          '/api/services',
      spare_parts:       '/api/spare-parts',
      order_statuses:    '/api/order-statuses',
      customer_devices:  '/api/customers/:customerId/devices',
      my_devices:        '/api/my-devices',
      orders:            '/api/orders',
      reports:           '/api/reports',
      reviews:           '/api/reviews',
      chatbot:           '/api/chatbot (hoặc /api/webhook/chatbot)',
      chatbot_knowledge: '/api/chatbot-knowledge',
    },
  });
});

module.exports = router;
