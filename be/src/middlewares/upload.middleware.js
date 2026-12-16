'use strict';

const multer = require('multer');
const path   = require('path');
const fs     = require('fs');

// Đảm bảo thư mục lưu trữ tồn tại
const ensureDirExists = (dirPath) => {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
};

const BASE_UPLOAD_DIR = path.resolve(__dirname, '../../uploads');
const ALLOWED_FOLDERS = new Set(['orders', 'parts', 'avatars', 'documents']);

ensureDirExists(BASE_UPLOAD_DIR);
for (const folder of ALLOWED_FOLDERS) {
  ensureDirExists(path.join(BASE_UPLOAD_DIR, folder));
}

// Danh sách phần mở rộng & MIME type hợp lệ (chặn tuyệt đối HTML/JS/SVG/PHP)
const ALLOWED_EXT_MIMES = {
  jpg:  new Set(['image/jpeg', 'image/pjpeg', 'application/octet-stream']),
  jpeg: new Set(['image/jpeg', 'image/pjpeg', 'application/octet-stream']),
  png:  new Set(['image/png', 'application/octet-stream']),
  webp: new Set(['image/webp', 'application/octet-stream']),
  gif:  new Set(['image/gif', 'application/octet-stream']),
  pdf:  new Set(['application/pdf', 'application/octet-stream']),
  doc:  new Set(['application/msword', 'application/octet-stream']),
  docx: new Set(['application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'application/zip', 'application/octet-stream']),
  xls:  new Set(['application/vnd.ms-excel', 'application/octet-stream']),
  xlsx: new Set(['application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'application/zip', 'application/octet-stream']),
  txt:  new Set(['text/plain', 'application/octet-stream']),
};

const BLOCKED_MIMES = new Set([
  'text/html',
  'application/xhtml+xml',
  'text/javascript',
  'application/javascript',
  'application/x-javascript',
  'image/svg+xml',
  'application/x-httpd-php',
  'text/x-php',
  'application/x-sh',
  'application/x-msdownload',
]);

/**
 * Kiểm tra & chuẩn hóa subfolder an toàn theo whitelist (chống Path Traversal)
 */
const resolveSafeSubfolder = (req) => {
  const rawFolder = req.query?.folder !== undefined && req.query.folder !== ''
    ? req.query.folder
    : (req.body?.folder !== undefined && req.body.folder !== '' ? req.body.folder : null);

  if (rawFolder !== null) {
    const cleaned = String(rawFolder).trim();
    if (/[\\/]|\.\.|\0/.test(cleaned) || !ALLOWED_FOLDERS.has(cleaned)) {
      const err = new Error(`Thư mục lưu trữ không hợp lệ ('${cleaned}'). Chỉ cho phép: ${[...ALLOWED_FOLDERS].join(', ')}`);
      err.statusCode = 400;
      throw err;
    }
    return cleaned;
  }

  const url = (req.originalUrl || req.url || '').toLowerCase();
  if (url.includes('spare-parts') || url.includes('part')) return 'parts';
  if (url.includes('avatar')) return 'avatars';
  if (url.includes('document')) return 'documents';
  return 'orders';
};

/**
 * Kiểm tra Magic Bytes thực tế của tệp đã tải lên (chống giả mạo đuôi tệp)
 */
const verifyMagicBytes = (filePath, ext) => {
  const fd = fs.openSync(filePath, 'r');
  try {
    const stat = fs.fstatSync(fd);
    if (stat.size === 0) {
      return { valid: false, reason: 'Tệp tải lên bị rỗng (0 bytes)' };
    }
    const readLen = Math.min(stat.size, 4096);
    const buf = Buffer.alloc(readLen);
    fs.readSync(fd, buf, 0, readLen, 0);

    switch (ext) {
      case 'jpg':
      case 'jpeg':
        if (buf.length >= 3 && buf[0] === 0xFF && buf[1] === 0xD8 && buf[2] === 0xFF) {
          return { valid: true };
        }
        return { valid: false, reason: 'Nội dung tệp không phải ảnh JPEG hợp lệ' };

      case 'png':
        if (
          buf.length >= 8 &&
          buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4E && buf[3] === 0x47 &&
          buf[4] === 0x0D && buf[5] === 0x0A && buf[6] === 0x1A && buf[7] === 0x0A
        ) {
          return { valid: true };
        }
        return { valid: false, reason: 'Nội dung tệp không phải ảnh PNG hợp lệ' };

      case 'gif': {
        const header = buf.slice(0, 6).toString('ascii');
        if (header === 'GIF87a' || header === 'GIF89a') {
          return { valid: true };
        }
        return { valid: false, reason: 'Nội dung tệp không phải ảnh GIF hợp lệ' };
      }

      case 'webp':
        if (
          buf.length >= 12 &&
          buf.slice(0, 4).toString('ascii') === 'RIFF' &&
          buf.slice(8, 12).toString('ascii') === 'WEBP'
        ) {
          return { valid: true };
        }
        return { valid: false, reason: 'Nội dung tệp không phải ảnh WEBP hợp lệ' };

      case 'pdf':
        if (buf.length >= 5 && buf.slice(0, 5).toString('ascii') === '%PDF-') {
          return { valid: true };
        }
        return { valid: false, reason: 'Nội dung tệp không phải tài liệu PDF hợp lệ' };

      case 'docx':
      case 'xlsx':
        if (
          buf.length >= 4 &&
          buf[0] === 0x50 && buf[1] === 0x4B &&
          (buf[2] === 0x03 || buf[2] === 0x05 || buf[2] === 0x07) &&
          (buf[3] === 0x04 || buf[3] === 0x06 || buf[3] === 0x08)
        ) {
          return { valid: true };
        }
        return { valid: false, reason: `Nội dung tệp không phải tài liệu .${ext} hợp lệ` };

      case 'doc':
      case 'xls':
        if (
          buf.length >= 8 &&
          buf[0] === 0xD0 && buf[1] === 0xCF && buf[2] === 0x11 && buf[3] === 0xE0 &&
          buf[4] === 0xA1 && buf[5] === 0xB1 && buf[6] === 0x1A && buf[7] === 0xE1
        ) {
          return { valid: true };
        }
        return { valid: false, reason: `Nội dung tệp không phải tài liệu .${ext} hợp lệ` };

      case 'txt': {
        // Chặn file nhị phân có null byte hoặc payload HTML/Script
        if (buf.includes(0x00)) {
          return { valid: false, reason: 'Tệp văn bản chứa dữ liệu nhị phân không hợp lệ' };
        }
        const preview = buf.toString('utf8').toLowerCase();
        if (/<script\b|<!doctype\s+html|<html\b|<svg\b|<iframe\b|<\?php|\bonerror\s*=|\bonload\s*=|javascript:/i.test(preview)) {
          return { valid: false, reason: 'Tệp văn bản chứa mã HTML/Script nguy hiểm bị từ chối' };
        }
        return { valid: true };
      }

      default:
        return { valid: false, reason: `Định dạng .${ext} không được hỗ trợ` };
    }
  } finally {
    fs.closeSync(fd);
  }
};

const cleanupFiles = (files) => {
  for (const f of files) {
    if (f?.path) {
      try {
        if (fs.existsSync(f.path)) fs.unlinkSync(f.path);
      } catch (_) {}
    }
  }
};

/**
 * Middleware hậu kiểm sau Multer: kiểm tra lại folder trong body và Magic Bytes thực tế của mọi file
 */
const validateUploadedFileContent = (req, res, next) => {
  const files = [];
  if (req.file) files.push(req.file);
  if (Array.isArray(req.files)) {
    files.push(...req.files);
  } else if (req.files && typeof req.files === 'object') {
    Object.values(req.files).forEach((arr) => {
      if (Array.isArray(arr)) files.push(...arr);
    });
  }

  // Phòng vệ trường hợp field `folder` gửi trong multipart body sau field file
  try {
    if (req.body?.folder !== undefined && req.body.folder !== '') {
      resolveSafeSubfolder(req);
    }
  } catch (folderErr) {
    cleanupFiles(files);
    return next(folderErr);
  }

  if (files.length === 0) return next();

  for (const file of files) {
    // Phòng vệ lớp 2: đảm bảo đường dẫn vật lý nằm gọn trong BASE_UPLOAD_DIR
    const resolvedFilePath = path.resolve(file.path);
    const rel = path.relative(BASE_UPLOAD_DIR, resolvedFilePath);
    if (!rel || rel.startsWith('..') || path.isAbsolute(rel)) {
      cleanupFiles(files);
      const err = new Error('Đường dẫn lưu trữ tệp không hợp lệ');
      err.statusCode = 400;
      return next(err);
    }

    const ext = path.extname(file.originalname || file.filename).toLowerCase().replace('.', '');
    const check = verifyMagicBytes(resolvedFilePath, ext);
    if (!check.valid) {
      cleanupFiles(files);
      const err = new Error(check.reason || 'Nội dung tệp không khớp với định dạng khai báo');
      err.statusCode = 400;
      return next(err);
    }
  }

  return next();
};

// Cấu hình Storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    try {
      const subfolder = resolveSafeSubfolder(req);
      const targetDir = path.resolve(BASE_UPLOAD_DIR, subfolder);
      const rel = path.relative(BASE_UPLOAD_DIR, targetDir);
      if (!rel || rel.startsWith('..') || path.isAbsolute(rel)) {
        const err = new Error('Thư mục lưu trữ không hợp lệ');
        err.statusCode = 400;
        return cb(err);
      }
      req._uploadSubfolder = subfolder;
      ensureDirExists(targetDir);
      cb(null, targetDir);
    } catch (err) {
      cb(err);
    }
  },
  filename: (req, file, cb) => {
    // Sinh tên file: timestamp-random-tên_gốc_sạch
    const ext = path.extname(file.originalname).toLowerCase();
    const cleanName = path.basename(file.originalname, ext)
      .replace(/[^a-zA-Z0-9_-]/g, '_')
      .slice(0, 30) || 'file';
    const uniqueSuffix = `${Date.now()}_${Math.round(Math.random() * 1E6)}`;
    cb(null, `${cleanName}_${uniqueSuffix}${ext}`);
  },
});

// Kiểm tra định dạng file (extension + MIME type)
const fileFilter = (req, file, cb) => {
  const ext = path.extname(file.originalname || '').toLowerCase().replace('.', '');
  const mime = String(file.mimetype || '').toLowerCase();

  if (!ext || !ALLOWED_EXT_MIMES[ext]) {
    const error = new Error(`Định dạng tệp không được hỗ trợ (.${ext}). Chỉ chấp nhận hình ảnh (jpg, png, webp, gif) hoặc tài liệu (pdf, doc, docx, xls, xlsx, txt).`);
    error.statusCode = 400;
    return cb(error, false);
  }

  if (BLOCKED_MIMES.has(mime) || (mime && !ALLOWED_EXT_MIMES[ext].has(mime))) {
    const error = new Error(`Loại MIME tệp (${mime}) không khớp hoặc không được phép cho định dạng .${ext}`);
    error.statusCode = 400;
    return cb(error, false);
  }

  return cb(null, true);
};

const multerInstance = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 20 * 1024 * 1024, // 20 MB max
  },
});

// Bọc các phương thức upload để MỌI route đều tự động chạy hậu kiểm Magic Bytes & Path Traversal
const upload = {
  single: (fieldName) => [multerInstance.single(fieldName), validateUploadedFileContent],
  array:  (fieldName, maxCount) => [multerInstance.array(fieldName, maxCount), validateUploadedFileContent],
  fields: (fields) => [multerInstance.fields(fields), validateUploadedFileContent],
  any:    () => [multerInstance.any(), validateUploadedFileContent],
  validateUploadedFileContent,
  ALLOWED_FOLDERS,
};

module.exports = upload;
