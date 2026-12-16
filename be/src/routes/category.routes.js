'use strict';

const router  = require('express').Router();
const catCtrl = require('../controllers/category.controller');
const { verifyToken, checkRole } = require('../middlewares/auth.middleware');

// Mặc định GET /api/categories trả về danh mục dịch vụ sửa chữa
router.get('/', catCtrl.getAllServiceCategories);

// =============================================
// DEVICE CATEGORIES - /api/categories/device
// =============================================
router.get('/device',        catCtrl.getAllDeviceCategories);
router.get('/device/:id',    catCtrl.getDeviceCategoryById);
router.post('/device',       verifyToken, checkRole(['Admin']), catCtrl.createDeviceCategory);
router.put('/device/:id',    verifyToken, checkRole(['Admin']), catCtrl.updateDeviceCategory);
router.delete('/device/:id', verifyToken, checkRole(['Admin']), catCtrl.removeDeviceCategory);

// =============================================
// SERVICE CATEGORIES - /api/categories/service
// =============================================
router.get('/service',        catCtrl.getAllServiceCategories);
router.get('/service/:id',    catCtrl.getServiceCategoryById);
router.post('/service',       verifyToken, checkRole(['Admin']), catCtrl.createServiceCategory);
router.put('/service/:id',    verifyToken, checkRole(['Admin']), catCtrl.updateServiceCategory);
router.delete('/service/:id', verifyToken, checkRole(['Admin']), catCtrl.removeServiceCategory);

module.exports = router;
