'use strict';

require('dotenv').config();

const http            = require('http');
const app             = require('./app');
const { connectDB }   = require('./src/config/database');
const { initSocket }  = require('./src/services/socket.service');
// Import models để đảm bảo tất cả associations được load
require('./src/models');

const PORT = parseInt(process.env.PORT) || 5000;

const start = async () => {
  try {
    // Kết nối database
    await connectDB();

    // Khởi tạo HTTP server & Socket.IO
    const server = http.createServer(app);
    initSocket(server);

    // Khởi động server
    server.listen(PORT, () => {
      console.log('================================================');
      console.log(`🚀 Server đang chạy tại: http://localhost:${PORT}`);
      console.log(`📌 Môi trường: ${process.env.NODE_ENV || 'development'}`);
      console.log(`🗄️  Database: ${process.env.DB_NAME}@${process.env.DB_HOST}`);
      console.log(`📡 API Base: http://localhost:${PORT}/api`);
      console.log(`⚡ WebSocket (Socket.IO): Sẵn sàng kết nối realtime`);
      console.log('================================================');
    });
  } catch (error) {
    console.error('❌ Không thể khởi động server:', error.message);
    process.exit(1);
  }
};

// Xử lý tín hiệu tắt server một cách graceful
process.on('SIGTERM', () => {
  console.log('📴 Nhận tín hiệu SIGTERM - đang tắt server...');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('\n📴 Nhận tín hiệu SIGINT - đang tắt server...');
  process.exit(0);
});

// Bắt unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  console.error('⚠️  Unhandled Rejection tại:', promise, '| Lý do:', reason);
});

start();
