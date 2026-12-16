'use strict';

const brandService = require('../services/brand.service');
const { successResponse, createdResponse } = require('../utils/response');

const getAll = async (req, res, next) => {
  try {
    const result = await brandService.getAll(req.query);
    return res.status(200).json({
      status: 'success',
      message: 'Lấy danh sách hãng thiết bị thành công',
      data: result.brands,
      pagination: result.pagination,
    });
  } catch (err) { next(err); }
};

const getById = async (req, res, next) => {
  try {
    const brand = await brandService.getById(req.params.id);
    return successResponse(res, 'Lấy chi tiết hãng thành công', brand);
  } catch (err) { next(err); }
};

const create = async (req, res, next) => {
  try {
    const brand = await brandService.create(req.body);
    return createdResponse(res, 'Tạo hãng thiết bị thành công', brand);
  } catch (err) { next(err); }
};

const update = async (req, res, next) => {
  try {
    const brand = await brandService.update(req.params.id, req.body);
    return successResponse(res, 'Cập nhật hãng thiết bị thành công', brand);
  } catch (err) { next(err); }
};

const remove = async (req, res, next) => {
  try {
    const result = await brandService.remove(req.params.id);
    return successResponse(res, result.message);
  } catch (err) { next(err); }
};

const hardDelete = async (req, res, next) => {
  try {
    const result = await brandService.hardDelete(req.params.id);
    return successResponse(res, result.message);
  } catch (err) { next(err); }
};

module.exports = { getAll, getById, create, update, remove, hardDelete };
