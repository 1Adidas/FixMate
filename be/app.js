'use strict';

require('dotenv').config();

const express = require('express');
const path    = require('path');
const cors    = require('cors');
const helmet  = require('helmet');
const morgan  = require('morgan');

const routes                        = require('./src/routes');
const { errorHandler, notFoundHandler } = require('./src/middlewares/errorHandler');

const app = express();
app.set('trust proxy', 1);

// =============================================
// SECURITY MIDDLEWARES
// =============================================
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
      fontSrc: ["'self'", 'https://fonts.gstatic.com', 'data:'],
      imgSrc: ["'self'", 'data:', 'blob:', 'https:'],
      connectSrc: ["'self'", 'ws:', 'wss:', 'http://localhost:*', 'https:'],
      upgradeInsecureRequests: null,
    },
  },
}));

// CORS - Kiểm soát chặt chẽ origin trong production
const parseAllowedOrigins = () => {
  const raw = process.env.CORS_ORIGIN || 'http://localhost:3000,http://localhost:5173';
  return raw
    .split(',')
    .map((s) => s.trim())
    .filter((s) => s && s !== '*');
};

app.use(cors({
  origin: (origin, callback) => {
    // Cho phép server-to-server / Postman / mobile (không có header Origin)
    if (!origin) {
      return callback(null, true);
    }
    const allowed = parseAllowedOrigins();
    if (process.env.NODE_ENV !== 'production') {
      // Môi trường dev cho phép localhost/127.0.0.1 và danh sách cấu hình
      if (allowed.includes(origin) || /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin)) {
        return callback(null, true);
      }
      return callback(null, true);
    }
    // Môi trường production: CHỈ cho phép origin nằm đúng trong whitelist CORS_ORIGIN
    if (allowed.includes(origin)) {
      return callback(null, true);
    }
    const corsErr = new Error(`Origin '${origin}' không được phép truy cập API theo chính sách CORS`);
    corsErr.statusCode = 403;
    return callback(corsErr, false);
  },
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept'],
  credentials: true,
}));

// =============================================
// REQUEST PARSING
// =============================================
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// =============================================
// LOGGING (dev chỉ dùng dev mode)
// =============================================
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
}

// =============================================
// STATIC FILES & UPLOADS (Chống thực thi script giả mạo)
// =============================================
app.use('/uploads', express.static(path.join(__dirname, 'uploads'), {
  dotfiles: 'deny',
  setHeaders: (res) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Content-Security-Policy', "default-src 'none'; sandbox");
  },
}));

// =============================================
// ROUTES
// =============================================
app.use('/api', routes);

// Phục vụ bản build Frontend (fe/dist) trên cùng 1 domain khi bật SERVE_FRONTEND=true
const fs = require('fs');
const feDistDir = path.resolve(__dirname, '../fe/dist');
const feIndexHtml = path.join(feDistDir, 'index.html');
if (process.env.SERVE_FRONTEND === 'true' && fs.existsSync(feIndexHtml)) {
  app.use(express.static(feDistDir));
  app.get('*', (req, res, next) => {
    if (
      req.path.startsWith('/api') ||
      req.path.startsWith('/uploads') ||
      req.path.startsWith('/socket.io')
    ) {
      return next();
    }
    return res.sendFile(feIndexHtml);
  });
} else {
  // Root endpoint
  app.get('/', (req, res) => {
    res.json({
      status:  'success',
      message: '🔧 Repair System API v1.0',
      docs:    '/api/health',
    });
  });
}

// =============================================
// ERROR HANDLING (phải ở cuối)
// =============================================
app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
