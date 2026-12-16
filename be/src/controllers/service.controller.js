'use strict';

const serviceSvc = require('../services/service.service');
const { successResponse, createdResponse } = require('../utils/response');

const getAll = async (req, res, next) => {
  try {
    const result = await serviceSvc.getAll(req.query);
    return res.status(200).json({
      status: 'success', message: 'Lấy danh sách dịch vụ thành công',
      data: result.services, pagination: result.pagination,
    });
  } catch (err) { next(err); }
};

const getById = async (req, res, next) => {
  try {
    const svc = await serviceSvc.getById(req.params.id);
    return successResponse(res, 'Lấy chi tiết dịch vụ thành công', svc);
  } catch (err) { next(err); }
};

const create = async (req, res, next) => {
  try {
    const svc = await serviceSvc.create(req.body);
    return createdResponse(res, 'Tạo dịch vụ thành công', svc);
  } catch (err) { next(err); }
};

const update = async (req, res, next) => {
  try {
    const svc = await serviceSvc.update(req.params.id, req.body);
    return successResponse(res, 'Cập nhật dịch vụ thành công', svc);
  } catch (err) { next(err); }
};

const remove = async (req, res, next) => {
  try {
    const result = await serviceSvc.remove(req.params.id);
    return successResponse(res, result.message);
  } catch (err) { next(err); }
};

const hardDelete = async (req, res, next) => {
  try {
    const result = await serviceSvc.hardDelete(req.params.id);
    return successResponse(res, result.message);
  } catch (err) { next(err); }
};

module.exports = { getAll, getById, create, update, remove, hardDelete };
