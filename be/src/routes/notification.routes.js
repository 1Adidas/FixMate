'use strict';

const router = require('express').Router();
const notifCtrl = require('../controllers/notification.controller');
const { verifyToken, checkRole } = require('../middlewares/auth.middleware');
const { supportLimiter } = require('../middlewares/rateLimit.middleware');

// Tất cả endpoints đều yêu cầu đăng nhập
router.use(verifyToken);

router.get('/unread-count', notifCtrl.getUnreadCount);
router.patch('/read-all', notifCtrl.markAllAsRead);
router.post('/support-request', supportLimiter, notifCtrl.createSupportRequest);
router.post('/test', checkRole(['Admin']), notifCtrl.createTestNotification);

router.get('/', notifCtrl.getNotifications);
router.get('/:id', notifCtrl.getNotificationDetail);
router.patch('/:id/read', notifCtrl.markAsRead);
router.delete('/:id', notifCtrl.deleteNotification);

module.exports = router;
