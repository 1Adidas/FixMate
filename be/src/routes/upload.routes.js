'use strict';

const router = require('express').Router();
const upload = require('../middlewares/upload.middleware');
const uploadCtrl = require('../controllers/upload.controller');
const { verifyToken, checkRole } = require('../middlewares/auth.middleware');

// Tất cả upload endpoints yêu cầu đăng nhập
router.use(verifyToken);

// 1. Tải lên file đơn lẻ (Generic)
router.post('/single',
  upload.single('file'),
  uploadCtrl.uploadSingle
);

// 2. Tải lên nhiều file cùng lúc
router.post('/multiple',
  upload.array('files', 10),
  uploadCtrl.uploadMultiple
);

// 3. Cập nhật ảnh đại diện người dùng
router.post('/avatar',
  upload.single('avatar'),
  uploadCtrl.updateAvatar
);

// 4. Cập nhật ảnh linh kiện (Admin & Technician)
router.post('/spare-parts/:id/image',
  checkRole(['Admin', 'Technician']),
  upload.single('image'),
  uploadCtrl.updatePartImage
);

module.exports = router;
