'use strict';

/**
 * AI PROXY ROUTE — /api/ai/*
 *
 * Proxies requests from BE to the Python AI Service (FastAPI on port 8000)
 * - Public endpoints: /chat, /health, /session/:sessionId
 * - Admin-only endpoints (JWT + Admin role + internal X-AI-Admin-Key):
 *   /stats, /llm-status, /knowledge/*, /documents*, /reindex
 */

const router = require('express').Router();
const http = require('http');
const https = require('https');
const multer = require('multer');
const path = require('path');
const jwt = require('jsonwebtoken');
const jwtConfig = require('../config/jwt');
const { verifyToken, checkRole } = require('../middlewares/auth.middleware');
const { aiChatLimiter } = require('../middlewares/rateLimit.middleware');

const getAIServiceUrl = () => process.env.AI_SERVICE_URL || 'http://localhost:8000';
const getAIAdminKey = () => (process.env.AI_INTERNAL_API_KEY || '').trim();

const knowledgeUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 20 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowedExts = new Set(['.pdf', '.docx', '.txt', '.md', '.markdown']);
    const ext = path.extname(file.originalname || '').toLowerCase();
    if (!allowedExts.has(ext)) {
      const err = new Error(`Định dạng ${ext} không được hỗ trợ. Chỉ chấp nhận PDF, DOCX, TXT hoặc MD.`);
      err.statusCode = 400;
      return cb(err, false);
    }
    return cb(null, true);
  },
});

/**
 * Generic proxy function (JSON)
 */
async function proxyToAI(req, res, targetPath, method = 'POST', body = null, { isAdmin = false } = {}) {
  const url = new URL(`${getAIServiceUrl()}${targetPath}`);

  return new Promise((resolve) => {
    const protocol = url.protocol === 'https:' ? https : http;
    const clientIp =
      req.headers?.['cf-connecting-ip'] ||
      (typeof req.headers?.['x-forwarded-for'] === 'string' ? req.headers['x-forwarded-for'].split(',')[0].trim() : '') ||
      req.ip ||
      '';
    const headers = {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      ...(clientIp ? { 'X-Forwarded-For': String(clientIp) } : {}),
    };
    if (isAdmin) {
      const adminKey = getAIAdminKey();
      if (adminKey) {
        headers['X-AI-Admin-Key'] = adminKey;
      }
    }

    const options = {
      hostname: url.hostname,
      port: url.port || (url.protocol === 'https:' ? 443 : 80),
      path: url.pathname + url.search,
      method,
      headers,
      timeout: 60000, // 60s timeout for AI responses
    };

    const proxyReq = protocol.request(options, (proxyRes) => {
      let data = '';
      proxyRes.on('data', (chunk) => { data += chunk; });
      proxyRes.on('end', () => {
        if (res.headersSent) return resolve();
        const statusCode = proxyRes.statusCode || 200;
        try {
          const parsed = JSON.parse(data);
          res.status(statusCode).json(parsed);
          resolve();
        } catch (e) {
          if (isAdmin) {
            res.status(statusCode).json({ status: statusCode >= 400 ? 'error' : 'success', message: data });
          } else {
            res.status(statusCode).json({ reply: data, model: 'ai-proxy' });
          }
          resolve();
        }
      });
    });

    proxyReq.on('error', (err) => {
      if (res.headersSent) return resolve();
      console.error('[AI Proxy] Connection error:', err.message);
      if (isAdmin) {
        res.status(503).json({
          status: 'error',
          message: 'Không thể kết nối đến dịch vụ AI. Vui lòng kiểm tra AI service.',
          data: null,
        });
        return resolve();
      }
      // Fallback response when AI service is down for public chat
      res.status(200).json({
        reply: 'Xin lỗi, dịch vụ AI đang khởi động. Vui lòng thử lại sau ít giây hoặc gọi **1800-6868** để được hỗ trợ! 📞',
        model: 'fallback',
        session_id: req.body?.session_id || `sess_${Date.now()}`,
        sources: [],
      });
      resolve();
    });

    proxyReq.on('timeout', () => {
      proxyReq.destroy();
      if (res.headersSent) return resolve();
      if (isAdmin) {
        res.status(504).json({
          status: 'error',
          message: 'Dịch vụ AI phản hồi quá thời gian quy định',
          data: null,
        });
        return resolve();
      }
      res.status(200).json({
        reply: 'Phản hồi mất quá nhiều thời gian. Vui lòng thử lại hoặc gọi **1800-6868**! 📞',
        model: 'timeout-fallback',
        session_id: req.body?.session_id || `sess_${Date.now()}`,
        sources: [],
      });
      resolve();
    });

    if (body) {
      const bodyStr = JSON.stringify(body);
      proxyReq.setHeader('Content-Length', Buffer.byteLength(bodyStr));
      proxyReq.write(bodyStr);
    }

    proxyReq.end();
  });
}

/**
 * Multipart proxy helper for Admin knowledge document upload
 */
async function proxyMultipartUploadToAI(req, res) {
  if (!req.file) {
    return res.status(400).json({ status: 'error', message: 'Vui lòng chọn tệp tài liệu để tải lên', data: null });
  }

  const url = new URL(`${getAIServiceUrl()}/knowledge/upload`);
  const boundary = `----FixMateBoundary${Date.now().toString(16)}`;
  const safeFilename = path.basename(req.file.originalname || 'document.txt').replace(/["\r\n]/g, '_');
  const sourceVal = String(req.body?.source || 'admin_upload').replace(/[\r\n]/g, '');

  const part1 = Buffer.from(
    `--${boundary}\r\n` +
    `Content-Disposition: form-data; name="source"\r\n\r\n` +
    `${sourceVal}\r\n` +
    `--${boundary}\r\n` +
    `Content-Disposition: form-data; name="file"; filename="${safeFilename}"\r\n` +
    `Content-Type: ${req.file.mimetype || 'application/octet-stream'}\r\n\r\n`,
    'utf8'
  );
  const partEnd = Buffer.from(`\r\n--${boundary}--\r\n`, 'utf8');
  const payload = Buffer.concat([part1, req.file.buffer, partEnd]);

  return new Promise((resolve) => {
    const protocol = url.protocol === 'https:' ? https : http;
    const headers = {
      'Content-Type': `multipart/form-data; boundary=${boundary}`,
      'Content-Length': payload.length,
      'Accept': 'application/json',
    };
    const adminKey = getAIAdminKey();
    if (adminKey) {
      headers['X-AI-Admin-Key'] = adminKey;
    }

    const proxyReq = protocol.request({
      hostname: url.hostname,
      port: url.port || (url.protocol === 'https:' ? 443 : 80),
      path: url.pathname + url.search,
      method: 'POST',
      headers,
      timeout: 60000,
    }, (proxyRes) => {
      let data = '';
      proxyRes.on('data', (chunk) => { data += chunk; });
      proxyRes.on('end', () => {
        if (res.headersSent) return resolve();
        const statusCode = proxyRes.statusCode || 200;
        try {
          res.status(statusCode).json(JSON.parse(data));
        } catch (_) {
          res.status(statusCode).json({ status: statusCode >= 400 ? 'error' : 'success', message: data });
        }
        resolve();
      });
    });

    proxyReq.on('error', (err) => {
      if (res.headersSent) return resolve();
      console.error('[AI Proxy Upload] Error:', err.message);
      res.status(503).json({ status: 'error', message: 'Không thể tải tài liệu lên dịch vụ AI', data: null });
      resolve();
    });

    proxyReq.on('timeout', () => {
      proxyReq.destroy();
      if (res.headersSent) return resolve();
      res.status(504).json({ status: 'error', message: 'Tải tài liệu lên AI quá thời gian quy định', data: null });
      resolve();
    });

    proxyReq.write(payload);
    proxyReq.end();
  });
}

// ─── PUBLIC: POST /api/ai/chat ────────────────────────────────────────────────
router.post('/chat', aiChatLimiter, async (req, res) => {
  try {
    const { message, session_id, sessionId, history = [] } = req.body;
    const effectiveSessionId = session_id || sessionId;

    if (!message || typeof message !== 'string' || !message.trim()) {
      return res.status(400).json({ error: 'message is required' });
    }

    // Chỉ lấy user_id từ JWT hợp lệ còn hiệu lực (kiểm tra is_active và token_version trong DB)
    let authenticatedUserId = null;
    try {
      const authHeader = req.headers['authorization'];
      if (authHeader && authHeader.startsWith('Bearer ')) {
        const decoded = jwt.verify(authHeader.slice(7), jwtConfig.secret);
        if (decoded?.id) {
          const { User } = require('../models');
          const dbUser = await User.findByPk(decoded.id, {
            attributes: ['id', 'is_active', 'token_version'],
          });
          if (
            dbUser &&
            dbUser.is_active &&
            Number(decoded.token_version ?? 0) === Number(dbUser.token_version ?? 0)
          ) {
            authenticatedUserId = dbUser.id;
          }
        }
      }
    } catch (_) {
      authenticatedUserId = null;
    }

    await proxyToAI(req, res, '/chat', 'POST', {
      message: message.trim(),
      session_id: effectiveSessionId,
      history,
      user_id: authenticatedUserId,
    });

    // Also save to chat_history (fire-and-forget)
    try {
      const { ChatHistory } = require('../models');
      const persistedSessionId = effectiveSessionId || `SESS-${Date.now()}-${Math.random().toString(36).substr(2, 7).toUpperCase()}`;
      await ChatHistory.bulkCreate([
        { user_id: authenticatedUserId, session_id: persistedSessionId, sender_type: 'USER', message: message.trim() },
      ]);
    } catch (dbErr) {
      console.warn('[AI Chat] Failed to save to chat_history:', dbErr.message);
    }
  } catch (err) {
    console.error('[/api/ai/chat] Error:', err.message);
    res.status(200).json({
      reply: 'Có lỗi xảy ra. Vui lòng thử lại sau hoặc gọi 1800-6868.',
      model: 'error-fallback',
      session_id: req.body?.session_id || `sess_${Date.now()}`,
      sources: [],
    });
  }
});

// ─── PUBLIC: GET /api/ai/health ───────────────────────────────────────────────
router.get('/health', async (req, res) => {
  await proxyToAI(req, res, '/health', 'GET');
});

// ─── PUBLIC: DELETE /api/ai/session/:sessionId ────────────────────────────────
router.delete('/session/:sessionId', async (req, res) => {
  const sid = String(req.params.sessionId || '').trim();
  if (!/^[a-zA-Z0-9_-]{4,100}$/.test(sid)) {
    return res.status(400).json({ status: 'error', message: 'session_id không hợp lệ', data: null });
  }
  await proxyToAI(req, res, `/sessions/${encodeURIComponent(sid)}`, 'DELETE');
});

// =============================================================================
// ADMIN-ONLY ROUTES (Bắt buộc đăng nhập & có quyền Admin)
// =============================================================================
const requireAdmin = [verifyToken, checkRole(['Admin'])];

// ─── GET /api/ai/stats ────────────────────────────────────────────────────────
router.get('/stats', ...requireAdmin, async (req, res) => {
  await proxyToAI(req, res, '/knowledge/stats', 'GET', null, { isAdmin: true });
});

// ─── GET /api/ai/llm-status ───────────────────────────────────────────────────
router.get('/llm-status', ...requireAdmin, async (req, res) => {
  await proxyToAI(req, res, '/llm/status', 'GET', null, { isAdmin: true });
});

// ─── POST /api/ai/knowledge/reload ────────────────────────────────────────────
router.post('/knowledge/reload', ...requireAdmin, async (req, res) => {
  await proxyToAI(req, res, '/knowledge/reload-db', 'POST', {}, { isAdmin: true });
});

// ─── POST /api/ai/knowledge/add ───────────────────────────────────────────────
router.post('/knowledge/add', ...requireAdmin, async (req, res) => {
  await proxyToAI(req, res, '/knowledge/add', 'POST', req.body, { isAdmin: true });
});

// ─── POST /api/ai/knowledge/upload ────────────────────────────────────────────
router.post('/knowledge/upload', ...requireAdmin, knowledgeUpload.single('file'), async (req, res) => {
  await proxyMultipartUploadToAI(req, res);
});

// ─── Document Files Management (RAG) ──────────────────────────────────────────
router.get('/documents', ...requireAdmin, async (req, res) => {
  await proxyToAI(req, res, '/knowledge/documents', 'GET', null, { isAdmin: true });
});

router.get('/documents/:filename', ...requireAdmin, async (req, res) => {
  const enc = encodeURIComponent(req.params.filename);
  await proxyToAI(req, res, `/knowledge/documents/${enc}`, 'GET', null, { isAdmin: true });
});

router.post('/documents', ...requireAdmin, async (req, res) => {
  await proxyToAI(req, res, '/knowledge/documents', 'POST', req.body, { isAdmin: true });
});

router.put('/documents/:filename', ...requireAdmin, async (req, res) => {
  const enc = encodeURIComponent(req.params.filename);
  await proxyToAI(req, res, `/knowledge/documents/${enc}`, 'PUT', req.body, { isAdmin: true });
});

router.delete('/documents/:filename', ...requireAdmin, async (req, res) => {
  const enc = encodeURIComponent(req.params.filename);
  await proxyToAI(req, res, `/knowledge/documents/${enc}`, 'DELETE', null, { isAdmin: true });
});

router.post('/reindex', ...requireAdmin, async (req, res) => {
  await proxyToAI(req, res, '/knowledge/reindex', 'POST', {}, { isAdmin: true });
});

module.exports = router;
