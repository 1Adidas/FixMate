'use strict';

const router   = require('express').Router();
const roleCtrl = require('../controllers/role.controller');
const { verifyToken, checkRole } = require('../middlewares/auth.middleware');

router.use(verifyToken, checkRole(['Admin']));

// GET /api/permissions - Danh sách tất cả quyền
router.get('/', roleCtrl.getAllPermissions);

// POST /api/permissions - Tạo quyền mới (Admin)
router.post('/', roleCtrl.createPermission);

module.exports = router;
