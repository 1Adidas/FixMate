'use strict';

/**
 * ============================================================
 * ORDER ROUTES - /api/orders
 * ============================================================
 * Phân quyền:
 *   Admin:      Xem tất cả, gán KTV, cập nhật trạng thái, bàn giao
 *   Technician: Xem đơn mình, tiếp nhận, sửa chi phí, hoàn thành
 *   Customer:   Tạo đơn, xem đơn mình, xem lịch sử, hủy đơn
 */

const router    = require('express').Router();
const orderCtrl = require('../controllers/order.controller');
const uploadCtrl = require('../controllers/upload.controller');
const upload    = require('../middlewares/upload.middleware');
const { verifyToken, checkRole } = require('../middlewares/auth.middleware');
const { validate } = require('../middlewares/validate.middleware');
const { publicBookingLimiter, publicTrackLimiter } = require('../middlewares/rateLimit.middleware');
const {
  createOrderSchema, updateOrderStatusSchema,
  addOrderItemsSchema, orderFilterSchema,
  publicBookingSchema, deliverOrderSchema,
  updateOrderCostSchema,
} = require('../validators/order.validator');

// -----------------------------------------------------------
// PUBLIC ROUTES: Không yêu cầu token đăng nhập
// -----------------------------------------------------------
// Khách đặt lịch dịch vụ từ Landing Page (với validate số điện thoại & chống thông tin rác nghiêm ngặt)
router.post('/public-booking', publicBookingLimiter, validate(publicBookingSchema), orderCtrl.publicBooking);

// Khách tra cứu tiến độ sửa chữa bằng Mã đơn hoặc Số điện thoại
router.get('/public-track', publicTrackLimiter, orderCtrl.publicTrack);

// Tất cả order routes bên dưới yêu cầu đăng nhập
router.use(verifyToken);

// -----------------------------------------------------------
// CUSTOMER: Lịch sử sửa chữa (phải khai báo TRƯỚC /:id)
// GET /api/orders/history
// -----------------------------------------------------------
router.get('/history',
  checkRole(['Customer']),
  orderCtrl.getOrderHistory
);

// -----------------------------------------------------------
// TECHNICIAN: Công việc được giao (phải khai báo TRƯỚC /:id)
// GET /api/orders/my-tasks
// -----------------------------------------------------------
router.get('/my-tasks',
  checkRole(['Admin', 'Technician']),
  orderCtrl.getMyTasks
);

// -----------------------------------------------------------
// TECHNICIAN + ADMIN: Tra cứu lịch sử & bảo hành theo Serial / IMEI / Phone
// GET /api/orders/device-warranty-history?keyword=...
// -----------------------------------------------------------
router.get('/device-warranty-history',
  checkRole(['Admin', 'Technician']),
  orderCtrl.getDeviceWarrantyHistory
);

// -----------------------------------------------------------
// TECHNICIAN: Hiệu suất & thống kê thu nhập cá nhân KTV
// GET /api/orders/my-performance
// -----------------------------------------------------------
router.get('/my-performance',
  checkRole(['Admin', 'Technician']),
  orderCtrl.getTechnicianPerformance
);

// -----------------------------------------------------------
// CUSTOMER + ADMIN + TECHNICIAN: Tạo đơn sửa chữa
// POST /api/orders
// -----------------------------------------------------------
router.post('/',
  checkRole(['Customer', 'Admin', 'Technician']),
  validate(createOrderSchema),
  orderCtrl.createOrder
);

// -----------------------------------------------------------
// ALL (RBAC filtered): Danh sách đơn hàng
// GET /api/orders?status_id=&keyword=&from_date=&to_date=
// -----------------------------------------------------------
router.get('/',
  validate(orderFilterSchema, 'query'),
  orderCtrl.getOrders
);

// -----------------------------------------------------------
// ADMIN: Đề xuất và phân bổ KTV tự động bằng AI
// GET & POST /api/orders/:id/ai-dispatch
// -----------------------------------------------------------
router.get('/:id/ai-dispatch',
  checkRole(['Admin']),
  orderCtrl.getAiDispatchRecommendation
);

router.post('/:id/ai-dispatch',
  checkRole(['Admin']),
  orderCtrl.aiDispatchOrder
);

// -----------------------------------------------------------
// CUSTOMER + ADMIN: Xác nhận / từ chối báo giá sửa chữa (PB13)
// POST /api/orders/:id/confirm-quote
// -----------------------------------------------------------
router.post('/:id/confirm-quote',
  checkRole(['Customer', 'Admin']),
  orderCtrl.confirmQuote
);

// -----------------------------------------------------------
// ALL (RBAC): Chi tiết đơn hàng
// GET /api/orders/:id
// -----------------------------------------------------------
router.get('/:id', orderCtrl.getOrderById);

// -----------------------------------------------------------
// ADMIN: Gán kỹ thuật viên vào đơn (Thủ công)
// POST /api/orders/:id/assign-technician
// Body: { technician_id: number }
// -----------------------------------------------------------
router.post('/:id/assign-technician',
  checkRole(['Admin']),
  orderCtrl.assignTechnician
);

// -----------------------------------------------------------
// ADMIN + TECHNICIAN: Cập nhật trạng thái đơn
// PUT /api/orders/:id/status
// Body: { status_id, note, technician_id? }
// -----------------------------------------------------------
router.put('/:id/status',
  checkRole(['Admin', 'Technician']),
  validate(updateOrderStatusSchema),
  orderCtrl.updateOrderStatus
);

// -----------------------------------------------------------
// TECHNICIAN: Tiếp nhận thiết bị → chuyển sang "Đang sửa chữa"
// POST /api/orders/:id/receive
// Body: { note? }
// -----------------------------------------------------------
router.post('/:id/receive',
  checkRole(['Admin', 'Technician']),
  orderCtrl.receiveDevice
);

// -----------------------------------------------------------
// TECHNICIAN + ADMIN: Cập nhật chi phí & thời gian dự kiến
// PATCH /api/orders/:id/cost
// Body: { total_cost?, expected_completion?, note? }
// -----------------------------------------------------------
router.patch('/:id/cost',
  checkRole(['Admin', 'Technician']),
  validate(updateOrderCostSchema),
  orderCtrl.updateCostAndTime
);

// -----------------------------------------------------------
// ADMIN + TECHNICIAN: Thêm dịch vụ/linh kiện vào đơn
// POST /api/orders/:id/items
// Body: { services: [{service_id}], spare_parts: [{spare_part_id, quantity}] }
// -----------------------------------------------------------
router.post('/:id/items',
  checkRole(['Admin', 'Technician']),
  validate(addOrderItemsSchema),
  orderCtrl.addOrderItems
);

// -----------------------------------------------------------
// ADMIN + TECHNICIAN: Xóa dịch vụ khỏi đơn
// DELETE /api/orders/:id/services/:serviceId
// -----------------------------------------------------------
router.delete('/:id/services/:serviceId',
  checkRole(['Admin', 'Technician']),
  orderCtrl.removeOrderService
);

// -----------------------------------------------------------
// ADMIN + TECHNICIAN: Xóa linh kiện khỏi đơn & hoàn tồn kho
// DELETE /api/orders/:id/spare-parts/:partId
// -----------------------------------------------------------
router.delete('/:id/spare-parts/:partId',
  checkRole(['Admin', 'Technician']),
  orderCtrl.removeOrderSparePart
);

// -----------------------------------------------------------
// TECHNICIAN: Đánh dấu hoàn thành sửa chữa
// POST /api/orders/:id/complete
// Body: { note?, total_cost? }
// -----------------------------------------------------------
router.post('/:id/complete',
  checkRole(['Admin', 'Technician']),
  validate(updateOrderCostSchema),
  orderCtrl.completeOrder
);

// -----------------------------------------------------------
// ADMIN + TECHNICIAN: Bàn giao thiết bị cho khách hàng
// POST /api/orders/:id/deliver
// Body: { note? }
// -----------------------------------------------------------
router.post('/:id/deliver',
  checkRole(['Admin', 'Technician']),
  validate(deliverOrderSchema),
  orderCtrl.deliverOrder
);

// -----------------------------------------------------------
// CUSTOMER + ADMIN: Hủy đơn
// POST /api/orders/:id/cancel
// Body: { reason? }
// -----------------------------------------------------------
router.post('/:id/cancel',
  checkRole(['Customer', 'Admin']),
  orderCtrl.cancelOrder
);

// -----------------------------------------------------------
// TỆP ĐÍNH KÈM ĐƠN HÀNG (Ảnh trước/sau, Biên bản, Hóa đơn)
// -----------------------------------------------------------
router.post('/:id/attachments',
  checkRole(['Admin', 'Technician', 'Customer']),
  upload.single('file'),
  uploadCtrl.addOrderAttachment
);

router.get('/:id/attachments',
  uploadCtrl.getOrderAttachments
);

router.delete('/:id/attachments/:attachmentId',
  checkRole(['Admin', 'Technician']),
  uploadCtrl.deleteOrderAttachment
);

module.exports = router;

