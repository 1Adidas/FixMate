'use strict';

const { Role, Permission, RolePermission, User } = require('../models');

/**
 * Lấy danh sách tất cả các vai trò kèm danh sách quyền và số lượng người dùng
 */
const getAllRoles = async () => {
  const roles = await Role.findAll({
    include: [
      {
        model: Permission,
        as: 'permissions',
        attributes: ['id', 'permission_name', 'description'],
        through: { attributes: [] },
      },
      {
        model: User,
        as: 'users',
        attributes: ['id'],
      },
    ],
    order: [['id', 'ASC']],
  });

  return roles.map((r) => ({
    id:          r.id,
    role_name:   r.role_name,
    description: r.description,
    user_count:  r.users ? r.users.length : 0,
    permissions: r.permissions || [],
  }));
};

/**
 * Lấy chi tiết một vai trò theo ID
 */
const getRoleById = async (id) => {
  const role = await Role.findByPk(id, {
    include: [
      {
        model: Permission,
        as: 'permissions',
        attributes: ['id', 'permission_name', 'description'],
        through: { attributes: [] },
      },
    ],
  });

  if (!role) {
    const err = new Error('Không tìm thấy vai trò');
    err.statusCode = 404;
    throw err;
  }

  const userCount = await User.count({ where: { role_id: id } });

  return {
    id:          role.id,
    role_name:   role.role_name,
    description: role.description,
    user_count:  userCount,
    permissions: role.permissions || [],
  };
};

/**
 * Gán danh sách quyền cho vai trò
 */
const assignPermissionsToRole = async (roleId, permissionIds) => {
  const role = await Role.findByPk(roleId);
  if (!role) {
    const err = new Error('Không tìm thấy vai trò');
    err.statusCode = 404;
    throw err;
  }

  // Xóa permissions cũ của role
  await RolePermission.destroy({ where: { role_id: roleId } });

  // Thêm permissions mới
  if (Array.isArray(permissionIds) && permissionIds.length > 0) {
    const records = permissionIds.map((pId) => ({
      role_id:       roleId,
      permission_id: pId,
    }));
    await RolePermission.bulkCreate(records);
  }

  return getRoleById(roleId);
};

/**
 * Lấy toàn bộ danh sách permissions có trong hệ thống
 */
const getAllPermissions = async () => {
  return Permission.findAll({
    order: [['id', 'ASC']],
  });
};

/**
 * Tạo mới một permission (Admin)
 */
const createPermission = async (data) => {
  const { permission_name, description } = data;
  if (!permission_name || permission_name.trim() === '') {
    const err = new Error('Tên quyền hạn là bắt buộc');
    err.statusCode = 422;
    throw err;
  }

  const existing = await Permission.findOne({ where: { permission_name } });
  if (existing) {
    const err = new Error('Quyền hạn này đã tồn tại');
    err.statusCode = 409;
    throw err;
  }

  return Permission.create({ permission_name: permission_name.trim(), description });
};

module.exports = {
  getAllRoles,
  getRoleById,
  assignPermissionsToRole,
  getAllPermissions,
  createPermission,
};
