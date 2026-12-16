import React, { useState, useEffect } from 'react';
import {
  User,
  Mail,
  Phone,
  MapPin,
  Lock,
  Eye,
  EyeOff,
  ShieldCheck,
  Save,
  CheckCircle2,
  AlertCircle,
  KeyRound,
  Sparkles,
  Settings,
  Bell,
  Smartphone,
  LogOut,
  RefreshCw,
  Clock,
  Check,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { authApi } from '../../api/auth.api';
import { getApiErrorMessage } from '../../utils/formatters';
import toast from 'react-hot-toast';

export const CustomerSettingsPage = () => {
  const { user, refreshUser, logout, updateToken } = useAuth();

  // Active Tab: 'profile' | 'password' | 'notifications'
  const [activeTab, setActiveTab] = useState('profile');

  // Profile Form State
  const [profileForm, setProfileForm] = useState({
    full_name: '',
    phone: '',
    address: '',
    email: '',
  });
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileDirty, setProfileDirty] = useState(false);

  // Password Form State
  const [passwordForm, setPasswordForm] = useState({
    current_password: '',
    new_password: '',
    confirm_password: '',
  });
  const [showCurrentPass, setShowCurrentPass] = useState(false);
  const [showNewPass, setShowNewPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);
  const [passwordSaving, setPasswordSaving] = useState(false);

  // Notification toggles
  const [notifPreferences, setNotifPreferences] = useState(() => {
    try {
      const saved = localStorage.getItem('repair_notif_prefs');
      return saved
        ? JSON.parse(saved)
        : {
            smsOrderUpdates: true,
            emailInvoices: true,
            warrantyReminders: true,
            promoAlerts: false,
          };
    } catch {
      return {
        smsOrderUpdates: true,
        emailInvoices: true,
        warrantyReminders: true,
        promoAlerts: false,
      };
    }
  });

  // Populate user data
  useEffect(() => {
    if (user) {
      // Strip any raw role suffix in parenthesis if present
      const cleanName = (user.full_name || '').replace(/\s*\([^)]*\)/g, '').trim();
      setProfileForm({
        full_name: cleanName,
        phone: user.phone || '',
        address: user.address || '',
        email: user.email || '',
      });
      setProfileDirty(false);
    }
  }, [user]);

  // Handle Profile Form changes
  const handleProfileChange = (field, value) => {
    setProfileForm((prev) => ({ ...prev, [field]: value }));
    setProfileDirty(true);
  };

  // Submit Profile Changes
  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    if (!profileForm.full_name.trim()) {
      toast.error('Họ và tên không được để trống');
      return;
    }
    if (profileForm.full_name.trim().length < 2) {
      toast.error('Họ và tên phải có ít nhất 2 ký tự');
      return;
    }

    if (profileForm.phone && !/^(0|\+84)[0-9]{9}$/.test(profileForm.phone.replace(/\s/g, ''))) {
      toast.error('Số điện thoại không đúng định dạng (VD: 0912345678)');
      return;
    }

    setProfileSaving(true);
    try {
      await authApi.updateProfile({
        full_name: profileForm.full_name.trim(),
        phone: profileForm.phone.trim(),
        address: profileForm.address.trim(),
      });
      await refreshUser();
      setProfileDirty(false);
      toast.success('Cập nhật hồ sơ tài khoản thành công!');
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Lỗi khi lưu thông tin hồ sơ'));
    } finally {
      setProfileSaving(false);
    }
  };

  // Submit Password Change
  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (!passwordForm.current_password) {
      toast.error('Vui lòng nhập mật khẩu hiện tại');
      return;
    }
    if (!passwordForm.new_password) {
      toast.error('Vui lòng nhập mật khẩu mới');
      return;
    }
    if (passwordForm.new_password.length < 6) {
      toast.error('Mật khẩu mới phải có tối thiểu 6 ký tự');
      return;
    }
    if (passwordForm.new_password !== passwordForm.confirm_password) {
      toast.error('Xác nhận mật khẩu mới không khớp');
      return;
    }

    setPasswordSaving(true);
    try {
      const res = await authApi.changePassword(
        passwordForm.current_password,
        passwordForm.new_password,
        passwordForm.confirm_password
      );
      const newToken = res?.data?.accessToken;
      if (newToken) {
        if (updateToken) updateToken(newToken);
        else localStorage.setItem('repair_token', newToken);
      }
      toast.success('Đổi mật khẩu thành công! Các phiên đăng nhập cũ đã được đăng xuất.');
      setPasswordForm({
        current_password: '',
        new_password: '',
        confirm_password: '',
      });
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Mật khẩu hiện tại không chính xác'));
    } finally {
      setPasswordSaving(false);
    }
  };

  // Toggle Notification preferences
  const handleTogglePref = (key) => {
    setNotifPreferences((prev) => {
      const updated = { ...prev, [key]: !prev[key] };
      localStorage.setItem('repair_notif_prefs', JSON.stringify(updated));
      toast.success('Đã lưu tùy chọn thông báo');
      return updated;
    });
  };

  // Calculate Password Strength
  const getPasswordStrength = (pass) => {
    if (!pass) return { score: 0, text: 'Chưa nhập', color: 'bg-slate-200', textClass: 'text-slate-400' };
    let score = 0;
    if (pass.length >= 6) score += 1;
    if (pass.length >= 8) score += 1;
    if (/[A-Z]/.test(pass) || /[0-9]/.test(pass)) score += 1;
    if (/[^A-Za-z0-9]/.test(pass)) score += 1;

    if (score <= 1) return { score: 1, text: 'Yếu', color: 'bg-rose-500', textClass: 'text-rose-600' };
    if (score === 2) return { score: 2, text: 'Trung bình', color: 'bg-amber-500', textClass: 'text-amber-600' };
    if (score === 3) return { score: 3, text: 'Khá mạnh', color: 'bg-blue-500', textClass: 'text-blue-600' };
    return { score: 4, text: 'Rất mạnh', color: 'bg-emerald-500', textClass: 'text-emerald-600' };
  };

  const passStrength = getPasswordStrength(passwordForm.new_password);
  const cleanName = (user?.full_name || '').replace(/\s*\([^)]*\)/g, '').trim();
  const userInitial = cleanName ? cleanName.charAt(0).toUpperCase() : 'U';

  return (
    <div className="space-y-6">
      {/* ── Page Header ────────────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl shadow-xs border border-slate-200/80">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-blue-600/25 shrink-0">
            <Settings className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight flex items-center gap-2">
              <span>Cài Đặt Tài Khoản & Bảo Mật</span>
              <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                <Sparkles className="w-3 h-3 text-blue-600" />
                Cá nhân hóa
              </span>
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Cập nhật thông tin liên hệ, đổi họ tên, mật khẩu và quản lý tùy chọn bảo mật cá nhân
            </p>
          </div>
        </div>

        {/* Tab Buttons */}
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl shrink-0 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setActiveTab('profile')}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-[11px] sm:text-[11.5px] font-semibold rounded-lg transition-all ${
              activeTab === 'profile'
                ? 'bg-white text-blue-600 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <User className="w-3.5 h-3.5" />
            <span>Thông Tin Cá Nhân</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('password')}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-[11px] sm:text-[11.5px] font-semibold rounded-lg transition-all ${
              activeTab === 'password'
                ? 'bg-white text-blue-600 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Đổi Mật Khẩu</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('notifications')}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-[11px] sm:text-[11.5px] font-semibold rounded-lg transition-all ${
              activeTab === 'notifications'
                ? 'bg-white text-blue-600 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Bell className="w-3.5 h-3.5" />
            <span>Thông Báo</span>
          </button>
        </div>
      </div>

      {/* ── Tab 1: Profile Information ──────────────────────────────────────── */}
      {activeTab === 'profile' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Account Profile Overview Card */}
          <div className="lg:col-span-4 space-y-4">
            <div className="bg-white rounded-2xl p-6 shadow-xs border border-slate-200/80 text-center relative overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-20 bg-gradient-to-r from-blue-600 to-indigo-600" />
              
              <div className="relative pt-6">
                <div className="w-20 h-20 mx-auto rounded-2xl bg-gradient-to-tr from-slate-900 to-blue-950 text-white flex items-center justify-center text-2xl font-bold shadow-lg ring-4 ring-white mb-3">
                  {userInitial}
                </div>
                <h3 className="text-base font-bold text-slate-900">
                  {cleanName || 'Khách hàng'}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">{user?.email}</p>

                <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold border border-emerald-200">
                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                    Khách Hàng Thân Thiết
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold border border-blue-200">
                    <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
                    Đã Xác Thực
                  </span>
                </div>
              </div>

              <div className="mt-6 pt-5 border-t border-slate-100 text-left space-y-2.5 text-xs">
                <div className="flex items-center justify-between text-slate-600">
                  <span className="text-slate-400">Mã khách hàng:</span>
                  <span className="font-mono font-semibold text-slate-800">KH-{user?.id ? String(user.id).padStart(4, '0') : '0000'}</span>
                </div>
                <div className="flex items-center justify-between text-slate-600">
                  <span className="text-slate-400">Số điện thoại:</span>
                  <span className="font-medium text-slate-800">{user?.phone || 'Chưa cập nhật'}</span>
                </div>
                <div className="flex items-center justify-between text-slate-600">
                  <span className="text-slate-400">Địa chỉ chính:</span>
                  <span className="font-medium text-slate-800 text-right truncate max-w-[170px]" title={user?.address}>
                    {user?.address || 'Chưa có địa chỉ'}
                  </span>
                </div>
              </div>
            </div>

            {/* Quick Tips */}
            <div className="bg-blue-50/60 rounded-2xl p-4 border border-blue-100/80">
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-xl bg-blue-600 text-white shrink-0 mt-0.5">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div className="text-xs text-blue-900 space-y-1">
                  <div className="font-bold">Lưu ý cập nhật thông tin:</div>
                  <p className="text-blue-700 leading-relaxed text-[11px]">
                    Số điện thoại chính xác giúp kỹ thuật viên liên hệ báo giá nhanh và tra cứu thời hạn bảo hành điện tử chính xác nhất.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Editable Profile Form */}
          <div className="lg:col-span-8">
            <div className="bg-white rounded-2xl p-6 shadow-xs border border-slate-200/80">
              <div className="border-b border-slate-100 pb-4 mb-6">
                <h2 className="text-base font-bold text-slate-900">Chi Tiết Hồ Sơ Cá Nhân</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Thông tin này được sử dụng khi bạn gửi thiết bị sửa chữa và in trên phiếu giao nhận máy.
                </p>
              </div>

              <form onSubmit={handleProfileSubmit} className="space-y-5">
                {/* Full Name */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                    Họ và tên khách hàng <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={profileForm.full_name}
                      onChange={(e) => handleProfileChange('full_name', e.target.value)}
                      placeholder="Nhập họ và tên đầy đủ..."
                      className="w-full pl-10 pr-4 py-2.5 text-sm bg-slate-50/80 hover:bg-slate-50 focus:bg-white border border-slate-200 rounded-xl focus:border-blue-500 transition-colors duration-150 font-medium text-slate-900"
                      required
                    />
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1">
                    Tên hiển thị trên hóa đơn, phiếu tiếp nhận và bảo hành linh kiện.
                  </p>
                </div>

                {/* Grid: Phone & Email */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Phone */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                      Số điện thoại liên hệ <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="tel"
                        value={profileForm.phone}
                        onChange={(e) => handleProfileChange('phone', e.target.value)}
                        placeholder="VD: 0912 345 678"
                        className="w-full pl-10 pr-4 py-2.5 text-sm bg-slate-50/80 hover:bg-slate-50 focus:bg-white border border-slate-200 rounded-xl focus:border-blue-500 transition-colors duration-150 font-medium text-slate-900"
                        required
                      />
                    </div>
                    <p className="text-[11px] text-slate-400 mt-1">Dùng để nhận mã SMS tra cứu tiến độ đơn máy.</p>
                  </div>

                  {/* Email (Read-only) */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2 flex items-center justify-between">
                      <span>Email đăng nhập</span>
                      <span className="text-[10px] text-emerald-600 font-semibold flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" /> Đã xác thực
                      </span>
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="email"
                        value={profileForm.email}
                        disabled
                        className="w-full pl-10 pr-4 py-2.5 text-sm bg-slate-100 border border-slate-200 rounded-xl text-slate-500 cursor-not-allowed font-medium select-none"
                      />
                    </div>
                    <p className="text-[11px] text-slate-400 mt-1">Email định danh tài khoản, không thể thay đổi trực tiếp.</p>
                  </div>
                </div>

                {/* Address */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                    Địa chỉ nhận máy / Giao hàng tận nơi
                  </label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                    <textarea
                      rows={3}
                      value={profileForm.address}
                      onChange={(e) => handleProfileChange('address', e.target.value)}
                      placeholder="Số nhà, tên đường, phường/xã, quận/huyện, tỉnh/thành phố..."
                      className="w-full pl-10 pr-4 py-2.5 text-sm bg-slate-50/80 hover:bg-slate-50 focus:bg-white border border-slate-200 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all font-medium text-slate-900 resize-none"
                    />
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1">
                    Hỗ trợ kỹ thuật viên giao thiết bị tận nhà hoặc gửi linh kiện khi hoàn tất sửa chữa.
                  </p>
                </div>

                {/* Submit Action */}
                <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-4">
                  <div className="text-xs text-slate-500">
                    {profileDirty ? (
                      <span className="text-amber-600 font-medium flex items-center gap-1.5">
                        <AlertCircle className="w-3.5 h-3.5" /> Có thay đổi chưa lưu
                      </span>
                    ) : (
                      <span className="text-emerald-600 font-medium flex items-center gap-1.5">
                        <Check className="w-3.5 h-3.5" /> Thông tin đã được đồng bộ
                      </span>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={profileSaving || !profileDirty}
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed text-white text-xs font-bold rounded-xl shadow-sm hover:shadow-md transition-all active:scale-95"
                  >
                    {profileSaving ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span>Đang lưu...</span>
                      </>
                    ) : (
                      <>
                        <Save className="w-4 h-4" />
                        <span>Lưu thay đổi hồ sơ</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* ── Tab 2: Change Password ──────────────────────────────────────────── */}
      {activeTab === 'password' && (
        <div className="max-w-2xl mx-auto">
          <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-xs border border-slate-200/80">
            <div className="flex items-center gap-3 pb-5 mb-6 border-b border-slate-100">
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                <KeyRound className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900">Đổi Mật Khẩu Đăng Nhập</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Nên sử dụng mật khẩu mạnh bao gồm chữ hoa, số và ký tự đặc biệt để bảo vệ tài khoản
                </p>
              </div>
            </div>

            <form onSubmit={handlePasswordSubmit} className="space-y-5">
              {/* Current Password */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Mật khẩu hiện tại <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showCurrentPass ? 'text' : 'password'}
                    value={passwordForm.current_password}
                    onChange={(e) => setPasswordForm({ ...passwordForm, current_password: e.target.value })}
                    placeholder="Nhập mật khẩu bạn đang dùng..."
                    className="w-full pl-10 pr-10 py-2.5 text-sm bg-slate-50/80 hover:bg-slate-50 focus:bg-white border border-slate-200 rounded-xl focus:border-blue-500 transition-colors duration-150 font-medium text-slate-900"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrentPass(!showCurrentPass)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
                  >
                    {showCurrentPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* New Password */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Mật khẩu mới <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showNewPass ? 'text' : 'password'}
                    value={passwordForm.new_password}
                    onChange={(e) => setPasswordForm({ ...passwordForm, new_password: e.target.value })}
                    placeholder="Tối thiểu 6 ký tự..."
                    className="w-full pl-10 pr-10 py-2.5 text-sm bg-slate-50/80 hover:bg-slate-50 focus:bg-white border border-slate-200 rounded-xl focus:border-blue-500 transition-colors duration-150 font-medium text-slate-900"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPass(!showNewPass)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
                  >
                    {showNewPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                {/* Password Strength Indicator */}
                {passwordForm.new_password && (
                  <div className="mt-2.5 space-y-1.5">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-slate-500">Độ an toàn mật khẩu:</span>
                      <span className={`font-bold ${passStrength.textClass}`}>{passStrength.text}</span>
                    </div>
                    <div className="grid grid-cols-4 gap-1.5 h-1.5 w-full">
                      {[1, 2, 3, 4].map((step) => (
                        <div
                          key={step}
                          className={`rounded-full transition-all duration-300 ${
                            step <= passStrength.score ? passStrength.color : 'bg-slate-100'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Confirm New Password */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Xác nhận mật khẩu mới <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showConfirmPass ? 'text' : 'password'}
                    value={passwordForm.confirm_password}
                    onChange={(e) => setPasswordForm({ ...passwordForm, confirm_password: e.target.value })}
                    placeholder="Nhập lại mật khẩu mới vừa gõ..."
                    className="w-full pl-10 pr-10 py-2.5 text-sm bg-slate-50/80 hover:bg-slate-50 focus:bg-white border border-slate-200 rounded-xl focus:border-blue-500 transition-colors duration-150 font-medium text-slate-900"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPass(!showConfirmPass)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
                  >
                    {showConfirmPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                {passwordForm.confirm_password && (
                  <p className="mt-1.5 text-[11px]">
                    {passwordForm.new_password === passwordForm.confirm_password ? (
                      <span className="text-emerald-600 font-semibold flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Mật khẩu xác nhận hoàn toàn trùng khớp
                      </span>
                    ) : (
                      <span className="text-rose-500 font-semibold flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5" /> Mật khẩu xác nhận chưa khớp
                      </span>
                    )}
                  </p>
                )}
              </div>

              {/* Submit Button */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-end">
                <button
                  type="submit"
                  disabled={passwordSaving}
                  className="inline-flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-xs font-bold rounded-xl shadow-md shadow-blue-600/25 active:scale-95 transition-all"
                >
                  {passwordSaving ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Đang cập nhật...</span>
                    </>
                  ) : (
                    <>
                      <KeyRound className="w-4 h-4" />
                      <span>Cập nhật mật khẩu mới</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Tab 3: Notifications & Preferences ──────────────────────────────── */}
      {activeTab === 'notifications' && (
        <div className="max-w-3xl mx-auto space-y-6">
          <div className="bg-white rounded-2xl p-6 shadow-xs border border-slate-200/80">
            <div className="border-b border-slate-100 pb-4 mb-5">
              <h2 className="text-base font-bold text-slate-900">Tùy Chọn Nhận Thông Báo</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Cài đặt cách thức bạn muốn nhận cập nhật về đơn sửa chữa và bảo hành từ hệ thống FixMate
              </p>
            </div>

            <div className="space-y-4">
              {/* Item 1 */}
              <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50/80 border border-slate-100">
                <div className="space-y-0.5">
                  <div className="text-xs font-bold text-slate-900 flex items-center gap-2">
                    <Smartphone className="w-4 h-4 text-blue-600" />
                    <span>Tin nhắn SMS tiến độ đơn máy</span>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    Nhận tin nhắn tự động khi thiết bị tiếp nhận, chẩn đoán xong và hoàn thành sửa chữa
                  </p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={notifPreferences.smsOrderUpdates}
                    onChange={() => handleTogglePref('smsOrderUpdates')}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600" />
                </label>
              </div>

              {/* Item 2 */}
              <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50/80 border border-slate-100">
                <div className="space-y-0.5">
                  <div className="text-xs font-bold text-slate-900 flex items-center gap-2">
                    <Mail className="w-4 h-4 text-indigo-600" />
                    <span>Email hóa đơn & biên nhận điện tử</span>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    Gửi file PDF hóa đơn VAT và phiếu bảo hành chính hãng về hòm thư {user?.email}
                  </p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={notifPreferences.emailInvoices}
                    onChange={() => handleTogglePref('emailInvoices')}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600" />
                </label>
              </div>

              {/* Item 3 */}
              <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50/80 border border-slate-100">
                <div className="space-y-0.5">
                  <div className="text-xs font-bold text-slate-900 flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    <span>Nhắc lịch bảo hành & kiểm tra định kỳ</span>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    Thông báo trước 7 ngày khi linh kiện sắp hết hạn bảo hành hoặc cần bảo dưỡng vệ sinh
                  </p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={notifPreferences.warrantyReminders}
                    onChange={() => handleTogglePref('warrantyReminders')}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600" />
                </label>
              </div>
            </div>
          </div>

          {/* Active Session & Device Card */}
          <div className="bg-white rounded-2xl p-6 shadow-xs border border-slate-200/80">
            <div className="border-b border-slate-100 pb-4 mb-4 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Phiên Hoạt Động & Thiết Bị</h3>
                <p className="text-xs text-slate-500 mt-0.5">Thiết bị hiện đang đăng nhập vào tài khoản của bạn</p>
              </div>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" /> Đang hoạt động
              </span>
            </div>

            <div className="flex items-center justify-between p-3.5 bg-slate-50 rounded-xl">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-blue-100/70 text-blue-700 rounded-xl">
                  <Smartphone className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-800">
                    Trình duyệt Web ({navigator.userAgent.includes('Windows') ? 'Windows PC' : 'Thiết bị di động'})
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5 flex items-center gap-2">
                    <Clock className="w-3 h-3" /> Vừa hoạt động xong
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={logout}
                className="text-xs font-semibold text-rose-600 hover:text-rose-700 hover:bg-rose-50 px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Đăng xuất</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomerSettingsPage;
