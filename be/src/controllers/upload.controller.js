'use strict';

const path = require('path');
const fs   = require('fs');
const { OrderAttachment, RepairOrder, User, SparePart } = require('../models');
const { successResponse, createdResponse } = require('../utils/response');

const BASE_UPLOAD_DIR = path.resolve(__dirname, '../../uploads');
const ALLOWED_IMAGE_EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif']);
const ALLOWED_ORDER_FILE_TYPES = new Set([
  'before_repair',
  'after_repair',
  'document',
  'receipt',
  'other',
]);

/**
 * Helper: Lấy tên vai trò chuẩn xác dù req.user là instance Sequelize (req.user.role.role_name) hay mock string
 */
const getUserRoleName = (user) => {
  if (!user) return '';
  if (typeof user.role === 'string') return user.role;
  if (user.role?.role_name) return user.role.role_name;
  if (user.Role?.role_name) return user.Role.role_name;
  if (user.role_id === 1) return 'Admin';
  if (user.role_id === 2) return 'Technician';
  if (user.role_id === 3) return 'Customer';
  return '';
};

/**
 * Helper: Giải mã tên file tiếng Việt UTF-8 bị Multer/Busboy đọc nhầm dưới dạng Latin-1
 */
const decodeUploadedFilename = (rawName) => {
  const str = String(rawName || '');
  if (!str || !/[^\x00-\x7F]/.test(str)) return str;
  try {
    const decoded = Buffer.from(str, 'latin1').toString('utf8');
    if (!decoded.includes('\uFFFD') && Buffer.from(decoded, 'utf8').toString('latin1') === str) {
      return decoded;
    }
  } catch (_) {
    // fallback giữ nguyên chuỗi gốc
  }
  return str;
};

/**
 * Helper: Tạo public URL từ file object
 */
const getFileUrl = (file, subfolder = 'orders') => {
  return `/uploads/${subfolder}/${file.filename}`;
};

/**
 * Helper: Dọn tệp vừa upload nếu bước kiểm tra sau Multer bị từ chối
 */
const cleanupUploadedFile = (file) => {
  if (!file?.path) return;
  try {
    if (fs.existsSync(file.path)) {
      fs.unlinkSync(file.path);
    }
  } catch (err) {
    console.warn('Không thể dọn tệp tạm:', err.message);
  }
};

// ==============================================================
// 1. TẢI LÊN FILE ĐƠN LẺ (GENERIC)
// POST /api/upload/single
// ==============================================================
const uploadSingle = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ status: 'error', message: 'Vui lòng chọn tệp để tải lên', data: null });
    }

    const subfolder = req._uploadSubfolder || 'orders';
    const fileUrl = getFileUrl(req.file, subfolder);

    return successResponse(res, 'Tải lên tệp thành công', {
      file_url:  fileUrl,
      file_name: decodeUploadedFilename(req.file.originalname),
      file_size: req.file.size,
      mime_type: req.file.mimetype,
      filename:  req.file.filename,
    });
  } catch (err) { next(err); }
};

// ==============================================================
// 2. TẢI LÊN NHIỀU FILE
// POST /api/upload/multiple
// ==============================================================
const uploadMultiple = async (req, res, next) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ status: 'error', message: 'Vui lòng chọn ít nhất một tệp để tải lên', data: null });
    }

    const subfolder = req._uploadSubfolder || 'orders';
    const uploadedFiles = req.files.map((f) => ({
      file_url:  getFileUrl(f, subfolder),
      file_name: decodeUploadedFilename(f.originalname),
      file_size: f.size,
      mime_type: f.mimetype,
      filename:  f.filename,
    }));

    return successResponse(res, `Đã tải lên ${uploadedFiles.length} tệp thành công`, uploadedFiles);
  } catch (err) { next(err); }
};

// ==============================================================
// 3. THÊM TỆP ĐÍNH KÈM VÀO ĐƠN HÀNG (ẢNH TRƯỚC/SAU, TÀI LIỆU)
// POST /api/orders/:id/attachments
// ==============================================================
const addOrderAttachment = async (req, res, next) => {
  try {
    const orderId = req.params.id;
    const roleName = getUserRoleName(req.user);
    const order = await RepairOrder.findByPk(orderId);
    if (!order) {
      cleanupUploadedFile(req.file);
      return res.status(404).json({ status: 'error', message: 'Không tìm thấy đơn sửa chữa', data: null });
    }

    if (roleName === 'Customer' && Number(order.customer_id) !== Number(req.user.id)) {
      cleanupUploadedFile(req.file);
      return res.status(403).json({ status: 'error', message: 'Bạn không có quyền tải tệp lên đơn sửa chữa này', data: null });
    }

    if (!req.file) {
      return res.status(400).json({ status: 'error', message: 'Vui lòng đính kèm ảnh hoặc tài liệu', data: null });
    }

    const { file_type = 'before_repair', caption = '' } = req.body;
    if (!ALLOWED_ORDER_FILE_TYPES.has(file_type)) {
      cleanupUploadedFile(req.file);
      return res.status(400).json({ status: 'error', message: 'Phân loại tệp đính kèm không hợp lệ', data: null });
    }

    if (roleName === 'Customer' && !['before_repair', 'document'].includes(file_type)) {
      cleanupUploadedFile(req.file);
      return res.status(403).json({ status: 'error', message: 'Khách hàng chỉ có thể tải ảnh tình trạng ban đầu hoặc tài liệu liên quan', data: null });
    }

    const subfolder = req._uploadSubfolder || 'orders';
    const fileUrl = `/uploads/${subfolder}/${req.file.filename}`;
    const originalName = decodeUploadedFilename(req.file.originalname || req.file.filename).slice(0, 255);
    const cleanCaption = String(caption || '').trim().slice(0, 255) || originalName;

    const attachment = await OrderAttachment.create({
      order_id:    orderId,
      file_type,
      file_url:    fileUrl,
      file_name:   originalName,
      file_size:   req.file.size,
      mime_type:   req.file.mimetype,
      caption:     cleanCaption,
      uploaded_by: req.user ? req.user.id : null,
    });

    const enrichedAttachment = await OrderAttachment.findByPk(attachment.id, {
      include: [{ model: User, as: 'uploader', attributes: ['id', 'full_name', 'email'] }],
    });

    return createdResponse(res, 'Thêm tệp đính kèm vào đơn hàng thành công', enrichedAttachment || attachment);
  } catch (err) {
    cleanupUploadedFile(req.file);
    next(err);
  }
};

// ==============================================================
// 4. LẤY DANH SÁCH TỆP ĐÍNH KÈM CỦA ĐƠN HÀNG
// GET /api/orders/:id/attachments
// ==============================================================
const getOrderAttachments = async (req, res, next) => {
  try {
    const orderId = req.params.id;
    const roleName = getUserRoleName(req.user);
    const order = await RepairOrder.findByPk(orderId, { attributes: ['id', 'customer_id'] });
    if (!order) {
      return res.status(404).json({ status: 'error', message: 'Không tìm thấy đơn sửa chữa', data: null });
    }

    if (roleName === 'Customer' && Number(order.customer_id) !== Number(req.user.id)) {
      return res.status(403).json({ status: 'error', message: 'Bạn không có quyền xem hồ sơ tệp đính kèm của đơn này', data: null });
    }

    const attachments = await OrderAttachment.findAll({
      where: { order_id: orderId },
      include: [
        { model: User, as: 'uploader', attributes: ['id', 'full_name', 'email'] },
      ],
      order: [['created_at', 'DESC']],
    });

    return successResponse(res, 'Lấy danh sách tệp đính kèm thành công', attachments);
  } catch (err) { next(err); }
};

// ==============================================================
// 5. XÓA TỆP ĐÍNH KÈM KHỎI ĐƠN HÀNG
// DELETE /api/orders/:id/attachments/:attachmentId
// ==============================================================
const deleteOrderAttachment = async (req, res, next) => {
  try {
    const { id: orderId, attachmentId } = req.params;
    const attachment = await OrderAttachment.findOne({
      where: { id: attachmentId, order_id: orderId },
    });

    if (!attachment) {
      return res.status(404).json({ status: 'error', message: 'Không tìm thấy tệp đính kèm', data: null });
    }

    // Xóa file vật lý an toàn trong phạm vi BASE_UPLOAD_DIR
    try {
      const normalizedRel = String(attachment.file_url || '').replace(/^\/+/, '');
      if (normalizedRel.startsWith('uploads/')) {
        const physicalPath = path.resolve(__dirname, '../../', normalizedRel);
        const relToBase = path.relative(BASE_UPLOAD_DIR, physicalPath);
        if (relToBase && !relToBase.startsWith('..') && !path.isAbsolute(relToBase) && fs.existsSync(physicalPath)) {
          fs.unlinkSync(physicalPath);
        }
      }
    } catch (fsErr) {
      console.warn('Không thể xóa file vật lý:', fsErr.message);
    }

    await attachment.destroy();
    return successResponse(res, 'Xóa tệp đính kèm thành công', { id: attachmentId });
  } catch (err) { next(err); }
};

// ==============================================================
// 6. CẬP NHẬT AVATAR TÀI KHOẢN (chỉ chấp nhận tệp hình ảnh)
// POST /api/upload/avatar
// ==============================================================
const updateAvatar = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ status: 'error', message: 'Vui lòng chọn ảnh đại diện', data: null });
    }

    const ext = path.extname(req.file.originalname || req.file.filename).toLowerCase();
    if (!ALLOWED_IMAGE_EXTS.has(ext)) {
      cleanupUploadedFile(req.file);
      return res.status(400).json({ status: 'error', message: 'Ảnh đại diện chỉ chấp nhận định dạng JPG, PNG, WEBP hoặc GIF', data: null });
    }

    const avatarUrl = `/uploads/avatars/${req.file.filename}`;
    await User.update({ avatar_url: avatarUrl }, { where: { id: req.user.id } });

    return successResponse(res, 'Cập nhật ảnh đại diện thành công', { avatar_url: avatarUrl });
  } catch (err) {
    cleanupUploadedFile(req.file);
    next(err);
  }
};

// ==============================================================
// 7. CẬP NHẬT ẢNH CHO LINH KIỆN KHO (chỉ chấp nhận tệp hình ảnh)
// POST /api/spare-parts/:id/image
// ==============================================================
const updatePartImage = async (req, res, next) => {
  try {
    const partId = req.params.id;
    const part = await SparePart.findByPk(partId);
    if (!part) {
      cleanupUploadedFile(req.file);
      return res.status(404).json({ status: 'error', message: 'Không tìm thấy linh kiện', data: null });
    }

    if (!req.file) {
      return res.status(400).json({ status: 'error', message: 'Vui lòng chọn ảnh linh kiện', data: null });
    }

    const ext = path.extname(req.file.originalname || req.file.filename).toLowerCase();
    if (!ALLOWED_IMAGE_EXTS.has(ext)) {
      cleanupUploadedFile(req.file);
      return res.status(400).json({ status: 'error', message: 'Ảnh linh kiện chỉ chấp nhận định dạng JPG, PNG, WEBP hoặc GIF', data: null });
    }

    const imageUrl = `/uploads/parts/${req.file.filename}`;
    await part.update({ image_url: imageUrl });

    return successResponse(res, 'Cập nhật ảnh linh kiện thành công', { id: partId, image_url: imageUrl });
  } catch (err) {
    cleanupUploadedFile(req.file);
    next(err);
  }
};

module.exports = {
  uploadSingle,
  uploadMultiple,
  addOrderAttachment,
  getOrderAttachments,
  deleteOrderAttachment,
  updateAvatar,
  updatePartImage,
};
