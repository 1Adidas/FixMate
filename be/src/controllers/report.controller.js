'use strict';

const reportSvc = require('../services/report.service');
const { successResponse } = require('../utils/response');

const getRevenue = async (req, res, next) => {
  try {
    const result = await reportSvc.getRevenue(req.query);
    return successResponse(res, 'Thống kê doanh thu thành công', result);
  } catch (err) { next(err); }
};

const getOrdersSummary = async (req, res, next) => {
  try {
    const result = await reportSvc.getOrdersSummary(req.query);
    return successResponse(res, 'Thống kê đơn hàng thành công', result);
  } catch (err) { next(err); }
};

const getDashboard = async (req, res, next) => {
  try {
    const result = await reportSvc.getDashboard();
    return successResponse(res, 'Lấy dữ liệu dashboard thành công', result);
  } catch (err) { next(err); }
};

const getTechniciansReport = async (req, res, next) => {
  try {
    const result = await reportSvc.getTechniciansReport(req.query);
    return successResponse(res, 'Thống kê hiệu suất kỹ thuật viên thành công', result);
  } catch (err) { next(err); }
};

module.exports = { getRevenue, getOrdersSummary, getDashboard, getTechniciansReport };
