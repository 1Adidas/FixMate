'use strict';

const orderSvc = require('../services/order.service');
const { successResponse, createdResponse } = require('../utils/response');

const getRoleName = (user) => (
  typeof user?.role === 'string'
    ? user.role
    : (user?.role?.role_name || (Number(user?.role_id) === 1 ? 'Admin' : Number(user?.role_id) === 2 ? 'Technician' : 'Customer'))
);

// =============================================
// CUSTOMER & ADMIN: TẠO ĐƠN SỬA CHỮA
// =============================================
const createOrder = async (req, res, next) => {
  try {
    const order = await orderSvc.createOrder(req.user.id, req.body, req.user);
    return createdResponse(res, 'Tạo đơn sửa chữa thành công', order);
  } catch (err) { next(err); }
};

// =============================================
// ALL ROLES: DANH SÁCH ĐƠN (RBAC filtered)
// =============================================
const getOrders = async (req, res, next) => {
  try {
    const result = await orderSvc.getOrders(req.query, req.user);
    return res.status(200).json({
      status:     'success',
      message:    'Lấy danh sách đơn hàng thành công',
      data:       result.orders,
      pagination: result.pagination,
    });
  } catch (err) { next(err); }
};

// =============================================
// ALL ROLES: CHI TIẾT ĐƠN
// =============================================
const getOrderById = async (req, res, next) => {
  try {
    const order = await orderSvc.getOrderById(req.params.id, req.user);
    return successResponse(res, 'Lấy chi tiết đơn hàng thành công', order);
  } catch (err) { next(err); }
};

// =============================================
// ADMIN + TECHNICIAN: CẬP NHẬT TRẠNG THÁI
// =============================================
const updateOrderStatus = async (req, res, next) => {
  try {
    const order = await orderSvc.updateOrderStatus(req.params.id, req.body, req.user.id, getRoleName(req.user));
    return successResponse(res, 'Cập nhật trạng thái đơn hàng thành công', order);
  } catch (err) { next(err); }
};

// =============================================
// ADMIN + TECHNICIAN: THÊM DỊCH VỤ/LINH KIỆN
// =============================================
const addOrderItems = async (req, res, next) => {
  try {
    const order = await orderSvc.addOrderItems(req.params.id, req.body, req.user.id, getRoleName(req.user));
    return successResponse(res, 'Thêm dịch vụ/linh kiện vào đơn hàng thành công', order);
  } catch (err) { next(err); }
};

// =============================================
// ADMIN + TECHNICIAN: XÓA DỊCH VỤ KHỎI ĐƠN
// =============================================
const removeOrderService = async (req, res, next) => {
  try {
    const order = await orderSvc.removeOrderService(req.params.id, req.params.serviceId, req.user.id, getRoleName(req.user));
    return successResponse(res, 'Đã xóa dịch vụ khỏi đơn hàng', order);
  } catch (err) { next(err); }
};

// =============================================
// ADMIN + TECHNICIAN: XÓA LINH KIỆN KHỎI ĐƠN & HOÀN KHO
// =============================================
const removeOrderSparePart = async (req, res, next) => {
  try {
    const order = await orderSvc.removeOrderSparePart(req.params.id, req.params.partId, req.user.id, getRoleName(req.user));
    return successResponse(res, 'Đã xóa linh kiện và hoàn trả tồn kho', order);
  } catch (err) { next(err); }
};

// =============================================
// CUSTOMER / ADMIN: HỦY ĐƠN
// =============================================
const cancelOrder = async (req, res, next) => {
  try {
    const { reason } = req.body;
    const order = await orderSvc.cancelOrder(req.params.id, req.user, reason);
    return successResponse(res, 'Hủy đơn hàng thành công', order);
  } catch (err) { next(err); }
};

// =============================================
// ADMIN: GÁN KỸ THUẬT VIÊN
// POST /orders/:id/assign-technician
// =============================================
const assignTechnician = async (req, res, next) => {
  try {
    const { technician_id } = req.body;
    if (!technician_id) {
      return res.status(422).json({ status: 'error', message: 'technician_id là bắt buộc', data: null });
    }
    const order = await orderSvc.assignTechnician(req.params.id, technician_id, req.user.id);
    return successResponse(res, 'Phân công kỹ thuật viên thành công', order);
  } catch (err) { next(err); }
};

// =============================================
// TECHNICIAN: TIẾP NHẬN THIẾT BỊ
// POST /orders/:id/receive
// =============================================
const receiveDevice = async (req, res, next) => {
  try {
    const { note } = req.body;
    const order = await orderSvc.receiveDevice(req.params.id, req.user.id, note);
    return successResponse(res, 'Tiếp nhận thiết bị thành công, bắt đầu sửa chữa', order);
  } catch (err) { next(err); }
};

// =============================================
// ADMIN + TECHNICIAN: CẬP NHẬT CHI PHÍ & THỜI GIAN
// PATCH /orders/:id/cost
// =============================================
const updateCostAndTime = async (req, res, next) => {
  try {
    const order = await orderSvc.updateCostAndTime(req.params.id, req.body, req.user.id, getRoleName(req.user));
    return successResponse(res, 'Cập nhật chi phí & thời gian thành công', order);
  } catch (err) { next(err); }
};

// =============================================
// TECHNICIAN: XEM ĐƠN ĐƯỢC GIAO CHO MÌNH
// GET /orders/my-tasks
// =============================================
const getMyTasks = async (req, res, next) => {
  try {
    const userRole = req.user.role?.role_name || (req.user.role_id === 1 ? 'Admin' : 'Technician');
    const result = await orderSvc.getMyTasks(req.query, req.user.id, userRole);
    return res.status(200).json({
      status:     'success',
      message:    'Lấy danh sách công việc thành công',
      data:       result.orders,
      pagination: result.pagination,
    });
  } catch (err) { next(err); }
};

// =============================================
// CUSTOMER: LỊCH SỬ SỬA CHỮA
// GET /orders/history
// =============================================
const getOrderHistory = async (req, res, next) => {
  try {
    const result = await orderSvc.getOrderHistory(req.user.id, req.query);
    return res.status(200).json({
      status:     'success',
      message:    'Lấy lịch sử sửa chữa thành công',
      data:       result.orders,
      stats:      result.stats,
      pagination: result.pagination,
    });
  } catch (err) { next(err); }
};

// =============================================
// TECHNICIAN: ĐÁNH DẤU HOÀN THÀNH SỬA CHỮA (NGUYÊN TỬ)
// POST /orders/:id/complete
// =============================================
const completeOrder = async (req, res, next) => {
  try {
    const order = await orderSvc.completeOrder(req.params.id, req.body, req.user);
    return successResponse(res, 'Hoàn thành sửa chữa thành công', order);
  } catch (err) { next(err); }
};

// =============================================
// ADMIN + TECHNICIAN: BÀN GIAO THIẾT BỊ (NGUYÊN TỬ + ROW LOCK)
// POST /orders/:id/deliver
// =============================================
const deliverOrder = async (req, res, next) => {
  try {
    const order = await orderSvc.deliverOrder(req.params.id, req.body, req.user);
    return successResponse(res, 'Bàn giao thiết bị thành công', order);
  } catch (err) { next(err); }
};

// =============================================
// ALL/KTV/ADMIN: TRA CỨU LỊCH SỬ BẢO HÀNH THIẾT BỊ
// GET /orders/device-history
// =============================================
const getDeviceWarrantyHistory = async (req, res, next) => {
  try {
    const orders = await orderSvc.getDeviceWarrantyHistory(req.query);
    return successResponse(res, 'Tra cứu lịch sử bảo hành thiết bị thành công', orders);
  } catch (err) { next(err); }
};

// =============================================
// TECHNICIAN: HIỆU SUẤT & THU NHẬP CỦA TÔI
// GET /orders/my-performance
// =============================================
const getTechnicianPerformance = async (req, res, next) => {
  try {
    const result = await orderSvc.getTechnicianPerformance(req.user.id);
    return successResponse(res, 'Lấy báo cáo hiệu suất kỹ thuật viên thành công', result);
  } catch (err) { next(err); }
};

// =============================================
// PUBLIC: ĐẶT LỊCH SỬA CHỮA (KHÁCH VÃNG LAI)
// POST /orders/public-booking
// =============================================
const publicBooking = async (req, res, next) => {
  try {
    const result = await orderSvc.publicBooking(req.body);
    return createdResponse(res, 'Đặt lịch sửa chữa thành công! Chúng tôi sẽ liên hệ xác nhận sớm nhất.', result);
  } catch (err) { next(err); }
};

// =============================================
// PUBLIC: TRA CỨU TIẾN ĐỘ ĐƠN HÀNG
// GET /orders/public-track?code=... hoặc ?phone=...
// =============================================
const publicTrack = async (req, res, next) => {
  try {
    const orders = await orderSvc.publicTrack(req.query);
    return successResponse(res, 'Tra cứu tiến độ sửa chữa thành công', orders);
  } catch (err) { next(err); }
};

// =============================================
// ADMIN: LẤY ĐỀ XUẤT PHÂN BỔ AI CHO ĐƠN HÀNG
// GET /orders/:id/ai-dispatch
// =============================================
const getAiDispatchRecommendation = async (req, res, next) => {
  try {
    const recommendation = await orderSvc.getAiDispatchRecommendation(req.params.id);
    return successResponse(res, 'Lấy đề xuất phân bổ AI thành công', recommendation);
  } catch (err) { next(err); }
};

// =============================================
// ADMIN: XÁC NHẬN PHÂN BỔ ĐƠN HÀNG QUA AI
// POST /orders/:id/ai-dispatch
// =============================================
const aiDispatchOrder = async (req, res, next) => {
  try {
    const { technician_id } = req.body;
    const result = await orderSvc.aiDispatchOrder(req.params.id, req.user.id, technician_id ? Number(technician_id) : null);
    return successResponse(res, 'Phân bổ kỹ thuật viên tự động thành công!', result);
  } catch (err) { next(err); }
};

// =============================================
// CUSTOMER + ADMIN: XÁC NHẬN / TỪ CHỐI BÁO GIÁ (PB13)
// POST /orders/:id/confirm-quote
// =============================================
const confirmQuote = async (req, res, next) => {
  try {
    const { RepairOrder, OrderStatusHistory } = require('../models');
    const notifService = require('../services/notification.service');

    const order = await RepairOrder.findByPk(req.params.id);
    if (!order) {
      const err = new Error('Không tìm thấy đơn sửa chữa');
      err.statusCode = 404;
      throw err;
    }

    if (getRoleName(req.user) === 'Customer' && Number(order.customer_id) !== Number(req.user.id)) {
      const err = new Error('Bạn không có quyền thao tác trên đơn hàng này');
      err.statusCode = 403;
      throw err;
    }

    const decision = String(req.body?.decision || 'approved').toLowerCase();
    const customerNote = String(req.body?.note || '').trim();
    const isApproved = decision !== 'rejected';
    const costText = `${Number(order.total_cost || 0).toLocaleString('vi-VN')}đ`;

    const historyNote = isApproved
      ? `[Xác nhận báo giá] Khách hàng ĐỒNG Ý báo giá (${costText})${customerNote ? ` — Ghi chú: ${customerNote}` : ''}`
      : `[Xác nhận báo giá] Khách hàng TỪ CHỐI báo giá (${costText})${customerNote ? ` — Lý do: ${customerNote}` : ''}`;

    const entry = await OrderStatusHistory.create({
      order_id: order.id,
      status_id: order.status_id,
      updated_by: req.user.id,
      note: historyNote,
    });

    const notifTitle = isApproved
      ? `Khách hàng đồng ý báo giá đơn #${order.order_code}`
      : `Khách hàng từ chối báo giá đơn #${order.order_code}`;
    const notifMsg = historyNote;

    if (order.technician_id) {
      await notifService.createNotification({
        userId: order.technician_id,
        role: 'technician',
        title: notifTitle,
        message: notifMsg,
        type: 'status_changed',
        orderId: order.id,
        link: '/tech/tasks',
      }).catch(() => {});
    }

    await notifService.createNotification({
      userId: null,
      role: 'admin',
      title: notifTitle,
      message: notifMsg,
      type: 'status_changed',
      orderId: order.id,
      link: '/admin/orders',
    }).catch(() => {});

    return successResponse(
      res,
      isApproved ? 'Đã xác nhận đồng ý báo giá thành công' : 'Đã gửi phản hồi từ chối báo giá',
      { order_id: order.id, order_code: order.order_code, decision: isApproved ? 'approved' : 'rejected', history: entry }
    );
  } catch (err) {
    next(err);
  }
};

module.exports = {
  createOrder, getOrders, getOrderById, updateOrderStatus,
  addOrderItems, removeOrderService, removeOrderSparePart, cancelOrder,
  assignTechnician, receiveDevice, updateCostAndTime,
  getMyTasks, getOrderHistory, completeOrder, deliverOrder,
  getDeviceWarrantyHistory, getTechnicianPerformance,
  publicBooking, publicTrack,
  getAiDispatchRecommendation, aiDispatchOrder, confirmQuote,
};


