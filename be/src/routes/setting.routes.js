'use strict';

const router = require('express').Router();
const settingCtrl = require('../controllers/setting.controller');
const { verifyToken, checkRole } = require('../middlewares/auth.middleware');

// GET /api/settings/public (Public: Header, Footer, LandingPage)
router.get('/public', settingCtrl.getPublicSettings);

// GET /api/settings (Admin only: Toàn bộ cấu hình hệ thống)
router.get('/', verifyToken, checkRole(['Admin']), settingCtrl.getAllSettings);

// PUT /api/settings (Admin only: Cập nhật cấu hình)
router.put('/', verifyToken, checkRole(['Admin']), settingCtrl.updateSettings);

module.exports = router;
