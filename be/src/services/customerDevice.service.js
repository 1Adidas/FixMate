'use strict';

const { Op } = require('sequelize');
const { CustomerDevice, DeviceCategory, DeviceBrand, User } = require('../models');
const { getPagination, buildPaginationMeta } = require('../utils/pagination');

const getDevicesByCustomer = async (customerId, query) => {
  const { page, limit, offset } = getPagination(query);
  const { keyword, category_id, brand_id } = query;

  const where = { user_id: customerId };
  if (keyword) {
    where[Op.or] = [
      { model_name:    { [Op.like]: `%${keyword}%` } },
      { serial_number: { [Op.like]: `%${keyword}%` } },
    ];
  }
  if (category_id) where.category_id = category_id;
  if (brand_id)    where.brand_id    = brand_id;

  const { count, rows } = await CustomerDevice.findAndCountAll({
    where, limit, offset,
    include: [
      { model: DeviceCategory, as: 'category', attributes: ['id', 'category_name'] },
      { model: DeviceBrand,    as: 'brand',    attributes: ['id', 'brand_name'] },
    ],
    order: [['created_at', 'DESC']],
  });

  return { devices: rows, pagination: buildPaginationMeta(count, page, limit) };
};

const getDeviceById = async (customerId, deviceId) => {
  const device = await CustomerDevice.findOne({
    where: { id: deviceId, user_id: customerId },
    include: [
      { model: DeviceCategory, as: 'category' },
      { model: DeviceBrand,    as: 'brand' },
      { model: User, as: 'customer', attributes: ['id', 'full_name', 'email', 'phone'] },
    ],
  });
  if (!device) {
    const err = new Error('Không tìm thấy thiết bị hoặc thiết bị không thuộc về khách hàng này');
    err.statusCode = 404;
    throw err;
  }
  return device;
};

const createDevice = async (customerId, data) => {
  const device = await CustomerDevice.create({
    user_id:          customerId,
    category_id:      data.category_id,
    brand_id:         data.brand_id,
    model_name:       data.model_name || data.device_name || data.model,
    serial_number:    data.serial_number || null,
    image_url:        data.image_url || null,
    imei:             data.imei || null,
    color:            data.color || null,
    storage_capacity: data.storage_capacity || null,
  });
  return getDeviceById(customerId, device.id);
};

const updateDevice = async (customerId, deviceId, data) => {
  const device = await getDeviceById(customerId, deviceId);
  const updateData = {};
  if (data.category_id !== undefined) updateData.category_id = data.category_id;
  if (data.brand_id !== undefined)    updateData.brand_id    = data.brand_id;
  if (data.model_name || data.device_name || data.model) {
    updateData.model_name = data.model_name || data.device_name || data.model;
  }
  if (data.serial_number !== undefined) updateData.serial_number = data.serial_number;
  if (data.image_url !== undefined)     updateData.image_url     = data.image_url;
  if (data.imei !== undefined)          updateData.imei          = data.imei;
  if (data.color !== undefined)         updateData.color         = data.color;
  if (data.storage_capacity !== undefined) updateData.storage_capacity = data.storage_capacity;
  await device.update(updateData);
  return getDeviceById(customerId, deviceId);
};

const removeDevice = async (customerId, deviceId) => {
  const device = await getDeviceById(customerId, deviceId);
  await device.destroy();
  return { message: 'Đã xóa thiết bị thành công' };
};

module.exports = { getDevicesByCustomer, getDeviceById, createDevice, updateDevice, removeDevice };
