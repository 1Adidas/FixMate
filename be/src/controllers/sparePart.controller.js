'use strict';

const sparePartSvc = require('../services/sparePart.service');
const { successResponse, createdResponse } = require('../utils/response');

const getAll = async (req, res, next) => {
  try {
    const result = await sparePartSvc.getAll(req.query);
    return res.status(200).json({
      status: 'success', message: 'Lấy danh sách linh kiện thành công',
      data: result.spareParts, pagination: result.pagination,
    });
  } catch (err) { next(err); }
};

const getById = async (req, res, next) => {
  try {
    const part = await sparePartSvc.getById(req.params.id);
    return successResponse(res, 'Lấy chi tiết linh kiện thành công', part);
  } catch (err) { next(err); }
};

const create = async (req, res, next) => {
  try {
    const part = await sparePartSvc.create(req.body);
    return createdResponse(res, 'Tạo linh kiện thành công', part);
  } catch (err) { next(err); }
};

const update = async (req, res, next) => {
  try {
    const part = await sparePartSvc.update(req.params.id, req.body);
    return successResponse(res, 'Cập nhật linh kiện thành công', part);
  } catch (err) { next(err); }
};

const remove = async (req, res, next) => {
  try {
    const result = await sparePartSvc.remove(req.params.id);
    return successResponse(res, result.message);
  } catch (err) { next(err); }
};

const hardDelete = async (req, res, next) => {
  try {
    const result = await sparePartSvc.hardDelete(req.params.id);
    return successResponse(res, result.message);
  } catch (err) { next(err); }
};

const updateStock = async (req, res, next) => {
  try {
    const { quantity_change, stock_quantity } = req.body;
    let part;
    if (stock_quantity !== undefined && stock_quantity !== null) {
      part = await sparePartSvc.setStock(req.params.id, parseInt(stock_quantity));
    } else if (quantity_change !== undefined && quantity_change !== null) {
      part = await sparePartSvc.updateStock(req.params.id, parseInt(quantity_change));
    } else {
      return res.status(422).json({ status: 'error', message: 'stock_quantity hoặc quantity_change là bắt buộc' });
    }
    return successResponse(res, 'Cập nhật tồn kho thành công', part);
  } catch (err) { next(err); }
};

const getLowStock = async (req, res, next) => {
  try {
    const parts = await sparePartSvc.getLowStock(req.query.threshold);
    return successResponse(res, 'Lấy danh sách linh kiện sắp hết hàng thành công', parts);
  } catch (err) { next(err); }
};

const restock = async (req, res, next) => {
  try {
    const { quantity } = req.body;
    if (!quantity || parseInt(quantity) <= 0) {
      return res.status(422).json({ status: 'error', message: 'quantity nhập kho phải lớn hơn 0' });
    }
    const part = await sparePartSvc.restock(req.params.id, quantity);
    return successResponse(res, 'Nhập hàng vào kho thành công', part);
  } catch (err) { next(err); }
};

module.exports = { getAll, getById, create, update, remove, hardDelete, updateStock, getLowStock, restock };
