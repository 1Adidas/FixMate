import React, { useState, useEffect, useMemo } from 'react';
import {
  Users,
  Search,
  Phone,
  Mail,
  Smartphone,
  RefreshCw,
  Eye,
  Plus,
  CheckCircle2,
  Filter,
  Download,
  X,
  Crown,
  Sparkles,
  ArrowUpDown,
  FileSpreadsheet,
  AlertCircle,
  ExternalLink,
  Wrench,
  ShieldCheck,
  Building,
  Calendar
} from 'lucide-react';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import Modal from '../../components/common/Modal';
import { customersApi } from '../../api/customers.api';
import { usersApi } from '../../api/users.api';
import { useAuth } from '../../context/AuthContext';
import { formatDate, formatCurrency } from '../../utils/formatters';
import toast from 'react-hot-toast';

export const CustomersPage = () => {
  const { isAdmin } = useAuth();
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [togglingStatus, setTogglingStatus] = useState(false);

  // Filters & Tabs
  const [activeTab, setActiveTab] = useState('ALL'); // 'ALL' | 'ACTIVE' | 'VIP' | 'HAS_DEVICES' | 'RECENT' | 'INACTIVE'
  const [search, setSearch] = useState('');
  const [spendingFilter, setSpendingFilter] = useState('ALL'); // 'ALL' | 'HAS_ORDERS' | 'OVER_1M' | 'OVER_3M' | 'NO_ORDERS'
  const [deviceFilter, setDeviceFilter] = useState('ALL'); // 'ALL' | 'HAS_DEVICES' | 'NO_DEVICES'
  const [sortBy, setSortBy] = useState('NEWEST'); // 'NEWEST' | 'SPENT_DESC' | 'ORDERS_DESC' | 'NAME_ASC' | 'NAME_DESC'

  // Customer Detail Modal
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [detailData, setDetailData] = useState(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [loadingDetail, setLoadingDetail] = useState(false);

  // Add Customer Modal
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newAddress, setNewAddress] = useState('');
  const [submittingAdd, setSubmittingAdd] = useState(false);

  useEffect(() => {
    loadCustomers();
  }, []);

  const loadCustomers = async () => {
    setLoading(true);
    try {
      const res = await customersApi.getAll({ limit: 100 });
      const list = res?.data?.customers || res?.data?.rows || res?.data || [];
      setCustomers(list);
    } catch (err) {
      console.error(err);
      toast.error('Không thể tải danh sách khách hàng');
    } finally {
      setLoading(false);
    }
  };

  const handleViewCustomer = async (cust) => {
    setSelectedCustomer(cust);
    setIsDetailOpen(true);
    setLoadingDetail(true);
    try {
      const res = await customersApi.getById(cust.id);
      setDetailData(res?.data?.data || res?.data || null);
    } catch (err) {
      toast.error('Không thể tải chi tiết khách hàng');
    } finally {
      setLoadingDetail(false);
    }
  };

  const handleToggleCustomerActive = async (cust) => {
    if (!cust?.id || togglingStatus) return;
    const currentlyActive = (detailData?.is_active ?? cust.is_active) !== false;
    setTogglingStatus(true);
    try {
      if (currentlyActive) {
        await customersApi.deactivate(cust.id);
        toast.success(`Đã tạm khóa tài khoản ${cust.full_name} (giữ nguyên email gốc)`);
      } else {
        await customersApi.activate(cust.id);
        toast.success(`Đã kích hoạt lại tài khoản ${cust.full_name}`);
      }
      const nextActive = !currentlyActive;
      setSelectedCustomer((prev) => (prev ? { ...prev, is_active: nextActive, isActive: nextActive } : prev));
      setDetailData((prev) => (prev ? { ...prev, is_active: nextActive, isActive: nextActive } : prev));
      loadCustomers();
    } catch (err) {
      toast.error(err.message || 'Không thể thay đổi trạng thái tài khoản');
    } finally {
      setTogglingStatus(false);
    }
  };

  const handleCreateCustomer = async (e) => {
    e.preventDefault();
    if (!newName.trim() || !newPhone.trim()) {
      toast.error('Vui lòng nhập họ tên và số điện thoại');
      return;
    }

    setSubmittingAdd(true);
    try {
      const email = newEmail.trim() || `khach_${Date.now()}@repairsystem.vn`;
      await usersApi.create({
        full_name: newName.trim(),
        phone: newPhone.trim(),
        email,
        password: 'Cust@123',
        address: newAddress.trim() || null,
        role_id: 3,
      });

      toast.success('Thêm hồ sơ khách hàng mới thành công!');
      setIsAddOpen(false);
      setNewName('');
      setNewPhone('');
      setNewEmail('');
      setNewAddress('');
      loadCustomers();
    } catch (err) {
      toast.error(err.message || 'Lỗi khi tạo khách hàng');
    } finally {
      setSubmittingAdd(false);
    }
  };

  // Tính tổng chi tiêu và phân hạng khách hàng (chỉ tính các đơn Hoàn thành / Đã bàn giao, loại trừ đơn đã hủy)
  const getCustomerMetrics = (c) => {
    const orders = Array.isArray(c.orders) ? c.orders : [];
    const devices = Array.isArray(c.devices) ? c.devices : [];
    const completedOrders = orders.filter((o) => [6, 7].includes(Number(o.status_id)));
    const totalSpent = completedOrders.reduce((sum, o) => sum + parseFloat(o.total_cost || 0), 0);
    const orderCount = orders.length;
    const deviceCount = devices.length;

    // Xếp hạng khách hàng
    let tier = 'STANDARD'; // 'VIP_DIAMOND' | 'LOYAL' | 'STANDARD'
    if (totalSpent >= 3000000 || orderCount >= 4) {
      tier = 'VIP_DIAMOND';
    } else if (totalSpent >= 1000000 || orderCount >= 2) {
      tier = 'LOYAL';
    }

    return { totalSpent, orderCount, deviceCount, tier };
  };

  // Lọc và sắp xếp danh sách khách hàng
  const filteredCustomers = useMemo(() => {
    return customers
      .filter((c) => {
        const { totalSpent, orderCount, deviceCount, tier } = getCustomerMetrics(c);
        const isActive = c.is_active !== false;

        // 1. Tab filter
        if (activeTab === 'ACTIVE' && !isActive) return false;
        if (activeTab === 'INACTIVE' && isActive) return false;
        if (activeTab === 'VIP' && tier === 'STANDARD') return false;
        if (activeTab === 'HAS_DEVICES' && deviceCount === 0) return false;
        if (activeTab === 'RECENT') {
          const createdAt = new Date(c.created_at || Date.now());
          const diffDays = (Date.now() - createdAt.getTime()) / (1000 * 60 * 60 * 24);
          if (diffDays > 30) return false;
        }

        // 2. Spending / Orders filter
        if (spendingFilter === 'HAS_ORDERS' && orderCount === 0) return false;
        if (spendingFilter === 'NO_ORDERS' && orderCount > 0) return false;
        if (spendingFilter === 'OVER_1M' && totalSpent < 1000000) return false;
        if (spendingFilter === 'OVER_3M' && totalSpent < 3000000) return false;

        // 3. Device count filter
        if (deviceFilter === 'HAS_DEVICES' && deviceCount === 0) return false;
        if (deviceFilter === 'NO_DEVICES' && deviceCount > 0) return false;

        // 4. Keyword search
        if (search.trim()) {
          const q = search.toLowerCase();
          const matchName = (c.full_name || '').toLowerCase().includes(q);
          const matchPhone = (c.phone || '').toLowerCase().includes(q);
          const matchEmail = (c.email || '').toLowerCase().includes(q);
          const matchAddress = (c.address || '').toLowerCase().includes(q);
          const matchId = `kh-${c.id}`.toLowerCase().includes(q);
          if (!matchName && !matchPhone && !matchEmail && !matchAddress && !matchId) return false;
        }

        return true;
      })
      .sort((a, b) => {
        const metA = getCustomerMetrics(a);
        const metB = getCustomerMetrics(b);

        if (sortBy === 'SPENT_DESC') return metB.totalSpent - metA.totalSpent;
        if (sortBy === 'ORDERS_DESC') return metB.orderCount - metA.orderCount;
        if (sortBy === 'NAME_ASC') return (a.full_name || '').localeCompare(b.full_name || '', 'vi');
        if (sortBy === 'NAME_DESC') return (b.full_name || '').localeCompare(a.full_name || '', 'vi');
        // Default: NEWEST
        return new Date(b.created_at || 0) - new Date(a.created_at || 0);
      });
  }, [customers, activeTab, spendingFilter, deviceFilter, search, sortBy]);

  // Thống kê nhanh toàn bộ tập khách hàng
  const stats = useMemo(() => {
    const total = customers.length;
    const active = customers.filter((c) => c.is_active !== false).length;
    let vipCount = 0;
    let hasDevicesCount = 0;
    let totalRevenue = 0;

    customers.forEach((c) => {
      const { totalSpent, orderCount, deviceCount, tier } = getCustomerMetrics(c);
      if (tier !== 'STANDARD') vipCount += 1;
      if (deviceCount > 0) hasDevicesCount += 1;
      totalRevenue += totalSpent;
    });

    const repeatRate = total > 0 ? ((vipCount / total) * 100).toFixed(1) : '0';

    return { total, active, vipCount, hasDevicesCount, totalRevenue, repeatRate };
  }, [customers]);

  // Xuất file CSV danh bạ khách hàng
  const handleExportCSV = () => {
    if (filteredCustomers.length === 0) {
      toast.error('Không có dữ liệu khách hàng để xuất');
      return;
    }

    const headers = [
      'Mã Khách Hàng',
      'Họ Và Tên',
      'Số Điện Thoại',
      'Email',
      'Địa Chỉ',
      'Số Thiết Bị Sở Hữu',
      'Tổng Số Đơn Sửa',
      'Tổng Chi Tiêu (VNĐ)',
      'Hạng Thành Viên',
      'Trạng Thái',
      'Ngày Đăng Ký'
    ];

    const rows = filteredCustomers.map((c) => {
      const { totalSpent, orderCount, deviceCount, tier } = getCustomerMetrics(c);
      const tierText = tier === 'VIP_DIAMOND' ? 'VIP Kim Cương' : tier === 'LOYAL' ? 'Thân thiết' : 'Chuẩn';
      const statusText = c.is_active !== false ? 'Hoạt động' : 'Tạm khóa';

      return [
        `"KH-${c.id}"`,
        `"${c.full_name || 'Khách vãng lai'}"`,
        `"${c.phone || '—'}"`,
        `"${c.email || '—'}"`,
        `"${(c.address || '').replace(/"/g, '""')}"`,
        deviceCount,
        orderCount,
        totalSpent,
        `"${tierText}"`,
        `"${statusText}"`,
        `"${new Date(c.created_at).toLocaleDateString('vi-VN')}"`
      ];
    });

    const csvContent =
      'data:text/csv;charset=utf-8,\uFEFF' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute(
      'download',
      `Danh_ba_khach_hang_${new Date().toISOString().slice(0, 10)}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('Đã xuất danh sách khách hàng thành công (CSV UTF-8)');
  };

  const handleResetFilters = () => {
    setActiveTab('ALL');
    setSearch('');
    setSpendingFilter('ALL');
    setDeviceFilter('ALL');
    setSortBy('NEWEST');
  };

  return (
    <div className="space-y-4">
      {/* POS Header */}
      <div className="pos-header flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200">
        <div className="flex items-center gap-2.5">
          <div className="p-2.5 bg-blue-600 text-white rounded-xl shadow-xs">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-bold text-slate-900">Quản lý khách hàng</h1>
              <span className="bg-blue-100 text-blue-800 text-[10px] font-bold px-2 py-0.5 rounded-full font-mono">
                {customers.length} khách
              </span>
            </div>
            <p className="text-xs text-slate-500">Danh bạ liên hệ, hồ sơ thiết bị và lịch sử sử dụng dịch vụ sửa chữa</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={loadCustomers}
            disabled={loading}
            className="px-3 py-1.5 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-lg text-xs font-semibold shadow-2xs transition-colors flex items-center gap-1.5"
          >
            <RefreshCw className={`h-3.5 w-3.5 text-slate-500 ${loading ? 'animate-spin' : ''}`} />
            <span>Làm mới</span>
          </button>
          <button
            type="button"
            onClick={handleExportCSV}
            className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold shadow-2xs transition-colors flex items-center gap-1.5"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Xuất CSV</span>
          </button>
          <button
            type="button"
            onClick={() => setIsAddOpen(true)}
            className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold shadow-xs transition-colors flex items-center gap-1.5"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Thêm khách hàng</span>
          </button>
        </div>
      </div>

      {/* 4 Interactive KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {/* Card 1: Tổng khách */}
        <div
          onClick={() => setActiveTab('ALL')}
          className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
            activeTab === 'ALL'
              ? 'bg-blue-50/70 border-blue-500 shadow-xs ring-1 ring-blue-500/20'
              : 'bg-white border-slate-200 hover:border-slate-300'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Tổng khách hàng</span>
            <Users className="w-4 h-4 text-blue-600" />
          </div>
          <span className="text-2xl font-black text-slate-900 font-mono mt-1 block">
            {stats.total}
          </span>
          <span className="text-[11px] text-slate-500 mt-1 block">Trong cơ sở dữ liệu</span>
        </div>

        {/* Card 2: Đang hoạt động */}
        <div
          onClick={() => setActiveTab('ACTIVE')}
          className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
            activeTab === 'ACTIVE'
              ? 'bg-emerald-50/70 border-emerald-500 shadow-xs ring-1 ring-emerald-500/20'
              : 'bg-white border-slate-200 hover:border-slate-300'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Đang hoạt động</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <span className="text-2xl font-black text-emerald-600 font-mono mt-1 block">
            {stats.active}
          </span>
          <span className="text-[11px] text-emerald-700 font-semibold mt-1 block">Tài khoản hợp lệ</span>
        </div>

        {/* Card 3: Khách VIP & Thân thiết */}
        <div
          onClick={() => setActiveTab('VIP')}
          className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
            activeTab === 'VIP'
              ? 'bg-purple-50/70 border-purple-500 shadow-xs ring-1 ring-purple-500/20'
              : 'bg-white border-slate-200 hover:border-slate-300'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Khách VIP / Thân thiết</span>
            <Crown className="w-4 h-4 text-purple-600" />
          </div>
          <span className="text-2xl font-black text-purple-600 font-mono mt-1 block">
            {stats.vipCount}
          </span>
          <span className="text-[11px] text-purple-700 font-semibold mt-1 block">
            Tỷ lệ quay lại: {stats.repeatRate}%
          </span>
        </div>

        {/* Card 4: Doanh thu tích lũy */}
        <div className="p-3.5 bg-white rounded-xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Tổng Doanh Số Đóng Góp</span>
            <Sparkles className="w-4 h-4 text-amber-500" />
          </div>
          <span className="text-2xl font-black text-slate-900 font-mono mt-1 block">
            {formatCurrency(stats.totalRevenue)}
          </span>
          <span className="text-[11px] text-slate-500 mt-1 block">
            {stats.hasDevicesCount} khách đã lưu thiết bị
          </span>
        </div>
      </div>

      {/* Tabs Tương Ứng (Categorized Navigation Tabs) */}
      <div className="flex border-b border-slate-200 text-xs font-bold gap-1 overflow-x-auto">
        {[
          { id: 'ALL', label: 'Tất cả khách hàng', count: stats.total },
          { id: 'ACTIVE', label: 'Đang hoạt động', count: stats.active },
          { id: 'VIP', label: 'Khách VIP & Thân thiết', count: stats.vipCount },
          { id: 'HAS_DEVICES', label: 'Có thiết bị lưu', count: stats.hasDevicesCount },
          { id: 'RECENT', label: 'Mới đăng ký (30 ngày)' },
          { id: 'INACTIVE', label: 'Tạm khóa', count: stats.total - stats.active },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`pb-2.5 px-3.5 border-b-2 transition-colors flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === tab.id
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <span>{tab.label}</span>
            {tab.count !== undefined && (
              <span
                className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                  activeTab === tab.id ? 'bg-blue-100 text-blue-800' : 'bg-slate-100 text-slate-600'
                }`}
              >
                {tab.count}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Rich Multi-Filter & Search Toolbar */}
      <div className="p-3 bg-white rounded-xl border border-slate-200 shadow-2xs space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5">
          {/* Search Box (5 cols) */}
          <div className="md:col-span-5 relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm nhanh theo tên, SĐT, email, mã KH..."
              className="w-full pl-9 pr-8 py-1.5 text-xs rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-600"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Filter: Chi tiêu / Đơn hàng (3 cols) */}
          <div className="md:col-span-3 flex items-center gap-1.5">
            <span className="text-[11px] font-semibold text-slate-500 shrink-0">Chi tiêu:</span>
            <select
              value={spendingFilter}
              onChange={(e) => setSpendingFilter(e.target.value)}
              className="w-full border border-slate-200 bg-slate-50 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 font-semibold focus:bg-white focus:ring-1 focus:ring-blue-500"
            >
              <option value="ALL">Tất cả mức chi tiêu</option>
              <option value="HAS_ORDERS">Đã phát sinh đơn sửa</option>
              <option value="OVER_1M">Chi tiêu trên 1.000.000 ₫</option>
              <option value="OVER_3M">Chi tiêu trên 3.000.000 ₫ (VIP)</option>
              <option value="NO_ORDERS">Chưa có đơn sửa</option>
            </select>
          </div>

          {/* Filter: Thiết bị sở hữu (2 cols) */}
          <div className="md:col-span-2 flex items-center gap-1.5">
            <span className="text-[11px] font-semibold text-slate-500 shrink-0">Máy:</span>
            <select
              value={deviceFilter}
              onChange={(e) => setDeviceFilter(e.target.value)}
              className="w-full border border-slate-200 bg-slate-50 rounded-lg px-2 py-1.5 text-xs text-slate-800 font-semibold focus:bg-white focus:ring-1 focus:ring-blue-500"
            >
              <option value="ALL">Tất cả</option>
              <option value="HAS_DEVICES">Có máy</option>
              <option value="NO_DEVICES">Chưa máy</option>
            </select>
          </div>

          {/* Sort By (2 cols) */}
          <div className="md:col-span-2 flex items-center gap-1.5">
            <ArrowUpDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full border border-slate-200 bg-slate-50 rounded-lg px-2 py-1.5 text-xs text-slate-800 font-semibold focus:bg-white focus:ring-1 focus:ring-blue-500"
            >
              <option value="NEWEST">Mới đăng ký</option>
              <option value="SPENT_DESC">Chi tiêu cao nhất</option>
              <option value="ORDERS_DESC">Nhiều đơn nhất</option>
              <option value="NAME_ASC">Tên A ➔ Z</option>
              <option value="NAME_DESC">Tên Z ➔ A</option>
            </select>
          </div>
        </div>

        {/* Active Filter Chips & Reset */}
        {(search || spendingFilter !== 'ALL' || deviceFilter !== 'ALL' || activeTab !== 'ALL' || sortBy !== 'NEWEST') && (
          <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-slate-400 text-[11px]">Đang lọc:</span>
              {search && (
                <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 text-[11px] font-medium flex items-center gap-1">
                  Từ khóa: "{search}"
                  <button onClick={() => setSearch('')} className="hover:text-blue-900"><X className="w-3 h-3" /></button>
                </span>
              )}
              {spendingFilter !== 'ALL' && (
                <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-800 text-[11px] font-medium flex items-center gap-1">
                  Chi tiêu: {spendingFilter}
                  <button onClick={() => setSpendingFilter('ALL')} className="hover:text-amber-900"><X className="w-3 h-3" /></button>
                </span>
              )}
              {deviceFilter !== 'ALL' && (
                <span className="px-2 py-0.5 rounded bg-purple-50 text-purple-700 text-[11px] font-medium flex items-center gap-1">
                  Thiết bị: {deviceFilter === 'HAS_DEVICES' ? 'Có máy' : 'Chưa máy'}
                  <button onClick={() => setDeviceFilter('ALL')} className="hover:text-purple-900"><X className="w-3 h-3" /></button>
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={handleResetFilters}
              className="text-slate-500 hover:text-slate-900 text-xs font-semibold underline underline-offset-2 shrink-0"
            >
              Xóa tất cả lọc
            </button>
          </div>
        )}
      </div>

      {/* Customer Data Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="p-3 border-b border-slate-200 bg-slate-50/70 flex items-center justify-between">
          <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
            Danh sách khách hàng
            <span className="text-[10px] px-2 py-0.2 rounded-full bg-blue-100 text-blue-800 font-mono font-bold">
              {filteredCustomers.length} kết quả
            </span>
          </span>
          <span className="text-[11px] text-slate-400">
            Hiển thị tối đa 100 khách hàng phù hợp
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 text-[11px] font-bold uppercase tracking-wider">
              <tr>
                <th className="py-2.5 px-3">Khách Hàng</th>
                <th className="py-2.5 px-3">Số Điện Thoại</th>
                <th className="py-2.5 px-3 text-center">Thiết Bị Sở Hữu</th>
                <th className="py-2.5 px-3 text-right">Lịch Sử Sửa Chữa</th>
                <th className="py-2.5 px-3 text-center">Hạng Thành Viên</th>
                <th className="py-2.5 px-3 text-center">Trạng Thái</th>
                <th className="py-2.5 px-3 text-right">Thao Tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan="7" className="py-12 text-center text-slate-400">
                    <div className="inline-block animate-spin rounded-full h-6 w-6 border-2 border-blue-600 border-t-transparent mb-2" />
                    <p className="text-xs">Đang tải danh sách khách hàng...</p>
                  </td>
                </tr>
              ) : filteredCustomers.length === 0 ? (
                <tr>
                  <td colSpan="7" className="py-12 text-center text-slate-400">
                    <Users className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                    <p className="text-xs font-semibold text-slate-600">Không tìm thấy khách hàng nào phù hợp với bộ lọc</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">Hãy thử thay đổi từ khóa tìm kiếm hoặc chọn tab khác</p>
                  </td>
                </tr>
              ) : (
                filteredCustomers.map((cust) => {
                  const { totalSpent, orderCount, deviceCount, tier } = getCustomerMetrics(cust);

                  return (
                    <tr key={cust.id} className="hover:bg-slate-50/70 transition-colors">
                      {/* Khách hàng */}
                      <td className="py-2.5 px-3">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-blue-600 to-indigo-600 text-white font-bold text-xs flex items-center justify-center shadow-xs shrink-0">
                            {cust.full_name?.charAt(0) || 'K'}
                          </div>
                          <div>
                            <div className="font-bold text-slate-900 text-xs flex items-center gap-1.5">
                              <span>{cust.full_name}</span>
                              <span className="text-[10px] text-slate-400 font-mono">#KH-{cust.id}</span>
                            </div>
                            <div className="text-[11px] text-slate-400 flex items-center gap-1">
                              <Mail className="w-2.5 h-2.5" />
                              <span className="truncate max-w-[180px]">{cust.email}</span>
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Số điện thoại */}
                      <td className="py-2.5 px-3">
                        {cust.phone ? (
                          <a
                            href={`tel:${cust.phone}`}
                            className="text-xs font-mono font-bold text-slate-800 hover:text-blue-600 flex items-center gap-1 transition-colors"
                          >
                            <Phone className="w-3 h-3 text-slate-400" />
                            <span>{cust.phone}</span>
                          </a>
                        ) : (
                          <span className="text-slate-400 italic text-xs">Chưa cập nhật</span>
                        )}
                        {cust.address && (
                          <div className="text-[10px] text-slate-400 truncate max-w-[150px] mt-0.5" title={cust.address}>
                            {cust.address}
                          </div>
                        )}
                      </td>

                      {/* Thiết bị sở hữu */}
                      <td className="py-2.5 px-3 text-center">
                        {deviceCount > 0 ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 text-xs font-bold border border-blue-100">
                            <Smartphone className="w-3 h-3" />
                            <span>{deviceCount} máy</span>
                          </span>
                        ) : (
                          <span className="text-[11px] text-slate-400 italic">Chưa đăng ký</span>
                        )}
                      </td>

                      {/* Lịch sử sửa chữa & Chi tiêu */}
                      <td className="py-2.5 px-3 text-right">
                        <div className="font-mono font-bold text-xs text-slate-900">
                          {formatCurrency(totalSpent)}
                        </div>
                        <div className="text-[10px] text-slate-400 font-medium">
                          {orderCount > 0 ? `${orderCount} phiếu sửa` : 'Chưa có đơn'}
                        </div>
                      </td>

                      {/* Hạng thành viên */}
                      <td className="py-2.5 px-3 text-center">
                        {tier === 'VIP_DIAMOND' ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-50 text-amber-800 text-[10px] font-black border border-amber-200">
                            <Crown className="w-3 h-3 text-amber-500" /> VIP Kim Cương
                          </span>
                        ) : tier === 'LOYAL' ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-purple-50 text-purple-700 text-[10px] font-bold border border-purple-200">
                            <Sparkles className="w-3 h-3 text-purple-500" /> Thân thiết
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 text-[10px] font-semibold">
                            Chuẩn
                          </span>
                        )}
                      </td>

                      {/* Trạng thái */}
                      <td className="py-2.5 px-3 text-center">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold border ${
                            cust.is_active !== false
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : 'bg-rose-50 text-rose-700 border-rose-200'
                          }`}
                        >
                          {cust.is_active !== false ? 'Hoạt động' : 'Tạm khóa'}
                        </span>
                      </td>

                      {/* Thao tác */}
                      <td className="py-2.5 px-3 text-right">
                        <button
                          onClick={() => handleViewCustomer(cust)}
                          className="px-2.5 py-1 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 rounded-lg text-xs font-bold transition-colors inline-flex items-center gap-1 shadow-2xs"
                        >
                          <Eye className="w-3 h-3" />
                          <span>Hồ sơ</span>
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Customer Detail Modal */}
      <Modal
        isOpen={isDetailOpen}
        onClose={() => setIsDetailOpen(false)}
        maxWidth="max-w-2xl"
        title={`Hồ Sơ Khách Hàng: ${selectedCustomer?.full_name || ''}`}
        description="Thông tin liên lạc, thiết bị sở hữu và lịch sử sửa chữa"
      >
        {loadingDetail ? (
          <div className="py-12 text-center text-slate-400">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-blue-600 border-t-transparent mb-2" />
            <p className="text-xs">Đang tải chi tiết hồ sơ...</p>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Header thông tin cá nhân */}
            <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white font-bold text-sm flex items-center justify-center shadow-xs">
                  {selectedCustomer?.full_name?.charAt(0) || 'K'}
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">{selectedCustomer?.full_name}</h3>
                  <div className="text-xs text-slate-500 flex items-center gap-2 mt-0.5">
                    <span>{selectedCustomer?.email}</span>
                    <span>•</span>
                    <span className="font-mono font-bold text-slate-700">{selectedCustomer?.phone || 'Chưa có SĐT'}</span>
                  </div>
                </div>
              </div>

              <div className="text-right space-y-1">
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">Ngày tham gia</span>
                  <span className="text-xs font-mono text-slate-700 font-semibold">
                    {selectedCustomer?.created_at ? formatDate(selectedCustomer.created_at) : '—'}
                  </span>
                </div>
                {(detailData?.last_login || selectedCustomer?.last_login) && (
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase font-bold block">Đăng nhập gần nhất</span>
                    <span className="text-[11px] font-mono text-slate-600">
                      {formatDate(detailData?.last_login || selectedCustomer?.last_login)}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Thống kê đơn hàng và chi tiêu */}
            <div className="grid grid-cols-3 gap-2.5">
              <div className="p-3 bg-white rounded-lg border border-slate-200 text-center">
                <span className="text-[10px] text-slate-400 uppercase font-bold block">Thiết bị sở hữu</span>
                <span className="text-lg font-black text-blue-600 font-mono mt-0.5 block">
                  {detailData?.stats?.device_count ?? detailData?.device_count ?? detailData?.devices?.length ?? 0} máy
                </span>
              </div>
              <div className="p-3 bg-white rounded-lg border border-slate-200 text-center">
                <span className="text-[10px] text-slate-400 uppercase font-bold block">Tổng số đơn sửa</span>
                <span className="text-lg font-black text-slate-900 font-mono mt-0.5 block">
                  {detailData?.stats?.total_orders ?? detailData?.order_stats?.total_orders ?? detailData?.recent_orders?.length ?? 0} đơn
                </span>
              </div>
              <div className="p-3 bg-white rounded-lg border border-slate-200 text-center">
                <span className="text-[10px] text-slate-400 uppercase font-bold block">Tổng chi tiêu</span>
                <span className="text-lg font-black text-emerald-600 font-mono mt-0.5 block">
                  {formatCurrency(detailData?.stats?.total_spent ?? detailData?.order_stats?.total_spent ?? 0)}
                </span>
              </div>
            </div>

            {/* Danh sách thiết bị sở hữu */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-slate-800 uppercase flex items-center gap-1.5">
                <Smartphone className="w-3.5 h-3.5 text-blue-600" />
                Thiết Bị Đã Đăng Ký ({detailData?.devices?.length || 0})
              </h4>
              {(!detailData?.devices || detailData.devices.length === 0) ? (
                <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 text-center text-xs text-slate-400">
                  Khách hàng chưa đăng ký thiết bị nào trên hệ thống
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {detailData.devices.map((dev) => (
                    <div key={dev.id} className="p-2.5 rounded-lg border border-slate-200 bg-white space-y-1">
                      <div className="font-bold text-xs text-slate-900 flex items-center justify-between">
                        <span>{dev.brand?.brand_name} {dev.model_name}</span>
                        <span className="text-[10px] text-slate-400 font-normal">{dev.category?.category_name}</span>
                      </div>
                      <div className="text-[11px] font-mono text-slate-500">
                        Serial/IMEI: {dev.imei || dev.serial_number || 'Chưa lưu'}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Lịch sử sửa chữa gần đây */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-slate-800 uppercase flex items-center gap-1.5">
                <Wrench className="w-3.5 h-3.5 text-blue-600" />
                Đơn Hàng Gần Đây ({detailData?.recent_orders?.length || 0})
              </h4>
              {(!detailData?.recent_orders || detailData.recent_orders.length === 0) ? (
                <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 text-center text-xs text-slate-400">
                  Chưa có lịch sử đơn hàng nào
                </div>
              ) : (
                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {detailData.recent_orders.map((ord) => (
                    <div key={ord.id} className="p-2.5 rounded-lg border border-slate-200 bg-white flex items-center justify-between text-xs">
                      <div>
                        <div className="font-bold font-mono text-blue-700">#{ord.order_code || ord.id}</div>
                        <div className="text-[11px] text-slate-500 mt-0.5">
                          {ord.device?.model_name || 'Thiết bị'} • {new Date(ord.created_at).toLocaleDateString('vi-VN')}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-mono font-bold text-slate-900">{formatCurrency(ord.total_cost || 0)}</div>
                        <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-100 text-slate-700 font-semibold inline-block mt-0.5">
                          {ord.status?.status_name || 'Đã sửa'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
              {isAdmin && selectedCustomer ? (
                <Button
                  variant={(detailData?.is_active ?? selectedCustomer.is_active) !== false ? 'danger' : 'primary'}
                  loading={togglingStatus}
                  onClick={() => handleToggleCustomerActive(selectedCustomer)}
                >
                  {(detailData?.is_active ?? selectedCustomer.is_active) !== false
                    ? 'Tạm khóa tài khoản'
                    : 'Kích hoạt lại tài khoản'}
                </Button>
              ) : (
                <div />
              )}
              <Button variant="secondary" onClick={() => setIsDetailOpen(false)}>
                Đóng
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Add Customer Modal */}
      <Modal
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        maxWidth="max-w-md"
        title="Thêm Khách Hàng Mới"
        description="Đăng ký tài khoản khách hàng mới vào cơ sở dữ liệu"
      >
        <form onSubmit={handleCreateCustomer} className="space-y-3.5">
          <Input
            label="Họ Và Tên *"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Ví dụ: Nguyễn Văn An"
            required
          />
          <Input
            label="Số Điện Thoại *"
            value={newPhone}
            onChange={(e) => setNewPhone(e.target.value)}
            placeholder="Ví dụ: 0901234567"
            required
          />
          <Input
            label="Email"
            type="email"
            value={newEmail}
            onChange={(e) => setNewEmail(e.target.value)}
            placeholder="Tùy chọn: an.nguyen@gmail.com"
          />
          <Input
            label="Địa Chỉ"
            value={newAddress}
            onChange={(e) => setNewAddress(e.target.value)}
            placeholder="Ví dụ: 123 Nguyễn Huệ, Q.1, TP.HCM"
          />

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <Button type="button" variant="secondary" onClick={() => setIsAddOpen(false)}>
              Hủy
            </Button>
            <Button type="submit" loading={submittingAdd}>
              Tạo Hồ Sơ
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default CustomersPage;
