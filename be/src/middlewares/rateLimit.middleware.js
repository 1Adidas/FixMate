'use strict';

/**
 * ============================================================
 * RATE LIMIT MIDDLEWARE (Sliding-Window In-Memory, Zero-Dependency)
 * ============================================================
 * - Chính xác hơn Fixed Window (chống burst 2x ở biên cửa sổ).
 * - Hỗ trợ `skipSuccessfulRequests` (dùng cho login: đăng nhập đúng không bị trừ lượt).
 * - Tự động dọn dẹp bộ nhớ định kỳ + giới hạn maxKeys để chống memory leak.
 * - Trả chuẩn HTTP 429 + headers X-RateLimit-* & Retry-After.
 */

const MAX_STORE_KEYS = 5000;

const getClientIp = (req) => {
  const cfIp = req.headers?.['cf-connecting-ip'];
  const xff = req.headers?.['x-forwarded-for'];
  const firstXff = typeof xff === 'string' ? xff.split(',')[0].trim() : '';
  const raw = cfIp || firstXff || req.ip || req.socket?.remoteAddress || 'unknown';
  return String(raw).trim().replace(/^::ffff:/, '');
};

const createRateLimiter = ({
  name = 'default',
  windowMs = 5 * 60 * 1000,
  max = 100,
  message = 'Bạn thao tác quá nhanh. Vui lòng thử lại sau ít phút.',
  skipSuccessfulRequests = false,
  skip = null,
  keyGenerator = null,
} = {}) => {
  const store = new Map(); // key -> number[] (timestamps in ms)

  // Định kỳ dọn key đã hết hạn (unref để không giữ process khi tắt server)
  const cleanupInterval = setInterval(() => {
    const cutoff = Date.now() - windowMs;
    for (const [k, timestamps] of store.entries()) {
      const active = timestamps.filter((t) => t > cutoff);
      if (active.length === 0) {
        store.delete(k);
      } else {
        store.set(k, active);
      }
    }
  }, Math.min(windowMs, 60 * 1000));
  if (typeof cleanupInterval.unref === 'function') {
    cleanupInterval.unref();
  }

  return (req, res, next) => {
    if (typeof skip === 'function' && skip(req)) {
      return next();
    }

    const now = Date.now();
    const cutoff = now - windowMs;
    const key = typeof keyGenerator === 'function'
      ? `${name}:${keyGenerator(req)}`
      : `${name}:${getClientIp(req)}`;

    let timestamps = store.get(key) || [];
    timestamps = timestamps.filter((t) => t > cutoff);

    // Chống phình bộ nhớ khi bị scan từ nhiều IP giả
    if (!store.has(key) && store.size >= MAX_STORE_KEYS) {
      const firstKey = store.keys().next().value;
      if (firstKey) store.delete(firstKey);
    }

    if (timestamps.length >= max) {
      const oldestInWindow = timestamps[0] || now;
      const retryAfterSec = Math.max(1, Math.ceil((oldestInWindow + windowMs - now) / 1000));

      res.setHeader('X-RateLimit-Limit', String(max));
      res.setHeader('X-RateLimit-Remaining', '0');
      res.setHeader('X-RateLimit-Reset', String(Math.ceil((oldestInWindow + windowMs) / 1000)));
      res.setHeader('Retry-After', String(retryAfterSec));

      return res.status(429).json({
        status: 'error',
        message: `${message} (Thử lại sau ${retryAfterSec} giây)`,
        retry_after_seconds: retryAfterSec,
      });
    }

    timestamps.push(now);
    store.set(key, timestamps);

    const remaining = Math.max(0, max - timestamps.length);
    res.setHeader('X-RateLimit-Limit', String(max));
    res.setHeader('X-RateLimit-Remaining', String(remaining));
    res.setHeader('X-RateLimit-Reset', String(Math.ceil((now + windowMs) / 1000)));

    // Với các endpoint như /auth/login: nếu request thành công (2xx/3xx) thì hoàn lại lượt
    if (skipSuccessfulRequests) {
      res.on('finish', () => {
        if (res.statusCode < 400) {
          const list = store.get(key);
          if (list && list.length > 0) {
            const idx = list.lastIndexOf(now);
            if (idx !== -1) list.splice(idx, 1);
            if (list.length === 0) store.delete(key);
            else store.set(key, list);
          }
        }
      });
    }

    return next();
  };
};

// ============================================================
// CẤU HÌNH PRESET CHỐNG SPAM CHO TỪNG NHÓM API
// ============================================================

// 1. Toàn cục cho /api/* (bỏ qua /health)
const globalApiLimiter = createRateLimiter({
  name: 'global',
  windowMs: 5 * 60 * 1000,
  max: 300,
  skip: (req) => req.path === '/health' || req.path === '/api/health',
  message: 'Hệ thống nhận quá nhiều yêu cầu từ địa chỉ của bạn.',
});

// 2. Đăng nhập: tối đa 10 lần sai / 15 phút (đăng nhập đúng không bị trừ lượt)
const loginLimiter = createRateLimiter({
  name: 'auth_login',
  windowMs: 15 * 60 * 1000,
  max: 10,
  skipSuccessfulRequests: true,
  message: 'Bạn đã nhập sai mật khẩu quá nhiều lần.',
});

// 3. Đăng ký tài khoản: tối đa 8 lần / 15 phút / IP
const registerLimiter = createRateLimiter({
  name: 'auth_register',
  windowMs: 15 * 60 * 1000,
  max: 8,
  message: 'Bạn đã tạo quá nhiều tài khoản trong thời gian ngắn.',
});

// 4. Quên mật khẩu: tối đa 5 lần / 15 phút / IP
const forgotPasswordLimiter = createRateLimiter({
  name: 'auth_forgot',
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: 'Bạn đã gửi quá nhiều yêu cầu khôi phục mật khẩu.',
});

// 5. Đặt lịch công khai: tối đa 8 đơn / 10 phút / IP
const publicBookingLimiter = createRateLimiter({
  name: 'public_booking',
  windowMs: 10 * 60 * 1000,
  max: 8,
  message: 'Bạn đã gửi quá nhiều yêu cầu đặt lịch sửa chữa.',
});

// 6. Tra cứu đơn công khai: tối đa 30 lượt / 5 phút / IP
const publicTrackLimiter = createRateLimiter({
  name: 'public_track',
  windowMs: 5 * 60 * 1000,
  max: 30,
  message: 'Bạn đang tra cứu đơn hàng quá nhanh.',
});

// 7. Yêu cầu hỗ trợ / khiếu nại bảo hành: tối đa 8 lượt / 10 phút / User hoặc IP
const supportLimiter = createRateLimiter({
  name: 'support_req',
  windowMs: 10 * 60 * 1000,
  max: 8,
  keyGenerator: (req) => (req.user?.id ? `u:${req.user.id}` : getClientIp(req)),
  message: 'Bạn đã gửi quá nhiều yêu cầu hỗ trợ trong thời gian ngắn.',
});

// 8. AI Chatbot: tối đa 25 tin nhắn / 5 phút / IP
const aiChatLimiter = createRateLimiter({
  name: 'ai_chat',
  windowMs: 5 * 60 * 1000,
  max: 25,
  message: 'Bạn gửi tin nhắn cho Trợ lý AI quá nhanh.',
});

module.exports = {
  createRateLimiter,
  globalApiLimiter,
  loginLimiter,
  registerLimiter,
  forgotPasswordLimiter,
  publicBookingLimiter,
  publicTrackLimiter,
  supportLimiter,
  aiChatLimiter,
};
