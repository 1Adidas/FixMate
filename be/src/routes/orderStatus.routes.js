'use strict';

const router       = require('express').Router();
const statusCtrl   = require('../controllers/orderStatus.controller');
const { verifyToken, checkRole } = require('../middlewares/auth.middleware');

// GET /api/order-statuses  (Public - dùng trong dropdown)
router.get('/', statusCtrl.getAll);

// GET /api/order-statuses/:id  (Public)
router.get('/:id', statusCtrl.getById);

// POST /api/order-statuses  (Admin only)
router.post('/', verifyToken, checkRole(['Admin']), statusCtrl.create);

// PUT /api/order-statuses/:id  (Admin only)
router.put('/:id', verifyToken, checkRole(['Admin']), statusCtrl.update);

// DELETE /api/order-statuses/:id  (Admin only)
router.delete('/:id', verifyToken, checkRole(['Admin']), statusCtrl.remove);

module.exports = router;
