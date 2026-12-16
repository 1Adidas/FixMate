'use strict';

const { Op } = require('sequelize');
const { DeviceBrand } = require('../models');
const { getPagination, buildPaginationMeta } = require('../utils/pagination');

const getAll = async (query) => {
  const { page, limit, offset } = getPagination(query);
  const { keyword, sort_by = 'id', sort_order = 'ASC' } = query;

  const where = {};
  if (keyword) {
    where.brand_name = { [Op.like]: `%${keyword}%` };
  }

  const { count, rows } = await DeviceBrand.findAndCountAll({
    where, limit, offset,
    order: [[sort_by, sort_order.toUpperCase()]],
  });

  return { brands: rows, pagination: buildPaginationMeta(count, page, limit) };
};

const getById = async (id) => {
  const brand = await DeviceBrand.findByPk(id);
  if (!brand) {
    const err = new Error('Không tìm thấy hãng thiết bị');
    err.statusCode = 404;
    throw err;
  }
  return brand;
};

const create = async (data) => {
  const existing = await DeviceBrand.findOne({ where: { brand_name: data.brand_name || data.name } });
  if (existing) {
    const err = new Error('Tên hãng đã tồn tại');
    err.statusCode = 409;
    throw err;
  }
  return DeviceBrand.create({ brand_name: data.brand_name || data.name });
};

const update = async (id, data) => {
  const brand = await getById(id);
  if (data.name || data.brand_name) {
    const newName = data.brand_name || data.name;
    if (newName !== brand.brand_name) {
      const existing = await DeviceBrand.findOne({ where: { brand_name: newName } });
      if (existing) {
        const err = new Error('Tên hãng đã tồn tại');
        err.statusCode = 409;
        throw err;
      }
      await brand.update({ brand_name: newName });
    }
  }
  return brand.reload();
};

const remove = async (id) => {
  const brand = await getById(id);
  await brand.destroy();
  return { message: 'Đã xóa hãng thiết bị thành công' };
};

module.exports = { getAll, getById, create, update, remove };
