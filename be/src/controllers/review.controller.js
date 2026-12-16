'use strict';

const reviewSvc = require('../services/review.service');
const { successResponse, createdResponse } = require('../utils/response');

const createReview = async (req, res, next) => {
  try {
    const review = await reviewSvc.createReview(req.user.id, req.body);
    return createdResponse(res, 'Gửi đánh giá thành công', review);
  } catch (err) { next(err); }
};

const getReviews = async (req, res, next) => {
  try {
    const result = await reviewSvc.getReviews(req.query);
    return res.status(200).json({
      status: 'success',
      message: 'Lấy danh sách đánh giá thành công',
      data: result.reviews,
      stats: result.stats,
      pagination: result.pagination,
    });
  } catch (err) { next(err); }
};

const getReviewById = async (req, res, next) => {
  try {
    const review = await reviewSvc.getReviewById(req.params.id);
    return successResponse(res, 'Lấy chi tiết đánh giá thành công', review);
  } catch (err) { next(err); }
};

const deleteReview = async (req, res, next) => {
  try {
    const result = await reviewSvc.deleteReview(req.params.id);
    return successResponse(res, result.message);
  } catch (err) { next(err); }
};

module.exports = { createReview, getReviews, getReviewById, deleteReview };
