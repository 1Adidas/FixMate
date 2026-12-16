'use strict';

const router     = require('express').Router();
const reviewCtrl = require('../controllers/review.controller');
const { verifyToken, checkRole } = require('../middlewares/auth.middleware');
const { validate } = require('../middlewares/validate.middleware');
const { createReviewSchema } = require('../validators/review.validator');

// GET /api/reviews  (Public)
router.get('/', reviewCtrl.getReviews);

// GET /api/reviews/:id  (Public)
router.get('/:id', reviewCtrl.getReviewById);

// POST /api/reviews  (Customer đã đăng nhập)
router.post('/',
  verifyToken,
  checkRole(['Customer']),
  validate(createReviewSchema),
  reviewCtrl.createReview
);

// DELETE /api/reviews/:id  (Admin)
router.delete('/:id',
  verifyToken,
  checkRole(['Admin']),
  reviewCtrl.deleteReview
);

module.exports = router;
