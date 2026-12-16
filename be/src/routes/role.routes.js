'use strict';

const router   = require('express').Router();
const roleCtrl = require('../controllers/role.controller');
const { verifyToken, checkRole } = require('../middlewares/auth.middleware');

// Tất cả các thao tác phân quyền chỉ dành cho Admin
router.use(verifyToken, checkRole(['Admin']));

// GET /api/roles - Danh sách vai trò kèm permissions và user_count
router.get('/', roleCtrl.getAllRoles);

// GET /api/roles/:id - Chi tiết vai trò
router.get('/:id', roleCtrl.getRoleById);

// POST /api/roles/:id/permissions - Cập nhật danh sách permissions cho vai trò
router.post('/:id/permissions', roleCtrl.assignPermissions);

module.exports = router;
