'use strict';

const deviceSvc = require('../services/customerDevice.service');
const { successResponse, createdResponse } = require('../utils/response');

const getDevices = async (req, res, next) => {
  try {
    const customerId = parseInt(req.params.customerId);
    const result = await deviceSvc.getDevicesByCustomer(customerId, req.query);
    return res.status(200).json({
      status: 'success', message: 'Lấy danh sách thiết bị thành công',
      data: result.devices, pagination: result.pagination,
    });
  } catch (err) { next(err); }
};

const getDeviceById = async (req, res, next) => {
  try {
    const device = await deviceSvc.getDeviceById(
      parseInt(req.params.customerId),
      parseInt(req.params.deviceId)
    );
    return successResponse(res, 'Lấy chi tiết thiết bị thành công', device);
  } catch (err) { next(err); }
};

const createDevice = async (req, res, next) => {
  try {
    const device = await deviceSvc.createDevice(parseInt(req.params.customerId), req.body);
    return createdResponse(res, 'Thêm thiết bị thành công', device);
  } catch (err) { next(err); }
};

const updateDevice = async (req, res, next) => {
  try {
    const device = await deviceSvc.updateDevice(
      parseInt(req.params.customerId),
      parseInt(req.params.deviceId),
      req.body
    );
    return successResponse(res, 'Cập nhật thiết bị thành công', device);
  } catch (err) { next(err); }
};

const removeDevice = async (req, res, next) => {
  try {
    const result = await deviceSvc.removeDevice(
      parseInt(req.params.customerId),
      parseInt(req.params.deviceId)
    );
    return successResponse(res, result.message);
  } catch (err) { next(err); }
};

module.exports = { getDevices, getDeviceById, createDevice, updateDevice, removeDevice };
