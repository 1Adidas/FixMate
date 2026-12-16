'use strict';

const notifService = require('../services/notification.service');
const { successResponse, createdResponse } = require('../utils/response');

const getNotifications = async (req, res, next) => {
  try {
    const user = {
      id: req.user.id,
      role: req.user.role ? req.user.role.role_name : 'Customer',
    };

    const result = await notifService.getNotifications(user, req.query);
    return successResponse(res, 'Lấy danh sách thông báo thành công', result);
  } catch (err) {
    next(err);
  }
};

const getUnreadCount = async (req, res, next) => {
  try {
    const user = {
      id: req.user.id,
      role: req.user.role ? req.user.role.role_name : 'Customer',
    };

    const count = await notifService.getUnreadCount(user);
    return successResponse(res, 'Lấy số lượng thông báo chưa đọc thành công', { unread_count: count });
  } catch (err) {
    next(err);
  }
};

const getNotificationDetail = async (req, res, next) => {
  try {
    const user = {
      id: req.user.id,
      role: req.user.role ? req.user.role.role_name : 'Customer',
    };

    const notif = await notifService.getNotificationById(req.params.id, user);
    return successResponse(res, 'Lấy chi tiết thông báo thành công', notif);
  } catch (err) {
    next(err);
  }
};

const markAsRead = async (req, res, next) => {
  try {
    const user = {
      id: req.user.id,
      role: req.user.role ? req.user.role.role_name : 'Customer',
    };

    const result = await notifService.markAsRead(req.params.id, user);
    return successResponse(res, 'Đã đánh dấu thông báo là đã đọc', result);
  } catch (err) {
    next(err);
  }
};

const markAllAsRead = async (req, res, next) => {
  try {
    const user = {
      id: req.user.id,
      role: req.user.role ? req.user.role.role_name : 'Customer',
    };

    const result = await notifService.markAllAsRead(user);
    return successResponse(res, 'Đã đánh dấu tất cả thông báo là đã đọc', result);
  } catch (err) {
    next(err);
  }
};

const deleteNotification = async (req, res, next) => {
  try {
    const user = {
      id: req.user.id,
      role: req.user.role ? req.user.role.role_name : 'Customer',
    };

    const result = await notifService.deleteNotification(req.params.id, user);
    return successResponse(res, 'Đã xóa thông báo thành công', result);
  } catch (err) {
    next(err);
  }
};

const createTestNotification = async (req, res, next) => {
  try {
    const { target_role, title, message, type, order_id, link } = req.body;

    const notif = await notifService.createNotification({
      userId: req.body.user_id || null,
      role: target_role || (req.user.role ? req.user.role.role_name : 'all'),
      title: title || 'Thông báo thử nghiệm realtime',
      message: message || 'Đây là thông báo kiểm thử hệ thống phát thông báo thời gian thực.',
      type: type || 'system',
      orderId: order_id || null,
      link: link || '/admin/dashboard',
    });

    return createdResponse(res, 'Đã phát thông báo thử nghiệm thành công', notif);
  } catch (err) {
    next(err);
  }
};

const createSupportRequest = async (req, res, next) => {
  try {
    const subject = String(req.body?.subject || '').trim();
    const category = String(req.body?.category || 'warranty').trim();
    const orderCode = String(req.body?.order_code || '').trim().toUpperCase();
    const message = String(req.body?.message || '').trim();

    if (!subject || subject.length < 3) {
      const err = new Error('Vui lòng nhập tiêu đề yêu cầu (tối thiểu 3 ký tự)');
      err.statusCode = 400;
      throw err;
    }
    if (!message || message.length < 10) {
      const err = new Error('Vui lòng mô tả chi tiết vấn đề cần hỗ trợ (tối thiểu 10 ký tự)');
      err.statusCode = 400;
      throw err;
    }

    const categoryLabels = {
      warranty: 'Khiếu nại / Bảo hành',
      quote: 'Thắc mắc báo giá',
      order: 'Hỗ trợ đơn hàng',
      other: 'Hỗ trợ khác',
    };
    const catLabel = categoryLabels[category] || 'Hỗ trợ khách hàng';
    const senderName = req.user.full_name || req.user.email || `Khách #${req.user.id}`;

    const adminNotif = await notifService.createNotification({
      userId: null,
      role: 'admin',
      title: `[${catLabel}] ${subject}`,
      message: `Khách hàng ${senderName}${req.user.phone ? ` (${req.user.phone})` : ''}${orderCode ? ` • Mã đơn: ${orderCode}` : ''} gửi yêu cầu: ${message}`,
      type: 'system',
      link: '/admin/orders',
    });

    await notifService.createNotification({
      userId: req.user.id,
      role: 'customer',
      title: `Đã tiếp nhận yêu cầu: ${subject}`,
      message: `FixMate đã ghi nhận yêu cầu "${subject}"${orderCode ? ` cho đơn ${orderCode}` : ''}. Bộ phận CSKH & Kỹ thuật sẽ phản hồi trong thời gian sớm nhất.`,
      type: 'system',
      link: '/customer/orders',
    }).catch(() => {});

    return createdResponse(res, 'Gửi yêu cầu hỗ trợ / khiếu nại bảo hành thành công', adminNotif);
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getNotifications,
  getUnreadCount,
  getNotificationDetail,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  createTestNotification,
  createSupportRequest,
};
