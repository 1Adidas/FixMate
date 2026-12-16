'use strict';

const customerSvc = require('../services/customer.service');
const { successResponse } = require('../utils/response');

const getAllCustomers = async (req, res, next) => {
  try {
    const result = await customerSvc.getAllCustomers(req.query);
    return res.status(200).json({
      status:     'success',
      message:    'Lấy danh sách khách hàng thành công',
      data:       result.customers,
      pagination: result.pagination,
    });
  } catch (err) { next(err); }
};

const getCustomerDetail = async (req, res, next) => {
  try {
    const result = await customerSvc.getCustomerDetail(req.params.id);
    return successResponse(res, 'Lấy chi tiết khách hàng thành công', result);
  } catch (err) { next(err); }
};

const updateCustomer = async (req, res, next) => {
  try {
    const customer = await customerSvc.updateCustomer(req.params.id, req.body, req.user);
    return successResponse(res, 'Cập nhật thông tin khách hàng thành công', customer);
  } catch (err) { next(err); }
};

const activateCustomer = async (req, res, next) => {
  try {
    const result = await customerSvc.activateCustomer(req.params.id);
    return successResponse(res, result.message, result.customer);
  } catch (err) { next(err); }
};

const deactivateCustomer = async (req, res, next) => {
  try {
    const result = await customerSvc.deactivateCustomer(req.params.id);
    return successResponse(res, result.message);
  } catch (err) { next(err); }
};

module.exports = { getAllCustomers, getCustomerDetail, updateCustomer, activateCustomer, deactivateCustomer };
