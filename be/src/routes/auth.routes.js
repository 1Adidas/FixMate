'use strict';

const router = require('express').Router();
const authCtrl = require('../controllers/auth.controller');
const { verifyToken } = require('../middlewares/auth.middleware');
const { validate } = require('../middlewares/validate.middleware');
const { registerSchema, loginSchema, changePasswordSchema } = require('../validators/auth.validator');
const { loginLimiter, registerLimiter, forgotPasswordLimiter } = require('../middlewares/rateLimit.middleware');

// POST /api/auth/register
router.post('/register', registerLimiter, validate(registerSchema), authCtrl.register);

// POST /api/auth/login
router.post('/login', loginLimiter, validate(loginSchema), authCtrl.login);

// POST /api/auth/forgot-password (Gửi yêu cầu khôi phục mật khẩu tới Quản trị viên)
router.post('/forgot-password', forgotPasswordLimiter, authCtrl.forgotPassword);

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
