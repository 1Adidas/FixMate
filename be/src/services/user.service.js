'use strict';

const { Op } = require('sequelize');
const { User, Role } = require('../models');
const { getPagination, buildPaginationMeta } = require('../utils/pagination');
const bcrypt = require('bcryptjs');
const socketService = require('./socket.service');

/**
 * Lấy danh sách người dùng (Admin)
 */
const getAllUsers = async (query) => {
  const { page, limit, offset } = getPagination(query);
  const {
    keyword, role_id, sort_by = 'created_at', sort_order = 'DESC',
  } = query;

  const where = {};
  if (keyword) {
    where[Op.or] = [
      { full_name: { [Op.like]: `%${keyword}%` } },
      { email:     { [Op.like]: `%${keyword}%` } },
      { phone:     { [Op.like]: `%${keyword}%` } },
    ];
  }
  if (role_id) where.role_id = role_id;

  const { count, rows } = await User.findAndCountAll({
    where,
    limit,
    offset,
    attributes: { exclude: ['password_hash'] },
    include: [{ model: Role, as: 'role', attributes: ['id', 'role_name'] }],
    order: [[sort_by, sort_order.toUpperCase()]],
  });

  return { users: rows, pagination: buildPaginationMeta(count, page, limit) };
};

/**
 * Lấy danh sách kỹ thuật viên (để phân công)
 */
const getTechnicians = async (query) => {
  const { keyword } = query || {};
  const where = { role_id: 2 };
  if (keyword) {
    where[Op.or] = [
      { full_name: { [Op.like]: `%${keyword}%` } },
      { email:     { [Op.like]: `%${keyword}%` } },
    ];
  }
  return User.findAll({
    where,
    attributes: { exclude: ['password_hash'] },
    order: [['full_name', 'ASC']],
  });
};

/**
 * Lấy chi tiết một user (Admin)
 */
const getUserById = async (id) => {
  const user = await User.findByPk(id, {
    attributes: { exclude: ['password_hash'] },
    include: [{ model: Role, as: 'role', attributes: ['id', 'role_name', 'description'] }],
  });
  if (!user) {
    const err = new Error('Không tìm thấy tài khoản');
    err.statusCode = 404;
    throw err;
  }
  return user;
};

/**
 * Tạo tài khoản (Admin tạo Technician/Customer)
 */
const createUser = async (data) => {
  const { full_name, email, phone, password, role_id, address } = data;

  const existing = await User.findOne({ where: { email } });
  if (existing) {
    const err = new Error('Email đã được sử dụng');
    err.statusCode = 409;
    throw err;
  }

  const role = await Role.findByPk(role_id);
  if (!role) {
    const err = new Error('Vai trò không hợp lệ');
    err.statusCode = 400;
    throw err;
  }

  const newUser = await User.create({
    full_name, email, phone: phone || null,
    password_hash: password,
    role_id,
    address: address || null,
  });

  return getUserById(newUser.id);
};

/**
 * Admin cập nhật user (có thể thay đổi role)
 */
const updateUser = async (id, data) => {
  const user = await User.findByPk(id);
  if (!user) {
    const err = new Error('Không tìm thấy tài khoản');
    err.statusCode = 404;
    throw err;
  }
  const allowedFields = ['full_name', 'phone', 'address', 'role_id', 'is_active'];
  const updateData = {};
  allowedFields.forEach((f) => {
    if (data[f] !== undefined) updateData[f] = data[f];
  });
  // Nếu Admin khóa tài khoản hoặc đổi vai trò, thu hồi ngay toàn bộ token cũ & ngắt socket
  const shouldRevoke =
    (updateData.is_active !== undefined && Boolean(updateData.is_active) === false) ||
    (updateData.role_id !== undefined && Number(updateData.role_id) !== Number(user.role_id));
  if (shouldRevoke) {
    updateData.token_version = Number(user.token_version ?? 0) + 1;
  }
  await user.update(updateData);
  if (shouldRevoke) {
    socketService.disconnectUserSockets(user.id);
  }
  return getUserById(id);
};

/**
 * Admin đặt lại mật khẩu user (hook beforeUpdate của User tự hash bằng bcrypt)
 */
const resetPassword = async (id, newPassword) => {
  const user = await User.findByPk(id);
  if (!user) {
    const err = new Error('Không tìm thấy tài khoản');
    err.statusCode = 404;
    throw err;
  }
  await user.update({
    password_hash:       newPassword,
    token_version:       Number(user.token_version ?? 0) + 1,
    password_changed_at: new Date(Math.floor(Date.now() / 1000) * 1000),
  });
  socketService.disconnectUserSockets(user.id);
  return { message: 'Đặt lại mật khẩu thành công' };
};

/**
 * Xóa user (hard delete - Admin)
 */
const deleteUser = async (id, currentUserId) => {
  if (parseInt(id) === parseInt(currentUserId)) {
    const err = new Error('Không thể xóa tài khoản của chính mình');
    err.statusCode = 400;
    throw err;
  }
  const user = await User.findByPk(id);
  if (!user) {
    const err = new Error('Không tìm thấy tài khoản');
    err.statusCode = 404;
    throw err;
  }
  await user.destroy();
  return { message: 'Đã xóa tài khoản thành công' };
};

/**
 * Thống kê khối lượng đơn của từng KTV cho Admin (Quản lý đơn nhân viên)
 */
const getTechnicianWorkload = async () => {
  const { RepairOrder, OrderStatus } = require('../models');
  const technicians = await User.findAll({
    where: { role_id: 2 },
    attributes: ['id', 'full_name', 'email', 'phone'],
    order: [['full_name', 'ASC']],
  });

  const workload = [];
  for (const tech of technicians) {
    const activeOrders = await RepairOrder.findAll({
      where: { technician_id: tech.id, status_id: { [Op.in]: [2, 3, 4, 5] } },
      attributes: ['id', 'order_code', 'status_id', 'issue_description', 'expected_completion', 'total_cost'],
      include: [{ model: OrderStatus, as: 'status', attributes: ['id', 'status_name'] }],
      order: [['created_at', 'ASC']],
    });

    const completedCount = await RepairOrder.count({
      where: { technician_id: tech.id, status_id: { [Op.in]: [6, 7] } },
    });

    workload.push({
      id: tech.id,
      full_name: tech.full_name,
      email: tech.email,
      phone: tech.phone,
      technician: tech,
      active_tasks_count: activeOrders.length,
      active_orders_count: activeOrders.length,
      completed_count: completedCount,
      active_orders: activeOrders,
    });
  }

  return workload;
};

module.exports = {
  getAllUsers, getTechnicians, getTechnicianWorkload, getUserById, createUser, updateUser,
  resetPassword, deleteUser,
};
