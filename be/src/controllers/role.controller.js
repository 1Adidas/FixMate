'use strict';

const roleSvc = require('../services/role.service');
const { successResponse, createdResponse } = require('../utils/response');

const getAllRoles = async (req, res, next) => {
  try {
    const roles = await roleSvc.getAllRoles();
    return successResponse(res, 'Lấy danh sách vai trò thành công', roles);
  } catch (err) { next(err); }
};

const getRoleById = async (req, res, next) => {
  try {
    const role = await roleSvc.getRoleById(req.params.id);
    return successResponse(res, 'Lấy chi tiết vai trò thành công', role);
  } catch (err) { next(err); }
};

const assignPermissions = async (req, res, next) => {
  try {
    const { permission_ids } = req.body;
    if (!Array.isArray(permission_ids)) {
      return res.status(422).json({ status: 'error', message: 'permission_ids phải là một mảng ID' });
    }
    const updatedRole = await roleSvc.assignPermissionsToRole(req.params.id, permission_ids);
    return successResponse(res, 'Cập nhật quyền cho vai trò thành công', updatedRole);
  } catch (err) { next(err); }
};

const getAllPermissions = async (req, res, next) => {
  try {
    const permissions = await roleSvc.getAllPermissions();
    return successResponse(res, 'Lấy danh sách quyền hạn thành công', permissions);
  } catch (err) { next(err); }
};

const createPermission = async (req, res, next) => {
  try {
    const permission = await roleSvc.createPermission(req.body);
    return createdResponse(res, 'Tạo quyền hạn thành công', permission);
  } catch (err) { next(err); }
};

module.exports = {
  getAllRoles,
  getRoleById,
  assignPermissions,
  getAllPermissions,
  createPermission,
};
