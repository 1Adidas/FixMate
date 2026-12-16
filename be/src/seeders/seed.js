'use strict';

/**
 * ================================================================
 * DATABASE SEEDER - Khớp với cấu trúc DB thực tế
 * Chạy: node src/seeders/seed.js
 * ================================================================
 */

require('dotenv').config({ path: require('path').resolve(__dirname, '../../.env') });

const { sequelize, connectDB } = require('../config/database');
const bcrypt = require('bcryptjs');

const seed = async () => {
  try {
    await connectDB();
    console.log('🌱 Bắt đầu seed dữ liệu...\n');

    // =============================================
    // 1. ROLES (roles: id, role_name, description)
    // =============================================
    console.log('📌 Seed Roles...');
    await sequelize.query(`
      INSERT IGNORE INTO roles (id, role_name, description)
      VALUES
        (1, 'Admin',      'Quản trị viên hệ thống'),
        (2, 'Technician', 'Kỹ thuật viên sửa chữa'),
        (3, 'Customer',   'Khách hàng')
    `);
    console.log('   ✅ 3 roles');

    // =============================================
    // 2. ORDER STATUSES (order_statuses: id, status_name)
    // =============================================
    console.log('📌 Seed Order Statuses...');
    await sequelize.query(`
      INSERT IGNORE INTO order_statuses (id, status_name)
      VALUES
        (1, 'Chờ xác nhận'),
        (2, 'Đã xác nhận'),
        (3, 'Đang sửa chữa'),
        (4, 'Hoàn thành'),
        (5, 'Đã bàn giao'),
        (6, 'Đã hủy'),
        (7, 'Chờ linh kiện')
    `);
    console.log('   ✅ 7 order statuses');

    // =============================================
    // 3. DEVICE CATEGORIES (device_categories: id, category_name)
    // =============================================
    console.log('📌 Seed Device Categories...');
    await sequelize.query(`
      INSERT IGNORE INTO device_categories (id, category_name)
      VALUES
        (1, 'Điện thoại'),
        (2, 'Laptop'),
        (3, 'Máy tính bảng'),
        (4, 'Máy tính để bàn'),
        (5, 'Đồng hồ thông minh'),
        (6, 'Tai nghe')
    `);
    console.log('   ✅ 6 device categories');

    // =============================================
    // 4. DEVICE BRANDS (device_brands: id, brand_name)
    // =============================================
    console.log('📌 Seed Device Brands...');
    await sequelize.query(`
      INSERT IGNORE INTO device_brands (id, brand_name)
      VALUES
        (1,  'Apple'),
        (2,  'Samsung'),
        (3,  'Xiaomi'),
        (4,  'OPPO'),
        (5,  'Vivo'),
        (6,  'Dell'),
        (7,  'HP'),
        (8,  'Lenovo'),
        (9,  'Asus'),
        (10, 'Huawei')
    `);
    console.log('   ✅ 10 device brands');

    // =============================================
    // 5. SERVICE CATEGORIES (service_categories: id, category_name)
    // =============================================
    console.log('📌 Seed Service Categories...');
    await sequelize.query(`
      INSERT IGNORE INTO service_categories (id, category_name)
      VALUES
        (1, 'Thay màn hình'),
        (2, 'Thay pin'),
        (3, 'Vệ sinh thiết bị'),
        (4, 'Sửa lỗi phần mềm'),
        (5, 'Thay linh kiện'),
        (6, 'Chẩn đoán lỗi')
    `);
    console.log('   ✅ 6 service categories');

    // =============================================
    // 6. SERVICES (services: id, category_id, service_name, base_price, estimated_time_minutes)
    // =============================================
    console.log('📌 Seed Services...');
    await sequelize.query(`
      INSERT IGNORE INTO services (id, category_id, service_name, base_price, estimated_time_minutes)
      VALUES
        (1,  1, 'Thay màn hình iPhone 14',          1500000, 60),
        (2,  1, 'Thay màn hình Samsung Galaxy S23',  1200000, 60),
        (3,  1, 'Thay màn hình Laptop',              2500000, 120),
        (4,  2, 'Thay pin iPhone',                   350000,  30),
        (5,  2, 'Thay pin Laptop',                   500000,  45),
        (6,  2, 'Thay pin Samsung',                  300000,  30),
        (7,  3, 'Vệ sinh Laptop toàn bộ',            200000,  90),
        (8,  3, 'Vệ sinh điện thoại',                100000,  30),
        (9,  4, 'Cài lại Windows',                   300000,  120),
        (10, 4, 'Cài đặt phần mềm cơ bản',          150000,  60),
        (11, 5, 'Thay camera sau iPhone',             800000,  45),
        (12, 5, 'Thay loa trong điện thoại',         250000,  30),
        (13, 6, 'Chẩn đoán lỗi tổng quát',           100000,  30)
    `);
    console.log('   ✅ 13 services');

    // =============================================
    // 7. SPARE PARTS (spare_parts: id, part_name, stock_quantity, unit_price)
    // =============================================
    console.log('📌 Seed Spare Parts...');
    await sequelize.query(`
      INSERT IGNORE INTO spare_parts (id, part_name, stock_quantity, unit_price)
      VALUES
        (1,  'Màn hình iPhone 14 Pro Max',  5,  1200000),
        (2,  'Màn hình Samsung S23 Ultra',  3,  950000),
        (3,  'Pin iPhone 14',               20, 250000),
        (4,  'Pin Samsung S23',             15, 200000),
        (5,  'Pin Laptop Dell Latitude',    8,  450000),
        (6,  'Camera sau iPhone 14',        7,  600000),
        (7,  'Loa iPhone 14',               10, 180000),
        (8,  'Nút nguồn Samsung',           25, 50000),
        (9,  'Màn hình Laptop 15.6 FHD',   4,  1800000),
        (10, 'Keo tản nhiệt CPU',           50, 30000)
    `);
    console.log('   ✅ 10 spare parts');

    // =============================================
    // 8. USERS
    // =============================================
    console.log('📌 Seed Users...');
    const saltRounds = parseInt(process.env.BCRYPT_SALT_ROUNDS) || 12;
    const adminPass  = await bcrypt.hash('Admin@123', saltRounds);
    const techPass   = await bcrypt.hash('Tech@123',  saltRounds);
    const custPass   = await bcrypt.hash('Cust@123',  saltRounds);

    await sequelize.query(`
      INSERT IGNORE INTO users (id, role_id, full_name, email, password_hash, phone, address, created_at, updated_at)
      VALUES
        (2, 1, 'Quản trị viên',         'admin@repairsystem.vn',    '${adminPass}', '0901234567', NULL,                         NOW(), NOW()),
        (3, 2, 'Nguyễn Văn Kỹ Thuật',  'kythuat1@repairsystem.vn', '${techPass}',  '0912345678', NULL,                         NOW(), NOW()),
        (4, 2, 'Trần Thị Kỹ Thuật',    'kythuat2@repairsystem.vn', '${techPass}',  '0923456789', NULL,                         NOW(), NOW()),
        (5, 3, 'Lê Văn Khách Hàng',    'khachhang1@gmail.com',     '${custPass}',  '0934567890', '123 Nguyễn Trãi, Q.1, TP.HCM', NOW(), NOW()),
        (6, 3, 'Phạm Thị Thu',         'phamthu@gmail.com',        '${custPass}',  '0945678901', '456 Lê Lợi, Q.3, TP.HCM',     NOW(), NOW())
    `);
    console.log('   ✅ 5 users (1 Admin, 2 Technician, 2 Customer)');

    // =============================================
    // 9. CHATBOT KNOWLEDGE BASE
    // =============================================
    console.log('📌 Seed Chatbot Knowledge...');
    await sequelize.query(`
      INSERT IGNORE INTO chatbot_knowledge_base (id, intent, question_pattern, answer_text)
      VALUES
        (1, 'check_order_status', 'đơn hàng của tôi, tiến độ sửa chữa, trạng thái đơn', 'Vui lòng cung cấp mã đơn hàng (dạng RP-YYYYMMDD-XXXX) để tôi kiểm tra.'),
        (2, 'get_service_price',  'giá sửa, chi phí, giá dịch vụ',                       'Bảng giá dịch vụ của chúng tôi phụ thuộc vào tình trạng thiết bị.'),
        (3, 'book_appointment',   'đặt lịch, hẹn sửa, tôi muốn sửa',                     'Bạn có thể đặt lịch qua ứng dụng hoặc gọi hotline 1800-xxxx.'),
        (4, 'get_working_hours',  'giờ mở cửa, làm việc mấy giờ',                         'Chúng tôi làm việc 8:00-20:00, từ T2 đến CN, kể cả ngày lễ.'),
        (5, 'get_address',        'địa chỉ, ở đâu, cửa hàng',                             'Địa chỉ: 123 Nguyễn Văn A, Q.1, TP.HCM. Hotline: 1800-xxxx.')
    `);
    console.log('   ✅ 5 chatbot knowledge entries');

    console.log('\n🎉 Seed dữ liệu hoàn thành!');
    console.log('====================================');
    console.log('📋 Tài khoản mẫu:');
    console.log('  Admin:      admin@repairsystem.vn     | Admin@123');
    console.log('  Technician: kythuat1@repairsystem.vn  | Tech@123');
    console.log('  Customer:   khachhang1@gmail.com      | Cust@123');
    console.log('====================================');

    process.exit(0);
  } catch (err) {
    console.error('❌ Seed thất bại:', err.message);
    process.exit(1);
  }
};

seed();
