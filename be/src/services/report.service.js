'use strict';

const { Op, fn, col, literal } = require('sequelize');
const { sequelize } = require('../config/database');
const { RepairOrder, OrderStatus, User, Review, CustomerDevice, DeviceBrand, DeviceCategory } = require('../models');

/**
 * Thống kê doanh thu chi tiết theo khoảng thời gian
 */
const getRevenue = async (query) => {
  const { from_date, to_date, group_by = 'day' } = query;

  const dateFilter = {};
  if (from_date) dateFilter[Op.gte] = new Date(from_date);
  if (to_date)   dateFilter[Op.lte] = new Date(new Date(to_date).setHours(23, 59, 59, 999));

  // Trạng thái đã hoàn thành hoặc đã bàn giao (id: 6, 7)
  const completedStatusIds = [6, 7];

  const whereClause = { status_id: { [Op.in]: completedStatusIds } };
  if (Object.keys(dateFilter).length > 0) whereClause.created_at = dateFilter;

  // Tổng doanh thu và các chỉ số tài chính
  const summary = await RepairOrder.findOne({
    where: whereClause,
    attributes: [
      [fn('COUNT', col('id')), 'total_orders'],
      [fn('COALESCE', fn('SUM', col('total_cost')), 0), 'total_revenue'],
      [fn('COALESCE', fn('AVG', col('total_cost')), 0), 'average_order_value'],
      [fn('COALESCE', fn('MAX', col('total_cost')), 0), 'highest_order_value'],
      [fn('COALESCE', fn('MIN', col('total_cost')), 0), 'lowest_order_value'],
      [fn('COALESCE', fn('SUM', col('deposit_amount')), 0), 'total_deposit'],
    ],
    raw: true,
  });

  const totalAllOrders = await RepairOrder.count({
    where: Object.keys(dateFilter).length > 0 ? { created_at: dateFilter } : {},
  });
  const totalCompletedCount = parseInt(summary?.total_orders || 0);
  const completionRate = totalAllOrders > 0
    ? parseFloat(((totalCompletedCount / totalAllOrders) * 100).toFixed(1))
    : 100;

  // Dữ liệu biểu đồ theo thời gian
  let dateFormat = '%Y-%m-%d';
  if (group_by === 'month') dateFormat = '%Y-%m';
  if (group_by === 'week')  dateFormat = '%Y-%u';

  const chartData = await RepairOrder.findAll({
    where: whereClause,
    attributes: [
      [fn('DATE_FORMAT', col('created_at'), dateFormat), 'period'],
      [fn('COUNT', col('id')), 'order_count'],
      [fn('COALESCE', fn('SUM', col('total_cost')), 0), 'revenue'],
    ],
    group: [fn('DATE_FORMAT', col('created_at'), dateFormat)],
    order: [[literal('period'), 'ASC']],
    raw: true,
  });

  // Chi tiết toàn bộ các đơn hàng hoàn tất đóng góp vào doanh thu
  const orders = await RepairOrder.findAll({
    where: whereClause,
    attributes: [
      'id', 'order_code', 'customer_id', 'technician_id', 'device_id',
      'status_id', 'total_cost', 'deposit_amount', 'created_at', 'updated_at'
    ],
    include: [
      { model: User, as: 'customer', attributes: ['id', 'full_name', 'phone', 'email'] },
      { model: User, as: 'technician', attributes: ['id', 'full_name'] },
      {
        model: CustomerDevice,
        as: 'device',
        attributes: ['id', 'model_name', 'serial_number', 'imei'],
        include: [
          { model: DeviceBrand, as: 'brand', attributes: ['id', 'brand_name'] },
          { model: DeviceCategory, as: 'category', attributes: ['id', 'category_name'] },
        ],
      },
      { model: OrderStatus, as: 'status', attributes: ['id', 'status_name'] },
    ],
    order: [['created_at', 'DESC']],
  });

  // Cơ cấu doanh thu theo hãng (Brand) và loại thiết bị (Device Category)
  const brandMap = {};
  const deviceTypeMap = {};

  for (const ord of orders) {
    const brandName = ord.device?.brand?.brand_name || 'Khác';
    const catName = ord.device?.category?.category_name || 'Thiết bị khác';
    const cost = parseFloat(ord.total_cost || 0);

    if (!brandMap[brandName]) {
      brandMap[brandName] = { brand: brandName, count: 0, revenue: 0 };
    }
    brandMap[brandName].count += 1;
    brandMap[brandName].revenue += cost;

    if (!deviceTypeMap[catName]) {
      deviceTypeMap[catName] = { category: catName, count: 0, revenue: 0 };
    }
    deviceTypeMap[catName].count += 1;
    deviceTypeMap[catName].revenue += cost;
  }

  const byBrand = Object.values(brandMap).sort((a, b) => b.revenue - a.revenue);
  const byDeviceType = Object.values(deviceTypeMap).sort((a, b) => b.revenue - a.revenue);

  return {
    summary: {
      total_revenue:       parseFloat(summary?.total_revenue || 0),
      total_orders:        totalCompletedCount,
      average_order_value: parseFloat(summary?.average_order_value || 0),
      highest_order_value: parseFloat(summary?.highest_order_value || 0),
      lowest_order_value:  parseFloat(summary?.lowest_order_value || 0),
      total_deposit:       parseFloat(summary?.total_deposit || 0),
      completion_rate:     completionRate,
      total_all_orders:    totalAllOrders,
    },
    chart_data: chartData.map((d) => ({
      period:      d.period,
      order_count: parseInt(d.order_count),
      revenue:     parseFloat(d.revenue),
    })),
    by_brand: byBrand,
    by_device_type: byDeviceType,
    orders: orders,
  };
};

/**
 * Thống kê số lượng đơn theo trạng thái
 */
const getOrdersSummary = async (query) => {
  const { from_date, to_date } = query;

  const dateFilter = {};
  if (from_date) dateFilter[Op.gte] = new Date(from_date);
  if (to_date)   dateFilter[Op.lte] = new Date(new Date(to_date).setHours(23, 59, 59, 999));

  const whereClause = {};
  if (Object.keys(dateFilter).length > 0) whereClause.created_at = dateFilter;

  const statuses = await OrderStatus.findAll({ order: [['id', 'ASC']] });

  const result = [];
  let grandTotal = 0;

  for (const status of statuses) {
    const count = await RepairOrder.count({ where: { ...whereClause, status_id: status.id } });
    grandTotal += count;
    result.push({
      status_id:   status.id,
      status_name: status.status_name,
      count,
    });
  }

  // Top kỹ thuật viên (TC-17: Chỉ tính doanh thu & số đơn hoàn tất từ đơn Hoàn thành/Đã bàn giao [6, 7], đồng bộ với getRevenue)
  const completedStatusIds = [6, 7];
  const topTechnicians = await RepairOrder.findAll({
    where: {
      ...whereClause,
      technician_id: { [Op.not]: null },
      status_id: { [Op.in]: completedStatusIds },
    },
    attributes: [
      'technician_id',
      [fn('COUNT', col('repair_orders.id')), 'total_orders'],
      [fn('COALESCE', fn('SUM', col('total_cost')), 0), 'total_revenue'],
    ],
    include: [{ model: User, as: 'technician', attributes: ['id', 'full_name', 'email'] }],
    group: ['technician_id', 'technician.id', 'technician.full_name', 'technician.email'],
    order: [[literal('total_revenue'), 'DESC']],
    limit: 5,
  });

  return {
    by_status:       result,
    grand_total:     grandTotal,
    top_technicians: topTechnicians.map((t) => ({
      technician:    t.technician,
      total_orders:  parseInt(t.dataValues.total_orders),
      total_revenue: parseFloat(t.dataValues.total_revenue),
    })),
  };
};

/**
 * Dashboard tổng quan
 */
const getDashboard = async () => {
  const today     = new Date();
  const thisMonth = new Date(today.getFullYear(), today.getMonth(), 1);

  const [
    totalOrders,
    monthlyOrders,
    completedOrders,
    inProgressOrders,
    pendingOrders,
    monthlyRevenue,
    totalRevenue,
    totalCustomers,
    totalTechnicians,
    activeTechnicians,
  ] = await Promise.all([
    RepairOrder.count(),
    RepairOrder.count({ where: { created_at: { [Op.gte]: thisMonth } } }),
    RepairOrder.count({ where: { status_id: { [Op.in]: [6, 7] } } }),
    RepairOrder.count({ where: { status_id: { [Op.in]: [2, 3, 4, 5] } } }),
    RepairOrder.count({ where: { status_id: 1 } }),
    RepairOrder.findOne({
      where: { status_id: { [Op.in]: [6, 7] }, created_at: { [Op.gte]: thisMonth } },
      attributes: [[fn('COALESCE', fn('SUM', col('total_cost')), 0), 'total']],
      raw: true,
    }),
    RepairOrder.findOne({
      where: { status_id: { [Op.in]: [6, 7] } },
      attributes: [[fn('COALESCE', fn('SUM', col('total_cost')), 0), 'total']],
      raw: true,
    }),
    User.count({ where: { role_id: 3 } }),
    User.count({ where: { role_id: 2 } }),
    User.count({ where: { role_id: 2, is_active: true } }),
  ]);

  const summary = {
    total_orders:       totalOrders,
    completed_orders:   completedOrders,
    in_progress_orders: inProgressOrders,
    pending_orders:     pendingOrders,
    monthly_orders:     monthlyOrders,
    monthly_revenue:    parseFloat(monthlyRevenue?.total || 0),
    total_revenue:      parseFloat(totalRevenue?.total || 0),
    total_customers:    totalCustomers,
    total_technicians:  totalTechnicians,
    active_technicians: activeTechnicians,
  };

  return {
    ...summary,
    summary,
  };
};

/**
 * Thống kê hiệu suất làm việc của từng kỹ thuật viên (Admin)
 */
const getTechniciansReport = async (query = {}) => {
  const { from_date, to_date } = query;
  const dateFilter = {};
  if (from_date) dateFilter[Op.gte] = new Date(from_date);
  if (to_date)   dateFilter[Op.lte] = new Date(new Date(to_date).setHours(23, 59, 59, 999));

  const technicians = await User.findAll({
    where: { role_id: 2 },
    attributes: ['id', 'full_name', 'email', 'phone'],
  });

  const report = [];
  for (const tech of technicians) {
    const orderWhere = { technician_id: tech.id };
    if (Object.keys(dateFilter).length > 0) orderWhere.created_at = dateFilter;

    const totalAssigned = await RepairOrder.count({ where: orderWhere });
    const inProgress    = await RepairOrder.count({ where: { ...orderWhere, status_id: { [Op.in]: [2, 3, 4, 5] } } });
    const completed     = await RepairOrder.count({ where: { ...orderWhere, status_id: { [Op.in]: [6, 7] } } });

    const revenueSum = await RepairOrder.findOne({
      where: { ...orderWhere, status_id: { [Op.in]: [6, 7] } },
      attributes: [[fn('COALESCE', fn('SUM', col('total_cost')), 0), 'total']],
      raw: true,
    });

    // Điểm đánh giá trung bình từ reviews
    const avgReview = await Review.findOne({
      include: [{
        model: RepairOrder,
        as: 'order',
        where: { technician_id: tech.id },
        attributes: [],
      }],
      attributes: [
        [fn('COUNT', col('reviews.id')), 'total_reviews'],
        [fn('COALESCE', fn('AVG', col('reviews.rating')), 0), 'avg_rating'],
      ],
      raw: true,
    });

    report.push({
      id:             tech.id,
      full_name:      tech.full_name,
      email:          tech.email,
      phone:          tech.phone,
      technician:     tech,
      total_assigned: totalAssigned,
      in_progress:    inProgress,
      completed:      completed,
      total_revenue:  parseFloat(revenueSum?.total || 0),
      revenue:        parseFloat(revenueSum?.total || 0),
      total_reviews:  parseInt(avgReview?.total_reviews || 0),
      avg_rating:     parseFloat(Number(avgReview?.avg_rating || 0).toFixed(1)),
    });
  }

  return report;
};

module.exports = { getRevenue, getOrdersSummary, getDashboard, getTechniciansReport };
