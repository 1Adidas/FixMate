'use strict';

const router     = require('express').Router({ mergeParams: true });
const deviceCtrl = require('../controllers/customerDevice.controller');
const { verifyToken, checkOwnerOrAdmin } = require('../middlewares/auth.middleware');

router.use(verifyToken);

// GET /api/customers/:customerId/devices
router.get('/', checkOwnerOrAdmin, deviceCtrl.getDevices);

// GET /api/customers/:customerId/devices/:deviceId
router.get('/:deviceId', checkOwnerOrAdmin, deviceCtrl.getDeviceById);

// POST /api/customers/:customerId/devices
router.post('/', checkOwnerOrAdmin, deviceCtrl.createDevice);

// PUT /api/customers/:customerId/devices/:deviceId
router.put('/:deviceId', checkOwnerOrAdmin, deviceCtrl.updateDevice);

// DELETE /api/customers/:customerId/devices/:deviceId
router.delete('/:deviceId', checkOwnerOrAdmin, deviceCtrl.removeDevice);

module.exports = router;
