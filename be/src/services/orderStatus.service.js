'use strict';

const { OrderStatus } = require('../models');
const { Op } = require('sequelize');

const getAll = async () => {
  return OrderStatus.findAll({ order: [['id', 'ASC']] });
};

const getById = async (id) => {
  const status = await OrderStatus.findByPk(id);
  if (!status) {
    const err = new Error('Không tìm thấy trạng thái đơn hàng');
    err.statusCode = 404;
    throw err;
  }
  return status;
};

const create = async (data) => {
  const existing = await OrderStatus.findOne({ where: { status_name: data.status_name } });
  if (existing) {
    const err = new Error('Tên trạng thái đã tồn tại');
    err.statusCode = 409;
    throw err;
  }
  return OrderStatus.create({ status_name: data.status_name });
};

const update = async (id, data) => {
  const status = await getById(id);
  if (data.status_name && data.status_name !== status.status_name) {
    const existing = await OrderStatus.findOne({ where: { status_name: data.status_name } });
    if (existing) {
      const err = new Error('Tên trạng thái đã tồn tại');
      err.statusCode = 409;
      throw err;
    }
  }
  await status.update({ status_name: data.status_name || status.status_name });
  return status.reload();
};

const remove = async (id) => {
  const status = await getById(id);
  await status.destroy();
  return { message: 'Đã xóa trạng thái thành công' };
};

module.exports = { getAll, getById, create, update, remove };
