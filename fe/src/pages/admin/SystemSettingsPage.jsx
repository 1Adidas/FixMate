import React, { useState, useEffect } from 'react';
import {
  Settings,
  PhoneCall,
  Mail,
  Clock,
  MapPin,
  Megaphone,
  ShieldCheck,
  Save,
  RefreshCw,
  Plus,
  Trash2,
  CheckCircle2,
  Building,
  Info,
  Sparkles,
} from 'lucide-react';
import settingsApi from '../../api/settings.api';
import { useSettings } from '../../context/SettingsContext';
import toast from 'react-hot-toast';

export const SystemSettingsPage = () => {
  const { refreshSettings } = useSettings();
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('contact');

  // Form State
  const [formData, setFormData] = useState({
    store_name: 'FixMate',
    store_hotline: '1900 6868',
    store_phone: '024 7300 6868',
    store_email: 'hotro@fixmate.vn',
    opening_hours: '08:00 – 21:00 mỗi ngày, kể cả Chủ Nhật & Lễ',
    topbar_announcement: 'Linh kiện chính hãng 100% · Bảo hành điện tử 6–24 tháng',
    hero_promo_badge: 'Trung Tâm Sửa Chữa Thiết Bị Số Chuẩn ESD Quốc Tế',
    warranty_policy: 'Bảo hành điện tử 6 – 24 tháng theo số điện thoại chính chủ, 1 đổi 1 trong 30 ngày.',
    branches: [],
  });

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      setLoading(true);
      const res = await settingsApi.getPublic();
      const data = res?.data || res;
      if (data) {
        setFormData({
          store_name: data.store_name || 'FixMate',
          store_hotline: data.store_hotline || '1900 6868',
          store_phone: data.store_phone || '024 7300 6868',
          store_email: data.store_email || 'hotro@fixmate.vn',
          opening_hours: data.opening_hours || '08:00 – 21:00 mỗi ngày, kể cả Chủ Nhật & Lễ',
          topbar_announcement: data.topbar_announcement || 'Linh kiện chính hãng 100% · Bảo hành điện tử 6–24 tháng',
          hero_promo_badge: data.hero_promo_badge || 'Trung Tâm Sửa Chữa Thiết Bị Số Chuẩn ESD Quốc Tế',
          warranty_policy: data.warranty_policy || 'Bảo hành điện tử 6 – 24 tháng theo số điện thoại chính chủ, 1 đổi 1 trong 30 ngày.',
          branches: Array.isArray(data.branches) ? data.branches : [],
        });
      }
    } catch (err) {
      console.error(err);
      toast.error('Không thể tải cấu hình hệ thống: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleFieldChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleBranchChange = (index, key, value) => {
    setFormData((prev) => {
      const nextBranches = [...prev.branches];
      nextBranches[index] = { ...nextBranches[index], [key]: value };
      return { ...prev, branches: nextBranches };
    });
  };

  const handleAddBranch = () => {
    setFormData((prev) => ({
      ...prev,
      branches: [
        ...prev.branches,
        {
          id: 'branch_' + Date.now(),
          name: 'Chi nhánh mới',
          address: 'Địa chỉ chi nhánh...',
          hotline: '024 7300 xxxx',
          note: 'Gần...',
          status: 'Mở cửa',
        },
      ],
    }));
  };

  const handleRemoveBranch = (index) => {
    setFormData((prev) => ({
      ...prev,
      branches: prev.branches.filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      await settingsApi.update(formData);
      await refreshSettings();
      toast.success('Cập nhật cấu hình website thành công!');
    } catch (err) {
      console.error(err);
      toast.error('Lỗi khi lưu cấu hình: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  const tabs = [
    { id: 'contact', label: 'Liên Hệ & Hotline', icon: PhoneCall },
    { id: 'branches', label: 'Hệ Thống Chi Nhánh', icon: Building },
    { id: 'announcement', label: 'Banner & Chạy Chữ', icon: Megaphone },
    { id: 'policy', label: 'Chính Sách & Cam Kết', icon: ShieldCheck },
  ];

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2.5">
            <Settings className="w-6 h-6 text-blue-600" />
            Cấu Hình Hệ Thống & Website
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Quản trị viên có toàn quyền chỉnh sửa hotline, giờ mở cửa, chi nhánh và thông báo hiển thị phía khách hàng.
          </p>
        </div>

        <button
          onClick={handleSubmit}
          disabled={saving}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white text-xs font-bold rounded-xl shadow-sm transition-all self-start sm:self-auto"
        >
          {saving ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          <span>{saving ? 'Đang lưu...' : 'Lưu Thay Đổi'}</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 border-b border-slate-200">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                active
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-white text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="py-20 text-center text-sm text-slate-500">
          <RefreshCw className="w-6 h-6 animate-spin mx-auto text-blue-600 mb-2" />
          Đang tải thông tin cấu hình...
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* TAB 1: LIÊN HỆ & HOTLINE */}
          {activeTab === 'contact' && (
            <div className="bg-white rounded-2xl p-6 shadow-xs space-y-5">
              <div className="border-b border-slate-100 pb-3">
                <h3 className="text-sm font-bold text-slate-900">Thông Tin Liên Hệ & Phục Vụ</h3>
                <p className="text-xs text-slate-500">Hiển thị trực tiếp tại thanh Topbar, Header, Footer và trong khung AI Chatbot</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">Tên thương hiệu hệ thống</label>
                  <input
                    type="text"
                    value={formData.store_name}
                    onChange={(e) => handleFieldChange('store_name', e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 rounded-xl text-sm font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">Hotline kỹ thuật toàn quốc (*)</label>
                  <input
                    type="text"
                    required
                    value={formData.store_hotline}
                    onChange={(e) => handleFieldChange('store_hotline', e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 rounded-xl text-sm font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">Số điện thoại bàn / tổng đài</label>
                  <input
                    type="text"
                    value={formData.store_phone}
                    onChange={(e) => handleFieldChange('store_phone', e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 rounded-xl text-sm font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">Email tiếp nhận hỗ trợ & khiếu nại</label>
                  <input
                    type="email"
                    value={formData.store_email}
                    onChange={(e) => handleFieldChange('store_email', e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 rounded-xl text-sm font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">Giờ mở cửa phục vụ hàng ngày</label>
                  <input
                    type="text"
                    value={formData.opening_hours}
                    onChange={(e) => handleFieldChange('opening_hours', e.target.value)}
                    placeholder="VD: 08:00 – 21:00 mỗi ngày, kể cả Chủ Nhật & Lễ"
                    className="w-full px-3.5 py-2.5 bg-slate-50 rounded-xl text-sm font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: HỆ THỐNG CHI NHÁNH */}
          {activeTab === 'branches' && (
            <div className="bg-white rounded-2xl p-6 shadow-xs space-y-5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Danh Sách Chi Nhánh Cửa Hàng</h3>
                  <p className="text-xs text-slate-500">Khách hàng sẽ chọn các chi nhánh này khi đặt lịch hẹn trực tuyến</p>
                </div>
                <button
                  type="button"
                  onClick={handleAddBranch}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-50 text-blue-700 hover:bg-blue-100 text-xs font-bold transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Thêm chi nhánh</span>
                </button>
              </div>

              <div className="space-y-4">
                {formData.branches.map((b, idx) => (
                  <div key={b.id || idx} className="p-4 rounded-xl bg-slate-50 space-y-3 relative group">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-blue-700">Chi nhánh #{idx + 1}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveBranch(idx)}
                        className="p-1 rounded-lg text-rose-500 hover:bg-rose-50 transition-colors"
                        title="Xóa chi nhánh này"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">Tên chi nhánh</label>
                        <input
                          type="text"
                          value={b.name}
                          onChange={(e) => handleBranchChange(idx, 'name', e.target.value)}
                          className="w-full px-3 py-2 bg-white rounded-lg text-xs font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">Hotline chi nhánh</label>
                        <input
                          type="text"
                          value={b.hotline}
                          onChange={(e) => handleBranchChange(idx, 'hotline', e.target.value)}
                          className="w-full px-3 py-2 bg-white rounded-lg text-xs font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">Địa chỉ chi tiết</label>
                        <input
                          type="text"
                          value={b.address}
                          onChange={(e) => handleBranchChange(idx, 'address', e.target.value)}
                          className="w-full px-3 py-2 bg-white rounded-lg text-xs font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">Ghi chú vị trí / Chỉ đường</label>
                        <input
                          type="text"
                          value={b.note}
                          onChange={(e) => handleBranchChange(idx, 'note', e.target.value)}
                          className="w-full px-3 py-2 bg-white rounded-lg text-xs font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: BANNER & CHẠY CHỮ */}
          {activeTab === 'announcement' && (
            <div className="bg-white rounded-2xl p-6 shadow-xs space-y-5">
              <div className="border-b border-slate-100 pb-3">
                <h3 className="text-sm font-bold text-slate-900">Thông Báo & Biểu Ngữ Banner</h3>
                <p className="text-xs text-slate-500">Các thông điệp nổi bật thu hút sự chú ý của khách hàng</p>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">Thông báo Topbar (Dải đen trên cùng)</label>
                  <input
                    type="text"
                    value={formData.topbar_announcement}
                    onChange={(e) => handleFieldChange('topbar_announcement', e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 rounded-xl text-sm font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <p className="text-[11px] text-slate-400 mt-1">Xuất hiện cạnh biểu tượng khiên bảo hành trên toàn bộ trang web</p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">Huy hiệu Hero Banner (Đầu trang chủ)</label>
                  <input
                    type="text"
                    value={formData.hero_promo_badge}
                    onChange={(e) => handleFieldChange('hero_promo_badge', e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 rounded-xl text-sm font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <p className="text-[11px] text-slate-400 mt-1">Huy hiệu phát sáng màu xanh ngọc bên dưới logo trang chủ</p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: CHÍNH SÁCH BẢO HÀNH */}
          {activeTab === 'policy' && (
            <div className="bg-white rounded-2xl p-6 shadow-xs space-y-5">
              <div className="border-b border-slate-100 pb-3">
                <h3 className="text-sm font-bold text-slate-900">Chính Sách Bảo Hành & Cam Kết Thương Hiệu</h3>
                <p className="text-xs text-slate-500">Cam kết được trích dẫn trong phiếu tiếp nhận và chân trang</p>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Nội dung tóm tắt chính sách bảo hành</label>
                <textarea
                  rows={4}
                  value={formData.warranty_policy}
                  onChange={(e) => handleFieldChange('warranty_policy', e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 rounded-xl text-sm font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 leading-relaxed"
                />
              </div>
            </div>
          )}

          {/* Save Button */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white font-bold text-sm rounded-xl shadow-md shadow-blue-600/25 transition-all flex items-center gap-2"
            >
              {saving ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              <span>{saving ? 'Đang lưu cấu hình...' : 'Lưu Thay Đổi Cấu Hình'}</span>
            </button>
          </div>
        </form>
      )}
    </div>
  );
};

export default SystemSettingsPage;
