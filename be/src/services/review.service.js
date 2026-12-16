'use strict';

const { Op, fn, col } = require('sequelize');
const { Review, RepairOrder, User, OrderStatus } = require('../models');
const { getPagination, buildPaginationMeta } = require('../utils/pagination');

/**
 * Khách hàng gửi review cho đơn hàng hoàn thành
 */
const createReview = async (customerId, data) => {
  const { order_id, rating, comment } = data;

  // Kiểm tra đơn hàng tồn tại và thuộc về customer
  const order = await RepairOrder.findOne({
    where: { id: order_id, customer_id: customerId },
  });

  if (!order) {
    const err = new Error('Không tìm thấy đơn hàng hoặc đơn không thuộc về bạn');
    err.statusCode = 404;
    throw err;
  }

  // Chỉ cho review khi đơn đã hoàn thành (6) hoặc bàn giao (7)
  if (![6, 7].includes(order.status_id)) {
    const err = new Error('Chỉ có thể đánh giá khi đơn hàng đã hoàn thành hoặc đã bàn giao');
    err.statusCode = 400;
    throw err;
  }

  // Kiểm tra đã review chưa
  const existing = await Review.findOne({ where: { order_id } });
  if (existing) {
    const err = new Error('Đơn hàng này đã được đánh giá rồi');
    err.statusCode = 409;
    throw err;
  }

  return Review.create({
    order_id,
    customer_id: customerId,
    rating: parseInt(rating),
    comment: comment || null,
  });
};

/**
 * Lấy danh sách review (public)
 */
const getReviews = async (query) => {
  const { page, limit, offset } = getPagination(query);
  const { min_rating, max_rating } = query;

  const where = {};
  if (min_rating !== undefined) where.rating = { ...where.rating, [Op.gte]: parseInt(min_rating) };
  if (max_rating !== undefined) where.rating = { ...where.rating, [Op.lte]: parseInt(max_rating) };

  const { count, rows } = await Review.findAndCountAll({
    where,
    limit,
    offset,
    include: [
      { model: User, as: 'customer', attributes: ['id', 'full_name'] },
      { model: RepairOrder, as: 'order', attributes: ['id', 'order_code'] },
    ],
    order: [['created_at', 'DESC']],
  });

  // Thống kê tổng quan rating
  const stats = await Review.findOne({
    attributes: [
      [fn('AVG', col('rating')), 'average_rating'],
      [fn('COUNT', col('id')), 'total_reviews'],
    ],
    raw: true,
  });

  return {
    reviews: rows,
    stats: {
      average_rating: parseFloat(Number(stats?.average_rating || 0).toFixed(1)),
      total_reviews:  parseInt(stats?.total_reviews || 0),
    },
    pagination: buildPaginationMeta(count, page, limit),
  };
};

/**
 * Lấy review theo ID
 */
const getReviewById = async (id) => {
  const review = await Review.findByPk(id, {
    include: [
      { model: User, as: 'customer', attributes: ['id', 'full_name'] },
      { model: RepairOrder, as: 'order', attributes: ['id', 'order_code', 'issue_description'] },
    ],
  });
  if (!review) {
    const err = new Error('Không tìm thấy đánh giá');
    err.statusCode = 404;
    throw err;
  }
  return review;
};

/**
 * Xóa review (Admin)
 */
const deleteReview = async (id) => {
  const review = await Review.findByPk(id);
  if (!review) {
    const err = new Error('Không tìm thấy đánh giá');
    err.statusCode = 404;
    throw err;
  }
  await review.destroy();
  return { message: 'Đã xóa đánh giá thành công' };
};

module.exports = { createReview, getReviews, getReviewById, deleteReview };
