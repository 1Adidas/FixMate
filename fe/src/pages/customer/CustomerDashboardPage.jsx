import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ClipboardList,
  Smartphone,
  ShieldCheck,
  CalendarCheck,
  Layers,
  BotMessageSquare,
  Sparkles,
  ArrowRight,
  Clock,
  CheckCircle2,
  AlertCircle,
  Wrench,
  ChevronRight,
  RefreshCw,
  Plus,
  Crown,
  Eye,
  PhoneCall,
  Search,
  Settings,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { ordersApi } from '../../api/orders.api';
import { myDevicesApi } from '../../api/myDevices.api';
import { formatCurrency, formatDate, formatDateTime } from '../../utils/formatters';
import toast from 'react-hot-toast';

export const CustomerDashboardPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [orders, setOrders] = useState([]);
  const [devices, setDevices] = useState([]);
  const [lookupKeyword, setLookupKeyword] = useState('');

  useEffect(() => {
    loadDashboardData();
  }, [user?.id]);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      const [orderRes, devRes] = await Promise.all([
        ordersApi.getOrderHistory({ limit: 20 }).catch(() => ({ data: [] })),
        myDevicesApi.getMyDevices().catch(() => ({ data: [] })),
      ]);

      const orderList = orderRes?.data?.data || orderRes?.data?.orders || orderRes?.data?.rows || orderRes?.data || [];
      const deviceList = devRes?.data?.data || devRes?.data || [];

      setOrders(Array.isArray(orderList) ? orderList : []);
      setDevices(Array.isArray(deviceList) ? deviceList : []);
    } catch (err) {
      console.error(err);
      toast.error('Không thể tải thông tin trang tổng quan');
    } finally {
      setLoading(false);
    }
  };

  // Tính toán các chỉ số
  const activeOrders = orders.filter((o) => [1, 2, 3, 4, 5].includes(o.status_id));
  const completedOrders = orders.filter((o) => [6, 7].includes(o.status_id));
  const totalSpent = completedOrders.reduce((sum, o) => sum + parseFloat(o.total_cost || 0), 0);

  // Đơn hàng đang sửa gần nhất để hiển thị thanh tiến trình Live Stepper
  const currentActiveOrder = activeOrders[0] || null;

  // Hạng thành viên
  let memberTier = 'Khách Hàng Mới';
  let tierColor = 'text-slate-700 bg-slate-100 border-slate-200';
  if (totalSpent >= 3000000 || completedOrders.length >= 4) {
    memberTier = 'VIP Kim Cương';
    tierColor = 'text-amber-800 bg-amber-50 border-amber-300';
  } else if (totalSpent >= 1000000 || completedOrders.length >= 2) {
    memberTier = 'Khách Thân Thiết';
    tierColor = 'text-purple-700 bg-purple-50 border-purple-200';
  }

  // 8 Trạng thái tiêu chuẩn
  const STATUS_BADGE_STYLE = {
    1: 'bg-amber-50 text-amber-700 border-amber-200',
    2: 'bg-blue-50 text-blue-700 border-blue-200',
    3: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    4: 'bg-orange-50 text-orange-700 border-orange-200',
    5: 'bg-purple-50 text-purple-700 border-purple-200',
    6: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    7: 'bg-teal-50 text-teal-700 border-teal-200',
    8: 'bg-rose-50 text-rose-700 border-rose-200',
  };

  // 5 bước tiến độ sửa chữa
  const progressSteps = [
    { step: 1, label: 'Tiếp nhận', statusIds: [1, 2] },
    { step: 2, label: 'Kiểm tra pan bệnh', statusIds: [3] },
    { step: 3, label: 'Đang sửa chữa', statusIds: [4, 5] },
    { step: 4, label: 'KCS kiểm định', statusIds: [6] },
    { step: 5, label: 'Sẵn sàng giao', statusIds: [7] },
  ];

  const getActiveStepIndex = (statusId) => {
    if ([1, 2].includes(statusId)) return 1;
    if (statusId === 3) return 2;
    if ([4, 5].includes(statusId)) return 3;
    if (statusId === 6) return 4;
    if (statusId === 7) return 5;
    return 1;
  };

  return (
    <div className="space-y-5">
      {/* Page Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 sm:p-6 rounded-2xl border border-slate-200/80 shadow-sm">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">Trung Tâm Khách Hàng</h1>
            <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border inline-flex items-center gap-1 ${tierColor}`}>
              <Crown className="w-3 h-3 text-amber-500" />
              {memberTier}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Tổng quan tiến độ đơn sửa chữa, thiết bị cá nhân và thẻ bảo hành điện tử
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          {/* Quick Lookup Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (lookupKeyword.trim()) {
                navigate(`/customer/orders?keyword=${encodeURIComponent(lookupKeyword.trim())}`);
              }
            }}
            className="relative w-full sm:w-64"
          >
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
            <input
              type="text"
              value={lookupKeyword}
              onChange={(e) => setLookupKeyword(e.target.value)}
              placeholder="Tra cứu mã đơn (RP-...)"
              className="w-full pl-9 pr-3 py-2 bg-slate-50 hover:bg-slate-100/80 focus:bg-white text-slate-800 placeholder-slate-400 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-500 transition-colors duration-150 font-medium"
            />
          </form>

          <button
            onClick={loadDashboardData}
            disabled={loading}
            className="p-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 transition-colors"
            title="Làm mới dữ liệu"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>

          <Link
            to="/customer/booking"
            className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs sm:text-sm font-semibold shadow-sm shadow-indigo-200 transition-colors"
          >
            <CalendarCheck className="w-4 h-4" />
            <span>+ Đặt Lịch Mới</span>
          </Link>
        </div>
      </div>

      {/* 4 Metric KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 sm:gap-4">
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-xs hover:border-blue-200 hover:shadow-sm transition-all group">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Đơn Đang Sửa</span>
            <div className="p-2 bg-blue-50 text-blue-600 rounded-xl group-hover:scale-105 transition-transform">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <span className="text-2xl font-black text-blue-600 font-mono mt-2 block">
            {activeOrders.length} <span className="text-xs text-slate-500 font-sans font-medium">đơn</span>
          </span>
          <span className="text-[11px] text-slate-400 mt-0.5 block">Đang được kỹ thuật xử lý</span>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-xs hover:border-indigo-200 hover:shadow-sm transition-all group">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Thiết Bị Của Tôi</span>
            <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl group-hover:scale-105 transition-transform">
              <Smartphone className="w-4 h-4" />
            </div>
          </div>
          <span className="text-2xl font-black text-slate-900 font-mono mt-2 block">
            {devices.length} <span className="text-xs text-slate-500 font-sans font-medium">máy</span>
          </span>
          <span className="text-[11px] text-slate-400 mt-0.5 block">Đã lưu trong danh mục</span>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-xs hover:border-emerald-200 hover:shadow-sm transition-all group">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Đã Hoàn Tất</span>
            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-xl group-hover:scale-105 transition-transform">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <span className="text-2xl font-black text-emerald-600 font-mono mt-2 block">
            {completedOrders.length} <span className="text-xs text-slate-500 font-sans font-medium">đơn</span>
          </span>
          <span className="text-[11px] text-slate-400 mt-0.5 block">Đã nhận máy & thanh toán</span>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-xs hover:border-amber-200 hover:shadow-sm transition-all group">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Bảo Hành Chuẩn</span>
            <div className="p-2 bg-amber-50 text-amber-600 rounded-xl group-hover:scale-105 transition-transform">
              <ShieldCheck className="w-4 h-4" />
            </div>
          </div>
          <span className="text-2xl font-black text-amber-600 font-mono mt-2 block">
            100%
          </span>
          <span className="text-[11px] text-slate-400 mt-0.5 block">Linh kiện & seal chính hãng</span>
        </div>
      </div>

      {/* Live Order Stepper Card (Nếu có đơn đang thực hiện) */}
      {currentActiveOrder && (
        <div className="bg-white rounded-2xl border border-blue-200 shadow-2xs overflow-hidden">
          <div className="bg-blue-50/80 px-5 py-3 border-b border-blue-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-blue-600 animate-ping" />
              <span className="text-xs font-bold text-blue-900 uppercase tracking-wider">
                Tiến Độ Sửa Chữa Trực Tiếp
              </span>
              <span className="font-mono font-bold text-xs text-blue-700 bg-white px-2 py-0.5 rounded border border-blue-200">
                #{currentActiveOrder.order_code || currentActiveOrder.id}
              </span>
            </div>
            <Link
              to={`/customer/orders`}
              className="text-xs font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1"
            >
              <span>Xem chi tiết hồ sơ đơn</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="p-5 space-y-5">
            {/* Device & Reported Issue */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50 p-3.5 rounded-xl border border-slate-100">
              <div className="space-y-1">
                <div className="font-bold text-sm text-slate-900 flex items-center gap-2">
                  <Smartphone className="w-4 h-4 text-slate-500" />
                  <span>{currentActiveOrder.device?.brand?.brand_name} {currentActiveOrder.device?.model_name || 'Thiết bị'}</span>
                  {currentActiveOrder.is_urgent && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                      ⚡ Hỏa tốc
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-600">
                  <strong>Hiện tượng lỗi:</strong> {currentActiveOrder.issue_description || 'Kiểm tra theo yêu cầu khách hàng'}
                </p>
                {currentActiveOrder.expected_completion && (
                  <p className="text-[11px] text-blue-700 font-semibold flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    <span>Hẹn bàn giao dự kiến: {formatDateTime(currentActiveOrder.expected_completion)}</span>
                  </p>
                )}
              </div>

              <div className="text-right shrink-0">
                <span className="text-[10px] text-slate-400 block uppercase font-bold">Kỹ thuật viên phụ trách</span>
                <span className="text-xs font-bold text-slate-800 block">
                  {currentActiveOrder.technician?.full_name || 'Đang phân công thợ'}
                </span>
                {currentActiveOrder.technician?.phone && (
                  <span className="text-[11px] text-slate-500 block font-mono">
                    Hotline KTV: {currentActiveOrder.technician.phone}
                  </span>
                )}
              </div>
            </div>

            {/* Stepper Steps */}
            <div>
              <div className="relative flex items-center justify-between">
                {/* Background Connecting Line */}
                <div className="absolute left-0 top-1/2 -translate-y-1/2 h-1 w-full bg-slate-100 z-0" />
                
                {/* Active Progress Line */}
                <div
                  className="absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-blue-600 z-0 transition-all duration-500"
                  style={{
                    width: `${((getActiveStepIndex(currentActiveOrder.status_id) - 1) / (progressSteps.length - 1)) * 100}%`,
                  }}
                />

                {progressSteps.map((s) => {
                  const activeIndex = getActiveStepIndex(currentActiveOrder.status_id);
                  const isPassed = s.step < activeIndex;
                  const isCurrent = s.step === activeIndex;

                  return (
                    <div key={s.step} className="relative z-10 flex flex-col items-center">
                      <div
                        className={`w-7 h-7 rounded-full flex items-center justify-center font-bold text-xs transition-all ${
                          isPassed
                            ? 'bg-blue-600 text-white ring-4 ring-blue-50'
                            : isCurrent
                            ? 'bg-blue-600 text-white ring-4 ring-blue-100 animate-pulse'
                            : 'bg-white border-2 border-slate-200 text-slate-400'
                        }`}
                      >
                        {isPassed ? <CheckCircle2 className="w-4 h-4" /> : s.step}
                      </div>
                      <span
                        className={`text-[10px] sm:text-xs font-semibold mt-1.5 text-center whitespace-nowrap ${
                          isCurrent
                            ? 'text-blue-700 font-bold'
                            : isPassed
                            ? 'text-slate-800'
                            : 'text-slate-400'
                        }`}
                      >
                        {s.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 4 Fast-Action Navigation Tiles */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <Link
          to="/customer/orders"
          className="p-4 bg-white hover:bg-blue-50/40 rounded-2xl shadow-xs hover:shadow-sm hover:border-blue-200 transition-all group flex items-start gap-3 border border-slate-200/80"
        >
          <div className="p-2.5 bg-blue-50 text-blue-600 group-hover:bg-blue-600 group-hover:text-white rounded-xl transition-colors shrink-0">
            <ClipboardList className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h3 className="text-xs font-bold text-slate-900 group-hover:text-blue-600 transition-colors truncate">
              Đơn Sửa Chữa
            </h3>
            <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-1">Theo dõi tiến độ & hóa đơn</p>
          </div>
        </Link>

        <Link
          to="/customer/devices"
          className="p-4 bg-white hover:bg-indigo-50/40 rounded-2xl shadow-xs hover:shadow-sm hover:border-indigo-200 transition-all group flex items-start gap-3 border border-slate-200/80"
        >
          <div className="p-2.5 bg-indigo-50 text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white rounded-xl transition-colors shrink-0">
            <Smartphone className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h3 className="text-xs font-bold text-slate-900 group-hover:text-indigo-600 transition-colors truncate">
              Thiết Bị Của Tôi
            </h3>
            <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-1">Danh mục máy đã đăng ký</p>
          </div>
        </Link>

        <Link
          to="/customer/warranty"
          className="p-4 bg-white hover:bg-emerald-50/40 rounded-2xl shadow-xs hover:shadow-sm hover:border-emerald-200 transition-all group flex items-start gap-3 border border-slate-200/80"
        >
          <div className="p-2.5 bg-emerald-50 text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white rounded-xl transition-colors shrink-0">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h3 className="text-xs font-bold text-slate-900 group-hover:text-emerald-600 transition-colors truncate">
              Bảo Hành Điện Tử
            </h3>
            <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-1">Tra cứu tem seal & hạn bảo hành</p>
          </div>
        </Link>

        <Link
          to="/customer/settings"
          className="p-4 bg-white hover:bg-amber-50/40 rounded-2xl shadow-xs hover:shadow-sm hover:border-amber-200 transition-all group flex items-start gap-3 border border-slate-200/80"
        >
          <div className="p-2.5 bg-amber-50 text-amber-600 group-hover:bg-amber-600 group-hover:text-white rounded-xl transition-colors shrink-0">
            <Settings className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h3 className="text-xs font-bold text-slate-900 group-hover:text-amber-600 transition-colors truncate">
              Cài Đặt & Hồ Sơ
            </h3>
            <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-1">Đổi mật khẩu & thông tin cá nhân</p>
          </div>
        </Link>
      </div>

      {/* Two Columns: Recent Orders & My Registered Devices */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Column: Recent Orders (7 cols) */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <ClipboardList className="w-4 h-4 text-blue-600" />
              <h2 className="text-sm font-bold text-slate-900">Lịch Sử Đơn Hàng Gần Đây</h2>
            </div>
            <Link
              to="/customer/orders"
              className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1"
            >
              <span>Xem tất cả ({orders.length})</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {orders.length === 0 ? (
            <div className="py-10 text-center text-xs text-slate-400 space-y-2">
              <ClipboardList className="w-8 h-8 text-slate-300 mx-auto" />
              <p>Bạn chưa có đơn sửa chữa nào trên hệ thống</p>
              <Link
                to="/customer/booking"
                className="inline-flex items-center gap-1 text-blue-600 font-bold hover:underline"
              >
                <span>+ Đặt lịch sửa máy ngay</span>
              </Link>
            </div>
          ) : (
            <div className="space-y-2.5">
              {orders.slice(0, 4).map((ord) => {
                const badgeStyle = STATUS_BADGE_STYLE[ord.status_id] || 'bg-slate-100 text-slate-800 border-slate-200';
                return (
                  <div
                    key={ord.id}
                    className="p-3.5 bg-slate-50/80 hover:bg-blue-50/40 rounded-xl border border-slate-100 transition-colors flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-blue-700 bg-white px-2 py-0.5 rounded border border-blue-100">
                          #{ord.order_code || ord.id}
                        </span>
                        <span className={`text-[10.5px] px-2 py-0.5 rounded-full font-semibold border ${badgeStyle}`}>
                          {ord.status?.status_name || 'Đang xử lý'}
                        </span>
                        {ord.is_urgent && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-rose-50 text-rose-700 font-bold border border-rose-200">
                            ⚡ Hỏa tốc
                          </span>
                        )}
                      </div>
                      <div className="mt-1.5 font-bold text-slate-800 truncate text-xs sm:text-sm">
                        {ord.device?.brand?.brand_name} {ord.device?.model_name || 'Thiết bị'}
                      </div>
                      <div className="text-[11px] text-slate-400 mt-0.5 flex flex-wrap items-center gap-2">
                        <span>Tiếp nhận: {formatDate(ord.created_at)}</span>
                        {ord.expected_completion && (
                          <>
                            <span>•</span>
                            <span className="text-blue-600 font-semibold flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              Hẹn: {formatDateTime(ord.expected_completion)}
                            </span>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="font-mono font-bold text-slate-900 text-sm">
                        {formatCurrency(ord.total_cost || ord.estimated_cost || 0)}
                      </div>
                      <Link
                        to="/customer/orders"
                        className="text-xs text-blue-600 hover:text-blue-800 font-semibold inline-flex items-center gap-1 mt-1"
                      >
                        Chi tiết <ChevronRight className="w-3 h-3" />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Column: Registered Devices (5 cols) */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <Smartphone className="w-4 h-4 text-indigo-600" />
              <h2 className="text-sm font-bold text-slate-900">Thiết Bị Của Tôi</h2>
            </div>
            <Link
              to="/customer/devices"
              className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1"
            >
              <span>Quản lý ({devices.length})</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {devices.length === 0 ? (
            <div className="py-10 text-center text-xs text-slate-400 space-y-2">
              <Smartphone className="w-8 h-8 text-slate-300 mx-auto" />
              <p>Chưa có thiết bị nào được đăng ký</p>
              <Link
                to="/customer/devices"
                className="inline-flex items-center gap-1 text-blue-600 font-bold hover:underline"
              >
                <span>+ Thêm thiết bị đầu tiên</span>
              </Link>
            </div>
          ) : (
            <div className="space-y-2.5">
              {devices.slice(0, 3).map((dev) => (
                <div
                  key={dev.id}
                  className="p-3.5 bg-slate-50/80 hover:bg-indigo-50/30 rounded-xl border border-slate-100 transition-colors flex items-center justify-between gap-3 text-xs"
                >
                  <div className="min-w-0 flex-1">
                    <div className="font-bold text-slate-900 truncate">
                      {dev.brand?.brand_name} {dev.model_name}
                    </div>
                    <div className="text-[10.5px] text-slate-500 font-mono mt-0.5 truncate">
                      SN/IMEI: {dev.imei || dev.serial_number || 'Chưa cập nhật'}
                    </div>
                  </div>

                  <Link
                    to={`/customer/booking?deviceId=${dev.id}&model=${encodeURIComponent(dev.model_name)}`}
                    className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-lg text-xs font-bold transition-colors shrink-0"
                  >
                    Đặt Sửa
                  </Link>
                </div>
              ))}
            </div>
          )}

          {/* Hotline Box */}
          <div className="p-3.5 bg-gradient-to-r from-blue-50 to-indigo-50/60 rounded-xl border border-blue-100 text-xs flex items-center gap-3">
            <div className="p-2.5 bg-blue-600 text-white rounded-xl shrink-0 shadow-xs">
              <PhoneCall className="w-4 h-4" />
            </div>
            <div>
              <div className="font-bold text-blue-950">Hotline Kỹ Thuật Khẩn Cấp</div>
              <div className="font-mono font-bold text-blue-700 text-sm">1800 6868 (Miễn phí 24/7)</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CustomerDashboardPage;
