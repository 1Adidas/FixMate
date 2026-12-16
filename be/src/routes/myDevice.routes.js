'use strict';

/**
 * /api/my-devices  - Customer quản lý thiết bị của chính mình
 * Không cần truyền customerId vì lấy từ JWT token
 */

const router     = require('express').Router();
const deviceCtrl = require('../controllers/myDevice.controller');
const { verifyToken, checkRole } = require('../middlewares/auth.middleware');

// Customer phải đăng nhập
router.use(verifyToken, checkRole(['Customer', 'Admin']));

// GET /api/my-devices
router.get('/', deviceCtrl.getMyDevices);

// GET /api/my-devices/:id
router.get('/:id', deviceCtrl.getMyDeviceById);

// POST /api/my-devices
router.post('/', deviceCtrl.addMyDevice);

// PUT /api/my-devices/:id
router.put('/:id', deviceCtrl.updateMyDevice);

// DELETE /api/my-devices/:id
router.delete('/:id', deviceCtrl.deleteMyDevice);

module.exports = router;
