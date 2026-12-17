'use strict';

const userSvc = require('../services/user.service');
const { successResponse, createdResponse } = require('../utils/response');

const getAllUsers = async (req, res, next) => {
  try {
    const result = await userSvc.getAllUsers(req.query);
    return res.status(200).json({
      status: 'success',
      message: 'Lấy danh sách người dùng thành công',
      data: result.users,
      pagination: result.pagination,
    });
  } catch (err) { next(err); }
};

const getTechnicians = async (req, res, next) => {
  try {
    const techs = await userSvc.getTechnicians(req.query);
    return successResponse(res, 'Lấy danh sách kỹ thuật viên thành công', techs);
  } catch (err) { next(err); }
};

const getTechnicianWorkload = async (req, res, next) => {
  try {
    const workload = await userSvc.getTechnicianWorkload();
    return successResponse(res, 'Lấy danh sách phân công công việc của kỹ thuật viên thành công', workload);
  } catch (err) { next(err); }
};

const getUserById = async (req, res, next) => {
  try {
    const user = await userSvc.getUserById(req.params.id);
    return successResponse(res, 'Lấy chi tiết người dùng thành công', user);
  } catch (err) { next(err); }
};

const createUser = async (req, res, next) => {
  try {
    const actorRole = typeof req.user?.role === 'string'
      ? req.user.role
      : (req.user?.role?.role_name || '');
    const user = await userSvc.createUser(req.body, actorRole);
    return createdResponse(res, 'Tạo tài khoản thành công', user);
  } catch (err) { next(err); }
};

const updateUser = async (req, res, next) => {
  try {
    const user = await userSvc.updateUser(req.params.id, req.body, req.user.id);
    return successResponse(res, 'Cập nhật tài khoản thành công', user);
  } catch (err) { next(err); }
};

const resetPassword = async (req, res, next) => {
  try {
    const { new_password } = req.body;
    if (!new_password || new_password.length < 6) {
      return res.status(422).json({ status: 'error', message: 'Mật khẩu mới phải có ít nhất 6 ký tự' });
    }
    const result = await userSvc.resetPassword(req.params.id, new_password);
    return successResponse(res, result.message);
  } catch (err) { next(err); }
};

const deleteUser = async (req, res, next) => {
  try {
    const result = await userSvc.deleteUser(req.params.id, req.user.id);
    return successResponse(res, result.message);
  } catch (err) { next(err); }
};

module.exports = {
  getAllUsers, getTechnicians, getTechnicianWorkload, getUserById, createUser,
  updateUser, resetPassword, deleteUser,
};
