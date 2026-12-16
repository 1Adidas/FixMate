'use strict';

const categorySvc = require('../services/category.service');
const { successResponse, createdResponse } = require('../utils/response');

// =============================================
// DEVICE CATEGORIES
// =============================================
const getAllDeviceCategories = async (req, res, next) => {
  try {
    const result = await categorySvc.getAllDeviceCategories(req.query);
    return res.status(200).json({
      status: 'success',
      message: 'Lấy danh sách loại thiết bị thành công',
      data: result.categories,
      pagination: result.pagination,
    });
  } catch (err) { next(err); }
};

const getDeviceCategoryById = async (req, res, next) => {
  try {
    const cat = await categorySvc.getDeviceCategoryById(req.params.id);
    return successResponse(res, 'Lấy chi tiết loại thiết bị thành công', cat);
  } catch (err) { next(err); }
};

const createDeviceCategory = async (req, res, next) => {
  try {
    const cat = await categorySvc.createDeviceCategory(req.body);
    return createdResponse(res, 'Tạo loại thiết bị thành công', cat);
  } catch (err) { next(err); }
};

const updateDeviceCategory = async (req, res, next) => {
  try {
    const cat = await categorySvc.updateDeviceCategory(req.params.id, req.body);
    return successResponse(res, 'Cập nhật loại thiết bị thành công', cat);
  } catch (err) { next(err); }
};

const removeDeviceCategory = async (req, res, next) => {
  try {
    const result = await categorySvc.removeDeviceCategory(req.params.id);
    return successResponse(res, result.message);
  } catch (err) { next(err); }
};

// =============================================
// SERVICE CATEGORIES
// =============================================
const getAllServiceCategories = async (req, res, next) => {
  try {
    const result = await categorySvc.getAllServiceCategories(req.query);
    return res.status(200).json({
      status: 'success',
      message: 'Lấy danh sách danh mục dịch vụ thành công',
      data: result.categories,
      pagination: result.pagination,
    });
  } catch (err) { next(err); }
};

const getServiceCategoryById = async (req, res, next) => {
  try {
    const cat = await categorySvc.getServiceCategoryById(req.params.id);
    return successResponse(res, 'Lấy chi tiết danh mục dịch vụ thành công', cat);
  } catch (err) { next(err); }
};

const createServiceCategory = async (req, res, next) => {
  try {
    const cat = await categorySvc.createServiceCategory(req.body);
    return createdResponse(res, 'Tạo danh mục dịch vụ thành công', cat);
  } catch (err) { next(err); }
};

const updateServiceCategory = async (req, res, next) => {
  try {
    const cat = await categorySvc.updateServiceCategory(req.params.id, req.body);
    return successResponse(res, 'Cập nhật danh mục dịch vụ thành công', cat);
  } catch (err) { next(err); }
};

const removeServiceCategory = async (req, res, next) => {
  try {
    const result = await categorySvc.removeServiceCategory(req.params.id);
    return successResponse(res, result.message);
  } catch (err) { next(err); }
};

module.exports = {
  getAllDeviceCategories, getDeviceCategoryById, createDeviceCategory, updateDeviceCategory, removeDeviceCategory,
  getAllServiceCategories, getServiceCategoryById, createServiceCategory, updateServiceCategory, removeServiceCategory,
};
