'use strict';

const orderStatusSvc = require('../services/orderStatus.service');
const { successResponse, createdResponse } = require('../utils/response');

const getAll = async (req, res, next) => {
  try {
    const statuses = await orderStatusSvc.getAll();
    return successResponse(res, 'Lấy danh sách trạng thái thành công', statuses);
  } catch (err) { next(err); }
};

const getById = async (req, res, next) => {
  try {
    const status = await orderStatusSvc.getById(req.params.id);
    return successResponse(res, 'Lấy chi tiết trạng thái thành công', status);
  } catch (err) { next(err); }
};

const create = async (req, res, next) => {
  try {
    const status = await orderStatusSvc.create(req.body);
    return createdResponse(res, 'Tạo trạng thái thành công', status);
  } catch (err) { next(err); }
};

const update = async (req, res, next) => {
  try {
    const status = await orderStatusSvc.update(req.params.id, req.body);
    return successResponse(res, 'Cập nhật trạng thái thành công', status);
  } catch (err) { next(err); }
};

const remove = async (req, res, next) => {
  try {
    const result = await orderStatusSvc.remove(req.params.id);
    return successResponse(res, result.message);
  } catch (err) { next(err); }
};

module.exports = { getAll, getById, create, update, remove };
