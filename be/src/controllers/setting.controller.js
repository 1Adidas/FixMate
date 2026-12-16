'use strict';

const SystemSetting = require('../models/SystemSetting');

const DEFAULT_SETTINGS = [
  {
    setting_key: 'store_name',
    setting_value: 'FixMate',
    setting_group: 'general',
    description: 'Tên thương hiệu hệ thống',
  },
  {
    setting_key: 'store_hotline',
    setting_value: '1900 6868',
    setting_group: 'contact',
    description: 'Số hotline kỹ thuật toàn quốc',
  },
  {
    setting_key: 'store_phone',
    setting_value: '024 7300 6868',
    setting_group: 'contact',
    description: 'Số điện thoại bàn liên hệ trung tâm',
  },
  {
    setting_key: 'store_email',
    setting_value: 'hotro@fixmate.vn',
    setting_group: 'contact',
    description: 'Email tiếp nhận khiếu nại & tư vấn',
  },
  {
    setting_key: 'opening_hours',
    setting_value: '08:00 – 21:00 mỗi ngày, kể cả Chủ Nhật & Lễ',
    setting_group: 'contact',
    description: 'Thời gian mở cửa phục vụ',
  },
  {
    setting_key: 'topbar_announcement',
    setting_value: 'Linh kiện chính hãng 100% · Bảo hành điện tử 6–24 tháng',
    setting_group: 'banner',
    description: 'Nội dung thông báo hiển thị trên thanh Topbar',
  },
  {
    setting_key: 'hero_promo_badge',
    setting_value: 'Trung Tâm Sửa Chữa Thiết Bị Số Chuẩn ESD Quốc Tế',
    setting_group: 'banner',
    description: 'Huy hiệu nổi bật tại đầu trang chủ',
  },
  {
    setting_key: 'branches',
    setting_value: JSON.stringify([
      {
        id: 'cau_giay',
        name: 'Chi nhánh Cầu Giấy — Hà Nội',
        address: '123 Đường Cầu Giấy, P. Dịch Vọng, Q. Cầu Giấy',
        hotline: '024 7300 6868',
        note: 'Gần ngã tư Trần Đăng Ninh · Có chỗ đỗ ô tô',
        status: 'Mở cửa',
      },
      {
        id: 'le_duan',
        name: 'Chi nhánh Hai Bà Trưng — Hà Nội',
        address: '456 Phố Lê Duẩn, P. Phương Liên, Q. Hai Bà Trưng',
        hotline: '024 7300 6869',
        note: 'Gần công viên Thống Nhất · Đối diện ga Hà Nội',
        status: 'Mở cửa',
      },
      {
        id: 'q10_hcm',
        name: 'Chi nhánh Quận 10 — TP.HCM',
        address: '789 Đường Cách Mạng Tháng 8, Phường 15, Quận 10',
        hotline: '028 7300 6868',
        note: 'Gần công viên Lê Thị Riêng · Thuận tiện đi lại',
        status: 'Mở cửa',
      },
    ]),
    setting_group: 'branches',
    description: 'Danh sách các chi nhánh tiếp nhận toàn quốc',
  },
  {
    setting_key: 'warranty_policy',
    setting_value: 'Bảo hành điện tử 6 – 24 tháng theo số điện thoại chính chủ, 1 đổi 1 trong 30 ngày.',
    setting_group: 'policy',
    description: 'Chính sách bảo hành tóm tắt',
  },
];

// Tự động đồng bộ và seed dữ liệu nếu bảng trống
const initSettingsIfEmpty = async () => {
  try {
    await SystemSetting.sync();
    const count = await SystemSetting.count();
    if (count === 0) {
      for (const item of DEFAULT_SETTINGS) {
        await SystemSetting.create(item);
      }
      console.log('✅ Đã khởi tạo cấu hình hệ thống mặc định');
    }
  } catch (err) {
    console.warn('⚠️ Lỗi kiểm tra SystemSetting:', err.message);
  }
};

initSettingsIfEmpty();

/**
 * GET /api/settings/public
 * Lấy toàn bộ cấu hình công khai phục vụ Header, Footer, LandingPage
 */
const getPublicSettings = async (req, res) => {
  try {
    const list = await SystemSetting.findAll();
    const settingsMap = {};

    list.forEach((item) => {
      let val = item.setting_value;
      if (item.setting_key === 'branches') {
        try {
          val = JSON.parse(val);
        } catch (_) {}
      }
      settingsMap[item.setting_key] = val;
    });

    // Điền mặc định nếu thiếu key
    DEFAULT_SETTINGS.forEach((def) => {
      if (!(def.setting_key in settingsMap)) {
        let val = def.setting_value;
        if (def.setting_key === 'branches') {
          try {
            val = JSON.parse(val);
          } catch (_) {}
        }
        settingsMap[def.setting_key] = val;
      }
    });

    return res.json({
      success: true,
      data: settingsMap,
    });
  } catch (err) {
    console.error('Lỗi getPublicSettings:', err);
    return res.status(500).json({ success: false, message: 'Lỗi tải cấu hình hệ thống' });
  }
};

/**
 * GET /api/settings
 * Admin: Lấy danh sách cấu hình đầy đủ kèm group và description
 */
const getAllSettings = async (req, res) => {
  try {
    const list = await SystemSetting.findAll({ order: [['setting_group', 'ASC']] });
    return res.json({
      success: true,
      data: list,
    });
  } catch (err) {
    console.error('Lỗi getAllSettings:', err);
    return res.status(500).json({ success: false, message: 'Lỗi tải danh sách cấu hình' });
  }
};

/**
 * PUT /api/settings
 * Admin: Cập nhật nhiều cấu hình cùng lúc
 * Body: { [key]: value, ... }
 */
const updateSettings = async (req, res) => {
  try {
    const entries = req.body;
    if (!entries || typeof entries !== 'object') {
      return res.status(400).json({ success: false, message: 'Dữ liệu cấu hình không hợp lệ' });
    }

    const updatedKeys = [];

    for (const [key, value] of Object.entries(entries)) {
      const stringValue = typeof value === 'object' ? JSON.stringify(value) : String(value);
      await SystemSetting.upsert({
        setting_key: key,
        setting_value: stringValue,
      });
      updatedKeys.push(key);
    }

    return res.json({
      success: true,
      message: `Cập nhật thành công ${updatedKeys.length} mục cấu hình!`,
      data: updatedKeys,
    });
  } catch (err) {
    console.error('Lỗi updateSettings:', err);
    return res.status(500).json({ success: false, message: 'Không thể cập nhật cấu hình' });
  }
};

module.exports = {
  getPublicSettings,
  getAllSettings,
  updateSettings,
};
