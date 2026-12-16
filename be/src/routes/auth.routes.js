'use strict';

const router = require('express').Router();
const authCtrl = require('../controllers/auth.controller');
const { verifyToken } = require('../middlewares/auth.middleware');
const { validate } = require('../middlewares/validate.middleware');
const { registerSchema, loginSchema, changePasswordSchema } = require('../validators/auth.validator');

// POST /api/auth/register
router.post('/register', validate(registerSchema), authCtrl.register);

// POST /api/auth/login
router.post('/login', validate(loginSchema), authCtrl.login);

// GET /api/auth/me hoặc /api/auth/profile  (lấy thông tin user hiện tại)
router.get('/me',      verifyToken, authCtrl.getProfile);
router.get('/profile', verifyToken, authCtrl.getProfile);

// PUT /api/auth/me hoặc /api/auth/profile  (cập nhật profile)
router.put('/me',      verifyToken, authCtrl.updateProfile);
router.put('/profile', verifyToken, authCtrl.updateProfile);

// POST & PUT /api/auth/change-password
router.post('/change-password', verifyToken, validate(changePasswordSchema), authCtrl.changePassword);
router.put('/change-password',  verifyToken, validate(changePasswordSchema), authCtrl.changePassword);

module.exports = router;
