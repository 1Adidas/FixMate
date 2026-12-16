'use strict';

const { Op, fn, col, literal } = require('sequelize');
const { User, RepairOrder, OrderStatus, Review, CustomerDevice, DeviceCategory, DeviceBrand } = require('../models');
const { getPagination, buildPaginationMeta } = require('../utils/pagination');
const socketService = require('./socket.service');

/**
 * Admin xem danh sách khách hàng
 */
const getAllCustomers = async (query) => {
  const { page, limit, offset } = getPagination(query);
  const { keyword, status, sort_by = 'created_at', sort_order = 'DESC' } = query;

  const where = { role_id: 3 };
  if (keyword) {
    where[Op.or] = [
      { full_name: { [Op.like]: `%${keyword}%` } },
      { email:     { [Op.like]: `%${keyword}%` } },
      { phone:     { [Op.like]: `%${keyword}%` } },
    ];
  }
  if (status === 'active') {
    where.is_active = true;
  } else if (status === 'inactive') {
    where.is_active = false;
  }

  const { count, rows } = await User.findAndCountAll({
    where,
    limit,
    offset,
    distinct: true,
    attributes: { exclude: ['password_hash'] },
    include: [
      {
        model: CustomerDevice,
        as: 'devices',
        attributes: ['id', 'model_name', 'brand_id', 'category_id', 'serial_number', 'imei', 'image_url'],
        include: [
          { model: DeviceBrand, as: 'brand', attributes: ['id', 'brand_name'] },
        ],
      },
      {
        model: RepairOrder,
        as: 'orders',
        attributes: ['id', 'order_code', 'total_cost', 'status_id', 'created_at'],
      },
    ],
    order: [[sort_by, sort_order.toUpperCase()]],
  });

  const formatted = rows.map((row) => {
    const plain = row.toJSON();
    return {
      ...plain,
      is_active: Boolean(plain.is_active),
      isActive:  Boolean(plain.is_active),
    };
  });

  return { customers: formatted, pagination: buildPaginationMeta(count, page, limit) };
};

/**
 * Admin xem chi tiết khách hàng + số liệu đơn hàng
 */
const getCustomerDetail = async (customerId) => {
  const customer = await User.findOne({
    where: { id: customerId, role_id: 3 },
    attributes: { exclude: ['password_hash'] },
  });

  if (!customer) {
    const err = new Error('Không tìm thấy khách hàng');
    err.statusCode = 404;
    throw err;
  }

  // Đếm thiết bị của khách hàng
  const deviceCount = await CustomerDevice.count({ where: { user_id: customerId } });

  // Thống kê đơn hàng (TC-18: Tổng chi tiêu CHỈ cộng đơn Hoàn thành/Đã bàn giao [6, 7], loại trừ đơn đã hủy & chưa hoàn tất)
  const orderStats = await RepairOrder.findOne({
    where: { customer_id: customerId },
    attributes: [
      [fn('COUNT', col('id')), 'total_orders'],
      [literal('COALESCE(SUM(CASE WHEN status_id IN (6, 7) THEN total_cost ELSE 0 END), 0)'), 'total_spent'],
    ],
    raw: true,
  });

  // 5 đơn gần nhất
  const recentOrders = await RepairOrder.findAll({
    where: { customer_id: customerId },
    include: [
      { model: OrderStatus, as: 'status', attributes: ['id', 'status_name'] },
      { model: CustomerDevice, as: 'device', attributes: ['id', 'model_name'] },
    ],
    order: [['created_at', 'DESC']],
    limit: 5,
  });

  const devices = await CustomerDevice.findAll({
    where: { user_id: customerId },
    include: [
      { model: DeviceCategory, as: 'category', attributes: ['id', 'category_name'] },
      { model: DeviceBrand,    as: 'brand',    attributes: ['id', 'brand_name'] },
    ],
    order: [['created_at', 'DESC']],
  });

  const customerJson = customer.toJSON();
  customerJson.is_active = Boolean(customerJson.is_active);
  customerJson.isActive = Boolean(customerJson.is_active);

  const computedStats = {
    device_count:  deviceCount,
    total_orders:  parseInt(orderStats?.total_orders || 0),
    total_spent:   parseFloat(orderStats?.total_spent || 0),
  };

  return {
    customer: customerJson,
    ...customerJson,
    device_count:  deviceCount,
    stats:         computedStats,
    order_stats:   computedStats,
    recent_orders: recentOrders,
    devices,
    CustomerDevices: devices,
  };
};

/**
 * Admin cập nhật thông tin khách hàng
 */
const updateCustomer = async (customerId, data, currentUser = null) => {
  const customer = await User.findOne({ where: { id: customerId, role_id: 3 } });
  if (!customer) {
    const err = new Error('Không tìm thấy khách hàng');
    err.statusCode = 404;
    throw err;
  }
  const allowed = ['full_name', 'phone', 'address'];
  const updateData = {};
  allowed.forEach((f) => { if (data[f] !== undefined) updateData[f] = data[f]; });

  // Chỉ Admin mới được thay đổi trạng thái hoạt động (is_active / isActive)
  const callerRole = currentUser?.role?.role_name || currentUser?.role || null;
  const requestedActive = data.is_active !== undefined ? data.is_active : data.isActive;
  let shouldDisconnect = false;
  if (requestedActive !== undefined && callerRole === 'Admin') {
    const nextActive = Boolean(requestedActive);
    updateData.is_active = nextActive;
    if (!nextActive) {
      updateData.token_version = Number(customer.token_version ?? 0) + 1;
      shouldDisconnect = true;
    }
  }

  await customer.update(updateData);
  if (shouldDisconnect) {
    socketService.disconnectUserSockets(customer.id);
  }
  const reloaded = await customer.reload({ attributes: { exclude: ['password_hash'] } });
  const plain = reloaded.toJSON();
  return { ...plain, is_active: Boolean(plain.is_active), isActive: Boolean(plain.is_active) };
};

/**
 * Admin kích hoạt lại tài khoản khách hàng (giữ nguyên email gốc)
 */
const activateCustomer = async (customerId) => {
  const customer = await User.findOne({ where: { id: customerId, role_id: 3 } });
  if (!customer) {
    const err = new Error('Không tìm thấy khách hàng');
    err.statusCode = 404;
    throw err;
  }
  await customer.update({ is_active: true });
  const reloaded = await customer.reload({ attributes: { exclude: ['password_hash'] } });
  const plain = reloaded.toJSON();
  return {
    message: `Đã kích hoạt lại tài khoản khách hàng ID ${customerId}`,
    customer: { ...plain, is_active: true, isActive: true },
  };
};

/**
 * Admin vô hiệu hoá khách hàng: đặt is_active = false (KHÔNG ghi đè email) và tăng token_version để đá văng mọi phiên đăng nhập cũ
 */
const deactivateCustomer = async (customerId) => {
  const customer = await User.findOne({ where: { id: customerId, role_id: 3 } });
  if (!customer) {
    const err = new Error('Không tìm thấy khách hàng');
    err.statusCode = 404;
    throw err;
  }
  await customer.update({
    is_active:     false,
    token_version: Number(customer.token_version ?? 0) + 1,
  });
  socketService.disconnectUserSockets(customer.id);
  return { message: `Đã vô hiệu hóa tài khoản khách hàng ID ${customerId}` };
};

module.exports = { getAllCustomers, getCustomerDetail, updateCustomer, activateCustomer, deactivateCustomer };
