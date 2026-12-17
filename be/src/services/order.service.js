'use strict';

const crypto = require('crypto');
const { Op, literal } = require('sequelize');
const { sequelize }   = require('../config/database');
const {
  RepairOrder, OrderStatus, OrderStatusHistory,
  OrderService, OrderSparePart,
  User, CustomerDevice, DeviceBrand, DeviceCategory,
  Service, SparePart, Review, OrderAttachment,
} = require('../models');
const { getPagination, buildPaginationMeta } = require('../utils/pagination');
const { generateOrderCode } = require('../utils/orderCode');
const notifService = require('./notification.service');
const { validateVietnamesePhone } = require('../utils/phoneValidator');
const { validateCustomerName, validateDeviceModel, validateIssueDescription, isSameDevice } = require('../utils/antiJunkValidator');

// ======================================================
// INCLUDE HELPERS (khớp với tên field DB thực tế)
// ======================================================
const ORDER_INCLUDES = [
  {
    model: User, as: 'customer',
    attributes: ['id', 'full_name', 'email', 'phone', 'address'],
  },
  {
    model: User, as: 'technician',
    attributes: ['id', 'full_name', 'email', 'phone'],
  },
  {
    model: CustomerDevice, as: 'device',
    include: [
      { model: DeviceCategory, as: 'category', attributes: ['id', 'category_name'] },
      { model: DeviceBrand,    as: 'brand',    attributes: ['id', 'brand_name'] },
    ],
  },
  {
    model: OrderStatus, as: 'status',
    attributes: ['id', 'status_name'],
  },
];

const ORDER_DETAIL_INCLUDES = [
  ...ORDER_INCLUDES,
  {
    model: OrderService, as: 'orderServices',
    include: [{ model: Service, as: 'service', attributes: ['id', 'service_name', 'base_price'] }],
  },
  {
    model: OrderSparePart, as: 'orderSpareParts',
    include: [{ model: SparePart, as: 'sparePart', attributes: ['id', 'part_name', 'unit_price'] }],
  },
  {
    model: OrderStatusHistory, as: 'statusHistory',
    include: [
      { model: OrderStatus, as: 'status', attributes: ['id', 'status_name'] },
      { model: User, as: 'updatedBy', attributes: ['id', 'full_name', 'phone'] },
    ],
  },
  { model: Review, as: 'review' },
  {
    model: OrderAttachment, as: 'attachments',
    include: [{ model: User, as: 'uploader', attributes: ['id', 'full_name'] }],
  },
];

// ======================================================
// THUẬT TOÁN AI SMART DISPATCH: TÌM KTV PHÙ HỢP NHẤT
// ======================================================
const findBestTechnicianCandidate = async ({
  brandName = '',
  categoryName = '',
  modelName = '',
  issueDescription = '',
}) => {
  const brand = (brandName || '').toLowerCase();
  const category = (categoryName || '').toLowerCase();
  const model = (modelName || '').toLowerCase();
  const issue = (issueDescription || '').toLowerCase();

  const technicians = await User.findAll({
    where: { role_id: 2, is_active: true },
    attributes: ['id', 'full_name', 'email', 'phone'],
    order: [['id', 'ASC']],
  });

  if (!technicians || technicians.length === 0) {
    return null;
  }

  const isApple = brand.includes('apple') || model.includes('iphone') || model.includes('ipad') || model.includes('macbook') || model.includes('apple watch') || model.includes('airpods');
  const isAndroid = brand.includes('samsung') || brand.includes('xiaomi') || brand.includes('oppo') || brand.includes('vivo') || brand.includes('realme') || model.includes('galaxy') || model.includes('redmi');
  const isLaptopOrPC = category.includes('laptop') || category.includes('pc') || category.includes('máy tính') || brand.includes('dell') || brand.includes('hp') || brand.includes('lenovo') || brand.includes('asus') || brand.includes('acer') || brand.includes('msi') || model.includes('laptop') || model.includes('thinkpad');
  const isScreenGlass = issue.includes('ép kính') || issue.includes('vỡ kính') || issue.includes('màn hình') || issue.includes('cảm ứng') || issue.includes('oled') || issue.includes('amoled') || issue.includes('sọc màn') || issue.includes('vỡ màn');

  const candidates = [];
  for (const tech of technicians) {
    const activeTasksCount = await RepairOrder.count({
      where: {
        technician_id: tech.id,
        status_id: { [Op.in]: [2, 3, 4, 5] },
      },
    });

    let specialtyTitle = 'Kỹ thuật viên đa năng';
    let skillScore = 75; // Điểm nền tảng
    const techName = (tech.full_name || '').toLowerCase();
    const techEmail = (tech.email || '').toLowerCase();

    if (techEmail.includes('kythuat1') || techName.includes('apple') || tech.id === 6 || tech.id === 2) {
      specialtyTitle = 'Chuyên viên Apple (iPhone, iPad, MacBook)';
      if (isApple) skillScore = 98;
    } else if (techEmail.includes('kythuat2') || techName.includes('android') || tech.id === 3) {
      specialtyTitle = 'Chuyên viên Android (Samsung, Xiaomi, Oppo)';
      if (isAndroid) skillScore = 98;
    } else if (techEmail.includes('kythuat3') || techName.includes('nam') || tech.id === 21 || tech.id === 4) {
      specialtyTitle = 'Chuyên viên Laptop & PC (Mainboard, Phần cứng)';
      if (isLaptopOrPC) skillScore = 98;
    } else if (techEmail.includes('kythuat4') || techName.includes('tuấn') || tech.id === 22 || tech.id === 5) {
      specialtyTitle = 'Chuyên viên Màn hình & Ép kính chân không';
      if (isScreenGlass) skillScore = 98;
    }

    // Điểm phạt tải việc: Mỗi ca đang phụ trách trừ 6 điểm
    const workloadPenalty = activeTasksCount * 6;
    const finalScore = Math.max(30, Math.min(100, skillScore - workloadPenalty));

    candidates.push({
      id: tech.id,
      full_name: tech.full_name,
      email: tech.email,
      phone: tech.phone,
      specialty: specialtyTitle,
      active_tasks: activeTasksCount,
      skill_match_score: skillScore,
      final_score: finalScore,
    });
  }

  candidates.sort((a, b) => b.final_score - a.final_score);
  const bestCandidate = candidates[0];

  return {
    bestCandidate,
    allCandidates: candidates,
    reason: `Hệ thống tự động phân công kỹ thuật viên ${bestCandidate.full_name} (${bestCandidate.specialty}) vì độ phù hợp chuyên môn đạt ${bestCandidate.skill_match_score}% và khối lượng công việc hiện chỉ có ${bestCandidate.active_tasks} ca đang xử lý.`,
  };
};

// ======================================================
// HELPERS: BẢO MẬT & ẨN THÔNG TIN NHẠY CẢM CHO CÔNG KHAI / KHÁCH HÀNG
// ======================================================
const getRoleName = (user) => {
  if (!user) return null;
  if (typeof user.role === 'string') return user.role;
  if (user.role?.role_name) return user.role.role_name;
  if (user.role_id === 1) return 'Admin';
  if (user.role_id === 2) return 'Technician';
  if (user.role_id === 3) return 'Customer';
  return null;
};

const maskPhone = (phone) => {
  if (!phone) return null;
  const digits = String(phone).replace(/\s+/g, '');
  if (digits.length < 7) return '***';
  return `${digits.slice(0, 3)}****${digits.slice(-3)}`;
};

const sanitizePublicOrder = (order) => {
  const plain = order && typeof order.toJSON === 'function' ? order.toJSON() : { ...order };
  const hasPasscode = Boolean(plain.passcode);

  // Loại bỏ tuyệt đối thông tin nhạy cảm & nội bộ khỏi endpoint công khai
  delete plain.passcode;
  delete plain.internal_tech_notes;
  delete plain.vat_tax_code;
  delete plain.vat_company_name;
  delete plain.vat_company_address;
  plain.has_passcode = hasPasscode;

  if (plain.customer) {
    plain.customer = {
      id:        plain.customer.id,
      full_name: plain.customer.full_name,
      phone:     maskPhone(plain.customer.phone),
    };
  }
  if (plain.technician) {
    plain.technician = {
      id:        plain.technician.id,
      full_name: plain.technician.full_name,
      phone:     plain.technician.phone,
    };
  }
  if (Array.isArray(plain.statusHistory)) {
    plain.statusHistory = plain.statusHistory.map((h) => ({
      id:         h.id,
      order_id:   h.order_id,
      status_id:  h.status_id,
      status:     h.status,
      note:       h.note,
      created_at: h.created_at,
      updatedBy:  h.updatedBy ? { id: h.updatedBy.id, full_name: h.updatedBy.full_name } : null,
    }));
  }
  return plain;
};

const sanitizeCustomerOrder = (order) => {
  const plain = order && typeof order.toJSON === 'function' ? order.toJSON() : { ...order };
  delete plain.internal_tech_notes;
  return plain;
};

// ======================================================
// TẠO ĐƠN SỬA CHỮA (Tự động gán KTV phù hợp nếu chưa có)
// ======================================================
const createOrder = async (customerId, data, currentUser = null) => {
  const { device_id, issue_description, appointment_date, priority, customer_note, estimated_cost } = data;
  const callerRole = getRoleName(currentUser);
  const isCustomerCaller = callerRole === 'Customer';

  // TC-27: Chặn IDOR — Khách hàng không được phép tạo đơn đứng tên khách hàng khác
  if (isCustomerCaller && data.customer_id !== undefined && data.customer_id !== null && Number(data.customer_id) !== Number(customerId)) {
    const err = new Error('Bạn không có quyền tạo đơn sửa chữa cho khách hàng khác');
    err.statusCode = 403;
    throw err;
  }

  // Kiểm tra mô tả lỗi hợp lệ
  if (issue_description && issue_description.trim()) {
    const issueVal = validateIssueDescription(issue_description);
    if (!issueVal.isValid) {
      const err = new Error(issueVal.message);
      err.statusCode = 400;
      throw err;
    }
  }

  // Kiểm tra tên model thiết bị hợp lệ nếu có tạo mới
  if (data.model_name && data.model_name.trim()) {
    const devVal = validateDeviceModel(data.model_name);
    if (!devVal.isValid) {
      const err = new Error(devVal.message);
      err.statusCode = 400;
      throw err;
    }
  }

  const finalCustomerId = isCustomerCaller
    ? Number(customerId)
    : (data.customer_id ? Number(data.customer_id) : Number(customerId));

  let finalDeviceId = data.device_id ? Number(data.device_id) : null;
  if (!finalDeviceId) {
    if (data.model_name) {
      const newDevice = await CustomerDevice.create({
        user_id: finalCustomerId,
        category_id: data.category_id ? Number(data.category_id) : 1,
        brand_id: data.brand_id ? Number(data.brand_id) : 1,
        model_name: data.model_name,
        serial_number: data.serial_number || 'Chưa rõ',
        imei: data.imei || null,
        color: data.device_color || null,
        storage_capacity: data.device_capacity || null,
      });
      finalDeviceId = newDevice.id;
    } else {
      const existingDev = await CustomerDevice.findOne({ where: { user_id: finalCustomerId } });
      if (existingDev) {
        finalDeviceId = existingDev.id;
      } else {
        const err = new Error('Vui lòng cung cấp thông tin thiết bị (tên model, hãng, số serial)');
        err.statusCode = 400;
        throw err;
      }
    }
  } else {
    const device = await CustomerDevice.findByPk(finalDeviceId);
    if (!device) {
      const err = new Error('Thiết bị không tồn tại');
      err.statusCode = 400;
      throw err;
    }
    // Chặn IDOR theo device_id: khách hàng chỉ được dùng thiết bị thuộc sở hữu của mình
    if (isCustomerCaller && Number(device.user_id) !== Number(customerId)) {
      const err = new Error('Bạn không có quyền tạo đơn cho thiết bị của khách hàng khác');
      err.statusCode = 403;
      throw err;
    }
  }

  // Kiểm tra thiết bị đã có đơn sửa chữa đang hoạt động (chưa hoàn thành / chưa hủy) hay chưa
  const existingActiveOrder = await RepairOrder.findOne({
    where: {
      device_id: finalDeviceId,
      status_id: { [Op.notIn]: [7, 8] },
    },
    include: [
      { model: OrderStatus, as: 'status' },
      { model: CustomerDevice, as: 'device' },
    ],
    order: [['id', 'DESC']],
  });

  if (existingActiveOrder) {
    const devName = existingActiveOrder.device?.model_name || data.model_name || 'Thiết bị này';
    const err = new Error(
      `Thiết bị "${devName}" đang có đơn sửa chữa #${existingActiveOrder.order_code} (Trạng thái: ${existingActiveOrder.status?.status_name || 'Đang xử lý'}). Vui lòng không tạo thêm đơn trùng lặp!`
    );
    err.statusCode = 409;
    throw err;
  }

  // Lấy thông tin thiết bị để AI tự động phân công kỹ thuật viên
  const targetDevice = await CustomerDevice.findByPk(finalDeviceId, {
    include: [
      { model: DeviceCategory, as: 'category' },
      { model: DeviceBrand,    as: 'brand' },
    ],
  });

  const brandName = targetDevice?.brand?.brand_name || '';
  const categoryName = targetDevice?.category?.category_name || '';
  const modelName = targetDevice?.model_name || data.model_name || 'Thiết bị';

  let assignedTechId = (!isCustomerCaller && data.technician_id) ? Number(data.technician_id) : null;
  let autoAssignResult = null;

  if (!assignedTechId) {
    autoAssignResult = await findBestTechnicianCandidate({
      brandName,
      categoryName,
      modelName,
      issueDescription: issue_description || '',
    });
    if (autoAssignResult?.bestCandidate) {
      assignedTechId = autoAssignResult.bestCandidate.id;
    }
  }

  // Lấy trạng thái đầu tiên: Nếu đã có KTV phân công thì chuyển sang 2 (Đã tiếp nhận), nếu chưa thì 1 (Chờ xác nhận)
  const pendingStatus = await OrderStatus.findOne({ where: { id: 1 } });
  const finalStatusId = assignedTechId ? 2 : (pendingStatus ? pendingStatus.id : 1);

  const order_code = generateOrderCode();

  const transaction = await sequelize.transaction();
  try {
    const initialCondition = typeof data.initial_condition_checklist === 'object'
      ? JSON.stringify(data.initial_condition_checklist)
      : (data.initial_condition_checklist || null);

    const safeDeposit = isCustomerCaller ? 0 : (Number(data.deposit_amount) || 0);
    const safePaymentStatus = isCustomerCaller
      ? 'unpaid'
      : (data.payment_status || (safeDeposit > 0 ? 'partially_paid' : 'unpaid'));
    const safeInternalNote = isCustomerCaller
      ? [
          customer_note ? `[Ghi chú khách hàng] ${customer_note}` : null,
          autoAssignResult ? `[AI Tự Động Phân KTV] ${autoAssignResult.bestCandidate.full_name} (${autoAssignResult.bestCandidate.specialty})` : null,
        ].filter(Boolean).join(' | ') || null
      : [
          data.internal_tech_notes,
          autoAssignResult ? `[AI Tự Động Phân KTV] ${autoAssignResult.bestCandidate.full_name} (${autoAssignResult.bestCandidate.specialty})` : null,
        ].filter(Boolean).join(' | ') || null;

    const order = await RepairOrder.create({
      order_code,
      customer_id:                 finalCustomerId,
      technician_id:               assignedTechId,
      device_id:                   finalDeviceId,
      status_id:                   finalStatusId,
      issue_description,
      total_cost:                  isCustomerCaller ? (estimated_cost || 0) : (data.total_cost || estimated_cost || 0),
      expected_completion:         appointment_date || null,
      passcode:                    data.passcode || null,
      initial_condition_checklist: initialCondition,
      deposit_amount:              safeDeposit,
      payment_method:              data.payment_method || 'cash',
      payment_status:              safePaymentStatus,
      customer_sim_card:           data.customer_sim_card ? true : false,
      customer_memory_card:        data.customer_memory_card ? true : false,
      internal_tech_notes:         safeInternalNote,
      warranty_period_months:      isCustomerCaller ? 6 : (data.warranty_period_months ?? 6),
      warranty_expiry_date:        isCustomerCaller ? null : (data.warranty_expiry_date || null),
      imei:                        data.imei || null,
      device_color:                data.device_color || null,
      device_capacity:             data.device_capacity || null,
      battery_health:              data.battery_health || null,
      power_status:                data.power_status || 'on',
      included_accessories:        data.included_accessories || null,
      customer_backup_consent:     data.customer_backup_consent !== undefined ? Boolean(data.customer_backup_consent) : true,
      is_urgent:                   Boolean(data.is_urgent),
      technician_diagnosis:        isCustomerCaller ? null : (data.technician_diagnosis || null),
      repair_method:               isCustomerCaller ? null : (data.repair_method || null),
      estimated_duration_minutes:  data.estimated_duration_minutes || 60,
      labor_cost:                  isCustomerCaller ? 0 : (data.labor_cost || 0),
      parts_cost:                  isCustomerCaller ? 0 : (data.parts_cost || 0),
      discount_amount:             isCustomerCaller ? 0 : (data.discount_amount || 0),
      vat_tax_percent:             isCustomerCaller ? 0 : (data.vat_tax_percent || 0),
      vat_company_name:            data.vat_company_name || null,
      vat_tax_code:                data.vat_tax_code || null,
      vat_company_address:         data.vat_company_address || null,
      warranty_seal_code:          isCustomerCaller ? null : (data.warranty_seal_code || null),
      handover_receiver_name:      isCustomerCaller ? null : (data.handover_receiver_name || null),
      handover_datetime:           isCustomerCaller ? null : (data.handover_datetime || null),
      after_repair_advice:         isCustomerCaller ? null : (data.after_repair_advice || null),
    }, { transaction });

    // Ghi lịch sử trạng thái ban đầu
    await OrderStatusHistory.create({
      order_id:   order.id,
      status_id:  1,
      updated_by: customerId,
      note:       finalCustomerId !== customerId ? 'Tiếp nhận máy sửa chữa tại quầy' : 'Khách hàng tạo đơn đặt lịch sửa chữa',
    }, { transaction });

    // Nếu đã tự động gán KTV, ghi tiếp bước lịch sử đã phân công
    if (assignedTechId) {
      const techNote = autoAssignResult
        ? `Hệ thống tự động phân công kỹ thuật viên: ${autoAssignResult.bestCandidate.full_name} (${autoAssignResult.bestCandidate.specialty})`
        : 'Đã phân công kỹ thuật viên xử lý';

      await OrderStatusHistory.create({
        order_id:   order.id,
        status_id:  2,
        updated_by: customerId,
        note:       techNote,
      }, { transaction });
    }

    await transaction.commit();
    const createdOrder = await getOrderById(order.id);

    // Phát thông báo realtime tới Admin, KTV và Khách hàng
    try {
      const customerName = createdOrder?.customer?.full_name || 'Khách hàng';
      const devName = createdOrder?.device?.model_name || modelName || 'Thiết bị';

      await notifService.createNotification({
        role: 'admin',
        title: `Đơn sửa chữa mới #${order_code}${assignedTechId ? ' (Đã tự động phân KTV)' : ''}`,
        message: `Khách hàng ${customerName} vừa tạo yêu cầu sửa máy ${devName}${autoAssignResult ? ` - Phân công KTV ${autoAssignResult.bestCandidate.full_name}` : ''}`,
        type: 'order_created',
        orderId: order.id,
        link: '/admin/orders',
      });

      if (assignedTechId) {
        await notifService.createNotification({
          userId: assignedTechId,
          role: 'technician',
          title: `Có đơn sửa chữa mới được phân công #${order_code}`,
          message: `Hệ thống đã tự động phân công bạn phụ trách đơn sửa thiết bị ${devName} của khách ${customerName}`,
          type: 'order_assigned',
          orderId: order.id,
          link: '/tech/tasks',
        });

        await notifService.createNotification({
          userId: finalCustomerId,
          role: 'customer',
          title: `Đơn sửa chữa #${order_code} đã có kỹ thuật viên tiếp nhận`,
          message: autoAssignResult
            ? `Kỹ thuật viên ${autoAssignResult.bestCandidate.full_name} (${autoAssignResult.bestCandidate.specialty}) đã được tự động phân công tiếp nhận thiết bị của bạn.`
            : 'Đơn của bạn đã được phân công kỹ thuật viên xử lý.',
          type: 'order_assigned',
          orderId: order.id,
          link: '/customer/orders',
        });
      } else {
        await notifService.createNotification({
          role: 'technician',
          title: `Có đơn sửa chữa mới #${order_code}`,
          message: `Thiết bị ${devName} cần tiếp nhận kiểm tra`,
          type: 'order_created',
          orderId: order.id,
          link: '/tech/tasks',
        });
      }
    } catch (notifErr) {
      console.warn('⚠️ Lỗi phát thông báo tạo đơn:', notifErr.message);
    }

    if (createdOrder) {
      const orderJson = createdOrder.toJSON ? createdOrder.toJSON() : { ...createdOrder };
      if (orderJson.technician && autoAssignResult?.bestCandidate?.specialty) {
        orderJson.technician.specialty = autoAssignResult.bestCandidate.specialty;
      }
      if (autoAssignResult?.bestCandidate) {
        orderJson.assigned_technician = autoAssignResult.bestCandidate;
      }
      return isCustomerCaller ? sanitizeCustomerOrder(orderJson) : orderJson;
    }

    return isCustomerCaller ? sanitizeCustomerOrder(createdOrder) : createdOrder;
  } catch (err) {
    await transaction.rollback();
    throw err;
  }
};

// ======================================================
// LẤY DANH SÁCH ĐƠN HÀNG
// ======================================================
const getOrders = async (query, currentUser) => {
  const { page, limit, offset } = getPagination(query);
  const {
    status_id, customer_id, technician_id,
    from_date, to_date, keyword,
    sort_by = 'created_at', sort_order = 'DESC',
  } = query;

  const where = {};

  // RBAC: Customer chỉ thấy đơn của mình
  const roleName = currentUser.role ? currentUser.role.role_name : null;
  if (roleName === 'Customer') {
    where.customer_id = currentUser.id;
  } else {
    if (customer_id)   where.customer_id   = customer_id;
    if (technician_id) where.technician_id = technician_id;
  }

  if (status_id) where.status_id = status_id;

  if (from_date || to_date) {
    where.created_at = {};
    if (from_date) where.created_at[Op.gte] = new Date(from_date);
    if (to_date)   where.created_at[Op.lte] = new Date(new Date(to_date).setHours(23, 59, 59, 999));
  }

  if (keyword) {
    where[Op.or] = [
      { order_code:        { [Op.like]: `%${keyword}%` } },
      { issue_description: { [Op.like]: `%${keyword}%` } },
    ];
  }

  const { count, rows } = await RepairOrder.findAndCountAll({
    where,
    limit,
    offset,
    include: ORDER_INCLUDES,
    order: [[sort_by, sort_order.toUpperCase()]],
    distinct: true,
  });

  return {
    orders:     roleName === 'Customer' ? rows.map(sanitizeCustomerOrder) : rows,
    pagination: buildPaginationMeta(count, page, limit),
  };
};

// ======================================================
// XEM CHI TIẾT ĐƠN
// ======================================================
const getOrderById = async (id, currentUser = null) => {
  const order = await RepairOrder.findByPk(id, {
    include: ORDER_DETAIL_INCLUDES,
    order: [
      [{ model: OrderStatusHistory, as: 'statusHistory' }, 'created_at', 'ASC'],
    ],
  });

  if (!order) {
    const err = new Error('Không tìm thấy đơn sửa chữa');
    err.statusCode = 404;
    throw err;
  }

  if (currentUser) {
    const roleName = getRoleName(currentUser);
    if (roleName === 'Customer') {
      if (Number(order.customer_id) !== Number(currentUser.id)) {
        const err = new Error('Bạn không có quyền xem đơn hàng này');
        err.statusCode = 403;
        throw err;
      }
      return sanitizeCustomerOrder(order);
    }
  }

  return order;
};

const getOrderByCode = async (orderCode) => {
  return RepairOrder.findOne({
    where: { order_code: orderCode },
    include: ORDER_DETAIL_INCLUDES,
  });
};

// ======================================================
// HELPERS: TÍNH TIỀN (GIỮ GIẢM GIÁ + VAT), BẢO HÀNH & STATE MACHINE TRẠNG THÁI
// ======================================================
const calculateOrderTotal = (laborCost = 0, partsCost = 0, discountAmount = 0, vatTaxPercent = 0) => {
  const labor = Math.max(0, parseFloat(laborCost) || 0);
  const parts = Math.max(0, parseFloat(partsCost) || 0);
  const discount = Math.max(0, parseFloat(discountAmount) || 0);
  const vat = Math.max(0, parseFloat(vatTaxPercent) || 0);
  const taxable = Math.max(0, labor + parts - discount);
  return Number((taxable * (1 + vat / 100)).toFixed(2));
};

const computeWarrantyExpiryDate = (baseDate = new Date(), months = 6) => {
  const m = parseInt(months, 10);
  if (!Number.isFinite(m) || m <= 0) return null;
  const d = new Date(baseDate);
  if (Number.isNaN(d.getTime())) return null;
  const origDay = d.getDate();
  d.setMonth(d.getMonth() + m);
  // Xử lý tràn ngày cuối tháng (VD: 31/01 + 1 tháng -> 28/02)
  if (d.getDate() < origDay) {
    d.setDate(0);
  }
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
};

// TC-10: Bảng chuyển trạng thái hợp lệ (State Machine)
const ALLOWED_STATUS_TRANSITIONS = {
  1: [2, 8],          // Chờ xác nhận -> Đã tiếp nhận | Đã hủy
  2: [3, 4, 5, 6, 8], // Đã tiếp nhận -> Kiểm tra | Chờ LK | Đang sửa | Hoàn thành | Hủy
  3: [4, 5, 6, 8],    // Đang kiểm tra -> Chờ LK | Đang sửa | Hoàn thành | Hủy
  4: [3, 5, 8],       // Chờ linh kiện -> Kiểm tra | Đang sửa | Hủy
  5: [4, 6, 8],       // Đang sửa chữa -> Chờ LK | Hoàn thành | Hủy
  6: [5, 7],          // Hoàn thành -> Đang sửa lại (KCS) | Đã bàn giao/Thanh toán
  7: [],              // Đã bàn giao/Thanh toán (Trạng thái cuối)
  8: [],              // Đã hủy (Trạng thái cuối)
};

const validateStatusTransition = (currentStatusId, nextStatusId) => {
  const from = Number(currentStatusId);
  const to = Number(nextStatusId);
  if ([7, 8].includes(from)) {
    const err = new Error(
      from === 8
        ? 'Đơn hàng đã hủy không thể chuyển sang trạng thái khác'
        : 'Đơn hàng đã bàn giao/thanh toán không thể chuyển sang trạng thái khác'
    );
    err.statusCode = 400;
    throw err;
  }
  if (from === to) return;
  const allowed = ALLOWED_STATUS_TRANSITIONS[from] || [];
  if (!allowed.includes(to)) {
    const err = new Error(`Không thể chuyển trạng thái đơn hàng từ bước ${from} sang bước ${to} (vi phạm quy trình xử lý)`);
    err.statusCode = 400;
    throw err;
  }
};

// Hoàn trả toàn bộ linh kiện đã gắn vào đơn về kho (gọi bên trong transaction đã khóa đơn)
const restoreOrderSparePartsStock = async (orderId, transaction) => {
  const orderParts = await OrderSparePart.findAll({
    where: { order_id: orderId },
    order: [['part_id', 'ASC']],
    transaction,
  });

  for (const item of orderParts) {
    const qty = Number(item.quantity || 0);
    if (qty <= 0) continue;
    const part = await SparePart.findByPk(item.part_id, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });
    if (part) {
      await SparePart.increment('stock_quantity', {
        by: qty,
        where: { id: item.part_id },
        transaction,
      });
    }
  }
};

const resolveRoleName = (userOrRole) => {
  if (!userOrRole) return '';
  if (typeof userOrRole === 'string') return userOrRole;
  if (typeof userOrRole.role === 'string') return userOrRole.role;
  if (userOrRole.role?.role_name) return userOrRole.role.role_name;
  if (Number(userOrRole.role_id) === 1) return 'Admin';
  if (Number(userOrRole.role_id) === 2) return 'Technician';
  if (Number(userOrRole.role_id) === 3) return 'Customer';
  return '';
};

const assertTechnicianAssigned = (order, actorRole, actorUserId) => {
  const roleName = resolveRoleName(actorRole);
  if (roleName === 'Technician' && Number(order.technician_id) !== Number(actorUserId)) {
    const err = new Error('Bạn không được phân công xử lý đơn sửa chữa này');
    err.statusCode = 403;
    throw err;
  }
};

// ======================================================
// CẬP NHẬT TRẠNG THÁI (TC-10 State Machine, TC-11 Hoàn kho khi hủy, TC-14 Bảo hành)
// ======================================================
const updateOrderStatus = async (orderId, data, changedByUserId, actorRole = null) => {
  const { status_id, note, technician_id, diagnosis_notes, customerMessage } = data;
  const targetStatusId = Number(status_id);

  const newStatus = await OrderStatus.findByPk(targetStatusId);
  if (!newStatus) {
    const err = new Error('Trạng thái không hợp lệ');
    err.statusCode = 400;
    throw err;
  }

  const transaction = await sequelize.transaction();
  try {
    // Khóa bản ghi đơn hàng (FOR UPDATE) chống xung đột đồng thời
    const order = await RepairOrder.findByPk(orderId, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });
    if (!order) {
      const err = new Error('Không tìm thấy đơn sửa chữa');
      err.statusCode = 404;
      throw err;
    }

    // FUNC-CNTD04: Kỹ thuật viên chỉ được cập nhật trạng thái đơn được phân công cho chính mình
    assertTechnicianAssigned(order, actorRole, changedByUserId);

    // TC-10: Kiểm tra luồng chuyển trạng thái hợp lệ
    validateStatusTransition(order.status_id, targetStatusId);

    const updateData = { status_id: targetStatusId };
    if (technician_id) updateData.technician_id = technician_id;

    // TC-11: Nếu chuyển sang Đã hủy (8) -> tự động hoàn trả linh kiện về kho
    if (targetStatusId === 8 && Number(order.status_id) !== 8) {
      await restoreOrderSparePartsStock(orderId, transaction);
    }

    // TC-14: Tự động tính ngày hết hạn bảo hành khi Hoàn thành (6) hoặc Bàn giao (7)
    if (targetStatusId === 6 && !order.warranty_expiry_date) {
      const warrantyMonths = Number(order.warranty_period_months ?? 6);
      if (warrantyMonths > 0) {
        updateData.warranty_expiry_date = computeWarrantyExpiryDate(new Date(), warrantyMonths);
      }
    } else if (targetStatusId === 7) {
      const handoverTime = order.handover_datetime || new Date();
      if (!order.handover_datetime) updateData.handover_datetime = handoverTime;
      const warrantyMonths = Number(order.warranty_period_months ?? 6);
      if (warrantyMonths > 0 && !order.warranty_expiry_date) {
        updateData.warranty_expiry_date = computeWarrantyExpiryDate(handoverTime, warrantyMonths);
      }
    }

    await order.update(updateData, { transaction });

    await OrderStatusHistory.create({
      order_id:   orderId,
      status_id:  targetStatusId,
      updated_by: changedByUserId,
      note:       note || `Chuyển sang trạng thái: ${newStatus.status_name}`,
    }, { transaction });

    await transaction.commit();
    const updatedOrder = await getOrderById(orderId);

    // Gửi thông báo realtime cập nhật trạng thái
    try {
      if (updatedOrder?.customer_id) {
        const notifTitle = targetStatusId === 7
          ? `Đã bàn giao thiết bị - Đơn #${updatedOrder.order_code}`
          : `Cập nhật đơn hàng #${updatedOrder.order_code}`;
        await notifService.createNotification({
          userId: updatedOrder.customer_id,
          role: 'customer',
          title: notifTitle,
          message: customerMessage || `Đơn hàng của bạn đã chuyển sang trạng thái: "${newStatus.status_name}".`,
          type: 'status_changed',
          orderId: orderId,
          link: '/customer/orders',
        });
      }

      if (updatedOrder?.technician_id && updatedOrder.technician_id !== changedByUserId) {
        await notifService.createNotification({
          userId: updatedOrder.technician_id,
          role: 'technician',
          title: `Đơn hàng #${updatedOrder.order_code} đổi trạng thái`,
          message: `Trạng thái mới: "${newStatus.status_name}" (${note || ''})`,
          type: 'status_changed',
          orderId: orderId,
          link: '/tech/tasks',
        });
      }
    } catch (notifErr) {
      console.warn('⚠️ Lỗi phát thông báo đổi trạng thái:', notifErr.message);
    }

    return updatedOrder;
  } catch (err) {
    await transaction.rollback();
    throw err;
  }
};

// ======================================================
// THÊM DỊCH VỤ VÀ LINH KIỆN VÀO ĐƠN (TC-06 Giữ Giảm giá/VAT, TC-12 Row Lock chống race condition)
// ======================================================
const addOrderItems = async (orderId, data, actorUserId = null, actorRole = null) => {
  const { services = [], spare_parts = [] } = data;

  const transaction = await sequelize.transaction();
  try {
    // Khóa đơn hàng để đảm bảo tính toán giá nhất quán
    const order = await RepairOrder.findByPk(orderId, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });
    if (!order) {
      const err = new Error('Không tìm thấy đơn sửa chữa');
      err.statusCode = 404;
      throw err;
    }
    assertTechnicianAssigned(order, actorRole, actorUserId);
    if ([7, 8].includes(Number(order.status_id))) {
      const err = new Error('Không thể thêm dịch vụ hoặc linh kiện cho đơn đã bàn giao hoặc đã hủy');
      err.statusCode = 400;
      throw err;
    }

    // ---- Thêm dịch vụ ----
    for (const item of services) {
      const service = await Service.findByPk(item.service_id, { transaction });
      if (!service) {
        throw Object.assign(new Error(`Dịch vụ ID ${item.service_id} không tồn tại`), { statusCode: 400 });
      }

      // Kiểm tra đã có chưa (composite PK)
      const existing = await OrderService.findOne({
        where: { order_id: orderId, service_id: item.service_id }, transaction,
      });

      if (!existing) {
        await OrderService.create({
          order_id:      orderId,
          service_id:    item.service_id,
          price_applied: parseFloat(service.base_price),
        }, { transaction });
      }
    }

    // ---- Thêm linh kiện (TC-12: Sắp xếp ID để tránh deadlock + SELECT FOR UPDATE + cập nhật nguyên tử) ----
    const sortedParts = [...spare_parts].sort((a, b) => Number(a.spare_part_id) - Number(b.spare_part_id));
    for (const item of sortedParts) {
      const qty = parseInt(item.quantity, 10);
      if (!Number.isFinite(qty) || qty <= 0) {
        throw Object.assign(new Error('Số lượng linh kiện phải lớn hơn 0'), { statusCode: 400 });
      }

      // Khóa dòng kho (SELECT ... FOR UPDATE) để 2 request đồng thời phải xếp hàng tuần tự
      const part = await SparePart.findByPk(item.spare_part_id, {
        transaction,
        lock: transaction.LOCK.UPDATE,
      });
      if (!part) {
        throw Object.assign(new Error(`Linh kiện ID ${item.spare_part_id} không tồn tại`), { statusCode: 400 });
      }

      if (part.stock_quantity < qty) {
        throw Object.assign(
          new Error(`Linh kiện '${part.part_name}' không đủ tồn kho (còn ${part.stock_quantity})`),
          { statusCode: 400 }
        );
      }

      // Trừ tồn kho nguyên tử có điều kiện WHERE stock_quantity >= qty
      const [affectedRows] = await SparePart.update(
        { stock_quantity: literal(`stock_quantity - ${qty}`) },
        {
          where: {
            id: item.spare_part_id,
            stock_quantity: { [Op.gte]: qty },
          },
          transaction,
        }
      );
      if (affectedRows === 0) {
        throw Object.assign(
          new Error(`Linh kiện '${part.part_name}' không đủ tồn kho`),
          { statusCode: 400 }
        );
      }

      const existing = await OrderSparePart.findOne({
        where: { order_id: orderId, part_id: item.spare_part_id }, transaction,
      });

      if (!existing) {
        await OrderSparePart.create({
          order_id:      orderId,
          part_id:       item.spare_part_id,
          quantity:      qty,
          price_applied: parseFloat(part.unit_price),
        }, { transaction });
      } else {
        await existing.update({ quantity: existing.quantity + qty }, { transaction });
      }
    }

    // ---- Tính lại total_cost, labor_cost, parts_cost (TC-06: Bảo toàn discount_amount và vat_tax_percent) ----
    const [serviceTotals] = await sequelize.query(
      'SELECT COALESCE(SUM(price_applied), 0) AS total FROM order_services WHERE order_id = ?',
      { replacements: [orderId], transaction }
    );
    const [partTotals] = await sequelize.query(
      'SELECT COALESCE(SUM(price_applied * quantity), 0) AS total FROM order_spare_parts WHERE order_id = ?',
      { replacements: [orderId], transaction }
    );

    const servicesCost = parseFloat(serviceTotals[0].total);
    const partsCost = parseFloat(partTotals[0].total);
    const totalCost = calculateOrderTotal(servicesCost, partsCost, order.discount_amount, order.vat_tax_percent);

    await order.update({
      labor_cost: servicesCost,
      parts_cost: partsCost,
      total_cost: totalCost,
    }, { transaction });

    await transaction.commit();
    return getOrderById(orderId);
  } catch (err) {
    await transaction.rollback();
    throw err;
  }
};

/**
 * Xóa dịch vụ khỏi đơn hàng & tính lại chi phí (TC-06: giữ giảm giá & VAT)
 */
const removeOrderService = async (orderId, serviceId, actorUserId = null, actorRole = null) => {
  const transaction = await sequelize.transaction();
  try {
    const order = await RepairOrder.findByPk(orderId, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });
    if (!order) {
      const err = new Error('Không tìm thấy đơn sửa chữa');
      err.statusCode = 404;
      throw err;
    }
    assertTechnicianAssigned(order, actorRole, actorUserId);
    if ([7, 8].includes(Number(order.status_id))) {
      const err = new Error('Không thể chỉnh sửa đơn đã bàn giao hoặc đã hủy');
      err.statusCode = 400;
      throw err;
    }

    const existing = await OrderService.findOne({
      where: { order_id: orderId, service_id: serviceId },
      transaction,
    });
    if (!existing) {
      throw Object.assign(new Error('Dịch vụ không tồn tại trong đơn hàng'), { statusCode: 404 });
    }

    await existing.destroy({ transaction });

    // Tính lại chi phí (bảo toàn giảm giá & VAT)
    const [serviceTotals] = await sequelize.query(
      'SELECT COALESCE(SUM(price_applied), 0) AS total FROM order_services WHERE order_id = ?',
      { replacements: [orderId], transaction }
    );
    const [partTotals] = await sequelize.query(
      'SELECT COALESCE(SUM(price_applied * quantity), 0) AS total FROM order_spare_parts WHERE order_id = ?',
      { replacements: [orderId], transaction }
    );

    const servicesCost = parseFloat(serviceTotals[0].total);
    const partsCost = parseFloat(partTotals[0].total);
    const totalCost = calculateOrderTotal(servicesCost, partsCost, order.discount_amount, order.vat_tax_percent);

    await order.update({
      labor_cost: servicesCost,
      parts_cost: partsCost,
      total_cost: totalCost,
    }, { transaction });

    await transaction.commit();
    return getOrderById(orderId);
  } catch (err) {
    await transaction.rollback();
    throw err;
  }
};

/**
 * Xóa linh kiện khỏi đơn hàng, hoàn trả tồn kho (có row lock) & tính lại chi phí (TC-06: giữ giảm giá & VAT)
 */
const removeOrderSparePart = async (orderId, partId, actorUserId = null, actorRole = null) => {
  const transaction = await sequelize.transaction();
  try {
    const order = await RepairOrder.findByPk(orderId, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });
    if (!order) {
      const err = new Error('Không tìm thấy đơn sửa chữa');
      err.statusCode = 404;
      throw err;
    }
    assertTechnicianAssigned(order, actorRole, actorUserId);
    if ([7, 8].includes(Number(order.status_id))) {
      const err = new Error('Không thể chỉnh sửa đơn đã bàn giao hoặc đã hủy');
      err.statusCode = 400;
      throw err;
    }

    const existing = await OrderSparePart.findOne({
      where: { order_id: orderId, part_id: partId },
      transaction,
    });
    if (!existing) {
      throw Object.assign(new Error('Linh kiện không tồn tại trong đơn hàng'), { statusCode: 404 });
    }

    const returnQty = Number(existing.quantity || 0);

    // Hoàn trả tồn kho nguyên tử cho linh kiện (có row lock)
    const part = await SparePart.findByPk(partId, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });
    if (part && returnQty > 0) {
      await SparePart.increment('stock_quantity', {
        by: returnQty,
        where: { id: partId },
        transaction,
      });
    }

    await existing.destroy({ transaction });

    // Tính lại chi phí (bảo toàn giảm giá & VAT)
    const [serviceTotals] = await sequelize.query(
      'SELECT COALESCE(SUM(price_applied), 0) AS total FROM order_services WHERE order_id = ?',
      { replacements: [orderId], transaction }
    );
    const [partTotals] = await sequelize.query(
      'SELECT COALESCE(SUM(price_applied * quantity), 0) AS total FROM order_spare_parts WHERE order_id = ?',
      { replacements: [orderId], transaction }
    );

    const servicesCost = parseFloat(serviceTotals[0].total);
    const partsCost = parseFloat(partTotals[0].total);
    const totalCost = calculateOrderTotal(servicesCost, partsCost, order.discount_amount, order.vat_tax_percent);

    await order.update({
      labor_cost: servicesCost,
      parts_cost: partsCost,
      total_cost: totalCost,
    }, { transaction });

    await transaction.commit();
    return getOrderById(orderId);
  } catch (err) {
    await transaction.rollback();
    throw err;
  }
};

/**
 * Hủy đơn hàng (TC-28: kiểm tra quyền sở hữu cho Customer; TC-11: tự hoàn kho linh kiện qua updateOrderStatus)
 */
const cancelOrder = async (orderId, currentUserOrId, reason) => {
  const currentUser = (currentUserOrId && typeof currentUserOrId === 'object') ? currentUserOrId : null;
  const userId = currentUser ? currentUser.id : currentUserOrId;
  const callerRole = getRoleName(currentUser);

  const order = await RepairOrder.findByPk(orderId, {
    include: [{ model: OrderStatus, as: 'status' }],
  });

  if (!order) {
    const err = new Error('Không tìm thấy đơn sửa chữa');
    err.statusCode = 404;
    throw err;
  }

  // TC-28: Chặn IDOR — Khách hàng chỉ được hủy đơn hàng của chính mình
  if (callerRole === 'Customer' && Number(order.customer_id) !== Number(userId)) {
    const err = new Error('Bạn không có quyền hủy đơn hàng của khách hàng khác');
    err.statusCode = 403;
    throw err;
  }

  // Khách hàng chỉ hủy ở trạng thái 1 hoặc 2; Admin có thể hủy khi chưa hoàn thành/bàn giao/hủy (1..5)
  const cancellableStatuses = callerRole === 'Admin' ? [1, 2, 3, 4, 5] : [1, 2];
  if (!cancellableStatuses.includes(Number(order.status_id))) {
    const err = new Error('Không thể hủy đơn hàng ở trạng thái này');
    err.statusCode = 400;
    throw err;
  }

  // Tìm status_id của "Đã hủy" (id = 8)
  let cancelledStatus = await OrderStatus.findOne({
    where: { status_name: { [Op.like]: '%hủy%' } },
  });
  if (!cancelledStatus) {
    cancelledStatus = await OrderStatus.findByPk(8);
  }

  return updateOrderStatus(orderId, {
    status_id: cancelledStatus ? cancelledStatus.id : 8,
    note:      reason || 'Đơn hàng đã bị hủy',
  }, userId);
};

// ======================================================
// ADMIN: GAN KY THUAT VIEN VAO DON HANG
// ======================================================
const assignTechnician = async (orderId, technicianId, adminId) => {
  const order = await RepairOrder.findByPk(orderId);
  if (!order) {
    const err = new Error('Không tìm thấy đơn sửa chữa');
    err.statusCode = 404;
    throw err;
  }
  if ([6, 7, 8].includes(order.status_id)) {
    const err = new Error('Không thể phân công cho đơn đã hoàn thành, bàn giao hoặc đã hủy');
    err.statusCode = 400;
    throw err;
  }
  const technician = await User.findOne({ where: { id: technicianId, role_id: 2, is_active: true } });
  if (!technician) {
    const err = new Error('Kỹ thuật viên không tồn tại hoặc đang bị vô hiệu hóa');
    err.statusCode = 400;
    throw err;
  }
  const transaction = await sequelize.transaction();
  try {
    const newStatusId = order.status_id === 1 ? 2 : order.status_id;
    await order.update({ technician_id: technicianId, status_id: newStatusId }, { transaction });
    await OrderStatusHistory.create({
      order_id:   orderId,
      status_id:  newStatusId,
      updated_by: adminId,
      note:       `Đã phân công kỹ thuật viên: ${technician.full_name}`,
    }, { transaction });
    await transaction.commit();
    const assignedOrder = await getOrderById(orderId);

    // Gửi thông báo realtime đến KTV và Khách hàng
    try {
      await notifService.createNotification({
        userId: technicianId,
        role: 'technician',
        title: `Phân công đơn hàng #${order.order_code}`,
        message: `Quản trị viên đã chỉ định bạn phụ trách đơn sửa chữa thiết bị ${assignedOrder?.device?.device_name || ''}`,
        type: 'order_assigned',
        orderId: orderId,
        link: '/tech/tasks',
      });

      if (assignedOrder?.customer_id) {
        await notifService.createNotification({
          userId: assignedOrder.customer_id,
          role: 'customer',
          title: `Đơn hàng #${order.order_code} đã có kỹ thuật viên tiếp nhận`,
          message: `Kỹ thuật viên ${technician.full_name} đã được phân công phụ trách máy của bạn.`,
          type: 'order_assigned',
          orderId: orderId,
          link: '/customer/orders',
        });
      }
    } catch (notifErr) {
      console.warn('⚠️ Lỗi phát thông báo phân công KTV:', notifErr.message);
    }

    return assignedOrder;
  } catch (e) { await transaction.rollback(); throw e; }
};

// ======================================================
// KY THUAT VIEN: TIEP NHAN THIET BI
// ======================================================
const receiveDevice = async (orderId, technicianId, note) => {
  const order = await RepairOrder.findByPk(orderId);
  if (!order) {
    const err = new Error('Không tìm thấy đơn sửa chữa');
    err.statusCode = 404;
    throw err;
  }
  if (order.technician_id && order.technician_id !== technicianId) {
    const err = new Error('Bạn không được phân công cho đơn hàng này');
    err.statusCode = 403;
    throw err;
  }
  if (![1, 2, 3].includes(order.status_id)) {
    const err = new Error('Đơn hàng không ở trạng thái có thể tiếp nhận');
    err.statusCode = 400;
    throw err;
  }
  // Chuyển sang "Đã tiếp nhận" (2) hoặc "Đang kiểm tra" (3)
  const targetStatusId = order.status_id === 1 ? 2 : 3;
  return updateOrderStatus(orderId, {
    status_id:     targetStatusId,
    technician_id: technicianId,
    note:          note || (targetStatusId === 2 ? 'Đã tiếp nhận thiết bị' : 'Bắt đầu kiểm tra chẩn đoán'),
  }, technicianId);
};

// ======================================================
// KY THUAT VIEN: CAP NHAT CHI PHI & THOI GIAN (TC-07 Chặn số âm, TC-06 Tự tính tổng giữ VAT/Giảm giá)
// ======================================================
const assertNonNegativeNumber = (value, label) => {
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed < 0) {
    const err = new Error(`${label} không hợp lệ (không được là số âm)`);
    err.statusCode = 400;
    throw err;
  }
  return parsed;
};

const updateCostAndTime = async (orderId, data, updaterId, actorRole = null) => {
  const { total_cost, expected_completion, note } = data;
  const order = await RepairOrder.findByPk(orderId);
  if (!order) {
    const err = new Error('Không tìm thấy đơn sửa chữa');
    err.statusCode = 404;
    throw err;
  }
  assertTechnicianAssigned(order, actorRole, updaterId);
  if ([7, 8].includes(Number(order.status_id))) {
    const err = new Error('Không thể cập nhật đơn đã bàn giao hoặc đã hủy');
    err.statusCode = 400;
    throw err;
  }

  const updateData = {};
  if (total_cost !== undefined)          updateData.total_cost          = assertNonNegativeNumber(total_cost, 'Tổng chi phí');
  if (expected_completion !== undefined) updateData.expected_completion = expected_completion;
  if (data.passcode !== undefined)       updateData.passcode            = data.passcode;
  if (data.internal_tech_notes !== undefined) updateData.internal_tech_notes = data.internal_tech_notes;
  if (data.handover_notes !== undefined)      updateData.handover_notes      = data.handover_notes;
  if (data.payment_status !== undefined)      updateData.payment_status      = data.payment_status;
  if (data.payment_method !== undefined)      updateData.payment_method      = data.payment_method;
  if (data.deposit_amount !== undefined)      updateData.deposit_amount      = assertNonNegativeNumber(data.deposit_amount, 'Tiền đặt cọc');
  if (data.warranty_period_months !== undefined) {
    const wm = assertNonNegativeNumber(data.warranty_period_months, 'Thời hạn bảo hành');
    if (wm > 120) {
      const err = new Error('Thời hạn bảo hành không vượt quá 120 tháng');
      err.statusCode = 400;
      throw err;
    }
    updateData.warranty_period_months = Math.trunc(wm);
  }
  if (data.warranty_expiry_date !== undefined)   updateData.warranty_expiry_date   = data.warranty_expiry_date;
  if (data.customer_sim_card !== undefined)      updateData.customer_sim_card      = Boolean(data.customer_sim_card);
  if (data.customer_memory_card !== undefined)   updateData.customer_memory_card   = Boolean(data.customer_memory_card);
  if (data.imei !== undefined)                   updateData.imei                   = data.imei;
  if (data.device_color !== undefined)           updateData.device_color           = data.device_color;
  if (data.device_capacity !== undefined)        updateData.device_capacity        = data.device_capacity;
  if (data.battery_health !== undefined)         updateData.battery_health         = data.battery_health;
  if (data.power_status !== undefined)           updateData.power_status           = data.power_status;
  if (data.included_accessories !== undefined)   updateData.included_accessories   = data.included_accessories;
  if (data.customer_backup_consent !== undefined) updateData.customer_backup_consent = Boolean(data.customer_backup_consent);
  if (data.is_urgent !== undefined)              updateData.is_urgent              = Boolean(data.is_urgent);
  if (data.technician_diagnosis !== undefined)   updateData.technician_diagnosis   = data.technician_diagnosis;
  if (data.repair_method !== undefined)          updateData.repair_method          = data.repair_method;
  if (data.estimated_duration_minutes !== undefined) {
    updateData.estimated_duration_minutes = Math.trunc(assertNonNegativeNumber(data.estimated_duration_minutes, 'Thời gian dự kiến'));
  }
  if (data.labor_cost !== undefined)             updateData.labor_cost             = assertNonNegativeNumber(data.labor_cost, 'Tiền công kỹ thuật');
  if (data.parts_cost !== undefined)             updateData.parts_cost             = assertNonNegativeNumber(data.parts_cost, 'Tiền linh kiện');
  if (data.discount_amount !== undefined)        updateData.discount_amount        = assertNonNegativeNumber(data.discount_amount, 'Số tiền giảm giá');
  if (data.vat_tax_percent !== undefined) {
    const vat = assertNonNegativeNumber(data.vat_tax_percent, 'Thuế VAT');
    if (vat > 100) {
      const err = new Error('Thuế VAT phải nằm trong khoảng 0% đến 100%');
      err.statusCode = 400;
      throw err;
    }
    updateData.vat_tax_percent = Math.trunc(vat);
  }
  if (data.vat_company_name !== undefined)       updateData.vat_company_name       = data.vat_company_name;
  if (data.vat_tax_code !== undefined)           updateData.vat_tax_code           = data.vat_tax_code;
  if (data.vat_company_address !== undefined)    updateData.vat_company_address    = data.vat_company_address;
  if (data.warranty_seal_code !== undefined)     updateData.warranty_seal_code     = data.warranty_seal_code;
  if (data.handover_receiver_name !== undefined) updateData.handover_receiver_name = data.handover_receiver_name;
  if (data.handover_datetime !== undefined)      updateData.handover_datetime      = data.handover_datetime;
  if (data.after_repair_advice !== undefined)    updateData.after_repair_advice    = data.after_repair_advice;

  // Nếu có thay đổi thành phần giá (labor/parts/discount/vat) mà không truyền thẳng total_cost -> tự tính lại chuẩn xác
  const hasCostComponentChange =
    data.labor_cost !== undefined ||
    data.parts_cost !== undefined ||
    data.discount_amount !== undefined ||
    data.vat_tax_percent !== undefined;
  if (hasCostComponentChange && total_cost === undefined) {
    const nextLabor = updateData.labor_cost !== undefined ? updateData.labor_cost : order.labor_cost;
    const nextParts = updateData.parts_cost !== undefined ? updateData.parts_cost : order.parts_cost;
    const nextDiscount = updateData.discount_amount !== undefined ? updateData.discount_amount : order.discount_amount;
    const nextVat = updateData.vat_tax_percent !== undefined ? updateData.vat_tax_percent : order.vat_tax_percent;
    updateData.total_cost = calculateOrderTotal(nextLabor, nextParts, nextDiscount, nextVat);
  }

  if (data.initial_condition_checklist !== undefined) {
    updateData.initial_condition_checklist = typeof data.initial_condition_checklist === 'object'
      ? JSON.stringify(data.initial_condition_checklist)
      : data.initial_condition_checklist;
  }
  if (data.qc_checklist !== undefined) {
    updateData.qc_checklist = typeof data.qc_checklist === 'object'
      ? JSON.stringify(data.qc_checklist)
      : data.qc_checklist;
  }
  const transaction = await sequelize.transaction();
  try {
    await order.update(updateData, { transaction });
    if (note || updateData.total_cost !== undefined) {
      await OrderStatusHistory.create({
        order_id:   orderId,
        status_id:  order.status_id,
        updated_by: updaterId,
        note:       note || `Cập nhật chi phí: ${Number(updateData.total_cost).toLocaleString('vi-VN')} VNĐ`,
      }, { transaction });
    }
    await transaction.commit();
    return getOrderById(orderId);
  } catch (e) { await transaction.rollback(); throw e; }
};

// ======================================================
// ADMIN + TECHNICIAN: HOÀN THÀNH SỬA CHỮA NGUYÊN TỬ (TC-10, TC-14)
// ======================================================
const completeOrder = async (orderId, body, currentUser) => {
  const {
    note,
    total_cost,
    qc_checklist,
    warranty_period_months,
    internal_tech_notes,
    handover_notes,
    technician_diagnosis,
    repair_method,
    warranty_seal_code,
    after_repair_advice,
    labor_cost,
    parts_cost,
    discount_amount,
    vat_tax_percent,
  } = body || {};

  const transaction = await sequelize.transaction();
  try {
    const order = await RepairOrder.findByPk(orderId, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });
    if (!order) {
      const err = new Error('Không tìm thấy đơn sửa chữa');
      err.statusCode = 404;
      throw err;
    }
    assertTechnicianAssigned(order, currentUser, currentUser?.id);

    // Kiểm tra trạng thái hợp lệ TRƯỚC khi thay đổi bất kỳ dữ liệu nào
    validateStatusTransition(order.status_id, 6);

    const updateData = { status_id: 6 };
    if (total_cost !== undefined) updateData.total_cost = assertNonNegativeNumber(total_cost, 'Tổng chi phí');
    if (labor_cost !== undefined) updateData.labor_cost = assertNonNegativeNumber(labor_cost, 'Tiền công kỹ thuật');
    if (parts_cost !== undefined) updateData.parts_cost = assertNonNegativeNumber(parts_cost, 'Tiền linh kiện');
    if (discount_amount !== undefined) updateData.discount_amount = assertNonNegativeNumber(discount_amount, 'Số tiền giảm giá');
    if (vat_tax_percent !== undefined) {
      const vat = assertNonNegativeNumber(vat_tax_percent, 'Thuế VAT');
      if (vat > 100) {
        throw Object.assign(new Error('Thuế VAT phải nằm trong khoảng 0% đến 100%'), { statusCode: 400 });
      }
      updateData.vat_tax_percent = Math.trunc(vat);
    }
    if (warranty_period_months !== undefined) {
      const wm = assertNonNegativeNumber(warranty_period_months, 'Thời hạn bảo hành');
      if (wm > 120) {
        throw Object.assign(new Error('Thời hạn bảo hành không vượt quá 120 tháng'), { statusCode: 400 });
      }
      updateData.warranty_period_months = Math.trunc(wm);
    }

    // Nếu thay đổi thành phần giá mà không truyền thẳng total_cost -> tự tính lại chuẩn xác (giữ giảm giá & VAT)
    const hasCostChange =
      labor_cost !== undefined ||
      parts_cost !== undefined ||
      discount_amount !== undefined ||
      vat_tax_percent !== undefined;
    if (hasCostChange && total_cost === undefined) {
      const nextLabor = updateData.labor_cost !== undefined ? updateData.labor_cost : order.labor_cost;
      const nextParts = updateData.parts_cost !== undefined ? updateData.parts_cost : order.parts_cost;
      const nextDiscount = updateData.discount_amount !== undefined ? updateData.discount_amount : order.discount_amount;
      const nextVat = updateData.vat_tax_percent !== undefined ? updateData.vat_tax_percent : order.vat_tax_percent;
      updateData.total_cost = calculateOrderTotal(nextLabor, nextParts, nextDiscount, nextVat);
    }
    if (qc_checklist !== undefined) {
      updateData.qc_checklist = typeof qc_checklist === 'object' ? JSON.stringify(qc_checklist) : qc_checklist;
    }
    if (internal_tech_notes !== undefined) updateData.internal_tech_notes = internal_tech_notes;
    if (handover_notes !== undefined) updateData.handover_notes = handover_notes;
    if (technician_diagnosis !== undefined) updateData.technician_diagnosis = technician_diagnosis;
    if (repair_method !== undefined) updateData.repair_method = repair_method;
    if (warranty_seal_code !== undefined) updateData.warranty_seal_code = warranty_seal_code;
    if (after_repair_advice !== undefined) updateData.after_repair_advice = after_repair_advice;

    // TC-14: Tự động tính ngày hết hạn bảo hành khi hoàn thành nếu chưa có
    const effectiveWarrantyMonths = updateData.warranty_period_months !== undefined
      ? updateData.warranty_period_months
      : Number(order.warranty_period_months ?? 6);
    if (effectiveWarrantyMonths > 0 && !order.warranty_expiry_date) {
      updateData.warranty_expiry_date = computeWarrantyExpiryDate(new Date(), effectiveWarrantyMonths);
    }

    await order.update(updateData, { transaction });

    await OrderStatusHistory.create({
      order_id:   orderId,
      status_id:  6,
      updated_by: currentUser.id,
      note:       note || 'Đã hoàn thành sửa chữa, sẵn sàng bàn giao',
    }, { transaction });

    await transaction.commit();
    const updatedOrder = await getOrderById(orderId);

    try {
      if (updatedOrder?.customer_id) {
        await notifService.createNotification({
          userId: updatedOrder.customer_id,
          role: 'customer',
          title: `Cập nhật đơn hàng #${updatedOrder.order_code}`,
          message: 'Đơn hàng của bạn đã chuyển sang trạng thái: "Hoàn thành".',
          type: 'status_changed',
          orderId: orderId,
          link: '/customer/orders',
        });
      }
    } catch (notifErr) {
      console.warn('⚠️ Lỗi phát thông báo hoàn thành đơn:', notifErr.message);
    }

    return updatedOrder;
  } catch (err) {
    await transaction.rollback();
    throw err;
  }
};

// ======================================================
// ADMIN + TECHNICIAN: BÀN GIAO THIẾT BỊ NGUYÊN TỬ
// - TC-09: Không tự ghi 'paid' nếu còn thiếu tiền và bỏ trống payment_status
// - TC-13: Khóa dòng FOR UPDATE trong 1 transaction duy nhất chống bấm đúp
// - TC-14: Tự động tính ngày hết hạn bảo hành (warranty_expiry_date)
// ======================================================
const deliverOrder = async (orderId, rawBody, currentUser) => {
  const {
    note,
    handover_staff_name,
    handover_receiver_name,
    handover_receiver_phone,
    is_proxy_receiver,
    receiver_relationship,
    handover_checklist,
    handover_notes,
    after_repair_advice,
    payment_status,
    payment_method,
  } = rawBody || {};

  const transaction = await sequelize.transaction();
  let customerMessage = '';
  let orderCode = '';
  let customerId = null;
  let technicianId = null;
  let historyNote = '';

  try {
    // TC-13: Khóa bản ghi đơn hàng (SELECT ... FOR UPDATE) trước khi kiểm tra status_id
    const lockedOrder = await RepairOrder.findByPk(orderId, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });
    if (!lockedOrder) {
      const err = new Error('Không tìm thấy đơn sửa chữa');
      err.statusCode = 404;
      throw err;
    }
    assertTechnicianAssigned(lockedOrder, currentUser, currentUser?.id);

    if ([7, 8].includes(Number(lockedOrder.status_id))) {
      const err = new Error('Đơn hàng đã được bàn giao hoặc đã hủy trước đó');
      err.statusCode = 400;
      throw err;
    }
    if (Number(lockedOrder.status_id) !== 6) {
      const err = new Error('Chỉ có thể bàn giao khi đơn hàng đã ở trạng thái Hoàn thành sửa chữa');
      err.statusCode = 400;
      throw err;
    }

    // Nạp thêm thông tin liên quan trong cùng transaction
    const [customer, technician, device] = await Promise.all([
      User.findByPk(lockedOrder.customer_id, { attributes: ['id', 'full_name', 'phone'], transaction }),
      lockedOrder.technician_id
        ? User.findByPk(lockedOrder.technician_id, { attributes: ['id', 'full_name', 'phone'], transaction })
        : null,
      CustomerDevice.findByPk(lockedOrder.device_id, {
        include: [{ model: DeviceBrand, as: 'brand', attributes: ['id', 'brand_name'] }],
        transaction,
      }),
    ]);

    const safeNote = typeof note === 'string'
      ? note.trim()
      : (note && typeof note === 'object' && typeof note.note === 'string' ? note.note.trim() : '');

    const cleanReceiver = typeof handover_receiver_name === 'string' ? handover_receiver_name.trim() : '';
    const cleanReceiverPhone = typeof handover_receiver_phone === 'string' ? handover_receiver_phone.trim() : '';
    const cleanRelation = typeof receiver_relationship === 'string' ? receiver_relationship.trim() : '';
    const cleanHandoverNotes = typeof handover_notes === 'string' ? handover_notes.trim() : '';
    const cleanAdvice = typeof after_repair_advice === 'string' ? after_repair_advice.trim() : '';

    const staffName = (currentUser?.full_name || handover_staff_name || 'Nhân viên trung tâm').trim();
    const roleName = getRoleName(currentUser) || '';
    const staffRoleLabel = roleName === 'Admin'
      ? 'Quản trị / Tiếp nhận'
      : (roleName === 'Technician' ? 'Kỹ thuật viên' : 'Nhân viên');
    const staffPhone = currentUser?.phone || '';
    const techName = technician?.full_name || '';

    const ownerName = customer?.full_name || 'Khách hàng';
    const ownerPhone = customer?.phone || '';
    const effectiveReceiverName = cleanReceiver || ownerName;
    const effectiveReceiverPhone = cleanReceiverPhone || ownerPhone;
    const receiverModeLabel = is_proxy_receiver
      ? `Nhận hộ${cleanRelation ? ` (${cleanRelation})` : ''}`
      : 'Chính chủ nhận máy';

    const deviceTitle = [device?.brand?.brand_name, device?.model_name]
      .filter(Boolean)
      .join(' ') || 'Thiết bị sửa chữa';

    const paymentStatusMap = {
      paid: 'Đã thanh toán đủ',
      partially_paid: 'Đã cọc một phần',
      unpaid: 'Chưa thanh toán (công nợ)',
    };
    const paymentMethodMap = {
      cash: 'Tiền mặt',
      transfer: 'Chuyển khoản / VietQR',
      card: 'Quẹt thẻ ATM / Visa',
    };

    const totalCost = Number(lockedOrder.total_cost || 0);
    const depositAmount = Number(lockedOrder.deposit_amount || 0);
    const remainingCost = Math.max(0, totalCost - depositAmount);

    // TC-09: Nếu bỏ trống payment_status khi còn thiếu tiền -> KHÔNG tự ép thành 'paid'
    const explicitPayStatus = typeof payment_status === 'string' && payment_status.trim()
      ? payment_status.trim()
      : null;

    let finalPaymentStatus;
    if (explicitPayStatus) {
      finalPaymentStatus = explicitPayStatus;
    } else if (lockedOrder.payment_status === 'paid') {
      finalPaymentStatus = 'paid';
    } else if (totalCost > 0 && remainingCost > 0) {
      finalPaymentStatus = depositAmount > 0 ? 'partially_paid' : 'unpaid';
    } else {
      finalPaymentStatus = lockedOrder.payment_status || 'paid';
    }

    const explicitPayMethod = typeof payment_method === 'string' && payment_method.trim()
      ? payment_method.trim()
      : null;
    const finalPaymentMethod = explicitPayMethod || lockedOrder.payment_method || 'cash';
    const payStatusLabel = paymentStatusMap[finalPaymentStatus] || finalPaymentStatus;
    const payMethodLabel = paymentMethodMap[finalPaymentMethod] || finalPaymentMethod;

    const checklistLabels = [];
    if (handover_checklist?.function_checked) checklistLabels.push('[✓] Đã test chức năng');
    if (handover_checklist?.accessories_returned) checklistLabels.push('[✓] Đủ máy & phụ kiện');
    if (handover_checklist?.warranty_explained) checklistLabels.push('[✓] Đã dán tem & hướng dẫn BH');

    let formattedHandoverNotes = cleanHandoverNotes;
    if (!cleanHandoverNotes.startsWith('[Biên bản bàn giao]')) {
      const noteLines = [
        '[Biên bản bàn giao]',
        `• Bên giao: ${staffName} (${staffRoleLabel})${staffPhone ? ` - SĐT: ${staffPhone}` : ''}${techName && techName !== staffName ? ` | KTV sửa chữa: ${techName}` : ''}`,
        `• Bên nhận: ${effectiveReceiverName} — ${receiverModeLabel}${effectiveReceiverPhone ? ` - SĐT: ${effectiveReceiverPhone}` : ''}`,
        `• Thiết bị: ${deviceTitle}${lockedOrder.imei ? ` | IMEI: ${lockedOrder.imei}` : ''}${lockedOrder.included_accessories ? ` | Phụ kiện: ${lockedOrder.included_accessories}` : ''}`,
        `• Thanh toán: ${payStatusLabel} (${payMethodLabel}) | Tổng: ${totalCost.toLocaleString('vi-VN')} đ${remainingCost > 0 ? ` | Còn thu khi giao: ${remainingCost.toLocaleString('vi-VN')} đ` : ''}`,
      ];
      if (checklistLabels.length > 0) {
        noteLines.push(`• Xác nhận: ${checklistLabels.join(' | ')}`);
      }
      if (cleanHandoverNotes) {
        noteLines.push(`• Ghi chú nghiệm thu: ${cleanHandoverNotes}`);
      }
      formattedHandoverNotes = noteLines.join('\n');
    }

    const persistedReceiverName = (
      is_proxy_receiver && cleanRelation && `${effectiveReceiverName} (${cleanRelation})`.length <= 100
        ? `${effectiveReceiverName} (${cleanRelation})`
        : effectiveReceiverName
    ).slice(0, 100);

    const handoverNow = new Date();
    // TC-14: Tự động tính ngày hết hạn bảo hành tính từ ngày bàn giao thực tế
    const warrantyMonths = Number(lockedOrder.warranty_period_months ?? 6);
    const computedWarrantyExpiry = warrantyMonths > 0
      ? computeWarrantyExpiryDate(handoverNow, warrantyMonths)
      : lockedOrder.warranty_expiry_date;

    const updatePayload = {
      status_id:              7, // 7: Đã bàn giao/Thanh toán
      handover_datetime:      handoverNow,
      handover_receiver_name: persistedReceiverName,
      handover_notes:         formattedHandoverNotes,
      payment_status:         finalPaymentStatus,
      payment_method:         finalPaymentMethod,
      warranty_expiry_date:   computedWarrantyExpiry,
    };
    if (cleanAdvice) updatePayload.after_repair_advice = cleanAdvice;

    await lockedOrder.update(updatePayload, { transaction });

    historyNote = safeNote ||
      `${staffName} (${staffRoleLabel}) đã bàn giao ${deviceTitle} cho ${effectiveReceiverName} (${receiverModeLabel}${effectiveReceiverPhone ? ` - SĐT: ${effectiveReceiverPhone}` : ''}). ${payStatusLabel} qua ${payMethodLabel}.`;

    await OrderStatusHistory.create({
      order_id:   orderId,
      status_id:  7,
      updated_by: currentUser.id,
      note:       historyNote,
    }, { transaction });

    orderCode = lockedOrder.order_code;
    customerId = lockedOrder.customer_id;
    technicianId = lockedOrder.technician_id;
    customerMessage =
      `Đơn #${orderCode} (${deviceTitle}) đã được ${staffName} (${staffRoleLabel}) bàn giao cho ${effectiveReceiverName}${is_proxy_receiver ? ` (${receiverModeLabel})` : ''}${effectiveReceiverPhone ? ` - SĐT: ${effectiveReceiverPhone}` : ''}. ${payStatusLabel}. Cảm ơn quý khách đã tin tưởng FixMate!`;

    await transaction.commit();
  } catch (err) {
    await transaction.rollback();
    throw err;
  }

  const deliveredOrder = await getOrderById(orderId);

  try {
    if (customerId) {
      await notifService.createNotification({
        userId: customerId,
        role: 'customer',
        title: `Đã bàn giao thiết bị - Đơn #${orderCode}`,
        message: customerMessage,
        type: 'status_changed',
        orderId: orderId,
        link: '/customer/orders',
      });
    }
    if (technicianId && technicianId !== currentUser.id) {
      await notifService.createNotification({
        userId: technicianId,
        role: 'technician',
        title: `Đơn hàng #${orderCode} đã bàn giao`,
        message: historyNote,
        type: 'status_changed',
        orderId: orderId,
        link: '/tech/tasks',
      });
    }
  } catch (notifErr) {
    console.warn('⚠️ Lỗi phát thông báo bàn giao:', notifErr.message);
  }

  return deliveredOrder;
};

// ======================================================
// KY THUAT VIEN: XEM DON DUOC GIAO
// ======================================================
const getMyTasks = async (query, technicianId, userRole = null) => {
  const { page, limit, offset } = getPagination(query);
  const { status_id, keyword, sort_by = 'created_at', sort_order = 'DESC' } = query;
  const where = {};
  if (userRole === 'Admin') {
    if (query.technician_id) where.technician_id = query.technician_id;
  } else {
    where.technician_id = technicianId;
  }
  if (status_id) where.status_id = status_id;
  if (keyword) {
    where[Op.or] = [
      { order_code:        { [Op.like]: `%${keyword}%` } },
      { issue_description: { [Op.like]: `%${keyword}%` } },
    ];
  }
  const { count, rows } = await RepairOrder.findAndCountAll({
    where, limit, offset,
    include: ORDER_INCLUDES,
    order: [[sort_by, sort_order.toUpperCase()]],
    distinct: true,
  });
  return { orders: rows, pagination: buildPaginationMeta(count, page, limit) };
};

// ======================================================
// CUSTOMER: LICH SU SUA CHUA
// ======================================================
const getOrderHistory = async (customerId, query) => {
  const { Op: OpLocal, fn, col } = require('sequelize');
  const { page, limit, offset } = getPagination(query);
  const { status_id, keyword, from_date, to_date } = query;
  const where = { customer_id: customerId };
  if (status_id) where.status_id = status_id;
  if (from_date || to_date) {
    where.created_at = {};
    if (from_date) where.created_at[Op.gte] = new Date(from_date);
    if (to_date)   where.created_at[Op.lte] = new Date(new Date(to_date).setHours(23, 59, 59, 999));
  }
  if (keyword) {
    where[Op.or] = [
      { order_code:        { [Op.like]: `%${keyword}%` } },
      { issue_description: { [Op.like]: `%${keyword}%` } },
    ];
  }
  const { count, rows } = await RepairOrder.findAndCountAll({
    where, limit, offset,
    include: [
      ...ORDER_INCLUDES,
      {
        model: OrderService, as: 'orderServices',
        include: [{ model: Service, as: 'service', attributes: ['id', 'service_name', 'base_price'] }],
      },
      {
        model: OrderSparePart, as: 'orderSpareParts',
        include: [{ model: SparePart, as: 'sparePart', attributes: ['id', 'part_name', 'unit_price'] }],
      },
      { model: Review, as: 'review' },
      { model: OrderAttachment, as: 'attachments' },
    ],
    order: [['created_at', 'DESC']],
    distinct: true,
  });
  const totalSpent = await RepairOrder.findOne({
    where: { customer_id: customerId, status_id: { [Op.in]: [6, 7] } },
    attributes: [[fn('COALESCE', fn('SUM', col('total_cost')), 0), 'total']],
    raw: true,
  });
  return {
    orders:     rows.map(sanitizeCustomerOrder),
    stats: {
      total_orders: count,
      total_spent:  parseFloat(totalSpent?.total || 0),
    },
    pagination: buildPaginationMeta(count, page, limit),
  };
};

// ======================================================
// TRA CỨU LỊCH SỬ BẢO HÀNH & SỬA CHỮA THIẾT BỊ (THEO SERIAL/IMEI/SĐT/KEYWORD)
// ======================================================
const getDeviceWarrantyHistory = async (query = {}) => {
  const { serial_number, phone, keyword } = query;
  const where = {};

  if (serial_number) {
    const devs = await CustomerDevice.findAll({
      where: { serial_number: { [Op.like]: `%${serial_number}%` } },
      attributes: ['id'],
    });
    const dIds = devs.map(d => d.id);
    where[Op.or] = [
      ...(dIds.length > 0 ? [{ device_id: { [Op.in]: dIds } }] : []),
      { order_code: { [Op.like]: `%${serial_number}%` } },
    ];
  }

  if (phone) {
    const custs = await User.findAll({
      where: { phone: { [Op.like]: `%${phone}%` } },
      attributes: ['id'],
    });
    const cIds = custs.map(c => c.id);
    where.customer_id = { [Op.in]: cIds };
  }

  if (keyword) {
    const [matchingCusts, matchingDevs] = await Promise.all([
      User.findAll({
        where: {
          [Op.or]: [
            { full_name: { [Op.like]: `%${keyword}%` } },
            { phone:     { [Op.like]: `%${keyword}%` } },
          ],
        },
        attributes: ['id'],
      }),
      CustomerDevice.findAll({
        where: {
          [Op.or]: [
            { model_name:    { [Op.like]: `%${keyword}%` } },
            { serial_number: { [Op.like]: `%${keyword}%` } },
            { imei:          { [Op.like]: `%${keyword}%` } },
          ],
        },
        attributes: ['id'],
      }),
    ]);

    const custIds = matchingCusts.map(c => c.id);
    const devIds = matchingDevs.map(d => d.id);

    where[Op.or] = [
      { order_code:        { [Op.like]: `%${keyword}%` } },
      { issue_description: { [Op.like]: `%${keyword}%` } },
      { imei:              { [Op.like]: `%${keyword}%` } },
      ...(custIds.length > 0 ? [{ customer_id: { [Op.in]: custIds } }] : []),
      ...(devIds.length > 0 ? [{ device_id: { [Op.in]: devIds } }] : []),
    ];
  }

  const rows = await RepairOrder.findAll({
    where,
    include: [
      {
        model: User, as: 'customer',
        attributes: ['id', 'full_name', 'email', 'phone'],
      },
      {
        model: User, as: 'technician',
        attributes: ['id', 'full_name', 'email', 'phone'],
      },
      {
        model: CustomerDevice, as: 'device',
        include: [
          { model: DeviceCategory, as: 'category', attributes: ['id', 'category_name'] },
          { model: DeviceBrand,    as: 'brand',    attributes: ['id', 'brand_name'] },
        ],
      },
      { model: OrderStatus, as: 'status', attributes: ['id', 'status_name'] },
      {
        model: OrderService, as: 'orderServices',
        include: [{ model: Service, as: 'service', attributes: ['id', 'service_name', 'base_price'] }],
      },
      {
        model: OrderSparePart, as: 'orderSpareParts',
        include: [{ model: SparePart, as: 'sparePart', attributes: ['id', 'part_name', 'unit_price'] }],
      },
      { model: Review, as: 'review' },
    ],
    order: [['created_at', 'DESC']],
    limit: 50,
  });

  return rows;
};

// ======================================================
// KỸ THUẬT VIÊN: BÁO CÁO NĂNG SUẤT & THU NHẬP CÁ NHÂN
// ======================================================
const getTechnicianPerformance = async (technicianId) => {
  const { fn, col } = require('sequelize');

  // Completed: status_id 6 ('Hoàn thành'), 7 ('Đã bàn giao')
  const completedOrders = await RepairOrder.count({
    where: { technician_id: technicianId, status_id: { [Op.in]: [6, 7] } },
  });

  // In progress: status_id 2 ('Đã tiếp nhận'), 3 ('Đang kiểm tra'), 4 ('Chờ linh kiện'), 5 ('Đang sửa chữa')
  const inProgressOrders = await RepairOrder.count({
    where: { technician_id: technicianId, status_id: { [Op.in]: [2, 3, 4, 5] } },
  });

  const revenueStat = await RepairOrder.findOne({
    where: { technician_id: technicianId, status_id: { [Op.in]: [6, 7] } },
    attributes: [
      [fn('COALESCE', fn('SUM', col('total_cost')), 0), 'total_revenue'],
    ],
    raw: true,
  });

  const recentCompleted = await RepairOrder.findAll({
    where: { technician_id: technicianId, status_id: { [Op.in]: [6, 7] } },
    include: ORDER_INCLUDES,
    order: [['updated_at', 'DESC']],
    limit: 15,
  });

  const reviews = await Review.findAll({
    include: [
      {
        model: RepairOrder, as: 'order',
        where: { technician_id: technicianId },
        attributes: ['id', 'order_code', 'total_cost'],
      },
      {
        model: User, as: 'customer',
        attributes: ['id', 'full_name', 'email'],
      },
    ],
    order: [['created_at', 'DESC']],
    limit: 20,
  });

  const avgRating = reviews.length > 0
    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
    : '5.0';

  return {
    completed_orders:   completedOrders,
    in_progress_orders: inProgressOrders,
    total_revenue:      parseFloat(revenueStat?.total_revenue || 0),
    average_rating:     parseFloat(avgRating),
    total_reviews:      reviews.length,
    recent_completed:   recentCompleted,
    reviews,
  };
};

// ======================================================
// PUBLIC BOOKING (Khách hàng vãng lai / ngoài web đặt lịch)
// ======================================================
const publicBooking = async (data) => {
  const {
    full_name, phone, email, address,
    model_name, category_id, brand_id,
    issue_description, customer_note,
    appointment_date, appointment_slot,
    service_ids = [], receive_method = 'at_store',
    is_urgent = false,
  } = data;

  if (!full_name || !phone) {
    const err = new Error('Vui lòng cung cấp họ tên và số điện thoại liên hệ');
    err.statusCode = 400;
    throw err;
  }

  // 1. Validate Số điện thoại nghiêm ngặt (Chặn số không hợp lệ, đầu số không tồn tại, số spam / dummy)
  const phoneValidation = validateVietnamesePhone(phone);
  if (!phoneValidation.isValid) {
    const err = new Error(phoneValidation.message);
    err.statusCode = 400;
    throw err;
  }
  const cleanPhone = phoneValidation.cleanPhone;

  // 2. Validate Họ và tên khách hàng (Chặn tên troll, spam, phụ âm ngẫu nhiên)
  const nameValidation = validateCustomerName(full_name);
  if (!nameValidation.isValid) {
    const err = new Error(nameValidation.message);
    err.statusCode = 400;
    throw err;
  }
  const cleanFullName = nameValidation.cleanName;

  // 3. Validate Tên dòng máy (Chặn thiết bị ảo, xe cộ, đồ gia dụng, ký tự rác)
  if (model_name && model_name.trim()) {
    const devValidation = validateDeviceModel(model_name);
    if (!devValidation.isValid) {
      const err = new Error(devValidation.message);
      err.statusCode = 400;
      throw err;
    }
  }

  // 4. Validate Mô tả tình trạng lỗi (Chặn câu rác 'không có lỗi', 'đặt cho vui', 'linh tinh'...)
  if (issue_description && issue_description.trim()) {
    const issueValidation = validateIssueDescription(issue_description);
    if (!issueValidation.isValid) {
      const err = new Error(issueValidation.message);
      err.statusCode = 400;
      throw err;
    }
  }

  // 1. Tìm hoặc tạo tài khoản khách hàng
  let customer = await User.findOne({ where: { phone: cleanPhone } });
  if (!customer) {
    // Tạo email mặc định nếu không nhập
    const cleanDigits = cleanPhone.replace(/[^0-9]/g, '');
    const generatedEmail = email && email.trim() ? email.trim().toLowerCase() : `khach.${cleanDigits || Date.now()}@repairsystem.vn`;

    // Kiểm tra trùng email ngẫu nhiên
    const emailExists = await User.findOne({ where: { email: generatedEmail } });
    const finalEmail = emailExists ? `khach.${cleanDigits || Date.now()}_${Math.floor(Math.random()*1000)}@repairsystem.vn` : generatedEmail;

    // TC-16: Sinh mật khẩu ngẫu nhiên chuẩn mật mã (192-bit CSPRNG, hook User.beforeCreate sẽ hash bcrypt)
    // Không bao giờ dùng mật khẩu cứng dễ đoán như 'Khach@123'
    const randomGuestPassword = crypto.randomBytes(24).toString('base64url');

    customer = await User.create({
      full_name: cleanFullName,
      phone: cleanPhone,
      email: finalEmail,
      password_hash: randomGuestPassword,
      role_id: 3, // Customer
      address: address ? address.trim() : null,
    });
  } else {
    // Cập nhật thông tin nếu có mới
    const updateFields = {};
    if (address && !customer.address) updateFields.address = address.trim();
    if (email && (!customer.email || customer.email.includes('@repairsystem.vn'))) updateFields.email = email.trim().toLowerCase();
    if (Object.keys(updateFields).length > 0) {
      await customer.update(updateFields);
    }
  }

  // 2. Kiểm tra nếu số điện thoại này đã có đơn đặt lịch đang hoạt động cho cùng thiết bị
  const finalModelName = model_name ? model_name.trim() : 'Thiết bị cần kiểm tra';
  const activeOrdersForPhone = await RepairOrder.findAll({
    where: {
      status_id: { [Op.notIn]: [7, 8] },
    },
    include: [
      {
        model: User,
        as: 'customer',
        where: { phone: cleanPhone },
      },
      {
        model: CustomerDevice,
        as: 'device',
      },
      {
        model: OrderStatus,
        as: 'status',
      },
      {
        model: User,
        as: 'technician',
        attributes: ['id', 'full_name', 'phone'],
      },
    ],
    order: [['id', 'DESC']],
  });

  if (activeOrdersForPhone && activeOrdersForPhone.length > 0) {
    for (const actOrder of activeOrdersForPhone) {
      const existingModel = actOrder.device?.model_name || '';
      if (!model_name || isSameDevice(finalModelName, existingModel)) {
        const err = new Error(
          `Thiết bị "${existingModel || finalModelName}" đã được đặt lịch sửa chữa bởi số điện thoại ${cleanPhone} với mã đơn #${actOrder.order_code} (Trạng thái: ${actOrder.status?.status_name || 'Đang xử lý'}). Quý khách vui lòng không tạo đơn trùng lặp!`
        );
        err.statusCode = 409;
        err.details = {
          order_code: actOrder.order_code,
          status_name: actOrder.status?.status_name,
          technician_name: actOrder.technician?.full_name,
          expected_completion: actOrder.expected_completion,
        };
        throw err;
      }
    }
  }

  // 3. Tạo thiết bị cho khách hàng
  const newDevice = await CustomerDevice.create({
    user_id: customer.id,
    category_id: category_id ? Number(category_id) : 1,
    brand_id: brand_id ? Number(brand_id) : 1,
    model_name: finalModelName,
    serial_number: 'Đang tiếp nhận',
    color: data.device_color || null,
  });

  // Lấy tên hãng và danh mục thiết bị để AI phân công KTV phù hợp
  const brand = await DeviceBrand.findByPk(newDevice.brand_id);
  const category = await DeviceCategory.findByPk(newDevice.category_id);
  const brandName = brand ? brand.brand_name : '';
  const categoryName = category ? category.category_name : '';

  // AI Tự động phân công kỹ thuật viên phù hợp nhất
  const autoDispatch = await findBestTechnicianCandidate({
    brandName,
    categoryName,
    modelName: finalModelName,
    issueDescription: issue_description || '',
  });

  const assignedTech = autoDispatch?.bestCandidate || null;
  const assignedTechId = assignedTech?.id || null;

  // 3. Chuẩn bị thông tin đơn hàng
  const order_code = generateOrderCode();
  const pendingStatus = await OrderStatus.findOne({ where: { id: 1 } });
  // Nếu đã phân công được KTV thì trạng thái chuyển thành 2 (Đã tiếp nhận)
  const statusId = assignedTechId ? 2 : (pendingStatus ? pendingStatus.id : 1);

  let totalCost = 0;
  const servicesToAdd = [];
  if (Array.isArray(service_ids) && service_ids.length > 0) {
    for (const sid of service_ids) {
      const srv = await Service.findByPk(Number(sid));
      if (srv) {
        servicesToAdd.push(srv);
        totalCost += parseFloat(srv.base_price || 0);
      }
    }
  }

  // TC-15: Khớp đồng nhất cả 'at_home' (schema chuẩn) và 'home_pickup' (tương thích ngược)
  const isHomePickup = ['at_home', 'home_pickup'].includes(receive_method);
  const receiveMethodText = isHomePickup
    ? `[Hình thức: Giao nhận / Sửa tại nhà] Địa chỉ: ${address || 'Theo SĐT'}`
    : '[Hình thức: Khách mang máy đến chi nhánh]';

  const fullNote = [
    receiveMethodText,
    appointment_slot ? `Khung giờ hẹn: ${appointment_slot}` : null,
    customer_note ? `Ghi chú thêm: ${customer_note}` : null,
    assignedTech ? `[AI Tự Động Phân KTV] ${assignedTech.full_name} (${assignedTech.specialty})` : null,
  ].filter(Boolean).join(' | ');

  const transaction = await sequelize.transaction();
  try {
    const order = await RepairOrder.create({
      order_code,
      customer_id: customer.id,
      technician_id: assignedTechId,
      device_id: newDevice.id,
      status_id: statusId,
      issue_description: issue_description || 'Khách yêu cầu kiểm tra toàn diện và tư vấn sửa chữa',
      total_cost: totalCost,
      expected_completion: appointment_date || null,
      internal_tech_notes: fullNote,
      is_urgent: Boolean(is_urgent),
      customer_backup_consent: true,
      warranty_period_months: 6,
    }, { transaction });

    // Gán dịch vụ nếu có
    for (const srv of servicesToAdd) {
      await OrderService.create({
        order_id: order.id,
        service_id: srv.id,
        price_applied: parseFloat(srv.base_price || 0),
      }, { transaction });
    }

    // Ghi nhận lịch sử tạo đơn
    await OrderStatusHistory.create({
      order_id: order.id,
      status_id: 1,
      updated_by: customer.id,
      note: 'Khách hàng gửi thông tin đặt lịch dịch vụ từ Landing Page',
    }, { transaction });

    // Nếu đã tự động gán KTV, ghi lịch sử tiếp nhận phân công
    if (assignedTech) {
      await OrderStatusHistory.create({
        order_id: order.id,
        status_id: 2,
        updated_by: customer.id,
        note: `Hệ thống tự động phân công kỹ thuật viên: ${assignedTech.full_name} (${assignedTech.specialty})`,
      }, { transaction });
    }

    await transaction.commit();

    // Phát thông báo realtime
    try {
      await notifService.createNotification({
        role: 'admin',
        title: `Đơn đặt lịch mới #${order_code}${assignedTech ? ' (Đã tự động phân KTV)' : ''}`,
        message: `Khách hàng ${customer.full_name} (${cleanPhone}) vừa đặt lịch sửa ${finalModelName}${assignedTech ? ` - Tự động phân công KTV ${assignedTech.full_name}` : ''}`,
        type: 'order_created',
        orderId: order.id,
        link: '/admin/orders',
      });

      if (assignedTech) {
        await notifService.createNotification({
          userId: assignedTech.id,
          role: 'technician',
          title: `Có đơn đặt lịch mới được phân công #${order_code}`,
          message: `Hệ thống đã tự động phân công bạn phụ trách đơn sửa ${finalModelName} cho khách ${customer.full_name} (${cleanPhone})`,
          type: 'order_assigned',
          orderId: order.id,
          link: '/tech/tasks',
        });

        await notifService.createNotification({
          userId: customer.id,
          role: 'customer',
          title: `Đơn đặt lịch #${order_code} đã có kỹ thuật viên tiếp nhận`,
          message: `Kỹ thuật viên ${assignedTech.full_name} (${assignedTech.specialty}) đã được tự động phân công tiếp nhận thiết bị của bạn.`,
          type: 'order_assigned',
          orderId: order.id,
          link: '/customer/orders',
        });
      } else {
        await notifService.createNotification({
          role: 'technician',
          title: `Đơn mới chờ tiếp nhận #${order_code}`,
          message: `Thiết bị ${finalModelName} cần KTV phân công kiểm tra`,
          type: 'order_created',
          orderId: order.id,
          link: '/tech/tasks',
        });
      }
    } catch (notifErr) {
      console.warn('⚠️ Lỗi phát thông báo đặt lịch công khai:', notifErr.message);
    }

    const completeOrder = await getOrderById(order.id);
    return {
      order: sanitizeCustomerOrder(completeOrder),
      order_code,
      receive_method: isHomePickup ? 'at_home' : 'at_store',
      customer: {
        id: customer.id,
        full_name: customer.full_name,
        phone: customer.phone,
        email: customer.email,
      },
      technician: assignedTech ? {
        id: assignedTech.id,
        full_name: assignedTech.full_name,
        email: assignedTech.email,
        phone: assignedTech.phone,
        specialty: assignedTech.specialty,
      } : (completeOrder?.technician || null),
      assigned_technician: assignedTech ? {
        id: assignedTech.id,
        full_name: assignedTech.full_name,
        email: assignedTech.email,
        phone: assignedTech.phone,
        specialty: assignedTech.specialty,
      } : (completeOrder?.technician || null),
      dispatch_reason: autoDispatch?.reason || null,
    };
  } catch (err) {
    await transaction.rollback();
    throw err;
  }
};

// ======================================================
// PUBLIC ORDER TRACKING (Tra cứu tiến độ đơn công khai — TC-29)
// - Khớp chính xác mã đơn (KHÔNG dùng LIKE mờ) hoặc đúng SĐT đầy đủ
// - Ẩn hoàn toàn passcode, internal_tech_notes, email/địa chỉ khách
// ======================================================
const publicTrack = async (query) => {
  const { code, phone } = query;
  if (!code && !phone) {
    const err = new Error('Vui lòng cung cấp mã đơn hàng hoặc số điện thoại để tra cứu');
    err.statusCode = 400;
    throw err;
  }

  let orders = [];

  if (code && String(code).trim()) {
    const cleanCode = String(code).trim().toUpperCase().replace(/^#/, '');
    // Yêu cầu khớp chính xác mã đơn hàng đầy đủ (chặn tra cứu mờ kiểu 'RP-2026')
    if (cleanCode.length >= 10) {
      const order = await RepairOrder.findOne({
        where: { order_code: cleanCode },
        include: ORDER_DETAIL_INCLUDES,
        order: [
          [{ model: OrderStatusHistory, as: 'statusHistory' }, 'created_at', 'ASC'],
        ],
      });
      if (order) orders.push(order);
    }
  } else if (phone && String(phone).trim()) {
    let cleanPhone = String(phone).trim().replace(/[^0-9]/g, '');
    if (cleanPhone.startsWith('84') && cleanPhone.length === 11) {
      cleanPhone = '0' + cleanPhone.slice(2);
    }
    if (/^0\d{9,10}$/.test(cleanPhone)) {
      const user = await User.findOne({ where: { phone: cleanPhone } });
      if (user) {
        orders = await RepairOrder.findAll({
          where: { customer_id: user.id },
          include: ORDER_DETAIL_INCLUDES,
          order: [
            ['created_at', 'DESC'],
            [{ model: OrderStatusHistory, as: 'statusHistory' }, 'created_at', 'ASC'],
          ],
          limit: 10,
        });
      }
    }
  }

  return orders.map(sanitizePublicOrder);
};

// ======================================================
// AI SMART DISPATCH: ĐỀ XUẤT VÀ TỰ ĐỘNG GIAO VIỆC CHO KTV
// ======================================================
const getAiDispatchRecommendation = async (orderId) => {
  const order = await RepairOrder.findByPk(orderId, {
    include: ORDER_DETAIL_INCLUDES,
  });

  if (!order) {
    const err = new Error('Không tìm thấy đơn hàng cần phân bổ');
    err.statusCode = 404;
    throw err;
  }

  const brandName = order.device?.brand?.brand_name || '';
  const categoryName = order.device?.category?.category_name || '';
  const modelName = order.device?.model_name || '';
  const issueDescription = order.issue_description || '';

  const rec = await findBestTechnicianCandidate({
    brandName,
    categoryName,
    modelName,
    issueDescription,
  });

  if (!rec || !rec.bestCandidate) {
    const err = new Error('Hệ thống chưa có kỹ thuật viên khả dụng để phân bổ');
    err.statusCode = 400;
    throw err;
  }

  return {
    order_id: order.id,
    order_code: order.order_code,
    device_name: `${brandName} ${modelName}`.trim(),
    issue_description: order.issue_description,
    recommended_technician: rec.bestCandidate,
    reason: rec.reason,
    all_candidates: rec.allCandidates,
  };
};

const aiDispatchOrder = async (orderId, adminId, preferredTechId = null) => {
  let targetTechId = preferredTechId;
  let dispatchReason = '';

  if (!targetTechId) {
    const rec = await getAiDispatchRecommendation(orderId);
    targetTechId = rec.recommended_technician.id;
    dispatchReason = rec.reason;
  } else {
    dispatchReason = 'Admin xác nhận chỉ định phân công theo hệ thống AI';
  }

  // Thực hiện phân công
  const assigned = await assignTechnician(orderId, targetTechId, adminId);
  return {
    assigned_order: assigned,
    technician_id: targetTechId,
    reason: dispatchReason,
  };
};

module.exports = {
  createOrder, getOrders, getOrderById, getOrderByCode,
  updateOrderStatus, addOrderItems, cancelOrder,
  removeOrderService, removeOrderSparePart,
  assignTechnician, receiveDevice, updateCostAndTime,
  completeOrder, deliverOrder,
  getMyTasks, getOrderHistory,
  getDeviceWarrantyHistory, getTechnicianPerformance,
  publicBooking, publicTrack,
  findBestTechnicianCandidate,
  getAiDispatchRecommendation, aiDispatchOrder,
  calculateOrderTotal, computeWarrantyExpiryDate,
};


