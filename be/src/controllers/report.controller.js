'use strict';

const reportSvc = require('../services/report.service');
const {
  OrderStatusHistory,
  RepairOrder,
  OrderStatus,
  ChatHistory,
  Notification,
  User,
} = require('../models');
const { successResponse } = require('../utils/response');

const getRevenue = async (req, res, next) => {
  try {
    const result = await reportSvc.getRevenue(req.query);
    return successResponse(res, 'Thống kê doanh thu thành công', result);
  } catch (err) { next(err); }
};

const getOrdersSummary = async (req, res, next) => {
  try {
    const result = await reportSvc.getOrdersSummary(req.query);
    return successResponse(res, 'Thống kê đơn hàng thành công', result);
  } catch (err) { next(err); }
};

const getDashboard = async (req, res, next) => {
  try {
    const result = await reportSvc.getDashboard();
    return successResponse(res, 'Lấy dữ liệu dashboard thành công', result);
  } catch (err) { next(err); }
};

const getTechniciansReport = async (req, res, next) => {
  try {
    const result = await reportSvc.getTechniciansReport(req.query);
    return successResponse(res, 'Thống kê hiệu suất kỹ thuật viên thành công', result);
  } catch (err) { next(err); }
};

const getSystemLogs = async (req, res, next) => {
  try {
    const type = String(req.query.type || 'all').toLowerCase();
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 80, 10), 200);
    const logs = [];

    if (type === 'all' || type === 'order') {
      const orderLogs = await OrderStatusHistory.findAll({
        limit,
        order: [['created_at', 'DESC']],
        include: [
          { model: RepairOrder, as: 'order', attributes: ['id', 'order_code'] },
          { model: OrderStatus, as: 'status', attributes: ['id', 'status_name'] },
          { model: User, as: 'updatedBy', attributes: ['id', 'full_name', 'email'] },
        ],
      });
      orderLogs.forEach((item) => {
        logs.push({
          id: `order-${item.id}`,
          category: 'order',
          action: item.status?.status_name || `Trạng thái #${item.status_id}`,
          target: item.order?.order_code ? `#${item.order.order_code}` : `Đơn #${item.order_id}`,
          actor: item.updatedBy?.full_name || item.updatedBy?.email || 'Hệ thống',
          detail: item.note || 'Cập nhật trạng thái đơn sửa chữa',
          created_at: item.created_at,
        });
      });
    }

    if (type === 'all' || type === 'chat') {
      const chatLogs = await ChatHistory.findAll({
        limit: Math.min(limit, 60),
        order: [['created_at', 'DESC']],
        include: [{ model: User, as: 'user', attributes: ['id', 'full_name', 'email'] }],
      });
      chatLogs.forEach((item) => {
        const sender = String(item.sender_type || '').toUpperCase();
        logs.push({
          id: `chat-${item.id}`,
          category: 'chat',
          action: sender === 'USER' ? 'Khách hỏi AI Chatbot' : 'AI Chatbot phản hồi',
          target: item.session_id || 'Phiên chat',
          actor: sender === 'USER' ? (item.user?.full_name || 'Khách vãng lai') : 'FixMate AI',
          detail: String(item.message || '').slice(0, 220),
          created_at: item.created_at,
        });
      });
    }

    if (type === 'all' || type === 'system') {
      const notifLogs = await Notification.findAll({
        limit: Math.min(limit, 60),
        order: [['created_at', 'DESC']],
      });
      notifLogs.forEach((item) => {
        logs.push({
          id: `sys-${item.id}`,
          category: 'system',
          action: item.type || 'system',
          target: item.role ? `Nhóm ${item.role}` : `User #${item.user_id || '-'}`,
          actor: 'Hệ thống thông báo',
          detail: `${item.title}${item.message ? ` — ${item.message}` : ''}`,
          created_at: item.created_at,
        });
      });
    }

    logs.sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0));

    return successResponse(res, 'Lấy nhật ký hoạt động hệ thống thành công', {
      total: logs.length,
      items: logs.slice(0, limit),
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { getRevenue, getOrdersSummary, getDashboard, getTechniciansReport, getSystemLogs };
