'use strict';

const { Op } = require('sequelize');
const { DeviceCategory, ServiceCategory } = require('../models');
const { getPagination, buildPaginationMeta } = require('../utils/pagination');

// =============================================
// DEVICE CATEGORIES
// =============================================
const getAllDeviceCategories = async (query) => {
  const { page, limit, offset } = getPagination(query);
  const { keyword } = query;
  const where = {};
  if (keyword) where.category_name = { [Op.like]: `%${keyword}%` };

  const { count, rows } = await DeviceCategory.findAndCountAll({ where, limit, offset, order: [['id', 'ASC']] });
  return { categories: rows, pagination: buildPaginationMeta(count, page, limit) };
};

const getDeviceCategoryById = async (id) => {
  const cat = await DeviceCategory.findByPk(id);
  if (!cat) { const err = new Error('Không tìm thấy loại thiết bị'); err.statusCode = 404; throw err; }
  return cat;
};

const createDeviceCategory = async (data) => {
  const name = data.category_name || data.name;
  const existing = await DeviceCategory.findOne({ where: { category_name: name } });
  if (existing) { const err = new Error('Tên loại thiết bị đã tồn tại'); err.statusCode = 409; throw err; }
  return DeviceCategory.create({ category_name: name });
};

const updateDeviceCategory = async (id, data) => {
  const cat = await getDeviceCategoryById(id);
  const name = data.category_name || data.name;
  if (name && name !== cat.category_name) {
    const existing = await DeviceCategory.findOne({ where: { category_name: name } });
    if (existing) { const err = new Error('Tên loại thiết bị đã tồn tại'); err.statusCode = 409; throw err; }
    await cat.update({ category_name: name });
  }
  return cat.reload();
};

const removeDeviceCategory = async (id) => {
  const cat = await getDeviceCategoryById(id);
  await cat.destroy();
  return { message: 'Đã xóa loại thiết bị thành công' };
};

// =============================================
// SERVICE CATEGORIES
// =============================================
const getAllServiceCategories = async (query) => {
  const { page, limit, offset } = getPagination(query);
  const { keyword } = query;
  const where = {};
  if (keyword) where.category_name = { [Op.like]: `%${keyword}%` };
  const { count, rows } = await ServiceCategory.findAndCountAll({ where, limit, offset, order: [['id', 'ASC']] });
  return { categories: rows, pagination: buildPaginationMeta(count, page, limit) };
};

const getServiceCategoryById = async (id) => {
  const cat = await ServiceCategory.findByPk(id);
  if (!cat) { const err = new Error('Không tìm thấy danh mục dịch vụ'); err.statusCode = 404; throw err; }
  return cat;
};

const createServiceCategory = async (data) => {
  const name = data.category_name || data.name;
  const existing = await ServiceCategory.findOne({ where: { category_name: name } });
  if (existing) { const err = new Error('Tên danh mục dịch vụ đã tồn tại'); err.statusCode = 409; throw err; }
  return ServiceCategory.create({ category_name: name });
};

const updateServiceCategory = async (id, data) => {
  const cat = await getServiceCategoryById(id);
  const name = data.category_name || data.name;
  if (name && name !== cat.category_name) {
    const existing = await ServiceCategory.findOne({ where: { category_name: name } });
    if (existing) { const err = new Error('Tên danh mục dịch vụ đã tồn tại'); err.statusCode = 409; throw err; }
    await cat.update({ category_name: name });
  }
  return cat.reload();
};

const removeServiceCategory = async (id) => {
  const cat = await getServiceCategoryById(id);
  await cat.destroy();
  return { message: 'Đã xóa danh mục dịch vụ thành công' };
};

module.exports = {
  getAllDeviceCategories, getDeviceCategoryById, createDeviceCategory, updateDeviceCategory, removeDeviceCategory,
  getAllServiceCategories, getServiceCategoryById, createServiceCategory, updateServiceCategory, removeServiceCategory,
};
