'use strict';

const { Op } = require('sequelize');
const { Service, ServiceCategory } = require('../models');
const { getPagination, buildPaginationMeta } = require('../utils/pagination');

const getAll = async (query) => {
  const { page, limit, offset } = getPagination(query);
  const { keyword, category_id, min_price, max_price, sort_by = 'id', sort_order = 'ASC' } = query;

  const where = {};
  if (keyword) where.service_name = { [Op.like]: `%${keyword}%` };
  if (category_id) where.category_id = category_id;
  if (min_price !== undefined) where.base_price = { ...where.base_price, [Op.gte]: min_price };
  if (max_price !== undefined) where.base_price = { ...where.base_price, [Op.lte]: max_price };

  const { count, rows } = await Service.findAndCountAll({
    where, limit, offset,
    include: [{ model: ServiceCategory, as: 'category', attributes: ['id', 'category_name'] }],
    order: [[sort_by, sort_order.toUpperCase()]],
  });

  return { services: rows, pagination: buildPaginationMeta(count, page, limit) };
};

const getById = async (id) => {
  const svc = await Service.findByPk(id, {
    include: [{ model: ServiceCategory, as: 'category' }],
  });
  if (!svc) { const err = new Error('Không tìm thấy dịch vụ'); err.statusCode = 404; throw err; }
  return svc;
};

const create = async (data) => {
  const priceVal = data.base_price !== undefined ? data.base_price : (data.price !== undefined ? data.price : 0);
  const timeMinutes = data.estimated_time_minutes || data.duration_minutes || (data.estimated_hours ? Math.round(data.estimated_hours * 60) : null);
  return Service.create({
    category_id:            data.category_id || null,
    service_name:           data.service_name || data.name,
    base_price:             priceVal,
    estimated_time_minutes: timeMinutes,
  });
};

const update = async (id, data) => {
  const svc = await getById(id);
  const updateData = {};
  if (data.service_name || data.name) updateData.service_name = data.service_name || data.name;
  if (data.base_price !== undefined)   updateData.base_price = data.base_price;
  else if (data.price !== undefined)   updateData.base_price = data.price;
  if (data.category_id !== undefined)  updateData.category_id = data.category_id;
  if (data.estimated_time_minutes || data.duration_minutes) {
    updateData.estimated_time_minutes = data.estimated_time_minutes || data.duration_minutes;
  } else if (data.estimated_hours) {
    updateData.estimated_time_minutes = Math.round(data.estimated_hours * 60);
  }
  await svc.update(updateData);
  return svc.reload({ include: [{ model: ServiceCategory, as: 'category' }] });
};

const remove = async (id) => {
  const svc = await getById(id);
  await svc.destroy();
  return { message: 'Đã xóa dịch vụ thành công' };
};

module.exports = { getAll, getById, create, update, remove };
