'use strict';

const { Op } = require('sequelize');
const { Notification, RepairOrder, CustomerDevice, User, OrderStatus } = require('../models');
const socketService = require('./socket.service');

/**
 * Điều kiện lọc thông báo theo người dùng
 */
const buildUserCondition = (user) => {
  const roleName = user.role ? user.role.toLowerCase() : 'customer';
  return {
    [Op.or]: [
      { user_id: user.id },
      {
        user_id: null,
        role: {
          [Op.in]: [roleName, 'all'],
        },
      },
    ],
  };
};

/**
 * Tạo thông báo mới và phát qua Socket.IO realtime
 */
const createNotification = async ({
  userId = null,
  role = null,
  title,
  message,
  type = 'system',
  orderId = null,
  link = null,
}) => {
  const notif = await Notification.create({
    user_id: userId,
    role: role ? role.toLowerCase() : null,
    title,
    message,
    type,
    order_id: orderId,
    link,
    is_read: false,
  });

  // Tải chi tiết đơn hàng nếu có để gửi payload giàu dữ liệu
  let richNotif = notif.toJSON();
  if (orderId) {
    const order = await RepairOrder.findByPk(orderId, {
      attributes: ['id', 'order_code', 'total_cost', 'status_id', 'created_at'],
      include: [
        { model: CustomerDevice, as: 'device', attributes: ['id', 'model_name', 'serial_number'] },
        { model: User, as: 'customer', attributes: ['id', 'full_name', 'phone'] },
        { model: OrderStatus, as: 'status', attributes: ['id', 'status_name'] },
      ],
    });
    if (order) {
      richNotif.order = order.toJSON();
    }
  }

  // Phát tín hiệu Socket.io realtime
  if (userId) {
    socketService.sendToUser(userId, 'new_notification', richNotif);
  } else if (role) {
    if (role.toLowerCase() === 'all') {
      socketService.broadcast('new_notification', richNotif);
    } else {
      socketService.sendToRole(role, 'new_notification', richNotif);
    }
  } else {
    socketService.broadcast('new_notification', richNotif);
  }

  return richNotif;
};

/**
 * Lấy danh sách thông báo cho user hiện tại
 */
const getNotifications = async (user, query = {}) => {
  const {
    is_read,
    type,
    search,
    limit = 20,
    page = 1,
  } = query;

  const parsedLimit = Math.min(Math.max(parseInt(limit) || 20, 1), 100);
  const parsedPage = Math.max(parseInt(page) || 1, 1);
  const offset = (parsedPage - 1) * parsedLimit;

  const where = buildUserCondition(user);

  if (is_read !== undefined && is_read !== '') {
    where.is_read = is_read === 'true' || is_read === true || is_read === '1' || is_read === 1;
  }

  if (type) {
    where.type = type;
  }

  if (search) {
    where[Op.and] = [
      ...(where[Op.and] || []),
      {
        [Op.or]: [
          { title: { [Op.like]: `%${search}%` } },
          { message: { [Op.like]: `%${search}%` } },
        ],
      },
    ];
  }

  const { rows, count } = await Notification.findAndCountAll({
    where,
    limit: parsedLimit,
    offset,
    order: [['created_at', 'DESC']],
    include: [
      {
        model: RepairOrder,
        as: 'order',
        attributes: ['id', 'order_code', 'total_cost', 'status_id', 'created_at'],
        include: [
          { model: CustomerDevice, as: 'device', attributes: ['id', 'model_name', 'serial_number'] },
          { model: User, as: 'customer', attributes: ['id', 'full_name', 'phone'] },
          { model: OrderStatus, as: 'status', attributes: ['id', 'status_name'] },
        ],
      },
    ],
  });

  const unreadCount = await Notification.count({
    where: {
      ...buildUserCondition(user),
      is_read: false,
    },
  });

  return {
    notifications: rows,
    total: count,
    unread_count: unreadCount,
    page: parsedPage,
    total_pages: Math.ceil(count / parsedLimit),
  };
};

/**
 * Lấy số lượng thông báo chưa đọc
 */
const getUnreadCount = async (user) => {
  return await Notification.count({
    where: {
      ...buildUserCondition(user),
      is_read: false,
    },
  });
};

/**
 * Lấy chi tiết một thông báo
 */
const getNotificationById = async (id, user) => {
  const notif = await Notification.findOne({
    where: {
      id,
      ...buildUserCondition(user),
    },
    include: [
      {
        model: RepairOrder,
        as: 'order',
        attributes: ['id', 'order_code', 'total_cost', 'status_id', 'created_at'],
        include: [
          { model: CustomerDevice, as: 'device', attributes: ['id', 'model_name', 'serial_number'] },
          { model: User, as: 'customer', attributes: ['id', 'full_name', 'phone', 'email'] },
          { model: OrderStatus, as: 'status', attributes: ['id', 'status_name'] },
        ],
      },
    ],
  });

  if (!notif) {
    const err = new Error('Không tìm thấy thông báo hoặc bạn không có quyền xem');
    err.statusCode = 404;
    throw err;
  }

  return notif;
};

/**
 * Đánh dấu 1 thông báo là đã đọc
 */
const markAsRead = async (id, user) => {
  const notif = await Notification.findOne({
    where: {
      id,
      ...buildUserCondition(user),
    },
  });

  if (!notif) {
    const err = new Error('Không tìm thấy thông báo');
    err.statusCode = 404;
    throw err;
  }

  if (!notif.is_read) {
    notif.is_read = true;
    notif.read_at = new Date();
    await notif.save();
  }

  const unreadCount = await getUnreadCount(user);
  return { notification: notif, unread_count: unreadCount };
};

/**
 * Đánh dấu tất cả thông báo của user là đã đọc
 */
const markAllAsRead = async (user) => {
  await Notification.update(
    {
      is_read: true,
      read_at: new Date(),
    },
    {
      where: {
        ...buildUserCondition(user),
        is_read: false,
      },
    }
  );

  return { success: true, unread_count: 0 };
};

/**
 * Xóa thông báo
 */
const deleteNotification = async (id, user) => {
  const notif = await Notification.findOne({
    where: {
      id,
      ...buildUserCondition(user),
    },
  });

  if (!notif) {
    const err = new Error('Không tìm thấy thông báo');
    err.statusCode = 404;
    throw err;
  }

  await notif.destroy();
  const unreadCount = await getUnreadCount(user);
  return { success: true, unread_count: unreadCount };
};

module.exports = {
  createNotification,
  getNotifications,
  getUnreadCount,
  getNotificationById,
  markAsRead,
  markAllAsRead,
  deleteNotification,
};
