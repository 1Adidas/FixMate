import React, { useState, useEffect } from 'react';
import {
  Users,
  Plus,
  RefreshCw,
  KeyRound,
  Lock,
  Unlock,
  Ban,
  Edit,
  ShieldCheck,
  Search,
  CheckCircle2,
  UserCheck,
  Wrench,
  UserCog,
  Shield,
  Phone,
  Mail
} from 'lucide-react';
import Button from '../../components/common/Button';
import Input, { Select } from '../../components/common/Input';
import Modal from '../../components/common/Modal';
import Table from '../../components/common/Table';
import { usersApi } from '../../api/users.api';
import { formatDate } from '../../utils/formatters';
import toast from 'react-hot-toast';

export const UsersManagementPage = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [roleFilter, setRoleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  // Add user modal
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [roleId, setRoleId] = useState('2');
  const [submittingAdd, setSubmittingAdd] = useState(false);

  // Edit user modal
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editFullName, setEditFullName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editAddress, setEditAddress] = useState('');
  const [editRoleId, setEditRoleId] = useState('2');
  const [submittingEdit, setSubmittingEdit] = useState(false);

  // Lock/Unlock confirm modal
  const [lockTarget, setLockTarget] = useState(null);
  const [submittingLock, setSubmittingLock] = useState(false);

  // Reset password modal
  const [isResetOpen, setIsResetOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [newPassword, setNewPassword] = useState('');
  const [submittingReset, setSubmittingReset] = useState(false);

  useEffect(() => {
    loadUsers();
  }, [roleFilter]);

  const loadUsers = async () => {
    setLoading(true);
    try {
      const res = await usersApi.getAll({
        role_id: roleFilter ? Number(roleFilter) : undefined,
        limit: 100,
      });
      setUsers(res?.data?.rows || res?.data || []);
    } catch (err) {
      toast.error('Không thể tải danh sách tài khoản');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    if (!fullName || !email || !password) {
      toast.error('Vui lòng nhập đầy đủ thông tin bắt buộc');
      return;
    }

    setSubmittingAdd(true);
    try {
      await usersApi.create({
        full_name: fullName,
        email,
        phone,
        password,
        role_id: Number(roleId),
      });
      toast.success('Tạo tài khoản mới thành công!');
      setIsAddOpen(false);
      setFullName('');
      setEmail('');
      setPhone('');
      setPassword('');
      loadUsers();
    } catch (err) {
      toast.error(err.message || 'Lỗi tạo tài khoản');
    } finally {
      setSubmittingAdd(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (!newPassword || newPassword.length < 6) {
      toast.error('Mật khẩu mới phải có ít nhất 6 ký tự');
      return;
    }

    setSubmittingReset(true);
    try {
      await usersApi.resetPassword(selectedUser.id, newPassword);
      toast.success(`Đã đặt lại mật khẩu cho tài khoản ${selectedUser.email}`);
      setIsResetOpen(false);
      setNewPassword('');
    } catch (err) {
      toast.error(err.message || 'Lỗi đặt lại mật khẩu');
    } finally {
      setSubmittingReset(false);
    }
  };

  const openEditModal = (user) => {
    setSelectedUser(user);
    setEditFullName(user.full_name || '');
    setEditPhone(user.phone || '');
    setEditAddress(user.address || '');
    setEditRoleId(String(user.role_id || 3));
    setIsEditOpen(true);
  };

  const handleUpdateUser = async (e) => {
    e.preventDefault();
    if (!editFullName.trim()) {
      toast.error('Họ và tên không được để trống');
      return;
    }

    setSubmittingEdit(true);
    try {
      await usersApi.update(selectedUser.id, {
        full_name: editFullName.trim(),
        phone: editPhone.trim() || null,
        address: editAddress.trim() || null,
        role_id: Number(editRoleId),
      });
      toast.success(`Đã cập nhật tài khoản "${editFullName.trim()}"`);
      setIsEditOpen(false);
      loadUsers();
    } catch (err) {
      toast.error(err.message || 'Lỗi cập nhật tài khoản');
    } finally {
      setSubmittingEdit(false);
    }
  };

  const handleToggleLock = async () => {
    if (!lockTarget) return;
    const isCurrentlyActive = lockTarget.is_active !== false;
    const nextActiveState = !isCurrentlyActive;

    setSubmittingLock(true);
    try {
      await usersApi.update(lockTarget.id, { is_active: nextActiveState });
      toast.success(
        nextActiveState
          ? `Đã mở khóa tài khoản "${lockTarget.full_name}"`
          : `Đã khóa tài khoản "${lockTarget.full_name}"`
      );
      setLockTarget(null);
      loadUsers();
    } catch (err) {
      toast.error(err.message || 'Lỗi cập nhật trạng thái tài khoản');
    } finally {
      setSubmittingLock(false);
    }
  };

  const filteredUsers = users.filter((u) => {
    const isActive = u.is_active !== false;
    if (statusFilter === 'active' && !isActive) return false;
    if (statusFilter === 'locked' && isActive) return false;
    if (!searchTerm.trim()) return true;
    const q = searchTerm.toLowerCase();
    const nameMatch = (u.full_name || '').toLowerCase().includes(q);
    const emailMatch = (u.email || '').toLowerCase().includes(q);
    const phoneMatch = (u.phone || '').toLowerCase().includes(q);
    return nameMatch || emailMatch || phoneMatch;
  });

  const countTotal = users.length;
  const countAdmins = users.filter((u) => u.role_id === 1 || (u.role || u.Role)?.role_name === 'Admin').length;
  const countTechs = users.filter((u) => u.role_id === 2 || (u.role || u.Role)?.role_name === 'Technician').length;
  const countCustomers = users.filter((u) => u.role_id === 3 || (u.role || u.Role)?.role_name === 'Customer').length;

  const roleName = (rId, rObj) => {
    if (rObj?.role_name) return rObj.role_name;
    if (rId === 1) return 'Admin';
    if (rId === 2) return 'Technician';
    if (rId === 3) return 'Customer';
    return 'Người dùng';
  };

  const columns = [
    {
      header: 'Họ Và Tên',
      accessor: 'full_name',
      render: (row) => (
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 font-bold text-xs flex items-center justify-center border border-blue-200 shrink-0">
            {row.full_name?.charAt(0) || 'U'}
          </div>
          <div>
            <div className="font-bold text-xs text-slate-900">{row.full_name}</div>
            <div className="text-[11px] text-slate-400">ID: #{row.id}</div>
          </div>
        </div>
      ),
    },
    {
      header: 'Email Đăng Nhập',
      accessor: 'email',
      render: (row) => (
        <span className="text-xs font-mono font-medium text-slate-700 flex items-center gap-1.5">
          <Mail className="w-3 h-3 text-slate-400" />
          {row.email}
        </span>
      ),
    },
    {
      header: 'Số Điện Thoại',
      accessor: 'phone',
      render: (row) => (
        <span className="text-xs font-mono text-slate-600 flex items-center gap-1.5">
          <Phone className="w-3 h-3 text-slate-400" />
          {row.phone || 'Chưa cập nhật'}
        </span>
      ),
    },
    {
      header: 'Vai Trò (Role)',
      accessor: 'role',
      render: (row) => {
        const r = roleName(row.role_id, row.role || row.Role);
        let badgeStyle = 'bg-slate-100 text-slate-700 border-slate-200';
        if (r === 'Admin') badgeStyle = 'bg-purple-50 text-purple-700 border-purple-200';
        if (r === 'Technician') badgeStyle = 'bg-blue-50 text-blue-700 border-blue-200';
        if (r === 'Customer') badgeStyle = 'bg-emerald-50 text-emerald-700 border-emerald-200';

        return (
          <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold border ${badgeStyle}`}>
            <Shield className="w-3 h-3" />
            {r === 'Admin' ? 'Quản trị viên' : r === 'Technician' ? 'Kỹ thuật viên' : 'Khách hàng'}
          </span>
        );
      },
    },
    {
      header: 'Trạng Thái',
      accessor: 'is_active',
      render: (row) => {
        const isActive = row.is_active !== false;
        return isActive ? (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold border bg-emerald-50 text-emerald-700 border-emerald-200">
            <CheckCircle2 className="w-3 h-3" />
            Đang hoạt động
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold border bg-rose-50 text-rose-700 border-rose-200">
            <Ban className="w-3 h-3" />
            Đã khóa
          </span>
        );
      },
    },
    {
      header: 'Ngày Tạo',
      accessor: 'created_at',
      render: (row) => <span className="text-xs text-slate-500">{formatDate(row.created_at)}</span>,
    },
    {
      header: 'Thao Tác',
      align: 'right',
      render: (row) => {
        const isActive = row.is_active !== false;
        return (
          <div className="flex items-center justify-end gap-1.5">
            <button
              type="button"
              onClick={() => openEditModal(row)}
              title="Chỉnh sửa thông tin & vai trò"
              className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
            >
              <Edit className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                setSelectedUser(row);
                setIsResetOpen(true);
              }}
              title="Đổi / Reset mật khẩu"
              className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
            >
              <KeyRound className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setLockTarget(row)}
              title={isActive ? 'Khóa tài khoản' : 'Mở khóa tài khoản'}
              className={`p-1.5 rounded-lg transition-colors ${
                isActive
                  ? 'text-slate-400 hover:text-rose-600 hover:bg-rose-50'
                  : 'text-emerald-600 bg-emerald-50 hover:bg-emerald-100'
              }`}
            >
              {isActive ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
            </button>
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-4">
      {/* POS Header */}
      <div className="pos-header">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
            <UserCog className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-bold text-slate-900">Quản trị tài khoản hệ thống</h1>
              <span className="bg-blue-100 text-blue-800 text-[10px] font-bold px-2 py-0.5 rounded-full font-mono">
                {countTotal} tài khoản
              </span>
            </div>
            <p className="text-xs text-slate-500">Quản lý phân quyền tài khoản Admin, Kỹ thuật viên và Khách hàng</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={loadUsers}
            disabled={loading}
            className="px-3 py-1.5 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-lg text-xs font-semibold shadow-xs transition-colors flex items-center gap-1.5"
          >
            <RefreshCw className={`h-3.5 w-3.5 text-slate-500 ${loading ? 'animate-spin' : ''}`} />
            <span>Làm mới</span>
          </button>
          <button
            type="button"
            onClick={() => setIsAddOpen(true)}
            className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold shadow-xs transition-colors flex items-center gap-1.5"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Tạo tài khoản</span>
          </button>
        </div>
      </div>

      {/* 4 Role Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div
          onClick={() => setRoleFilter('')}
          className={`p-3 rounded-lg border cursor-pointer transition-all ${
            roleFilter === ''
              ? 'bg-blue-50/70 border-blue-500 shadow-xs ring-1 ring-blue-500/20'
              : 'bg-white border-slate-200 hover:border-slate-300'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-700">Tất cả tài khoản</span>
            <Users className="w-4 h-4 text-blue-600" />
          </div>
          <span className="text-xl font-bold text-slate-900 font-mono mt-0.5 block">
            {countTotal}
          </span>
        </div>

        <div
          onClick={() => setRoleFilter('1')}
          className={`p-3 rounded-lg border cursor-pointer transition-all ${
            roleFilter === '1'
              ? 'bg-purple-50/70 border-purple-500 shadow-xs ring-1 ring-purple-500/20'
              : 'bg-white border-slate-200 hover:border-slate-300'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-purple-800">Quản trị viên</span>
            <ShieldCheck className="w-4 h-4 text-purple-600" />
          </div>
          <span className="text-xl font-bold text-purple-700 font-mono mt-0.5 block">
            {countAdmins}
          </span>
        </div>

        <div
          onClick={() => setRoleFilter('2')}
          className={`p-3 rounded-lg border cursor-pointer transition-all ${
            roleFilter === '2'
              ? 'bg-blue-50/70 border-blue-500 shadow-xs ring-1 ring-blue-500/20'
              : 'bg-white border-slate-200 hover:border-slate-300'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-blue-800">Kỹ thuật viên</span>
            <Wrench className="w-4 h-4 text-blue-600" />
          </div>
          <span className="text-xl font-bold text-blue-700 font-mono mt-0.5 block">
            {countTechs}
          </span>
        </div>

        <div
          onClick={() => setRoleFilter('3')}
          className={`p-3 rounded-lg border cursor-pointer transition-all ${
            roleFilter === '3'
              ? 'bg-emerald-50/70 border-emerald-500 shadow-xs ring-1 ring-emerald-500/20'
              : 'bg-white border-slate-200 hover:border-slate-300'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-emerald-800">Khách hàng</span>
            <UserCheck className="w-4 h-4 text-emerald-600" />
          </div>
          <span className="text-xl font-bold text-emerald-700 font-mono mt-0.5 block">
            {countCustomers}
          </span>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-xl border border-slate-200/80 p-3.5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto">
          <button
            onClick={() => setRoleFilter('')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
              roleFilter === ''
                ? 'bg-blue-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            Tất cả ({countTotal})
          </button>
          <button
            onClick={() => setRoleFilter('1')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
              roleFilter === '1'
                ? 'bg-purple-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            Quản trị viên ({countAdmins})
          </button>
          <button
            onClick={() => setRoleFilter('2')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
              roleFilter === '2'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            Kỹ thuật viên ({countTechs})
          </button>
          <button
            onClick={() => setRoleFilter('3')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
              roleFilter === '3'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            Khách hàng ({countCustomers})
          </button>
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Lọc theo trạng thái tài khoản"
            className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
          >
            <option value="">Tất cả trạng thái</option>
            <option value="active">Đang hoạt động</option>
            <option value="locked">Đã khóa</option>
          </select>

          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Tìm theo tên, email, SĐT..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 placeholder-slate-400 focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
            />
          </div>
        </div>
      </div>

      {/* Table Content */}
      <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs overflow-hidden">
        <Table
          columns={columns}
          data={filteredUsers}
          loading={loading}
          emptyMessage="Không tìm thấy tài khoản người dùng nào"
        />
      </div>

      {/* Add User Modal */}
      <Modal
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        maxWidth="max-w-md"
        title="Tạo Tài Khoản Mới"
        description="Khởi tạo tài khoản nhân sự hoặc khách hàng truy cập hệ thống"
        footer={
          <div className="flex items-center justify-end gap-2 w-full">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setIsAddOpen(false)}
              disabled={submittingAdd}
            >
              Hủy
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={handleCreateUser}
              loading={submittingAdd}
            >
              Tạo Tài Khoản
            </Button>
          </div>
        }
      >
        <form onSubmit={handleCreateUser} autoComplete="off" className="space-y-3">
          <Input
            label="Họ Và Tên Nhân Sự / Khách Hàng *"
            name="create_user_full_name"
            autoComplete="off"
            placeholder="VD: Nguyễn Văn Nam"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            required
          />

          <Input
            label="Email Đăng Nhập *"
            name="create_user_email"
            type="email"
            autoComplete="new-email"
            placeholder="VD: nam.tech@repairsystem.vn"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <Input
            label="Số Điện Thoại"
            name="create_user_phone"
            autoComplete="off"
            placeholder="VD: 0987654321"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />

          <Input
            label="Mật Khẩu Khởi Tạo *"
            name="create_user_password"
            type="password"
            autoComplete="new-password"
            placeholder="Tối thiểu 6 ký tự"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <Select
            label="Phân Quyền Vai Trò (Role) *"
            value={roleId}
            onChange={(e) => setRoleId(e.target.value)}
          >
            <option value="2">Kỹ Thuật Viên (Technician)</option>
            <option value="1">Quản Trị Viên (Admin)</option>
            <option value="3">Khách Hàng (Customer)</option>
          </Select>
        </form>
      </Modal>

      {/* Reset Password Modal */}
      <Modal
        isOpen={isResetOpen}
        onClose={() => setIsResetOpen(false)}
        maxWidth="max-w-sm"
        title="Đặt Lại Mật Khẩu"
        description={`Tài khoản: ${selectedUser?.email}`}
        footer={
          <div className="flex items-center justify-end gap-2 w-full">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setIsResetOpen(false)}
              disabled={submittingReset}
            >
              Hủy
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={handleResetPassword}
              loading={submittingReset}
            >
              Lưu Mật Khẩu
            </Button>
          </div>
        }
      >
        <form onSubmit={handleResetPassword} autoComplete="off" className="space-y-3">
          <Input
            label="Mật Khẩu Mới *"
            name="reset_new_password"
            type="password"
            autoComplete="new-password"
            placeholder="Nhập ít nhất 6 ký tự..."
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
          />
        </form>
      </Modal>

      {/* Edit User Modal */}
      <Modal
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        maxWidth="max-w-md"
        title="Chỉnh Sửa Tài Khoản"
        description={`Email: ${selectedUser?.email || ''}`}
        footer={
          <div className="flex items-center justify-end gap-2 w-full">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setIsEditOpen(false)}
              disabled={submittingEdit}
            >
              Hủy
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={handleUpdateUser}
              loading={submittingEdit}
            >
              Lưu Thay Đổi
            </Button>
          </div>
        }
      >
        <form onSubmit={handleUpdateUser} autoComplete="off" className="space-y-3">
          <Input
            label="Họ Và Tên *"
            name="edit_user_full_name"
            value={editFullName}
            onChange={(e) => setEditFullName(e.target.value)}
            required
          />
          <Input
            label="Số Điện Thoại"
            name="edit_user_phone"
            placeholder="VD: 0987654321"
            value={editPhone}
            onChange={(e) => setEditPhone(e.target.value)}
          />
          <Input
            label="Địa Chỉ"
            name="edit_user_address"
            placeholder="Nhập địa chỉ..."
            value={editAddress}
            onChange={(e) => setEditAddress(e.target.value)}
          />
          <Select
            label="Phân Quyền Vai Trò (Role) *"
            value={editRoleId}
            onChange={(e) => setEditRoleId(e.target.value)}
          >
            <option value="2">Kỹ Thuật Viên (Technician)</option>
            <option value="1">Quản Trị Viên (Admin)</option>
            <option value="3">Khách Hàng (Customer)</option>
          </Select>
        </form>
      </Modal>

      {/* Lock / Unlock Confirmation Modal */}
      <Modal
        isOpen={Boolean(lockTarget)}
        onClose={() => !submittingLock && setLockTarget(null)}
        maxWidth="max-w-sm"
        title={lockTarget?.is_active !== false ? 'Xác Nhận Khóa Tài Khoản' : 'Xác Nhận Mở Khóa Tài Khoản'}
        description={lockTarget ? `${lockTarget.full_name} (${lockTarget.email})` : ''}
        footer={
          <div className="flex items-center justify-end gap-2 w-full">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setLockTarget(null)}
              disabled={submittingLock}
            >
              Hủy
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={handleToggleLock}
              loading={submittingLock}
              className={
                lockTarget?.is_active !== false
                  ? '!bg-rose-600 hover:!bg-rose-700 !border-rose-600'
                  : '!bg-emerald-600 hover:!bg-emerald-700 !border-emerald-600'
              }
            >
              {lockTarget?.is_active !== false ? 'Khóa Tài Khoản' : 'Mở Khóa Tài Khoản'}
            </Button>
          </div>
        }
      >
        <p className="text-xs text-slate-600 leading-relaxed">
          {lockTarget?.is_active !== false
            ? 'Tài khoản bị khóa sẽ bị thu hồi phiên đăng nhập ngay lập tức và không thể truy cập hệ thống. Mọi lịch sử đơn hàng và dữ liệu liên quan vẫn được bảo toàn nguyên vẹn.'
            : 'Tài khoản sẽ được khôi phục quyền đăng nhập và hoạt động bình thường trở lại trên hệ thống.'}
        </p>
      </Modal>
    </div>
  );
};

export default UsersManagementPage;
