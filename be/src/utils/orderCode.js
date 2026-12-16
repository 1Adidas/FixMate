'use strict';

/**
 * Tạo mã đơn hàng duy nhất
 * Format: RP-YYYYMMDD-XXXX (VD: RP-20241215-0001)
 */

const generateOrderCode = () => {
  const now    = new Date();
  const year   = now.getFullYear();
  const month  = String(now.getMonth() + 1).padStart(2, '0');
  const day    = String(now.getDate()).padStart(2, '0');
  const random = Math.floor(1000 + Math.random() * 9000); // 4 chữ số random
  return `RP-${year}${month}${day}-${random}`;
};

/**
 * Tạo Session ID cho chatbot
 */
const generateSessionId = () => {
  return `SESS-${Date.now()}-${Math.random().toString(36).substring(2, 9).toUpperCase()}`;
};

module.exports = { generateOrderCode, generateSessionId };
