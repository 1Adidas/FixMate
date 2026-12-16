'use strict';

const router  = require('express').Router();
const svcCtrl = require('../controllers/service.controller');
const { verifyToken, checkRole } = require('../middlewares/auth.middleware');
const { validate } = require('../middlewares/validate.middleware');
const { createServiceSchema, updateServiceSchema, serviceFilterSchema } = require('../validators/service.validator');

// GET /api/services  (Public)
router.get('/', validate(serviceFilterSchema, 'query'), svcCtrl.getAll);

// GET /api/services/:id  (Public)
router.get('/:id', svcCtrl.getById);

// POST /api/services  (Admin only)
router.post('/', verifyToken, checkRole(['Admin']), validate(createServiceSchema), svcCtrl.create);

// PUT /api/services/:id  (Admin only)
router.put('/:id', verifyToken, checkRole(['Admin']), validate(updateServiceSchema), svcCtrl.update);

// DELETE /api/services/:id  (Admin only)
router.delete('/:id', verifyToken, checkRole(['Admin']), svcCtrl.remove);

// DELETE /api/services/:id/hard  (Admin only)
router.delete('/:id/hard', verifyToken, checkRole(['Admin']), svcCtrl.hardDelete);

module.exports = router;
