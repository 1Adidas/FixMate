'use strict';

/**
 * /api/customers  - Admin quản lý khách hàng
 */

const router    = require('express').Router();
const userCtrl  = require('../controllers/user.controller');
const customerCtrl = require('../controllers/customer.controller');
const { verifyToken, checkRole } = require('../middlewares/auth.middleware');

router.use(verifyToken, checkRole(['Admin', 'Technician']));

// GET /api/customers - Danh sách tất cả khách hàng
router.get('/', customerCtrl.getAllCustomers);

// GET /api/customers/:id - Chi tiết khách hàng + lịch sử đơn
router.get('/:id', customerCtrl.getCustomerDetail);

// PUT /api/customers/:id - Cập nhật thông tin khách hàng
router.put('/:id', customerCtrl.updateCustomer);

// PATCH /api/customers/:id/activate - Kích hoạt lại khách hàng (Chỉ Admin)
router.patch('/:id/activate', checkRole(['Admin']), customerCtrl.activateCustomer);

// DELETE /api/customers/:id - Vô hiệu hóa (Chỉ Admin)
router.delete('/:id', checkRole(['Admin']), customerCtrl.deactivateCustomer);

module.exports = router;
