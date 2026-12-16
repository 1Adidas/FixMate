'use strict';

const router    = require('express').Router();
const partCtrl  = require('../controllers/sparePart.controller');
const { verifyToken, checkRole } = require('../middlewares/auth.middleware');
const { validate } = require('../middlewares/validate.middleware');
const { createSparePartSchema, updateSparePartSchema, sparePartFilterSchema } = require('../validators/sparePart.validator');

// GET /api/spare-parts  (Admin/Technician)
router.get('/', verifyToken, checkRole(['Admin', 'Technician']), validate(sparePartFilterSchema, 'query'), partCtrl.getAll);

// GET /api/spare-parts/low-stock  (Admin/Technician cảnh báo hết hàng)
router.get('/low-stock', verifyToken, checkRole(['Admin', 'Technician']), partCtrl.getLowStock);

// GET /api/spare-parts/:id
router.get('/:id', verifyToken, checkRole(['Admin', 'Technician']), partCtrl.getById);

// POST /api/spare-parts  (Admin only)
router.post('/', verifyToken, checkRole(['Admin']), validate(createSparePartSchema), partCtrl.create);

// PUT /api/spare-parts/:id  (Admin only)
router.put('/:id', verifyToken, checkRole(['Admin']), validate(updateSparePartSchema), partCtrl.update);

// POST /api/spare-parts/:id/restock  (Admin/Technician nhập hàng)
router.post('/:id/restock', verifyToken, checkRole(['Admin', 'Technician']), partCtrl.restock);

// PATCH /api/spare-parts/:id/stock  (Admin/Technician)
router.patch('/:id/stock', verifyToken, checkRole(['Admin', 'Technician']), partCtrl.updateStock);

// DELETE /api/spare-parts/:id  (Admin only)
router.delete('/:id', verifyToken, checkRole(['Admin']), partCtrl.remove);

// DELETE /api/spare-parts/:id/hard  (Admin only)
router.delete('/:id/hard', verifyToken, checkRole(['Admin']), partCtrl.hardDelete);

module.exports = router;
