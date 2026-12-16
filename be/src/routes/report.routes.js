'use strict';

const router     = require('express').Router();
const reportCtrl = require('../controllers/report.controller');
const { verifyToken, checkRole } = require('../middlewares/auth.middleware');

// Tất cả báo cáo chỉ dành cho Admin
router.use(verifyToken, checkRole(['Admin']));

// GET /api/reports/revenue?from_date=&to_date=&group_by=day|month|week
router.get('/revenue', reportCtrl.getRevenue);

// GET /api/reports/orders-summary?from_date=&to_date=
router.get('/orders-summary', reportCtrl.getOrdersSummary);

// GET /api/reports/dashboard
router.get('/dashboard', reportCtrl.getDashboard);

// GET /api/reports/technicians?from_date=&to_date=
router.get('/technicians', reportCtrl.getTechniciansReport);

// GET /api/reports/system-logs?type=all|order|chat|system&limit=100
router.get('/system-logs', reportCtrl.getSystemLogs);

module.exports = router;
