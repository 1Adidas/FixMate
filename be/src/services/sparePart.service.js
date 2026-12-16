'use strict';

const { Op, literal } = require('sequelize');
const { sequelize } = require('../config/database');
const { SparePart } = require('../models');
const { getPagination, buildPaginationMeta } = require('../utils/pagination');

const getAll = async (query) => {
  const { page, limit, offset } = getPagination(query);
  const { keyword, min_price, max_price, min_stock, sort_by = 'id', sort_order = 'ASC' } = query;

  const where = {};
  if (keyword) where.part_name = { [Op.like]: `%${keyword}%` };
  if (min_price !== undefined) where.unit_price = { ...where.unit_price, [Op.gte]: min_price };
  if (max_price !== undefined) where.unit_price = { ...where.unit_price, [Op.lte]: max_price };
  if (min_stock !== undefined) where.stock_quantity = { [Op.gte]: min_stock };

  const { count, rows } = await SparePart.findAndCountAll({
    where, limit, offset,
    order: [[sort_by, sort_order.toUpperCase()]],
  });

  return { spareParts: rows, pagination: buildPaginationMeta(count, page, limit) };
};

const getById = async (id) => {
  const part = await SparePart.findByPk(id);
  if (!part) { const err = new Error('Không tìm thấy linh kiện'); err.statusCode = 404; throw err; }
  return part;
};

const create = async (data) => {
  return SparePart.create({
    part_name:      data.part_name || data.name,
    stock_quantity: data.stock_quantity || 0,
    unit_price:     data.unit_price,
    image_url:      data.image_url || null,
  });
};

const update = async (id, data) => {
  const part = await getById(id);
  const updateData = {};
  if (data.part_name || data.name) updateData.part_name = data.part_name || data.name;
  if (data.unit_price !== undefined)     updateData.unit_price = data.unit_price;
  if (data.stock_quantity !== undefined)  updateData.stock_quantity = data.stock_quantity;
  if (data.image_url !== undefined)      updateData.image_url = data.image_url;
  await part.update(updateData);
  return part.reload();
};

const remove = async (id) => {
  const part = await getById(id);
  await part.destroy();
  return { message: 'Đã xóa linh kiện thành công' };
};

const updateStock = async (id, quantityChange) => {
  const delta = parseInt(quantityChange, 10);
  if (!Number.isFinite(delta)) {
    const err = new Error('Số lượng thay đổi tồn kho không hợp lệ');
    err.statusCode = 400;
    throw err;
  }

  const transaction = await sequelize.transaction();
  try {
    const part = await SparePart.findByPk(id, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });
    if (!part) {
      const err = new Error('Không tìm thấy linh kiện');
      err.statusCode = 404;
      throw err;
    }
    const newQty = part.stock_quantity + delta;
    if (newQty < 0) {
      const err = new Error(`Linh kiện '${part.part_name}' không đủ số lượng tồn kho`);
      err.statusCode = 400;
      throw err;
    }
    await part.update({ stock_quantity: newQty }, { transaction });
    await transaction.commit();
    return part.reload();
  } catch (err) {
    await transaction.rollback();
    throw err;
  }
};

const setStock = async (id, newQuantity) => {
  const part = await getById(id);
  const val = Math.max(0, parseInt(newQuantity) || 0);
  await part.update({ stock_quantity: val });
  return part.reload();
};

const getLowStock = async (threshold = 5) => {
  const limitNum = parseInt(threshold) || 5;
  return SparePart.findAll({
    where: { stock_quantity: { [Op.lte]: limitNum } },
    order: [['stock_quantity', 'ASC']],
  });
};

const restock = async (id, quantityToAdd) => {
  const qty = parseInt(quantityToAdd);
  if (!qty || qty <= 0) {
    const err = new Error('Số lượng nhập kho phải lớn hơn 0');
    err.statusCode = 400;
    throw err;
  }
  return updateStock(id, qty);
};

module.exports = { getAll, getById, create, update, remove, updateStock, setStock, getLowStock, restock };
