import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import settingsApi from '../api/settings.api';

const DEFAULT_SETTINGS = {
  store_name: 'FixMate',
  store_hotline: '1900 6868',
  store_phone: '024 7300 6868',
  store_email: 'hotro@fixmate.vn',
  opening_hours: '08:00 – 21:00 mỗi ngày, kể cả Chủ Nhật & Lễ',
  topbar_announcement: 'Linh kiện chính hãng 100% · Bảo hành điện tử 6–24 tháng',
  hero_promo_badge: 'Trung Tâm Sửa Chữa Thiết Bị Số Chuẩn ESD Quốc Tế',
  branches: [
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
  ],
  warranty_policy: 'Bảo hành điện tử 6 – 24 tháng theo số điện thoại chính chủ, 1 đổi 1 trong 30 ngày.',
};

const SettingsContext = createContext({
  settings: DEFAULT_SETTINGS,
  loading: false,
  refreshSettings: () => {},
});

export const SettingsProvider = ({ children }) => {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(false);

  const fetchSettings = useCallback(async () => {
    try {
      setLoading(true);
      const res = await settingsApi.getPublic();
      const data = res?.data || res;
      if (data && typeof data === 'object') {
        setSettings((prev) => ({
          ...prev,
          ...data,
          branches: Array.isArray(data.branches) ? data.branches : prev.branches,
        }));
      }
    } catch (err) {
      console.warn('Sử dụng cấu hình mặc định (không thể tải từ backend):', err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  return (
    <SettingsContext.Provider value={{ settings, loading, refreshSettings: fetchSettings }}>
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => useContext(SettingsContext);

export default SettingsContext;
