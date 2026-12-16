import React, { useState, useEffect } from 'react';
import Modal from './Modal';
import Button from './Button';
import Input from './Input';
import api from '../../api/client';
import { getApiErrorMessage } from '../../utils/formatters';
import { useAuth } from '../../context/AuthContext';
import { authApi } from '../../api/auth.api';
import { uploadApi } from '../../api/upload.api';
import toast from 'react-hot-toast';
import { User, Lock, KeyRound, ShieldCheck, Camera } from 'lucide-react';

const getApiOrigin = () => (api?.defaults?.baseURL || 'http://localhost:5000/api').replace(/\/api\/?$/i, '');

export const ProfileModal = ({ isOpen, onClose }) => {
  const { user, role, refreshUser, updateToken } = useAuth();
  const [activeTab, setActiveTab] = useState('info'); // 'info' | 'password'

  // Update profile state
  const [fullName, setFullName] = useState(user?.full_name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [submittingInfo, setSubmittingInfo] = useState(false);

  // Change password state
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submittingPassword, setSubmittingPassword] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  useEffect(() => {
    if (isOpen && user) {
      setFullName(user.full_name || '');
      setPhone(user.phone || '');
    }
  }, [isOpen, user]);

  const handleAvatarChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploadingAvatar(true);
    try {
      await uploadApi.uploadAvatar(file);
      toast.success('Cập nhật ảnh đại diện thành công!');
      refreshUser?.();
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Lỗi tải ảnh đại diện'));
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    if (!fullName) {
      toast.error('Họ và tên không được để trống');
      return;
    }

    setSubmittingInfo(true);
    try {
      await authApi.updateProfile({ full_name: fullName, phone });
      toast.success('Cập nhật thông tin tài khoản thành công!');
      refreshUser?.();
      onClose();
    } catch (err) {
      toast.error(err.message || 'Lỗi cập nhật hồ sơ');
    } finally {
      setSubmittingInfo(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (!oldPassword || !newPassword) {
      toast.error('Vui lòng điền đủ mật khẩu hiện tại và mật khẩu mới');
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error('Mật khẩu xác nhận không khớp');
      return;
    }
    if (newPassword.length < 6) {
      toast.error('Mật khẩu mới phải có ít nhất 6 ký tự');
      return;
    }

    setSubmittingPassword(true);
    try {
      const res = await authApi.changePassword(oldPassword, newPassword);
      const newToken = res?.data?.accessToken;
      if (newToken) {
        if (updateToken) updateToken(newToken);
        else localStorage.setItem('repair_token', newToken);
      }
      toast.success('Đổi mật khẩu thành công! Các phiên đăng nhập cũ đã được đăng xuất.');
      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');
      onClose();
    } catch (err) {
      toast.error(err.message || 'Lỗi đổi mật khẩu');
    } finally {
      setSubmittingPassword(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      maxWidth="max-w-md"
      title="Hồ Sơ Tài Khoản Cá Nhân"
      description="Quản lý thông tin định danh và đổi mật khẩu bảo mật"
      footer={
        <Button variant="secondary" size="sm" onClick={onClose}>
          Đóng
        </Button>
      }
    >
      <div className="space-y-3">
        {/* Tabs */}
        <div className="flex border-b border-slate-200 text-xs font-semibold">
          <button
            onClick={() => setActiveTab('info')}
            className={`pb-2 px-3 border-b-2 transition-colors flex items-center gap-1.5 ${
              activeTab === 'info'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            <User className="w-3.5 h-3.5" />
            <span>Thông Tin Cá Nhân</span>
          </button>
          <button
            onClick={() => setActiveTab('password')}
            className={`pb-2 px-3 border-b-2 transition-colors flex items-center gap-1.5 ${
              activeTab === 'password'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            <KeyRound className="w-3.5 h-3.5" />
            <span>Đổi Mật Khẩu</span>
          </button>
        </div>

        {/* Tab 1: Profile Info */}
        {activeTab === 'info' && (
          <form onSubmit={handleUpdateProfile} className="space-y-3 pt-1">
            {/* Avatar Section */}
            <div className="flex items-center gap-3.5 p-3 rounded-lg bg-slate-50 border border-slate-200">
              <div className="relative w-14 h-14 rounded-full overflow-hidden bg-blue-100 border border-slate-200 flex items-center justify-center shrink-0">
                {user?.avatar_url ? (
                  <img
                    src={user.avatar_url.startsWith('http') ? user.avatar_url : `${getApiOrigin()}${user.avatar_url}`}
                    alt="Avatar"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-lg font-black text-blue-700">{user?.full_name?.charAt(0) || 'U'}</span>
                )}
                {uploadingAvatar && (
                  <div className="absolute inset-0 bg-slate-900/60 flex items-center justify-center text-white text-[10px]">
                    Đang lưu
                  </div>
                )}
              </div>
              <div className="space-y-1">
                <label className="px-3 py-1.5 bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-md text-xs font-bold cursor-pointer transition-colors inline-flex items-center gap-1.5 shadow-2xs">
                  <Camera className="h-3.5 w-3.5 text-blue-600" />
                  <span>{uploadingAvatar ? 'Đang tải...' : 'Đổi ảnh đại diện'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarChange}
                    disabled={uploadingAvatar}
                    className="hidden"
                  />
                </label>
                <div className="text-[11px] text-slate-400">Ảnh JPG, PNG hiển thị trong hệ thống</div>
              </div>
            </div>

            <div className="p-2.5 rounded-md bg-slate-50 border border-slate-200 text-xs flex items-center justify-between">
              <div>
                <span className="text-slate-500 text-[11px] block">Vai trò trong hệ thống</span>
                <span className="font-bold text-slate-900">{role || 'Người dùng'}</span>
              </div>
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                <ShieldCheck className="w-3.5 h-3.5" /> Xác thực hợp lệ
              </span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Địa Chỉ Email (Định Danh)
              </label>
              <input
                disabled
                value={user?.email || ''}
                className="w-full rounded-lg border border-slate-200 bg-slate-100 px-3 py-1.5 text-xs text-slate-500 cursor-not-allowed"
              />
            </div>

            <Input
              label="Họ và Tên *"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="VD: Nguyễn Văn Admin"
            />

            <Input
              label="Số Điện Thoại"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="VD: 0987654321"
            />

            <Button
              type="submit"
              variant="primary"
              size="sm"
              loading={submittingInfo}
              className="w-full mt-2"
            >
              Lưu Thay Đổi Thông Tin
            </Button>
          </form>
        )}

        {/* Tab 2: Change Password */}
        {activeTab === 'password' && (
          <form onSubmit={handleChangePassword} className="space-y-3 pt-1">
            <Input
              label="Mật Khẩu Hiện Tại *"
              type="password"
              value={oldPassword}
              onChange={(e) => setOldPassword(e.target.value)}
              placeholder="••••••••"
            />
            <Input
              label="Mật Khẩu Mới *"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Ít nhất 6 ký tự"
            />
            <Input
              label="Nhập Lại Mật Khẩu Mới *"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Nhập lại chính xác"
            />

            <Button
              type="submit"
              variant="primary"
              size="sm"
              loading={submittingPassword}
              className="w-full mt-2"
              icon={Lock}
            >
              Xác Nhận Đổi Mật Khẩu
            </Button>
          </form>
        )}
      </div>
    </Modal>
  );
};

export default ProfileModal;
