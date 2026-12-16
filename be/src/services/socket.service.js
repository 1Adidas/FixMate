'use strict';

const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const jwtConfig = require('../config/jwt');

let io = null;

const getSocketAllowedOrigins = () => {
  const raw = process.env.CORS_ORIGIN || 'http://localhost:3000,http://localhost:5173';
  return raw
    .split(',')
    .map((s) => s.trim())
    .filter((s) => s && s !== '*');
};

const initSocket = (httpServer) => {
  io = new Server(httpServer, {
    cors: {
      origin: (origin, callback) => {
        if (!origin || process.env.NODE_ENV !== 'production') {
          return callback(null, true);
        }
        const allowed = getSocketAllowedOrigins();
        if (allowed.includes(origin)) {
          return callback(null, true);
        }
        return callback(new Error('Origin không được phép kết nối Socket.IO'), false);
      },
      methods: ['GET', 'POST', 'PATCH', 'DELETE'],
      credentials: true,
    },
    transports: ['websocket', 'polling'],
  });

  // Middleware xác thực JWT bắt buộc + kiểm tra tài khoản active & token_version cho mọi kết nối Socket.IO
  io.use(async (socket, next) => {
    try {
      const rawToken = socket.handshake.auth?.token || socket.handshake.query?.token;
      if (!rawToken || typeof rawToken !== 'string') {
        return next(new Error('Vui lòng đăng nhập để kết nối Socket.IO'));
      }
      const cleanToken = rawToken.startsWith('Bearer ') ? rawToken.slice(7).trim() : rawToken.trim();
      if (!cleanToken) {
        return next(new Error('Token Socket.IO không hợp lệ'));
      }
      const decoded = jwt.verify(cleanToken, jwtConfig.secret);
      const { User, Role } = require('../models');
      const user = await User.findOne({
        where: { id: decoded.id },
        include: [{ model: Role, as: 'role', attributes: ['id', 'role_name'] }],
        attributes: ['id', 'email', 'role_id', 'is_active', 'token_version', 'password_changed_at'],
      });
      if (!user || !user.is_active) {
        return next(new Error('Tài khoản không tồn tại hoặc đã bị vô hiệu hóa'));
      }
      if (Number(decoded.token_version ?? 0) !== Number(user.token_version ?? 0)) {
        return next(new Error('Phiên đăng nhập đã hết hiệu lực do thay đổi mật khẩu hoặc trạng thái tài khoản'));
      }
      if (decoded.token_version === undefined && user.password_changed_at && decoded.iat) {
        const changedAtSec = Math.floor(new Date(user.password_changed_at).getTime() / 1000);
        if (decoded.iat < changedAtSec) {
          return next(new Error('Phiên đăng nhập đã hết hiệu lực do mật khẩu vừa thay đổi'));
        }
      }
      socket.user = {
        id: user.id,
        email: user.email,
        role_id: user.role_id,
        role: user.role ? user.role.role_name : decoded.role,
      };
      return next();
    } catch (err) {
      return next(new Error('Token Socket.IO không hợp lệ hoặc đã hết hạn'));
    }
  });

  io.on('connection', (socket) => {
    const user = socket.user;
    const allowedRooms = new Set();
    if (user) {
      // Tham gia phòng cá nhân theo user id
      const userRoom = `user_${user.id}`;
      socket.join(userRoom);
      allowedRooms.add(userRoom);

      // Tham gia phòng theo vai trò (admin, technician, customer)
      if (user.role) {
        const roleRoom = `role_${user.role.toLowerCase()}`;
        socket.join(roleRoom);
        allowedRooms.add(roleRoom);
      }

      console.log(`🔌 [Socket.IO] User ${user.email} (ID: ${user.id}, Role: ${user.role}) connected: ${socket.id}`);
    } else {
      console.log(`🔌 [Socket.IO] Guest connected: ${socket.id}`);
    }

    // Chỉ cho phép tham gia phòng thuộc chính tài khoản/vai trò hợp lệ của socket (chống nghe lén)
    socket.on('join_room', (roomName) => {
      if (typeof roomName === 'string' && allowedRooms.has(roomName)) {
        socket.join(roomName);
      }
    });

    socket.on('disconnect', (reason) => {
      // Disconnect cleanly
    });
  });

  return io;
};

const getIO = () => {
  if (!io) {
    throw new Error('Socket.io chưa được khởi tạo!');
  }
  return io;
};

/**
 * Gửi thông báo đến 1 user cụ thể
 */
const sendToUser = (userId, event, payload) => {
  if (!io) return;
  io.to(`user_${userId}`).emit(event, payload);
};

/**
 * Gửi thông báo đến toàn bộ người dùng thuộc 1 role
 * (admin, technician, customer)
 */
const sendToRole = (role, event, payload) => {
  if (!io) return;
  io.to(`role_${role.toLowerCase()}`).emit(event, payload);
};

/**
 * Gửi thông báo cho toàn bộ hệ thống
 */
const broadcast = (event, payload) => {
  if (!io) return;
  io.emit(event, payload);
};

/**
 * Ngắt toàn bộ kết nối Socket.IO đang mở của 1 user (khi đổi mật khẩu, khóa tài khoản hoặc đổi vai trò)
 */
const disconnectUserSockets = (userId) => {
  if (!io || !userId) return;
  try {
    io.in(`user_${userId}`).disconnectSockets(true);
  } catch (err) {
    console.warn('⚠️ Không thể ngắt socket của user:', err.message);
  }
};

module.exports = {
  initSocket,
  getIO,
  sendToUser,
  sendToRole,
  broadcast,
  disconnectUserSockets,
};
