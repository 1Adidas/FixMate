'use strict';

const router = require('express').Router();
const brandCtrl = require('../controllers/brand.controller');
const { verifyToken, checkRole } = require('../middlewares/auth.middleware');
const { validate } = require('../middlewares/validate.middleware');
const { createBrandSchema, updateBrandSchema, brandFilterSchema } = require('../validators/brand.validator');

// GET /api/brands  (Public)
router.get('/', validate(brandFilterSchema, 'query'), brandCtrl.getAll);

// GET /api/brands/:id  (Public)
router.get('/:id', brandCtrl.getById);

// POST /api/brands  (Admin only)
router.post('/', verifyToken, checkRole(['Admin']), validate(createBrandSchema), brandCtrl.create);

// PUT /api/brands/:id  (Admin only)
router.put('/:id', verifyToken, checkRole(['Admin']), validate(updateBrandSchema), brandCtrl.update);

// DELETE /api/brands/:id  (Soft delete - Admin only)
router.delete('/:id', verifyToken, checkRole(['Admin']), brandCtrl.remove);

// DELETE /api/brands/:id/hard  (Hard delete - Admin only)
router.delete('/:id/hard', verifyToken, checkRole(['Admin']), brandCtrl.hardDelete);

module.exports = router;
