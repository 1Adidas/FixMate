'use strict';

const router    = require('express').Router();
const userCtrl  = require('../controllers/user.controller');
const { verifyToken, checkRole } = require('../middlewares/auth.middleware');

// Tất cả route cần đăng nhập
router.use(verifyToken);

// GET /api/users  (Admin xem toàn bộ user)
router.get('/', checkRole(['Admin']), userCtrl.getAllUsers);

// GET /api/users/technicians  (Admin & Technician xem danh sách kỹ thuật viên)
router.get('/technicians', checkRole(['Admin', 'Technician']), userCtrl.getTechnicians);

// GET /api/users/technicians/workload  (Admin quản lý phân công & khối lượng công việc KTV)
router.get('/technicians/workload', checkRole(['Admin']), userCtrl.getTechnicianWorkload);

// GET /api/users/:id  (Admin xem chi tiết)
router.get('/:id', checkRole(['Admin']), userCtrl.getUserById);

// POST /api/users  (Admin tạo tài khoản bất kỳ; Technician chỉ được tạo tài khoản Khách hàng)
router.post('/', checkRole(['Admin', 'Technician']), userCtrl.createUser);

// PUT /api/users/:id  (Admin cập nhật tài khoản)
router.put('/:id', checkRole(['Admin']), userCtrl.updateUser);

// POST /api/users/:id/reset-password  (Admin đặt lại mật khẩu)
router.post('/:id/reset-password', checkRole(['Admin']), userCtrl.resetPassword);

// DELETE /api/users/:id  (Admin xóa tài khoản)
router.delete('/:id', checkRole(['Admin']), userCtrl.deleteUser);

module.exports = router;
