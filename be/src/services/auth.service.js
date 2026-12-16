'use strict';

const jwt  = require('jsonwebtoken');
const jwtConfig = require('../config/jwt');
const { User, Role } = require('../models');
const socketService = require('./socket.service');

const register = async (data) => {
  const { full_name, email, phone, password, address } = data;

  const existingUser = await User.findOne({ where: { email } });
  if (existingUser) {
    const err = new Error('Email đã được sử dụng bởi tài khoản khác');
    err.statusCode = 409;
    throw err;
  }

  const newUser = await User.create({
    full_name, email,
    phone:         phone || null,
    password_hash: password,
    role_id:       3,
    address:       address || null,
  });

  const user = await User.findOne({
    where: { id: newUser.id },
    include: [{ model: Role, as: 'role', attributes: ['id', 'role_name'] }],
    attributes: { exclude: ['password_hash'] },
  });
  return user;
};

const login = async (email, password) => {
  const user = await User.findOne({
    where: { email },
    include: [{ model: Role, as: 'role', attributes: ['id', 'role_name'] }],
  });

  if (!user) {
    const err = new Error('Email hoặc mật khẩu không chính xác');
    err.statusCode = 401;
    throw err;
  }

  if (!user.is_active) {
    const err = new Error('Tài khoản đã bị khóa hoặc vô hiệu hóa. Vui lòng liên hệ quản trị viên');
    err.statusCode = 403;
    throw err;
  }

  const isPasswordValid = await user.comparePassword(password);
  if (!isPasswordValid) {
    const err = new Error('Email hoặc mật khẩu không chính xác');
    err.statusCode = 401;
    throw err;
  }

  const loginTime = new Date();
  await User.update({ last_login: loginTime }, { where: { id: user.id } });
  user.setDataValue('last_login', loginTime);

  const payload = {
    id:            user.id,
    email:         user.email,
    role_id:       user.role_id,
    role:          user.role ? user.role.role_name : null,
    token_version: Number(user.token_version ?? 0),
  };

  const accessToken = jwt.sign(payload, jwtConfig.secret, { expiresIn: jwtConfig.expiresIn });
  const userData    = user.toJSON();
  return { accessToken, user: userData };
};

const getProfile = async (userId) => {
  const user = await User.findByPk(userId, {
    include: [{ model: Role, as: 'role', attributes: ['id', 'role_name', 'description'] }],
    attributes: { exclude: ['password_hash'] },
  });
  if (!user) {
    const err = new Error('Tài khoản không tồn tại');
    err.statusCode = 404;
    throw err;
  }
  return user;
};

const updateProfile = async (userId, data) => {
  const user = await User.findByPk(userId);
  if (!user) {
    const err = new Error('Tài khoản không tồn tại');
    err.statusCode = 404;
    throw err;
  }
  const allowedFields = ['full_name', 'phone', 'address'];
  const updateData = {};
  allowedFields.forEach((f) => { if (data[f] !== undefined) updateData[f] = data[f]; });
  await user.update(updateData);
  return getProfile(userId);
};

const changePassword = async (userId, currentPassword, newPassword) => {
  const user = await User.findByPk(userId, {
    include: [{ model: Role, as: 'role', attributes: ['id', 'role_name'] }],
  });
  if (!user) {
    const err = new Error('Tài khoản không tồn tại');
    err.statusCode = 404;
    throw err;
  }
  if (!user.is_active) {
    const err = new Error('Tài khoản đã bị khóa hoặc vô hiệu hóa');
    err.statusCode = 403;
    throw err;
  }
  const isValid = await user.comparePassword(currentPassword);
  if (!isValid) {
    const err = new Error('Mật khẩu hiện tại không chính xác');
    err.statusCode = 400;
    throw err;
  }

  const nextTokenVersion = Number(user.token_version ?? 0) + 1;
  const changedAt = new Date(Math.floor(Date.now() / 1000) * 1000);
  await user.update({
    password_hash:       newPassword,
    token_version:       nextTokenVersion,
    password_changed_at: changedAt,
  });
  socketService.disconnectUserSockets(user.id);

  // Cấp token mới cho phiên vừa đổi mật khẩu (toàn bộ token cũ đã bị vô hiệu hóa)
  const payload = {
    id:            user.id,
    email:         user.email,
    role_id:       user.role_id,
    role:          user.role ? user.role.role_name : null,
    token_version: nextTokenVersion,
  };
  const accessToken = jwt.sign(payload, jwtConfig.secret, { expiresIn: jwtConfig.expiresIn });

  return {
    message: 'Đổi mật khẩu thành công. Các phiên đăng nhập cũ đã được đăng xuất.',
    accessToken,
  };
};

module.exports = { register, login, getProfile, updateProfile, changePassword };
