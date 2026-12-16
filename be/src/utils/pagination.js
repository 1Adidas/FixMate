'use strict';

/**
 * Helper xử lý phân trang
 */

/**
 * Tính offset và limit từ query params
 * @param {object} query - query string object
 * @returns {{ page, limit, offset }}
 */
const getPagination = (query) => {
  const page  = Math.max(1, parseInt(query.page)  || 1);
  const limit = Math.min(100, Math.max(1, parseInt(query.limit) || 10));
  const offset = (page - 1) * limit;
  return { page, limit, offset };
};

/**
 * Tạo object pagination metadata để trả về cho client
 * @param {number} total - Tổng số record
 * @param {number} page  - Trang hiện tại
 * @param {number} limit - Số item mỗi trang
 * @returns {object}
 */
const buildPaginationMeta = (total, page, limit) => {
  const totalPages = Math.ceil(total / limit);
  return {
    total,
    page,
    limit,
    totalPages,
    hasNextPage: page < totalPages,
    hasPrevPage: page > 1,
  };
};

module.exports = { getPagination, buildPaginationMeta };
