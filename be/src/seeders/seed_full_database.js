'use strict';

/**
 * =========================================================================
 * COMPREHENSIVE ENTERPRISE DATABASE SEEDER
 * Nạp toàn bộ dữ liệu thực tế: Users, Devices, Orders, Services, Parts,
 * Order Items, Status History, Reviews, Notifications, Chatbot FAQ.
 * 
 * Chạy: node src/seeders/seed_full_database.js
 * =========================================================================
 */

require('dotenv').config({ path: require('path').resolve(__dirname, '../../.env') });

const { sequelize, connectDB } = require('../config/database');
const bcrypt = require('bcryptjs');

const runSeeder = async () => {
  try {
    await connectDB();
    console.log('🚀 Bắt đầu nạp dữ liệu đầy đủ cho RepairFlow ERP...\n');

    const saltRounds = parseInt(process.env.BCRYPT_SALT_ROUNDS) || 10;
    const adminPass = await bcrypt.hash('Admin@123', saltRounds);
    const techPass  = await bcrypt.hash('Tech@123', saltRounds);
    const custPass  = await bcrypt.hash('Cust@123', saltRounds);

    // =========================================================================
    // 1. ROLES
    // =========================================================================
    console.log('📦 1. Khởi tạo Roles...');
    await sequelize.query(`
      INSERT INTO roles (id, role_name, description)
      VALUES
        (1, 'Admin',      'Quản trị viên toàn quyền hệ thống'),
        (2, 'Technician', 'Kỹ thuật viên tiếp nhận & sửa chữa thiết bị'),
        (3, 'Customer',   'Khách hàng sử dụng dịch vụ')
      ON DUPLICATE KEY UPDATE role_name = VALUES(role_name), description = VALUES(description);
    `);

    // =========================================================================
    // 2. PERMISSIONS & ROLE_PERMISSIONS
    // =========================================================================
    console.log('📦 2. Khởi tạo Permissions & Phân quyền RBAC...');
    const permissionsList = [
      [1, 'dashboard:view',        'Xem tổng quan bảng điều khiển Dashboard'],
      [2, 'reports:view',          'Xem báo cáo phân tích doanh thu & hiệu suất'],
      [3, 'users:manage',          'Quản lý danh sách tài khoản & phân quyền'],
      [4, 'customers:manage',      'Quản lý thông tin & hồ sơ khách hàng'],
      [5, 'orders:view',           'Xem danh sách phiếu sửa chữa'],
      [6, 'orders:create',         'Tạo phiếu biên nhận sửa chữa mới'],
      [7, 'orders:update_status',  'Cập nhật tiến độ & trạng thái sửa chữa'],
      [8, 'orders:assign',         'Điều phối & phân công kỹ thuật viên'],
      [9, 'orders:cost',           'Cập nhật bảng chi phí & linh kiện xuất kho'],
      [10, 'services:manage',      'Quản lý bảng giá & danh mục dịch vụ'],
      [11, 'spare_parts:manage',   'Quản lý tồn kho & nhập xuất linh kiện'],
      [12, 'reviews:view',         'Xem và phản hồi đánh giá khách hàng'],
      [13, 'reviews:create',       'Gửi đánh giá chất lượng sửa chữa'],
      [14, 'chatbot:manage',       'Huấn luyện dữ liệu tri thức AI Chatbot']
    ];

    for (const [pId, pName, pDesc] of permissionsList) {
      await sequelize.query(`
        INSERT INTO permissions (id, permission_name, description)
        VALUES (${pId}, '${pName}', '${pDesc}')
        ON DUPLICATE KEY UPDATE permission_name = VALUES(permission_name), description = VALUES(description);
      `);
    }

    // Role 1 (Admin) -> All 14 permissions
    for (let p = 1; p <= 14; p++) {
      await sequelize.query(`INSERT IGNORE INTO role_permissions (role_id, permission_id) VALUES (1, ${p});`);
    }
    // Role 2 (Technician) -> 5, 7, 9, 10, 11, 12
    const techPerms = [5, 7, 9, 10, 11, 12];
    for (const p of techPerms) {
      await sequelize.query(`INSERT IGNORE INTO role_permissions (role_id, permission_id) VALUES (2, ${p});`);
    }
    // Role 3 (Customer) -> 5, 6, 12, 13
    const custPerms = [5, 6, 12, 13];
    for (const p of custPerms) {
      await sequelize.query(`INSERT IGNORE INTO role_permissions (role_id, permission_id) VALUES (3, ${p});`);
    }

    // =========================================================================
    // 3. ORDER STATUSES (Chuẩn 8 trạng thái hệ thống)
    // =========================================================================
    console.log('📦 3. Khởi tạo 8 Trạng thái đơn hàng chuẩn...');
    await sequelize.query(`
      INSERT INTO order_statuses (id, status_name)
      VALUES
        (1, 'Chờ xác nhận'),
        (2, 'Đã tiếp nhận'),
        (3, 'Đang kiểm tra'),
        (4, 'Chờ linh kiện'),
        (5, 'Đang sửa chữa'),
        (6, 'Hoàn thành'),
        (7, 'Đã bàn giao/Thanh toán'),
        (8, 'Đã hủy')
      ON DUPLICATE KEY UPDATE status_name = VALUES(status_name);
    `);

    // =========================================================================
    // 4. DEVICE CATEGORIES & BRANDS
    // =========================================================================
    console.log('📦 4. Khởi tạo Danh mục thiết bị & Thương hiệu...');
    await sequelize.query(`
      INSERT INTO device_categories (id, category_name)
      VALUES
        (1, 'Điện thoại thông minh'),
        (2, 'Laptop & Máy tính xách tay'),
        (3, 'Máy tính bảng (Tablet)'),
        (4, 'Máy tính để bàn (PC Gaming/Workstation)'),
        (5, 'Đồng hồ thông minh (Smartwatch)'),
        (6, 'Tai nghe & Phụ kiện âm thanh')
      ON DUPLICATE KEY UPDATE category_name = VALUES(category_name);
    `);

    await sequelize.query(`
      INSERT INTO device_brands (id, brand_name)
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
        (10, 'Sony'),
        (11, 'Acer'),
        (12, 'MSI')
      ON DUPLICATE KEY UPDATE brand_name = VALUES(brand_name);
    `);

    // =========================================================================
    // 5. SERVICE CATEGORIES & SERVICES
    // =========================================================================
    console.log('📦 5. Khởi tạo Danh mục dịch vụ & Gói dịch vụ niêm yết...');
    await sequelize.query(`
      INSERT INTO service_categories (id, category_name)
      VALUES
        (1, 'Thay thế Màn hình & Cảm ứng'),
        (2, 'Thay Pin & Nguồn sạc'),
        (3, 'Vệ sinh & Bảo dưỡng tản nhiệt'),
        (4, 'Cài đặt Phần mềm & Cứu dữ liệu'),
        (5, 'Thay thế Linh kiện ngoại vi'),
        (6, 'Sửa chữa Bo mạch chuyên sâu (Mainboard/IC)')
      ON DUPLICATE KEY UPDATE category_name = VALUES(category_name);
    `);

    await sequelize.query(`
      INSERT INTO services (id, category_id, service_name, base_price, estimated_time_minutes)
      VALUES
        (1,  1, 'Thay màn hình iPhone 15 Pro Max chính hãng',      4800000, 60),
        (2,  1, 'Thay màn hình iPhone 14 Pro OLED',                3500000, 60),
        (3,  1, 'Thay màn hình iPhone 13 Pro',                     2800000, 60),
        (4,  1, 'Thay màn hình Samsung Galaxy S24 Ultra',          4500000, 60),
        (5,  1, 'Thay màn hình Samsung Galaxy S23 Ultra',          3900000, 60),
        (6,  1, 'Ép kính màn hình cong Samsung / iPhone',          850000,  90),
        (7,  1, 'Thay màn hình Laptop 15.6 inch FHD 144Hz',        2200000, 90),
        (8,  2, 'Thay pin dung lượng cao iPhone 13/14 Pisen',       650000,  30),
        (9,  2, 'Thay pin chuẩn Apple iPhone 11/12',               450000,  30),
        (10, 2, 'Thay pin Samsung Galaxy S23/S24 chính hãng',       550000,  30),
        (11, 2, 'Thay pin Laptop Dell XPS / Latitude zin',         1200000, 45),
        (12, 2, 'Thay pin MacBook Air / Pro chính hãng',           1850000, 60),
        (13, 3, 'Vệ sinh Laptop toàn diện + Tra keo Arctic MX-4',  250000,  45),
        (14, 3, 'Vệ sinh PC Gaming + Tra keo tản nhiệt gốm',       350000,  60),
        (15, 3, 'Vệ sinh hút ẩm điện thoại sau vô nước',           200000,  60),
        (16, 4, 'Cài đặt Windows 11 Pro bản quyền + Full Office',   200000,  45),
        (17, 4, 'Cài đặt macOS Ventura/Sonoma + Backup dữ liệu',   300000,  60),
        (18, 4, 'Cứu dữ liệu ổ cứng HDD / SSD bị bad sector',      600000,  120),
        (19, 5, 'Thay cụm Camera sau iPhone 14 Pro',               1600000, 45),
        (20, 5, 'Thay cụm cáp sạc nhanh Type-C & Micro',           350000,  30),
        (21, 5, 'Thay bàn phím Laptop cơ / Chiclet Dell/Asus',     750000,  60),
        (22, 6, 'Sửa lỗi mất nguồn / Chập IC nguồn PMIC',          950000,  180),
        (23, 6, 'Fix lỗi FaceID báo sự cố TrueDepth',              850000,  90)
      ON DUPLICATE KEY UPDATE
        category_id = VALUES(category_id),
        service_name = VALUES(service_name),
        base_price = VALUES(base_price),
        estimated_time_minutes = VALUES(estimated_time_minutes);
    `);

    // =========================================================================
    // 6. SPARE PARTS (Kho linh kiện đa dạng & có cảnh báo tồn kho thấp)
    // =========================================================================
    console.log('📦 6. Khởi tạo Kho linh kiện thực tế & các mặt hàng tồn kho...');
    await sequelize.query(`
      INSERT INTO spare_parts (id, part_name, stock_quantity, unit_price)
      VALUES
        (1,  'Màn hình iPhone 15 Pro Max Super Retina XDR', 2,  3800000),
        (2,  'Màn hình iPhone 14 Pro OLED nguyên cụm',      4,  2800000),
        (3,  'Màn hình iPhone 13 OLED chính hãng',          6,  1900000),
        (4,  'Màn hình Samsung S24 Ultra Dynamic AMOLED',   3,  3600000),
        (5,  'Màn hình Samsung S23 Ultra AMOLED 120Hz',     3,  3200000),
        (6,  'Pin iPhone 15 Pro dung lượng cao Pisen',      15, 450000),
        (7,  'Pin iPhone 14 dung lượng chuẩn Apple',        18, 400000),
        (8,  'Pin iPhone 13 dung lượng cao',                20, 380000),
        (9,  'Pin Samsung Galaxy S23 Ultra',                12, 320000),
        (10, 'Pin Laptop Dell XPS 15 86Wh chính hãng',      5,  850000),
        (11, 'Pin MacBook Air M1 49.9Wh chính hãng',        2,  1300000),
        (12, 'Cụm Camera sau iPhone 14 Pro',               3,  1200000),
        (13, 'Cụm Cáp chân sạc iPhone 13/14',              15, 180000),
        (14, 'Cụm Bo sạc Type-C Samsung S23',               22, 160000),
        (15, 'Keo tản nhiệt Arctic MX-4 4g',                45, 80000),
        (16, 'Màn hình Laptop 15.6 FHD IPS 144Hz',         4,  1600000),
        (17, 'Bàn phím Laptop Dell XPS 9520 LED trắng',     7,  520000),
        (18, 'Quạt tản nhiệt CPU Asus ROG Zephyrus',        8,  220000),
        (19, 'Kính cường lực KingKong 9D chống nhìn trộm',  80, 35000),
        (20, 'IC Nguồn PMIC iPhone 13/14',                  8,  320000),
        (21, 'Cáp cảm biến FaceID Dot Projector',           2,  450000),
        (22, 'Cụm loa trong và cảm biến tiệm cận iPhone 13', 12, 140000)
      ON DUPLICATE KEY UPDATE
        part_name = VALUES(part_name),
        stock_quantity = VALUES(stock_quantity),
        unit_price = VALUES(unit_price);
    `);

    // =========================================================================
    // 7. USERS (Bảo toàn các ID đã có để tương thích Token, thêm KTV và Khách)
    // =========================================================================
    console.log('📦 7. Cập nhật & Thêm mới tài khoản Admin, KTV, Khách hàng...');
    
    // Cập nhật các user nòng cốt
    await sequelize.query(`
      UPDATE users SET
        full_name = 'Trần Quản Trị (Admin)',
        password_hash = '${adminPass}',
        phone = '0901234567',
        address = 'Tòa nhà Bitexco, Q.1, TP.HCM'
      WHERE id = 2;
    `);

    await sequelize.query(`
      UPDATE users SET
        full_name = 'Nguyễn Văn Kỹ Thuật (Trưởng Apple)',
        password_hash = '${techPass}',
        phone = '0912000000',
        address = 'Chi nhánh Q.1, TP.HCM'
      WHERE id = 6;
    `);

    await sequelize.query(`
      UPDATE users SET
        full_name = 'Trần Thị Kỹ Thuật (KTV Android)',
        password_hash = '${techPass}',
        phone = '0923456789',
        address = 'Chi nhánh Q.3, TP.HCM'
      WHERE id = 3;
    `);

    await sequelize.query(`
      UPDATE users SET
        full_name = 'Lê Văn Khách Hàng',
        password_hash = '${custPass}',
        phone = '0934567890',
        address = '123 Nguyễn Trãi, Q.1, TP.HCM'
      WHERE id = 4;
    `);

    await sequelize.query(`
      UPDATE users SET
        full_name = 'Phạm Thị Thu',
        password_hash = '${custPass}',
        phone = '0945678901',
        address = '456 Lê Lợi, Q.1, TP.HCM'
      WHERE id = 5;
    `);

    // Thêm các user mới (ID 20 - 30)
    const newUsers = [
      [20, 1, 'Lê Thị Mai (Quản lý chi nhánh)', 'quanly@repairsystem.vn', adminPass, '0908889900', 'Vincom Center, Q.1, TP.HCM'],
      [21, 2, 'Lê Hoàng Nam (KTV Laptop)',      'kythuat3@repairsystem.vn', techPass, '0931223344', 'Chi nhánh Bình Thạnh, TP.HCM'],
      [22, 2, 'Vũ Minh Tuấn (KTV Màn hình)',    'kythuat4@repairsystem.vn', techPass, '0942334455', 'Chi nhánh Cầu Giấy, Hà Nội'],
      [23, 3, 'Nguyễn Hoàng Đức',               'hoangduc@gmail.com',       custPass, '0912888999', '78 Nguyễn Thị Minh Khai, Q.3'],
      [24, 3, 'Đỗ Mai Anh',                     'mai.anh@gmail.com',        custPass, '0987654321', '15 Điện Biên Phủ, Bình Thạnh'],
      [25, 3, 'Lê Anh Tuấn',                    'tuan.le@gmail.com',        custPass, '0903112233', '89 Hai Bà Trưng, Hoàn Kiếm, HN'],
      [26, 3, 'Trần Lan Hương',                 'huong.tran@gmail.com',     custPass, '0978223344', '224 Nam Kỳ Khởi Nghĩa, Q.3'],
      [27, 3, 'Vũ Quang Huy',                   'quang.huy@gmail.com',      custPass, '0918776655', '35 Trần Phú, Ba Đình, Hà Nội'],
      [28, 3, 'Ngô Thanh Hằng',                 'thanh.hang@gmail.com',     custPass, '0938445566', '102 CMT8, Q.3, TP.HCM'],
      [29, 3, 'Bùi Minh Khôi',                  'minh.khoi@gmail.com',      custPass, '0909556677', '50 Đinh Tiên Hoàng, Q.1'],
      [30, 3, 'Võ Ngọc Bích',                   'ngoc.bich@gmail.com',      custPass, '0988119922', '77 Võ Văn Tần, Q.3, TP.HCM']
    ];

    for (const u of newUsers) {
      await sequelize.query(`
        INSERT INTO users (id, role_id, full_name, email, password_hash, phone, address, created_at, updated_at)
        VALUES (${u[0]}, ${u[1]}, '${u[2]}', '${u[3]}', '${u[4]}', '${u[5]}', '${u[6]}', NOW(), NOW())
        ON DUPLICATE KEY UPDATE
          role_id = VALUES(role_id),
          full_name = VALUES(full_name),
          phone = VALUES(phone),
          address = VALUES(address);
      `);
    }
    console.log('   ✅ Đã cập nhật & thêm 16 tài khoản người dùng.');

    // =========================================================================
    // 8. CUSTOMER DEVICES (Gắn với các khách hàng thực tế)
    // =========================================================================
    console.log('📦 8. Khởi tạo Thiết bị khách hàng...');
    const devicesList = [
      [10, 4,  1, 1, 'iPhone 15 Pro Max',       'F2LW89ABCD12', '357892109812345', 'Titan Tự Nhiên', '256GB'],
      [11, 4,  2, 1, 'MacBook Pro 14 M2 Pro',    'C02FP0AAMDV3', null,              'Xám Không Gian', '512GB'],
      [12, 5,  1, 1, 'iPhone 14 Pro',           'DNPX90BCDE34', '356891234567890', 'Tím Đậm (Purple)', '128GB'],
      [13, 5,  1, 2, 'Samsung Galaxy S23 Ultra', 'RF8T30EFGH56', '357901234567892', 'Đen Phantom',   '256GB'],
      [14, 23, 1, 1, 'iPhone 13',               'FK1Y98IJKL78', '354890123456789', 'Midnight Xanh',  '128GB'],
      [15, 23, 2, 6, 'Dell XPS 15 9520',        '8HJ9K23MNP45', null,              'Bạc Platinum',   '1TB'],
      [16, 24, 1, 2, 'Samsung Galaxy S24 Ultra', 'R5CW10QRST67', '358901234567891', 'Xám Titan',     '512GB'],
      [17, 24, 3, 1, 'iPad Pro 11 inch M2',     'DMPV30ABM901', '359012345678901', 'Bạc Silver',     '128GB'],
      [18, 25, 2, 8, 'ThinkPad X1 Carbon G10',  'PF3AB1234567', null,              'Đen Nhung',      '512GB'],
      [19, 26, 1, 2, 'Samsung Galaxy Z Flip 5',  'RF9V40UVWX89', '355901234567894', 'Xanh Mint',      '256GB'],
      [20, 27, 2, 9, 'Asus ROG Zephyrus G14',   'J9N0CV012345', null,              'Xám Khói',       '1TB'],
      [21, 28, 1, 1, 'iPhone 12 Pro Max',       'F17D99YZAB01', '353890123456789', 'Vàng Gold',      '256GB'],
      [22, 29, 5, 1, 'Apple Watch Ultra 2',     'H4G789LMNOPQ', null,              'Titan Tự Nhiên', '64GB'],
      [23, 30, 1, 3, 'Xiaomi 13 Pro',           'XM8899CDEF12', '864901234567899', 'Trắng Gốm',     '256GB']
    ];

    for (const d of devicesList) {
      await sequelize.query(`
        INSERT INTO customer_devices (id, user_id, category_id, brand_id, model_name, serial_number, imei, color, storage_capacity, created_at)
        VALUES (${d[0]}, ${d[1]}, ${d[2]}, ${d[3]}, '${d[4]}', '${d[5]}', ${d[6] ? `'${d[6]}'` : 'NULL'}, '${d[7]}', '${d[8]}', NOW() - INTERVAL 20 DAY)
        ON DUPLICATE KEY UPDATE
          model_name = VALUES(model_name),
          serial_number = VALUES(serial_number),
          imei = VALUES(imei);
      `);
    }
    console.log('   ✅ Đã nạp 14 thiết bị khách hàng.');

    // =========================================================================
    // 9. REPAIR ORDERS & ORDER ITEMS & STATUS HISTORY
    // =========================================================================
    console.log('📦 9. Khởi tạo 20 Phiếu sửa chữa trải đều các mốc thời gian & trạng thái...');

    // Dọn dẹp dữ liệu đơn cũ để dữ liệu mới sạch sẽ & khớp 100%
    await sequelize.query(`DELETE FROM order_services;`);
    await sequelize.query(`DELETE FROM order_spare_parts;`);
    await sequelize.query(`DELETE FROM order_status_history;`);
    await sequelize.query(`DELETE FROM reviews;`);
    await sequelize.query(`DELETE FROM notifications;`);
    await sequelize.query(`DELETE FROM repair_orders;`);

    // Danh sách 20 đơn sửa chữa thực tế
    const ordersData = [
      // Đơn 101 - ĐÃ BÀN GIAO (23 ngày trước) - KTV kythuat1 (ID: 6)
      {
        id: 101, code: 'RP-20260825-1001', custId: 4, techId: 6, devId: 10, statusId: 7,
        desc: 'Màn hình bị rơi vỡ nứt mặt kính và sọc đứng góc phải, cảm ứng phản hồi giật lag.',
        diag: 'Tấm nền OLED bị chảy mực điểm và đứt đường tín hiệu cảm ứng dọc. Cần thay nguyên cụm màn hình Super Retina XDR.',
        method: 'Thay cụm màn hình chính hãng, dán lại ron chống áp suất và nạp TrueTone từ màn cũ.',
        total: 4800000, labor: 400000, partsCost: 4400000, deposit: 1000000,
        payMethod: 'transfer', payStatus: 'paid', warranty: 12,
        daysAgo: 23, daysToComplete: 1, receiver: 'Lê Văn Khách Hàng',
        advice: 'Khách vui lòng không tì đè vật nặng lên màn hình, tránh tiếp xúc trực tiếp nước biển.',
        services: [{ id: 1, price: 4800000 }],
        spareParts: [{ id: 1, qty: 1, price: 3800000 }]
      },
      // Đơn 102 - ĐÃ BÀN GIAO (20 ngày trước) - KTV kythuat2 (ID: 3)
      {
        id: 102, code: 'RP-20260828-1002', custId: 5, techId: 3, devId: 13, statusId: 7,
        desc: 'Máy sạc chậm, cắm sạc chỉ báo pin chấm than hoặc báo độ ẩm tại cổng kết nối Type-C.',
        diag: 'Cổng chân sạc Sub-board bị oxy hóa nặng chân CC1/CC2, chập nhẹ đường cảm biến nhiệt.',
        method: 'Thay thế cụm bo sạc Type-C chính hãng và vệ sinh khử ẩm đường dẫn sóng.',
        total: 550000, labor: 200000, partsCost: 350000, deposit: 0,
        payMethod: 'cash', payStatus: 'paid', warranty: 6,
        daysAgo: 20, daysToComplete: 1, receiver: 'Phạm Thị Thu',
        advice: 'Sử dụng cáp sạc và củ sạc chính hãng Type-C 45W, lau khô trước khi cắm sạc.',
        services: [{ id: 20, price: 350000 }],
        spareParts: [{ id: 14, qty: 1, price: 200000 }]
      },
      // Đơn 103 - ĐÃ BÀN GIAO (16 ngày trước) - KTV kythuat3 (ID: 21)
      {
        id: 103, code: 'RP-20260901-1003', custId: 23, techId: 21, devId: 15, statusId: 7,
        desc: 'Laptop Dell XPS nóng ran khi mở Photoshop, quạt phát tiếng kêu rè rè và tự tắt nguồn.',
        diag: 'Keo tản nhiệt CPU/GPU bị khô cứng hoàn toàn, khe gió tản nhiệt bám bụi dày cản luồng khí.',
        method: 'Vệ sinh toàn bộ hệ thống tản nhiệt, bôi keo gốm tản nhiệt cao cấp Arctic MX-4.',
        total: 350000, labor: 250000, partsCost: 100000, deposit: 0,
        payMethod: 'transfer', payStatus: 'paid', warranty: 3,
        daysAgo: 16, daysToComplete: 1, receiver: 'Nguyễn Hoàng Đức',
        advice: 'Nên đặt máy trên mặt phẳng thoáng gió, vệ sinh định kỳ 6 tháng/lần.',
        services: [{ id: 13, price: 250000 }],
        spareParts: [{ id: 15, qty: 1, price: 100000 }]
      },
      // Đơn 104 - ĐÃ BÀN GIAO (13 ngày trước) - KTV kythuat1 (ID: 6)
      {
        id: 104, code: 'RP-20260904-1004', custId: 24, techId: 6, devId: 12, statusId: 7,
        desc: 'Pin chai nhanh, dùng được 3 tiếng tụt pin đột ngột từ 40% về 5%, máy nóng khi lướt web.',
        diag: 'Pin phồng nhẹ, đo bằng máy cấp dòng dung lượng thực tế chỉ còn 71% so với thiết kế.',
        method: 'Thay pin dung lượng cao Pisen chính hãng và dán keo seal pin chuẩn nhà máy.',
        total: 750000, labor: 200000, partsCost: 550000, deposit: 0,
        payMethod: 'cash', payStatus: 'paid', warranty: 12,
        daysAgo: 13, daysToComplete: 1, receiver: 'Đỗ Mai Anh',
        advice: '3 lần sạc đầu tiên sạc đầy 100% rồi dùng xuống khoảng 15% để pin ổn định chu kỳ.',
        services: [{ id: 8, price: 650000 }],
        spareParts: [{ id: 7, qty: 1, price: 500000 }]
      },
      // Đơn 105 - ĐÃ BÀN GIAO (10 ngày trước) - KTV kythuat3 (ID: 21)
      {
        id: 105, code: 'RP-20260907-1005', custId: 25, techId: 21, devId: 18, statusId: 7,
        desc: 'Bàn phím ThinkPad bị liệt phím Space, Enter và cụm phím mũi tên do vô nước nhẹ.',
        diag: 'Đứt mạch than bàn phím tại khu vực phím Enter do oxy hóa ẩm nước ngọt.',
        method: 'Thay cụm bàn phím ThinkPad X1 Carbon chính hãng có đèn nền LED.',
        total: 1200000, labor: 400000, partsCost: 800000, deposit: 500000,
        payMethod: 'transfer', payStatus: 'paid', warranty: 6,
        daysAgo: 10, daysToComplete: 2, receiver: 'Lê Anh Tuấn',
        advice: 'Hạn chế để ly nước cạnh bàn phím khi làm việc.',
        services: [{ id: 21, price: 750000 }],
        spareParts: [{ id: 17, qty: 1, price: 450000 }]
      },
      // Đơn 106 - ĐÃ BÀN GIAO (7 ngày trước) - KTV kythuat4 (ID: 22)
      {
        id: 106, code: 'RP-20260910-1006', custId: 26, techId: 22, devId: 14, statusId: 7,
        desc: 'Mặt kính lưng và kính camera sau bị nứt vỡ do va chạm xe máy, camera chụp bị mờ lóa.',
        diag: 'Vỡ thấu kính ngoài camera sau, bụi bám nhẹ vào mắt kính tiềm vọng.',
        method: 'Thay cụm kính camera và vệ sinh mắt camera dưới kính hiển vi chuyên dụng.',
        total: 650000, labor: 300000, partsCost: 350000, deposit: 0,
        payMethod: 'cash', payStatus: 'paid', warranty: 6,
        daysAgo: 7, daysToComplete: 1, receiver: 'Trần Lan Hương',
        advice: 'Dùng thêm ốp lưng có viền gờ bảo vệ cụm camera.',
        services: [{ id: 19, price: 500000 }],
        spareParts: [{ id: 12, qty: 1, price: 150000 }]
      },
      // Đơn 107 - ĐÃ BÀN GIAO (5 ngày trước) - KTV kythuat1 (ID: 6)
      {
        id: 107, code: 'RP-20260912-1007', custId: 27, techId: 6, devId: 17, statusId: 7,
        desc: 'Màn hình iPad Pro 11 bị rơi nứt kính ngoài nhưng cảm ứng và hiển thị bên trong vẫn bình thường.',
        diag: 'Nứt vỡ kính bảo vệ bên ngoài, phôi màn hình Retina ProMotion 120Hz còn nguyên vẹn.',
        method: 'Ép lại mặt kính cường lực chân không công nghệ OCA tự động không bọt khí.',
        total: 950000, labor: 400000, partsCost: 550000, deposit: 300000,
        payMethod: 'transfer', payStatus: 'paid', warranty: 6,
        daysAgo: 5, daysToComplete: 1, receiver: 'Vũ Quang Huy',
        advice: 'Dán thêm kính cường lực hoặc dán paper-like để bảo vệ mặt kính.',
        services: [{ id: 6, price: 850000 }],
        spareParts: [{ id: 19, qty: 1, price: 100000 }]
      },

      // Đơn 108 - HOÀN THÀNH (3 ngày trước) - KTV kythuat1 (ID: 6)
      {
        id: 108, code: 'RP-20260914-1008', custId: 28, techId: 6, devId: 21, statusId: 6,
        desc: 'iPhone 12 Pro Max bị tụt pin nhanh, loa trong thoại rất nhỏ nghe không rõ khi có cuộc gọi.',
        diag: 'Pin chai còn 74%, màng loa trong bám đầy bụi bẩn và xơ vải bít lỗ thoát âm.',
        method: 'Thay pin mới dung lượng chuẩn Apple, vệ sinh màng loa bằng sóng siêu âm.',
        total: 700000, labor: 200000, partsCost: 500000, deposit: 200000,
        payMethod: 'cash', payStatus: 'partially_paid', warranty: 6,
        daysAgo: 3, daysToComplete: 1, receiver: null,
        advice: 'Đã test KCS toàn bộ chức năng âm thanh và pin đều đạt chuẩn 100%.',
        services: [{ id: 9, price: 450000 }],
        spareParts: [{ id: 8, qty: 1, price: 250000 }]
      },
      // Đơn 109 - HOÀN THÀNH (2 ngày trước) - KTV kythuat3 (ID: 21)
      {
        id: 109, code: 'RP-20260915-1009', custId: 29, techId: 21, devId: 11, statusId: 6,
        desc: 'MacBook Pro M2 bị báo lỗi "Service Battery", sạc không lên quá 80%, quạt chạy hết công suất.',
        diag: 'Hư cell pin số 3 gây lệch điện áp giữa các cell, IC BMS ngắt dòng sạc bảo vệ.',
        method: 'Thay thế nguyên cụm pin MacBook Pro chính hãng 6 cell mới 100%.',
        total: 1950000, labor: 450000, partsCost: 1500000, deposit: 1000000,
        payMethod: 'transfer', payStatus: 'partially_paid', warranty: 12,
        daysAgo: 2, daysToComplete: 1, receiver: null,
        advice: 'Máy đã vượt qua bài test KCS sạc xả liên tục 3 giờ ổn định.',
        services: [{ id: 12, price: 1850000 }],
        spareParts: [{ id: 11, qty: 1, price: 100000 }]
      },
      // Đơn 110 - HOÀN THÀNH (2 ngày trước) - KTV kythuat2 (ID: 3)
      {
        id: 110, code: 'RP-20260915-1010', custId: 30, techId: 3, devId: 19, statusId: 6,
        desc: 'Samsung Z Flip 5 gập mở kêu cọt kẹt, màn hình gập bị bong mép dán bảo vệ chính hãng.',
        diag: 'Bụi bẩn lọt vào khớp bản lề Flex Hinge, miếng dán zin TPU bị rộp mép nếp gấp.',
        method: 'Vệ sinh hút bụi bản lề gập, dán lại miếng dán chuyên dụng màn hình gập UV.',
        total: 450000, labor: 250000, partsCost: 200000, deposit: 0,
        payMethod: 'cash', payStatus: 'unpaid', warranty: 3,
        daysAgo: 2, daysToComplete: 1, receiver: null,
        advice: 'Gập mở nhẹ nhàng, không dùng móng tay bấm mạnh vào nếp gấp màn hình.',
        services: [{ id: 15, price: 200000 }],
        spareParts: [{ id: 19, qty: 1, price: 250000 }]
      },

      // Đơn 111 - ĐANG SỬA CHỮA (1 ngày trước) - KTV kythuat2 (ID: 3)
      {
        id: 111, code: 'RP-20260916-1011', custId: 4, techId: 3, devId: 16, statusId: 5,
        desc: 'Samsung S24 Ultra bị rơi xe máy trầy xước viền titan, nứt mặt kính trước góc trên.',
        diag: 'Đang tháo máy ép tách kính cảm ứng bằng dây cắt molypden 0.03mm.',
        method: 'Ép mặt kính cường lực Gorilla Glass Armor mới và phục hồi viền máy.',
        total: 1200000, labor: 500000, partsCost: 700000, deposit: 500000,
        payMethod: 'transfer', payStatus: 'partially_paid', warranty: 6,
        daysAgo: 1, daysToComplete: 1, receiver: null,
        advice: 'Đang trong quá trình ép chân không tại phòng sạch.',
        services: [{ id: 6, price: 850000 }],
        spareParts: [{ id: 19, qty: 1, price: 350000 }]
      },
      // Đơn 112 - ĐANG SỬA CHỮA (1 ngày trước) - KTV kythuat3 (ID: 21)
      {
        id: 112, code: 'RP-20260916-1012', custId: 5, techId: 21, devId: 20, statusId: 5,
        desc: 'Laptop Asus ROG mất nguồn hoàn toàn sau khi sấm sét cắm sạc, đo không có áp 19V.',
        diag: 'Chập cầu chì nguồn và chết cặp Mosfet kênh N đầu vào DC-IN.',
        method: 'Xử lý cách ly linh kiện chập, thay Mosfet nguồn và phục hồi mạch bảo vệ OVP.',
        total: 950000, labor: 600000, partsCost: 350000, deposit: 0,
        payMethod: 'cash', payStatus: 'unpaid', warranty: 6,
        daysAgo: 1, daysToComplete: 2, receiver: null,
        advice: 'Đang câu dây đo trở kháng các cuộn dây 3.3V và 5V.',
        services: [{ id: 22, price: 950000 }],
        spareParts: [{ id: 20, qty: 1, price: 0 }]
      },

      // Đơn 113 - CHỜ LINH KIỆN (1 ngày trước) - KTV kythuat1 (ID: 6)
      {
        id: 113, code: 'RP-20260916-1013', custId: 23, techId: 6, devId: 10, statusId: 4,
        desc: 'iPhone 15 Pro Max bị vỡ nát camera telephoto zoom 5x, quay video bị rung lắc liên tục.',
        diag: 'Gãy đứt motor chống rung OIS và ống kính lăng kính tứ phản xạ Tetraprism.',
        method: 'Đặt cụm camera tele 5x bóc máy chính hãng từ trung tâm bảo hành Apple.',
        total: 2400000, labor: 400000, partsCost: 2000000, deposit: 1000000,
        payMethod: 'transfer', payStatus: 'partially_paid', warranty: 6,
        daysAgo: 1, daysToComplete: 3, receiver: null,
        advice: 'Linh kiện đang trên đường vận chuyển từ kho tổng, dự kiến về trong 24h.',
        services: [{ id: 19, price: 1600000 }],
        spareParts: [{ id: 12, qty: 1, price: 800000 }]
      },
      // Đơn 114 - CHỜ LINH KIỆN (1 ngày trước) - KTV kythuat2 (ID: 3)
      {
        id: 114, code: 'RP-20260916-1014', custId: 24, techId: 3, devId: 13, statusId: 4,
        desc: 'Samsung S23 Ultra bị xanh màn hình và chớp nhấp nháy, không nhìn thấy gì khi ra nắng.',
        diag: 'Chết IC điều khiển hiển thị trên cáp màn hình AMOLED, cần màn hình new seal nguyên khung.',
        method: 'Chờ nhập màn hình nguyên khung màu đen Phantom.',
        total: 4200000, labor: 400000, partsCost: 3800000, deposit: 1500000,
        payMethod: 'transfer', payStatus: 'partially_paid', warranty: 6,
        daysAgo: 1, daysToComplete: 2, receiver: null,
        advice: 'Đã báo khách hàng thời gian dự kiến linh kiện cập bến.',
        services: [{ id: 5, price: 3900000 }],
        spareParts: [{ id: 5, qty: 1, price: 300000 }]
      },

      // Đơn 115 - ĐANG KIỂM TRA (Hôm nay) - KTV kythuat1 (ID: 6)
      {
        id: 115, code: 'RP-20260917-1015', custId: 25, techId: 6, devId: 14, statusId: 3,
        desc: 'iPhone 13 dùng được 5 phút thì tự tắt nguồn khởi động lại, máy báo lỗi phân tích.',
        diag: 'Đang trích xuất log phân tích panic-full để xác định mã cảm biến Prs0 hay Mic1 bị đứt.',
        method: 'Kiểm tra đường I2C cáp sạc và chân sạc dưới kính hiển vi.',
        total: 450000, labor: 250000, partsCost: 200000, deposit: 0,
        payMethod: 'cash', payStatus: 'unpaid', warranty: 3,
        daysAgo: 0, daysToComplete: 1, receiver: null,
        advice: 'KTV đang đo đạc trên bàn sửa chữa.',
        services: [{ id: 20, price: 350000 }],
        spareParts: [{ id: 13, qty: 1, price: 100000 }]
      },
      // Đơn 116 - ĐANG KIỂM TRA (Hôm nay) - KTV kythuat3 (ID: 21)
      {
        id: 116, code: 'RP-20260917-1016', custId: 26, techId: 21, devId: 15, statusId: 3,
        desc: 'Dell XPS 15 khởi động vào màn hình xanh Recovery (Inaccessible Boot Device).',
        diag: 'Đang quét phân vùng kiểm tra sức khỏe ổ cứng NVMe và phục hồi boot loader EFI.',
        method: 'Sửa lỗi file hệ thống Windows và backup dữ liệu desktop sang ổ cứng ngoài.',
        total: 300000, labor: 300000, partsCost: 0, deposit: 0,
        payMethod: 'cash', payStatus: 'unpaid', warranty: 1,
        daysAgo: 0, daysToComplete: 1, receiver: null,
        advice: 'Đang sao lưu an toàn tài liệu của khách trước khi xử lý.',
        services: [{ id: 16, price: 200000 }],
        spareParts: []
      },

      // Đơn 117 - ĐÃ TIẾP NHẬN (Hôm nay) - KTV kythuat4 (ID: 22)
      {
        id: 117, code: 'RP-20260917-1017', custId: 27, techId: 22, devId: 23, statusId: 2,
        desc: 'Xiaomi 13 Pro bị rơi cấn góc loa ngoài rè to khi phát nhạc chuông, rung kêu lạch cạch.',
        diag: 'Đã nhận máy tại quầy, chờ KTV kiểm tra màng rung xúc giác Taptic Motor.',
        method: 'Dự kiến thay thế cụm loa chuông và module rung phản hồi.',
        total: 400000, labor: 150000, partsCost: 250000, deposit: 0,
        payMethod: 'cash', payStatus: 'unpaid', warranty: 3,
        daysAgo: 0, daysToComplete: 1, receiver: null,
        advice: 'Thiết bị đã chuyển về bàn KTV 4.',
        services: [{ id: 15, price: 200000 }],
        spareParts: []
      },
      // Đơn 118 - ĐÃ TIẾP NHẬN (Hôm nay) - KTV kythuat1 (ID: 6)
      {
        id: 118, code: 'RP-20260917-1018', custId: 28, techId: 6, devId: 12, statusId: 2,
        desc: 'iPhone 14 Pro FaceID không khả dụng, màn hình báo cần đưa khuôn mặt lên xuống.',
        diag: 'Chập cáp loa trong cáp trên khiến cảm biến Flood Illuminator không nhận diện.',
        method: 'Dự kiến câu dây phục hồi cáp FaceID giữ nguyên linh kiện gốc không báo lỗi màn hình.',
        total: 850000, labor: 500000, partsCost: 350000, deposit: 0,
        payMethod: 'transfer', payStatus: 'unpaid', warranty: 6,
        daysAgo: 0, daysToComplete: 1, receiver: null,
        advice: 'Đang xếp lịch xử lý trong ca sáng.',
        services: [{ id: 23, price: 850000 }],
        spareParts: [{ id: 21, qty: 1, price: 0 }]
      },

      // Đơn 119 - CHỜ TIẾP NHẬN (Hôm nay) - Chưa gán KTV
      {
        id: 119, code: 'RP-20260917-1019', custId: 29, techId: null, devId: 22, statusId: 1,
        desc: 'Apple Watch Ultra 2 bị trầy xước viền bezel, pin sạc nhanh ngắt quãng.',
        diag: 'Chưa chẩn đoán kỹ thuật.',
        method: 'Chờ điều phối viên gán kỹ thuật viên phụ trách.',
        total: 500000, labor: 200000, partsCost: 300000, deposit: 0,
        payMethod: 'cash', payStatus: 'unpaid', warranty: 3,
        daysAgo: 0, daysToComplete: 2, receiver: null,
        advice: 'Phiếu tiếp nhận mới tạo tại quầy lúc 11:30.',
        services: [],
        spareParts: []
      },
      // Đơn 120 - CHỜ TIẾP NHẬN (Hôm nay) - Chưa gán KTV
      {
        id: 120, code: 'RP-20260917-1020', custId: 30, techId: null, devId: 17, statusId: 1,
        desc: 'iPad Pro 11 inch cắm bút Apple Pencil 2 không sạc được, dính nam châm yếu.',
        diag: 'Chưa chẩn đoán.',
        method: 'Chờ kiểm tra cuộn sạc không dây nam châm hông máy.',
        total: 450000, labor: 200000, partsCost: 250000, deposit: 0,
        payMethod: 'cash', payStatus: 'unpaid', warranty: 3,
        daysAgo: 0, daysToComplete: 1, receiver: null,
        advice: 'Khách hàng hẹn lấy trong chiều nay.',
        services: [],
        spareParts: []
      }
    ];

    for (const o of ordersData) {
      const createdAt = new Date(Date.now() - o.daysAgo * 24 * 60 * 60 * 1000);
      const updatedAt = new Date(createdAt.getTime() + o.daysToComplete * 12 * 60 * 60 * 1000);
      const expDate   = new Date(createdAt.getTime() + o.daysToComplete * 24 * 60 * 60 * 1000);
      const warrantyExp = o.warranty ? new Date(createdAt.getTime() + o.warranty * 30 * 24 * 60 * 60 * 1000) : null;
      const wExpStr = warrantyExp ? warrantyExp.toISOString().slice(0, 10) : null;

      const initChecklist = JSON.stringify({
        touch_screen: true,
        display: !o.desc.includes('màn hình'),
        camera: !o.desc.includes('camera'),
        charging: !o.desc.includes('sạc'),
        wifi: true,
        mic_speaker: !o.desc.includes('loa'),
        scratches: 'Có vết trầy xước nhẹ qua thời gian sử dụng',
      });

      const qcChecklist = JSON.stringify({
        touch_screen: true,
        display_quality: true,
        charging: true,
        front_camera: true,
        rear_camera: true,
        speaker_mic: true,
        wifi_bluetooth: true,
        biometrics: true,
      });

      await sequelize.query(`
        INSERT INTO repair_orders (
          id, order_code, customer_id, technician_id, device_id, status_id,
          issue_description, total_cost, expected_completion, passcode,
          warranty_period_months, warranty_expiry_date,
          initial_condition_checklist, qc_checklist,
          payment_method, payment_status, deposit_amount,
          internal_tech_notes, handover_notes,
          technician_diagnosis, repair_method,
          labor_cost, parts_cost,
          created_at, updated_at
        ) VALUES (
          ${o.id}, '${o.code}', ${o.custId}, ${o.techId ? o.techId : 'NULL'}, ${o.devId}, ${o.statusId},
          '${o.desc.replace(/'/g, "''")}', ${o.total}, '${expDate.toISOString().slice(0, 19).replace('T', ' ')}', '123456',
          ${o.warranty || 6}, ${wExpStr ? `'${wExpStr}'` : 'NULL'},
          '${initChecklist}', '${qcChecklist}',
          '${o.payMethod}', '${o.payStatus}', ${o.deposit},
          'Đã kiểm tra kỹ trước khi thao tác. Khách hàng thân thiết.',
          ${o.receiver ? `'Bàn giao cho: ${o.receiver}. Đã nghiệm thu hài lòng.'` : 'NULL'},
          ${o.diag ? `'${o.diag.replace(/'/g, "''")}'` : 'NULL'},
          ${o.method ? `'${o.method.replace(/'/g, "''")}'` : 'NULL'},
          ${o.labor}, ${o.partsCost || 0},
          '${createdAt.toISOString().slice(0, 19).replace('T', ' ')}',
          '${updatedAt.toISOString().slice(0, 19).replace('T', ' ')}'
        );
      `);

      // Gắn Order Services
      for (const s of o.services) {
        await sequelize.query(`
          INSERT INTO order_services (order_id, service_id, price_applied)
          VALUES (${o.id}, ${s.id}, ${s.price})
          ON DUPLICATE KEY UPDATE price_applied = VALUES(price_applied);
        `);
      }

      // Gắn Order Spare Parts
      for (const p of o.spareParts) {
        await sequelize.query(`
          INSERT INTO order_spare_parts (order_id, part_id, quantity, price_applied)
          VALUES (${o.id}, ${p.id}, ${p.qty}, ${p.price})
          ON DUPLICATE KEY UPDATE price_applied = VALUES(price_applied);
        `);
      }

      // Tạo lịch sử trạng thái theo tiến trình thực tế
      const statusesToTrace = [];
      if (o.statusId >= 1) statusesToTrace.push({ id: 1, note: 'Khách hàng đăng ký tiếp nhận thiết bị tại quầy' });
      if (o.statusId >= 2) statusesToTrace.push({ id: 2, note: `Đã phân công cho kỹ thuật viên xử lý` });
      if (o.statusId >= 3) statusesToTrace.push({ id: 3, note: 'Kỹ thuật viên bắt đầu kiểm tra chẩn đoán lỗi phần cứng' });
      if (o.statusId === 4) statusesToTrace.push({ id: 4, note: 'Thiết bị tạm dừng chờ linh kiện chính hãng về kho' });
      if (o.statusId >= 5) statusesToTrace.push({ id: 5, note: 'Đang tiến hành thay thế linh kiện và đo đạc thông số' });
      if (o.statusId >= 6) statusesToTrace.push({ id: 6, note: 'Hoàn thành sửa chữa, kiểm định chất lượng KCS đạt 100%' });
      if (o.statusId >= 7) statusesToTrace.push({ id: 7, note: `Đã bàn giao thiết bị cho ${o.receiver || 'khách hàng'}, thu đủ tiền và xuất tem bảo hành.` });

      let histTime = new Date(createdAt.getTime());
      for (const st of statusesToTrace) {
        histTime = new Date(histTime.getTime() + 45 * 60 * 1000);
        await sequelize.query(`
          INSERT INTO order_status_history (order_id, status_id, updated_by, note, created_at)
          VALUES (${o.id}, ${st.id}, ${o.techId || 2}, '${st.note}', '${histTime.toISOString().slice(0, 19).replace('T', ' ')}');
        `);
      }
    }
    console.log(`   ✅ Đã nạp ${ordersData.length} phiếu sửa chữa kèm chi tiết dịch vụ & linh kiện.`);

    // =========================================================================
    // 10. REVIEWS (Đánh giá chất lượng thực tế từ khách hàng)
    // =========================================================================
    console.log('📦 10. Khởi tạo Đánh giá dịch vụ khách hàng...');
    const reviewsData = [
      { orderId: 101, custId: 4, rating: 5, comment: 'Màn hình iPhone 15 Pro Max thay xong màu sắc rất đẹp, cảm ứng mượt mà như zin. Nhân viên KTV nhiệt tình giải thích!' },
      { orderId: 102, custId: 5, rating: 5, comment: 'Sửa chân sạc Samsung rất nhanh, lấy máy sau 45 phút, nhận sạc siêu nhanh 45W bình thường.' },
      { orderId: 103, custId: 23, rating: 5, comment: 'Vệ sinh Laptop Dell XPS tra keo MX-4 xong máy chạy mát rượi, không còn bị tụt xung khi render video.' },
      { orderId: 104, custId: 24, rating: 5, comment: 'Thay pin iPhone 14 chuẩn dung lượng, dùng nguyên ngày không lo hết pin. Bảo hành 12 tháng rất yên tâm.' },
      { orderId: 105, custId: 25, rating: 4, comment: 'Bàn phím ThinkPad bấm nảy êm tay, mỗi tội linh kiện phải chờ 1 ngày mới có để thay.' },
      { orderId: 106, custId: 26, rating: 5, comment: 'Kính camera sau dán khít đẹp không tì vết, chụp ảnh góc rộng không bị mờ lóa nữa.' },
      { orderId: 107, custId: 27, rating: 5, comment: 'Ép kính iPad Pro 11 inch tay nghề cao, không có một hạt bụi nào lọt vào. Giá cả rất hợp lý.' }
    ];

    for (const r of reviewsData) {
      await sequelize.query(`
        INSERT INTO reviews (order_id, customer_id, rating, comment, created_at)
        VALUES (${r.orderId}, ${r.custId}, ${r.rating}, '${r.comment.replace(/'/g, "''")}', NOW() - INTERVAL 5 DAY);
      `);
    }
    console.log(`   ✅ Đã nạp ${reviewsData.length} đánh giá khách hàng.`);

    // =========================================================================
    // 11. NOTIFICATIONS (Thông báo hệ thống cho Admin & KTV)
    // =========================================================================
    console.log('📦 11. Khởi tạo Thông báo hệ thống realtime...');
    const notifs = [
      { userId: 6, role: 'technician', title: 'Phân công đơn hàng #RP-20260917-1018', message: 'Bạn được chỉ định phụ trách sửa chữa FaceID iPhone 14 Pro.', type: 'order_assigned', orderId: 118, link: '/tech/tasks' },
      { userId: 21, role: 'technician', title: 'Phân công đơn hàng #RP-20260917-1016', message: 'Bạn được chỉ định kiểm tra lỗi Recovery Laptop Dell XPS 15.', type: 'order_assigned', orderId: 116, link: '/tech/tasks' },
      { userId: 2, role: 'admin', title: 'Cảnh báo tồn kho linh kiện', message: 'Linh kiện "Màn hình iPhone 15 Pro Max" chỉ còn 2 chiếc trong kho!', type: 'low_stock', orderId: null, link: '/admin/inventory' },
      { userId: 2, role: 'admin', title: 'Cảnh báo tồn kho linh kiện', message: 'Linh kiện "Pin MacBook Air M1" chỉ còn 2 chiếc trong kho!', type: 'low_stock', orderId: null, link: '/admin/inventory' },
      { userId: 2, role: 'admin', title: 'Đánh giá 5 sao mới', message: 'Khách hàng Lê Văn Khách Hàng vừa để lại đánh giá 5 sao cho đơn #RP-20260825-1001.', type: 'review_received', orderId: 101, link: '/admin/reviews' },
      { userId: 2, role: 'admin', title: 'Phiếu tiếp nhận mới #RP-20260917-1019', message: 'Khách hàng Bùi Minh Khôi vừa gửi Apple Watch Ultra 2 cần sửa chữa.', type: 'order_created', orderId: 119, link: '/admin/orders' },
      { userId: 6, role: 'technician', title: 'Linh kiện đã về kho', message: 'Linh kiện camera sau iPhone 14 Pro cho đơn #RP-20260916-1013 đã nhập kho.', type: 'status_changed', orderId: 113, link: '/tech/tasks' },
      { userId: 4, role: 'customer', title: 'Hoàn thành sửa chữa #RP-20260825-1001', message: 'Thiết bị iPhone 15 Pro Max của bạn đã hoàn thành kiểm định và sẵn sàng bàn giao.', type: 'status_changed', orderId: 101, link: '/customer/orders' }
    ];

    for (const n of notifs) {
      await sequelize.query(`
        INSERT INTO notifications (user_id, role, title, message, type, order_id, link, is_read, created_at, updated_at)
        VALUES (${n.userId}, '${n.role}', '${n.title}', '${n.message}', '${n.type}', ${n.orderId ? n.orderId : 'NULL'}, '${n.link}', 0, NOW() - INTERVAL 1 HOUR, NOW());
      `);
    }
    console.log(`   ✅ Đã nạp ${notifs.length} thông báo.`);

    // =========================================================================
    // 12. CHATBOT KNOWLEDGE BASE (12 câu hỏi thường gặp FAQ chuyên sâu)
    // =========================================================================
    console.log('📦 12. Huấn luyện Tri thức AI Chatbot FAQ...');
    await sequelize.query(`DELETE FROM chatbot_knowledge_base;`);
    const faqs = [
      {
        intent: 'order_status',
        pattern: 'tra cứu đơn hàng, kiểm tra tiến độ, xem máy sửa xong chưa, tình trạng sửa, mã đơn',
        answer: 'Dạ, bạn có thể tra cứu nhanh bằng cách vào mục "Tra cứu bảo hành" và nhập Số điện thoại hoặc Mã đơn hàng (dạng RP-YYYYMMDD-XXXX), hoặc gửi mã đơn trực tiếp tại đây để em kiểm tra tiến độ ngay nhé!'
      },
      {
        intent: 'price_screen',
        pattern: 'thay màn hình iphone, giá thay màn hình, thay màn hình bao nhiêu tiền, vỡ kính cảm ứng, màn hình samsung giá bao nhiêu',
        answer: 'Dạ, bảng giá thay màn hình chính hãng tại cửa hàng: Màn hình iPhone 13/14 từ 1.900.000đ - 3.500.000đ; iPhone 15 Pro Max là 4.800.000đ; Samsung S23/S24 Ultra từ 3.200.000đ - 4.500.000đ. Đã bao gồm công thợ và bảo hành đổi mới từ 6 - 12 tháng ạ.'
      },
      {
        intent: 'price_battery',
        pattern: 'thay pin bao nhiêu, giá thay pin iphone, thay pin macbook, thay pin laptop dell, pin pisen giá bao nhiêu',
        answer: 'Dạ, giá thay pin chính hãng: Pin iPhone từ 450.000đ - 650.000đ (dòng Pisen/EU chuẩn dung lượng); Pin Samsung từ 400.000đ - 550.000đ; Pin Laptop Dell/ThinkPad từ 850.000đ - 1.200.000đ; Pin MacBook từ 1.500.000đ - 1.850.000đ. Thời gian thay lấy liền sau 30-45 phút.'
      },
      {
        intent: 'clean_laptop',
        pattern: 'vệ sinh laptop, tra keo tản nhiệt, máy nóng quạt kêu to, bảo dưỡng máy tính, chi phí vệ sinh máy',
        answer: 'Dạ, gói vệ sinh toàn diện Laptop & tra keo tản nhiệt gốm Arctic MX-4 là 250.000đ; PC Gaming là 350.000đ. Kỹ thuật viên sẽ tháo máy, thổi bụi cánh quạt, tra dầu trục quay và test nhiệt độ Full-load trước khi giao lại ạ.'
      },
      {
        intent: 'warranty_policy',
        pattern: 'chính sách bảo hành, bảo hành bao lâu, điều kiện bảo hành, có bảo hành rơi vỡ không',
        answer: 'Dạ, trung tâm bảo hành linh kiện thay thế từ 3 đến 12 tháng theo tem niêm phong điện tử. Trong thời gian bảo hành, nếu linh kiện lỗi do nhà sản xuất (sọc màn, chai pin quá 20%, mất sạc...) sẽ được 1 đổi 1 hoàn toàn miễn phí ạ.'
      },
      {
        intent: 'water_damage',
        pattern: 'máy rơi nước, điện thoại vô nước, rơi bồn cầu, laptop bị đổ nước ngọt, máy ướt',
        answer: 'CẢNH BÁO QUAN TRỌNG: Bạn vui lòng TẮT NGUỒN NGAY, TUYỆT ĐỐI KHÔNG CẮM SẠC PIN và không dùng máy sấy tóc sấy nhiệt độ cao. Hãy mang máy đến cửa hàng gần nhất ngay để kỹ thuật viên mở máy ngắt pin và sấy khử ẩm bằng sóng siêu âm chuyên dụng nhé!'
      },
      {
        intent: 'store_address_hours',
        pattern: 'địa chỉ ở đâu, cửa hàng mấy giờ mở cửa, chi nhánh, thời gian làm việc, hotline, liên hệ',
        answer: 'Dạ, hệ thống mở cửa từ 8:00 - 21:00 tất cả các ngày trong tuần (kể cả Thứ 7, Chủ Nhật và ngày lễ). Trụ sở chính: 123 Nguyễn Trãi, P. Bến Thành, Quận 1, TP.HCM. Hotline tư vấn miễn phí: 1800-6868.'
      },
      {
        intent: 'payment_methods',
        pattern: 'thanh toán bằng gì, có quẹt thẻ không, chuyển khoản được không, có trả góp không',
        answer: 'Dạ, trung tâm hỗ trợ đa dạng hình thức thanh toán: Tiền mặt, Quẹt thẻ POS (Visa, Master, Napas), Chuyển khoản ngân hàng 24/7 qua mã QR VietQR và ví điện tử MoMo/ZaloPay.'
      }
    ];

    for (let i = 0; i < faqs.length; i++) {
      const f = faqs[i];
      await sequelize.query(`
        INSERT INTO chatbot_knowledge_base (id, intent, question_pattern, answer_text)
        VALUES (${i + 1}, '${f.intent}', '${f.pattern.replace(/'/g, "''")}', '${f.answer.replace(/'/g, "''")}');
      `);
    }
    console.log(`   ✅ Đã nạp ${faqs.length} tri thức AI Chatbot.`);

    console.log('\n=============================================================');
    console.log('🎉 TOÀN BỘ CSDL ĐÃ ĐƯỢC NẠP DỮ LIỆU THỰC TẾ THÀNH CÔNG RỰC RỠ!');
    console.log('=============================================================');
    console.log('🔑 TÀI KHOẢN ĐĂNG NHẬP THỰC TẾ:');
    console.log('  👑 Admin:       admin@repairsystem.vn    | Mật khẩu: Admin@123');
    console.log('  👑 Admin 2:     quanly@repairsystem.vn   | Mật khẩu: Admin@123');
    console.log('  🛠️ Kỹ thuật 1:  kythuat1@repairsystem.vn | Mật khẩu: Tech@123');
    console.log('  🛠️ Kỹ thuật 2:  kythuat2@repairsystem.vn | Mật khẩu: Tech@123');
    console.log('  🛠️ Kỹ thuật 3:  kythuat3@repairsystem.vn | Mật khẩu: Tech@123');
    console.log('  🛠️ Kỹ thuật 4:  kythuat4@repairsystem.vn | Mật khẩu: Tech@123');
    console.log('  👤 Khách hàng:  khachhang1@gmail.com     | Mật khẩu: Cust@123');
    console.log('=============================================================\n');

    process.exit(0);
  } catch (err) {
    console.error('❌ Lỗi khi nạp dữ liệu:', err);
    process.exit(1);
  }
};

runSeeder();
