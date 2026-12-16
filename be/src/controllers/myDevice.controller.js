'use strict';

const deviceSvc = require('../services/customerDevice.service');
const { successResponse, createdResponse } = require('../utils/response');

/**
 * Customer tự quản lý thiết bị của mình
 * customerId lấy từ JWT token (req.user.id)
 */

const getMyDevices = async (req, res, next) => {
  try {
    const result = await deviceSvc.getDevicesByCustomer(req.user.id, req.query);
    return res.status(200).json({
      status: 'success',
      message: 'Lấy danh sách thiết bị của bạn thành công',
      data: result.devices,
      pagination: result.pagination,
    });
  } catch (err) { next(err); }
};

const getMyDeviceById = async (req, res, next) => {
  try {
    const device = await deviceSvc.getDeviceById(req.user.id, parseInt(req.params.id));
    return successResponse(res, 'Lấy chi tiết thiết bị thành công', device);
  } catch (err) { next(err); }
};

const addMyDevice = async (req, res, next) => {
  try {
    const device = await deviceSvc.createDevice(req.user.id, req.body);
    return createdResponse(res, 'Thêm thiết bị thành công', device);
  } catch (err) { next(err); }
};

const updateMyDevice = async (req, res, next) => {
  try {
    const device = await deviceSvc.updateDevice(req.user.id, parseInt(req.params.id), req.body);
    return successResponse(res, 'Cập nhật thiết bị thành công', device);
  } catch (err) { next(err); }
};

const deleteMyDevice = async (req, res, next) => {
  try {
    const result = await deviceSvc.removeDevice(req.user.id, parseInt(req.params.id));
    return successResponse(res, result.message);
  } catch (err) { next(err); }
};

module.exports = { getMyDevices, getMyDeviceById, addMyDevice, updateMyDevice, deleteMyDevice };
