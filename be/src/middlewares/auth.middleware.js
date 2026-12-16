'use strict';

const jwt  = require('jsonwebtoken');
const jwtConfig = require('../config/jwt');
const { User, Role } = require('../models');
const { unauthorizedResponse, forbiddenResponse } = require('../utils/response');

/**
 * ============================================================
 * MIDDLEWARE: verifyToken
 * Xác thực JWT token từ header Authorization
 * ============================================================
 */
const verifyToken = async (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    if (!authHeader) {
      return unauthorizedResponse(res, 'Vui lòng đăng nhập để tiếp tục');
    }

    const token = authHeader.startsWith('Bearer ')
      ? authHeader.slice(7)
      : authHeader;

    if (!token) {
      return unauthorizedResponse(res, 'Token không hợp lệ');
    }

    // Xác thực token
    const decoded = jwt.verify(token, jwtConfig.secret);

    // Lấy thông tin user từ DB (đảm bảo account tồn tại, đang hoạt động và token chưa bị thu hồi)
    const user = await User.findOne({
      where: { id: decoded.id },
      include: [{ model: Role, as: 'role', attributes: ['id', 'role_name'] }],
      attributes: { exclude: ['password_hash'] },
    });

    if (!user || !user.is_active) {
      return unauthorizedResponse(res, 'Tài khoản không tồn tại hoặc đã bị vô hiệu hóa');
    }

    // Kiểm tra token_version để vô hiệu hóa toàn bộ phiên cũ sau khi đổi mật khẩu hoặc khóa tài khoản
    const currentTokenVersion = Number(user.token_version ?? 0);
    const decodedTokenVersion = Number(decoded.token_version ?? 0);
    if (decodedTokenVersion !== currentTokenVersion) {
      return unauthorizedResponse(res, 'Phiên đăng nhập đã hết hiệu lực do mật khẩu hoặc trạng thái tài khoản thay đổi. Vui lòng đăng nhập lại');
    }

    // Lớp phòng vệ bổ sung theo password_changed_at cho token cũ chưa có token_version
    if (decoded.token_version === undefined && user.password_changed_at && decoded.iat) {
      const changedAtSec = Math.floor(new Date(user.password_changed_at).getTime() / 1000);
      if (decoded.iat < changedAtSec) {
        return unauthorizedResponse(res, 'Phiên đăng nhập đã hết hiệu lực do mật khẩu vừa được thay đổi. Vui lòng đăng nhập lại');
      }
    }

    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return unauthorizedResponse(res, 'Token đã hết hạn, vui lòng đăng nhập lại');
    }
    if (error.name === 'JsonWebTokenError') {
      return unauthorizedResponse(res, 'Token không hợp lệ');
    }
    return unauthorizedResponse(res, 'Lỗi xác thực token');
  }
};

/**
 * ============================================================
 * MIDDLEWARE: checkRole
 * Kiểm tra role của user (RBAC)
 * @param {string[]} allowedRoles - Mảng tên role được phép (VD: ['Admin', 'Technician'])
 * ============================================================
 */
const checkRole = (allowedRoles = []) => {
  return (req, res, next) => {
    if (!req.user) {
      return unauthorizedResponse(res, 'Vui lòng đăng nhập để tiếp tục');
    }

    const userRole = req.user.role ? req.user.role.role_name : null;

    if (!userRole || !allowedRoles.includes(userRole)) {
      return forbiddenResponse(
        res,
        `Bạn không có quyền thực hiện thao tác này. Yêu cầu quyền: ${allowedRoles.join(', ')}`
      );
    }

    next();
  };
};

/**
 * ============================================================
 * MIDDLEWARE: checkOwnerOrAdmin
 * Cho phép chủ tài nguyên hoặc Admin/Technician truy cập
 * ============================================================
 */
const checkOwnerOrAdmin = (req, res, next) => {
  if (!req.user) {
    return unauthorizedResponse(res, 'Vui lòng đăng nhập để tiếp tục');
  }

  const userRole = req.user.role ? req.user.role.role_name : null;
  const paramId  = parseInt(req.params.id) || parseInt(req.params.customerId);

  // Admin và Technician luôn được phép
  if (['Admin', 'Technician'].includes(userRole)) {
    return next();
  }

  // Customer chỉ được phép truy cập tài nguyên của chính mình
  if (req.user.id === paramId) {
    return next();
  }

  return forbiddenResponse(res, 'Bạn chỉ có thể truy cập thông tin của chính mình');
};

module.exports = { verifyToken, checkRole, checkOwnerOrAdmin };
