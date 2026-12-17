import React, { useState, useEffect } from 'react';
import {
  ClipboardList,
  DollarSign,
  Clock,
  Users,
  Wrench,
  TrendingUp,
  ArrowUpRight,
  RefreshCw,
  AlertTriangle,
  CheckCircle2,
  Package,
  Star,
  Activity,
  Calendar,
  Smartphone,
  ChevronRight,
  Layers,
  ArrowDownRight,
  Zap,
} from 'lucide-react';
import StatusBadge from '../../components/common/StatusBadge';
import { reportsApi } from '../../api/reports.api';
import { ordersApi } from '../../api/orders.api';
import { inventoryApi } from '../../api/inventory.api';
import { formatCurrency, formatDateTime } from '../../utils/formatters';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';
import { useNavigate } from 'react-router-dom';

const BRAND_COLORS = ['#2563eb', '#6366f1', '#06b6d4', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6'];
const STATUS_PALETTE = ['#f59e0b', '#3b82f6', '#6366f1', '#10b981', '#059669', '#ef4444', '#f97316'];

export const DashboardPage = () => {
  const navigate = useNavigate();
  const [dashboardData, setDashboardData] = useState(null);
  const [revenueData, setRevenueData] = useState(null);
  const [ordersSummary, setOrdersSummary] = useState(null);
  const [recentOrders, setRecentOrders] = useState([]);
  const [lowStockParts, setLowStockParts] = useState([]);
  const [techPerformance, setTechPerformance] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    setLoading(true);
    try {
      const [dashRes, revRes, summaryRes, ordersRes, lowStockRes, techRes] = await Promise.all([
        reportsApi.getDashboard().catch(() => ({ data: {} })),
        reportsApi.getRevenue({ group_by: 'day' }).catch(() => ({ data: {} })),
        reportsApi.getOrdersSummary({}).catch(() => ({ data: {} })),
        ordersApi.getOrders({ limit: 6 }).catch(() => ({ data: { rows: [] } })),
        inventoryApi.getLowStock().catch(() => ({ data: { data: [] } })),
        reportsApi.getTechniciansReport({}).catch(() => ({ data: { data: [] } })),
      ]);

      setDashboardData(dashRes?.data?.data || dashRes?.data || {});
      setRevenueData(revRes?.data?.data || revRes?.data || {});
      setOrdersSummary(summaryRes?.data?.data || summaryRes?.data || {});
      setRecentOrders(ordersRes?.data?.rows || ordersRes?.data?.orders || ordersRes?.data || []);
      setLowStockParts(lowStockRes?.data?.data || lowStockRes?.data || []);
      setTechPerformance(techRes?.data?.data || techRes?.data || []);
    } catch (err) {
      console.error('Error loading dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  // Dữ liệu biểu đồ doanh thu theo ngày (100% dữ liệu thực từ API)
  const chartData = Array.isArray(revenueData?.chart_data) ? revenueData.chart_data : [];

  // Dữ liệu phân bổ thiết bị theo Hãng (tính từ revenueData.by_brand hoặc recentOrders)
  const brandDistribution = (() => {
    const byBrand = revenueData?.by_brand;
    if (Array.isArray(byBrand) && byBrand.length > 0) {
      const totalCount = byBrand.reduce((acc, b) => acc + Number(b.order_count || b.count || 0), 0) || 1;
      return byBrand.slice(0, 5).map((b) => {
        const cnt = Number(b.order_count || b.count || 0);
        return {
          name: b.brand || b.brand_name || b.name || 'Khác',
          count: cnt,
          percentage: `${Math.round((cnt / totalCount) * 100)}%`,
        };
      });
    }
    if (Array.isArray(recentOrders) && recentOrders.length > 0) {
      const counts = {};
      recentOrders.forEach((o) => {
        const bName = o.device?.brand?.brand_name || 'Khác';
        counts[bName] = (counts[bName] || 0) + 1;
      });
      const entries = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 5);
      const total = recentOrders.length || 1;
      return entries.map(([name, count]) => ({
        name,
        count,
        percentage: `${Math.round((count / total) * 100)}%`,
      }));
    }
    return [];
  })();

  // Dữ liệu tròn phân bổ trạng thái đơn (100% từ API)
  const pieData = Array.isArray(ordersSummary?.by_status)
    ? ordersSummary.by_status
        .filter((item) => Number(item.count || 0) > 0)
        .map((item, idx) => ({
          name: item.status_name,
          value: Number(item.count || 0),
          color: STATUS_PALETTE[idx % STATUS_PALETTE.length],
        }))
    : [];

  const summary = dashboardData?.summary || dashboardData || {};
  const totalOrdersCount = Number(summary.total_orders ?? 0);
  const completedOrdersCount = Number(summary.completed_orders ?? 0);
  const inProgressOrdersCount = Number(summary.in_progress_orders ?? 0);
  const activeTechsCount = Number(summary.active_technicians ?? summary.total_technicians ?? 0);
  const monthlyRevenue = Number(summary.monthly_revenue ?? 0);
  const totalRevenue = Number(summary.total_revenue ?? revenueData?.summary?.total_revenue ?? 0);
  const completionRate = totalOrdersCount > 0 ? ((completedOrdersCount / totalOrdersCount) * 100).toFixed(1) : '0.0';
  const avgOrdersPerTech = activeTechsCount > 0 ? (totalOrdersCount / activeTechsCount).toFixed(1) : '0.0';

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="pos-header">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
            <Activity className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-base font-bold text-slate-900">Tổng quan hệ thống</h1>
            <p className="text-xs text-slate-500">Giám sát doanh thu, tiến độ và năng suất kỹ thuật</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={loadDashboard}
            disabled={loading}
            className="px-3 py-1.5 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-lg text-xs font-semibold shadow-xs transition-colors flex items-center gap-1.5"
          >
            <RefreshCw className={`h-3.5 w-3.5 text-slate-500 ${loading ? 'animate-spin' : ''}`} />
            <span>Làm mới</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('/admin/orders')}
            className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold shadow-xs transition-colors flex items-center gap-1.5"
          >
            <ClipboardList className="h-3.5 w-3.5" />
            <span>Quản lý đơn</span>
          </button>
        </div>
      </div>

      {/* 4 Thẻ KPI Chỉ Số Chính - Thiết kế khối to, padding rộng */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Doanh thu */}
        <div className="bg-white border border-slate-200/90 border-t-2 border-t-blue-600 rounded-2xl p-5 shadow-xs hover:shadow-md hover:border-blue-300 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Doanh Thu Tháng Này
            </span>
            <div className="p-2.5 bg-blue-50 text-blue-600 rounded-lg">
              <DollarSign className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl lg:text-3xl font-black text-blue-700 font-mono tracking-tight">
              {formatCurrency(monthlyRevenue)}
            </span>
          </div>
          <div className="mt-3 flex items-center justify-between text-xs text-slate-500 pt-2.5 border-t border-slate-100">
            <span className="flex items-center gap-1 text-emerald-600 font-bold">
              <TrendingUp className="h-3.5 w-3.5" />
              {monthlyRevenue === 0 && totalRevenue > 0
                ? 'Tháng này chưa có đơn'
                : 'Dữ liệu thực theo kỳ hiện tại'}
            </span>
            <span className="font-mono font-semibold text-slate-600">
              Tổng: {formatCurrency(totalRevenue)}
            </span>
          </div>
        </div>

        {/* Tổng số đơn tiếp nhận */}
        <div className="bg-white border border-slate-200/90 border-t-2 border-t-indigo-600 rounded-2xl p-5 shadow-xs hover:shadow-md hover:border-indigo-300 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Tổng Đơn Tiếp Nhận
            </span>
            <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-lg">
              <ClipboardList className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl lg:text-3xl font-black text-slate-900 font-mono">
              {totalOrdersCount}
            </span>
            <span className="text-sm font-semibold text-slate-500">thiết bị</span>
          </div>
          <div className="mt-3 flex items-center justify-between text-xs text-slate-500 pt-2.5 border-t border-slate-100">
            <span>Hoàn tất: <strong className="text-slate-800 font-mono">{completedOrdersCount}</strong></span>
            <span>Tỷ lệ xong: <strong className="text-emerald-600 font-mono">{completionRate}%</strong></span>
          </div>
        </div>

        {/* Đang sửa dở dang */}
        <div className="bg-white border border-slate-200/90 border-t-2 border-t-amber-500 rounded-2xl p-5 shadow-xs hover:shadow-md hover:border-amber-300 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Đang Xử Lý & Chờ Linh Kiện
            </span>
            <div className="p-2.5 bg-amber-50 text-amber-600 rounded-lg">
              <Clock className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl lg:text-3xl font-black text-amber-600 font-mono">
              {inProgressOrdersCount}
            </span>
            <span className="text-sm font-semibold text-slate-500">đang sửa</span>
          </div>
          <div className="mt-3 flex items-center justify-between text-xs text-slate-500 pt-2.5 border-t border-slate-100">
            <span className="text-amber-700 font-semibold">Cần đôn đốc bàn giao</span>
            <span className="text-slate-500">Hoàn tất: {completionRate}%</span>
          </div>
        </div>

        {/* Đội ngũ Kỹ thuật viên */}
        <div className="bg-white border border-slate-200/90 border-t-2 border-t-emerald-600 rounded-2xl p-5 shadow-xs hover:shadow-md hover:border-emerald-300 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Đội Ngũ Kỹ Thuật Viên
            </span>
            <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded-lg">
              <Wrench className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl lg:text-3xl font-black text-slate-900 font-mono">
              {activeTechsCount}
            </span>
            <span className="text-sm font-semibold text-emerald-600 font-bold">KTV hoạt động</span>
          </div>
          <div className="mt-3 flex items-center justify-between text-xs text-slate-500 pt-2.5 border-t border-slate-100">
            <span>Hiệu suất TB: <strong className="text-slate-800 font-mono">{avgOrdersPerTech} đơn/KTV</strong></span>
          </div>
        </div>
      </div>

      {/* Hàng 2: Biểu Đồ Doanh Thu & Cơ Cấu Trạng Thái Đơn */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Biểu đồ Area Doanh Thu (8 cols) */}
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div>
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-blue-600" />
                Xu Hướng Doanh Thu Sửa Chữa (7 Ngày Qua)
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">Biểu đồ thể hiện dòng tiền thu từ dịch vụ và linh kiện</p>
            </div>
            <span className="px-3 py-1 rounded-md bg-blue-50 text-blue-700 text-xs font-bold border border-blue-100">
              Cập nhật trực tiếp
            </span>
          </div>

          <div className="h-72 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="revGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="period" tick={{ fontSize: 11, fill: '#64748b' }} tickLine={false} />
                <YAxis
                  tick={{ fontSize: 11, fill: '#64748b' }}
                  tickLine={false}
                  tickFormatter={(val) => `${(val / 1000000).toFixed(1)}M`}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    borderColor: '#e2e8f0',
                    borderRadius: '8px',
                    fontSize: '12px',
                    boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                  }}
                  formatter={(value) => [formatCurrency(value), 'Doanh thu']}
                  labelFormatter={(label) => `Ngày: ${label}`}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#2563eb"
                  strokeWidth={2.5}
                  fill="url(#revGradient)"
                  dot={{ r: 4, fill: '#2563eb', strokeWidth: 2, stroke: '#ffffff' }}
                  activeDot={{ r: 6 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Biểu đồ Tròn Phân Bổ Trạng Thái Đơn (4 cols) */}
        <div className="lg:col-span-4 bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs space-y-3">
          <div className="border-b border-slate-100 pb-3">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Layers className="h-5 w-5 text-indigo-600" />
              Tỷ Lệ Trạng Thái Đơn Hàng
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">Phân bổ theo tiến độ xử lý hiện tại</p>
          </div>

          <div className="h-44 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={44}
                  outerRadius={68}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    borderColor: '#e2e8f0',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                  formatter={(val, name) => [`${val} phiếu`, name]}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-1.5 pt-2 border-t border-slate-100">
            {pieData.map((item, i) => (
              <div key={i} className="flex items-center justify-between text-xs font-medium text-slate-600">
                <div className="flex items-center gap-2 truncate">
                  <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                  <span className="truncate">{item.name}</span>
                </div>
                <span className="font-mono tabular-nums font-bold text-slate-800 shrink-0">{item.value} đơn</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Hàng 3: Cơ Cấu Hãng Thiết Bị & Cảnh Báo Linh Kiện Tồn Kho Thấp */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Cơ cấu Hãng Thiết Bị Nhận Sửa (6 cols) */}
        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-4">
          <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Smartphone className="h-5 w-5 text-blue-600" />
                Cơ Cấu Thiết Bị Tiếp Nhận Theo Hãng
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">Thống kê các dòng máy được khách đem đến sửa nhiều nhất</p>
            </div>
            <span className="text-xs font-semibold text-slate-500">
              {`Tháng ${String(new Date().getMonth() + 1).padStart(2, '0')}/${new Date().getFullYear()}`}
            </span>
          </div>

          <div className="space-y-3 pt-1">
            {brandDistribution.map((b, idx) => (
              <div key={idx} className="space-y-1">
                <div className="flex items-center justify-between text-sm font-medium">
                  <span className="text-slate-800">{b.name}</span>
                  <span className="font-mono font-bold text-slate-900">{b.count} máy ({b.percentage})</span>
                </div>
                <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: b.percentage,
                      backgroundColor: BRAND_COLORS[idx % BRAND_COLORS.length]
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Cảnh Báo Linh Kiện Sắp Hết Hàng (6 cols) */}
        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-4">
          <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-amber-500" />
                Cảnh Báo Linh Kiện Tồn Kho Thấp (&le; 5 cái)
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">Các mặt hàng cần nhập kho ngay để không gián đoạn sửa chữa</p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/admin/inventory')}
              className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1"
            >
              Xem kho <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {lowStockParts.length === 0 ? (
            <div className="py-6 text-center text-sm text-emerald-600 font-semibold flex items-center justify-center gap-2">
              <CheckCircle2 className="h-5 w-5" />
              <span>Tất cả linh kiện trong kho đều đạt mức an toàn!</span>
            </div>
          ) : (
            <div className="space-y-2.5 max-h-56 overflow-y-auto">
              {lowStockParts.slice(0, 5).map((part) => (
                <div
                  key={part.id}
                  className="p-3 bg-amber-50/60 border border-amber-200/80 rounded-lg flex items-center justify-between gap-3 text-sm"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="p-2 bg-amber-100 text-amber-800 rounded-md shrink-0">
                      <Package className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="font-bold text-slate-900 truncate">{part.part_name}</div>
                      <div className="text-xs text-slate-500 font-mono">
                        Giá: {formatCurrency(part.unit_price)}
                      </div>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-rose-50 text-rose-700 text-xs font-bold border border-rose-200 font-mono">
                      Còn {part.stock_quantity} cái
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Hàng 4: Bảng Đơn Hàng Mới Nhất Cần Xử Lý */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div>
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <ClipboardList className="h-5 w-5 text-blue-600" />
              Phiếu Tiếp Nhận & Đơn Sửa Chữa Mới Nhất
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">Theo dõi các thiết bị vừa tiếp nhận vào hệ thống</p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/admin/orders')}
            className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1"
          >
            Xem tất cả đơn hàng <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {recentOrders.length === 0 ? (
          <div className="py-8 text-center text-sm text-slate-400">
            Chưa có đơn hàng nào trong hệ thống.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 text-xs">
                <tr>
                  <th className="py-3 px-4 font-semibold">Mã Đơn</th>
                  <th className="py-3 px-4 font-semibold">Khách Hàng</th>
                  <th className="py-3 px-4 font-semibold">Thiết Bị & Lỗi</th>
                  <th className="py-3 px-4 font-semibold">KTV Phụ Trách</th>
                  <th className="py-3 px-4 font-semibold">Trạng Thái</th>
                  <th className="py-3 px-4 font-semibold text-right">Tổng Chi Phí</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentOrders.map((order) => (
                  <tr
                    key={order.id}
                    onClick={() => navigate('/admin/orders')}
                    className="hover:bg-slate-50/70 cursor-pointer transition-colors"
                  >
                    <td className="py-3 px-4 font-mono font-bold text-blue-600">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span>#{order.order_code || order.id}</span>
                        {order.is_urgent && (
                          <span className="inline-flex items-center gap-0.5 text-[9px] font-black bg-rose-100 text-rose-700 px-1.5 py-0.2 rounded uppercase">
                            <Zap className="w-2.5 h-2.5 fill-rose-600 text-rose-600" />
                            Gấp
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-4 font-semibold text-slate-800">
                      {order.customer?.full_name || order.Customer?.full_name || 'Khách vãng lai'}
                      <div className="text-[11px] text-slate-400 font-normal font-mono">
                        {order.customer?.phone || order.Customer?.phone || ''}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-slate-700">
                      <div className="font-semibold text-slate-900">
                        {order.device?.brand?.brand_name || order.CustomerDevice?.brand || ''} {order.device?.model_name || order.CustomerDevice?.device_name || 'Thiết bị'}
                      </div>
                      <div className="text-xs text-blue-700 font-mono">
                        IMEI: {order.imei || order.device?.imei || order.device?.serial_number || '—'}
                      </div>
                      {(order.device_color || order.device_capacity) && (
                        <div className="text-[10px] text-slate-500">
                          {order.device_color} • {order.device_capacity}
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      {order.technician?.full_name || order.Technician?.full_name ? (
                        <span className="font-medium text-slate-800">
                          {order.technician?.full_name || order.Technician?.full_name}
                        </span>
                      ) : (
                        <span className="text-xs text-amber-700 bg-amber-50 px-2 py-0.5 rounded font-semibold border border-amber-200">
                          Chờ phân công
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <StatusBadge
                        statusId={order.status_id}
                        statusName={order.status?.status_name || order.OrderStatus?.status_name}
                      />
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-bold text-slate-900">
                      {formatCurrency(order.total_cost || 0)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default DashboardPage;
