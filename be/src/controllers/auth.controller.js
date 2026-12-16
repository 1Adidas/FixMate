'use strict';

const authService = require('../services/auth.service');
const notifService = require('../services/notification.service');
const { User } = require('../models');
const { successResponse, createdResponse, errorResponse } = require('../utils/response');

const register = async (req, res, next) => {
  try {
    const user = await authService.register(req.body);
    return createdResponse(res, 'Đăng ký tài khoản thành công', user);
  } catch (err) {
    next(err);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const result = await authService.login(email, password);
    return successResponse(res, 'Đăng nhập thành công', result);
  } catch (err) {
    next(err);
  }
};

const getProfile = async (req, res, next) => {
  try {
    const user = await authService.getProfile(req.user.id);
    return successResponse(res, 'Lấy thông tin thành công', user);
  } catch (err) {
    next(err);
  }
};

const updateProfile = async (req, res, next) => {
  try {
    const user = await authService.updateProfile(req.user.id, req.body);
    return successResponse(res, 'Cập nhật thông tin thành công', user);
  } catch (err) {
    next(err);
  }
};

const changePassword = async (req, res, next) => {
  try {
    const { current_password, new_password } = req.body;
    const result = await authService.changePassword(req.user.id, current_password, new_password);
    return successResponse(res, result.message, { accessToken: result.accessToken });
  } catch (err) {
    next(err);
  }
};

const forgotPassword = async (req, res, next) => {
  try {
    const email = String(req.body?.email || '').trim().toLowerCase();
    const phone = String(req.body?.phone || '').trim();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return errorResponse(res, 'Vui lòng nhập địa chỉ Email hợp lệ', 400);
    }

    const foundUser = await User.findOne({ where: { email } });
    if (foundUser) {
      await notifService.createNotification({
        userId: null,
        role: 'admin',
        title: `Yêu cầu khôi phục mật khẩu: ${foundUser.full_name}`,
        message: `Tài khoản ${foundUser.email}${phone ? ` (SĐT xác nhận: ${phone})` : ''} vừa gửi yêu cầu cấp lại mật khẩu. Vui lòng vào Quản lý người dùng để đặt lại mật khẩu cho khách.`,
        type: 'system',
        link: '/admin/users',
      }).catch(() => {});
    }

    return successResponse(
      res,
      'Yêu cầu khôi phục mật khẩu đã được ghi nhận. Quản trị viên FixMate sẽ xác minh và hỗ trợ đặt lại mật khẩu cho bạn trong thời gian sớm nhất.',
      { requested: true }
    );
  } catch (err) {
    next(err);
  }
};

module.exports = { register, login, getProfile, updateProfile, changePassword, forgotPassword };
