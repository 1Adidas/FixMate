import React, { useState, useEffect } from 'react';
import {
  TrendingUp,
  DollarSign,
  ClipboardList,
  Calendar,
  RefreshCw,
  Filter,
  Users,
  Download,
  FileSpreadsheet,
  CheckCircle2,
  BarChart3,
  Award,
  Smartphone,
  PieChart as PieIcon,
  Search,
  ArrowUpRight,
  ArrowDownRight,
  ShieldCheck,
  Star,
  Clock,
  Laptop
} from 'lucide-react';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import Table from '../../components/common/Table';
import { reportsApi } from '../../api/reports.api';
import { formatCurrency } from '../../utils/formatters';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell
} from 'recharts';
import toast from 'react-hot-toast';

const BRAND_COLORS = ['#2563eb', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#06b6d4', '#64748b'];

export const DetailedReportsPage = () => {
  const [activeTab, setActiveTab] = useState('revenue'); // 'revenue' | 'technicians'
  const [loading, setLoading] = useState(false);

  // Filters
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [groupBy, setGroupBy] = useState('day');
  const [datePreset, setDatePreset] = useState('ALL'); // 'TODAY' | '7DAYS' | '30DAYS' | 'THIS_MONTH' | 'ALL'
  const [chartMetric, setChartMetric] = useState('revenue'); // 'revenue' | 'orders'
  const [orderSearch, setOrderSearch] = useState('');

  // Data
  const [revenueReport, setRevenueReport] = useState(null);
  const [techniciansReport, setTechniciansReport] = useState([]);

  useEffect(() => {
    loadReports();
  }, [groupBy]);

  const loadReports = async (customFrom = fromDate, customTo = toDate) => {
    setLoading(true);
    try {
      const params = {
        from_date: customFrom || undefined,
        to_date: customTo || undefined,
        group_by: groupBy,
      };

      const [revRes, techRes] = await Promise.all([
        reportsApi.getRevenue(params).catch(() => ({ data: null })),
        reportsApi.getTechniciansReport(params).catch(() => ({ data: [] })),
      ]);

      setRevenueReport(revRes?.data?.data || revRes?.data || null);
      setTechniciansReport(techRes?.data?.data || techRes?.data || []);
    } catch (err) {
      toast.error('Không thể tải báo cáo số liệu');
    } finally {
      setLoading(false);
    }
  };

  const handleApplyPreset = (preset) => {
    setDatePreset(preset);
    const now = new Date();
    let from = '';
    let to = '';

    const formatDateStr = (d) => {
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      return `${y}-${m}-${day}`;
    };

    if (preset === 'TODAY') {
      from = formatDateStr(now);
      to = formatDateStr(now);
    } else if (preset === '7DAYS') {
      const past7 = new Date();
      past7.setDate(past7.getDate() - 7);
      from = formatDateStr(past7);
      to = formatDateStr(now);
    } else if (preset === '30DAYS') {
      const past30 = new Date();
      past30.setDate(past30.getDate() - 30);
      from = formatDateStr(past30);
      to = formatDateStr(now);
    } else if (preset === 'THIS_MONTH') {
      const startMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      from = formatDateStr(startMonth);
      to = formatDateStr(now);
    } else if (preset === 'LAST_MONTH') {
      const startLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      const endLastMonth = new Date(now.getFullYear(), now.getMonth(), 0);
      from = formatDateStr(startLastMonth);
      to = formatDateStr(endLastMonth);
    } else {
      // ALL
      from = '';
      to = '';
    }

    setFromDate(from);
    setToDate(to);
    loadReports(from, to);
  };

  const handleFilterSubmit = (e) => {
    e.preventDefault();
    setDatePreset('CUSTOM');
    loadReports();
  };

  const handleExportCSV = () => {
    if (activeTab === 'revenue') {
      const orderList = revenueReport?.orders || [];
      const headers = [
        'Mã Đơn Hàng',
        'Khách Hàng',
        'Số Điện Thoại',
        'Thiết Bị',
        'Hãng',
        'Kỹ Thuật Viên',
        'Ngày Tiếp Nhận',
        'Tiền Cọc (VNĐ)',
        'Tổng Chi Phí (VNĐ)',
        'Trạng Thái'
      ];
      const rows = orderList.map((o) => [
        `"${o.order_code || o.id}"`,
        `"${o.customer?.full_name || 'Khách vãng lai'}"`,
        `"${o.customer?.phone || '—'}"`,
        `"${o.device?.model_name || o.device?.device_name || 'Thiết bị'}"`,
        `"${o.device?.brand?.brand_name || 'Khác'}"`,
        `"${o.technician?.full_name || 'Chưa gán'}"`,
        `"${new Date(o.created_at).toLocaleDateString('vi-VN')}"`,
        parseFloat(o.deposit_amount || 0),
        parseFloat(o.total_cost || 0),
        `"${o.status?.status_name || 'Hoàn tất'}"`
      ]);

      const csvContent =
        'data:text/csv;charset=utf-8,\uFEFF' +
        [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
      const encodedUri = encodeURI(csvContent);
      const link = document.createElement('a');
      link.setAttribute('href', encodedUri);
      link.setAttribute(
        'download',
        `Bao_cao_chi_tiet_doanh_thu_${new Date().toISOString().slice(0, 10)}.csv`
      );
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast.success('Đã xuất file bảng kê chi tiết doanh thu CSV');
    } else {
      const headers = [
        'Kỹ Thuật Viên',
        'Email',
        'Tổng Đơn Được Giao',
        'Đang Thực Hiện',
        'Đã Hoàn Thành',
        'Doanh Thu Tạo Ra (VNĐ)',
        'Đánh Giá Sao'
      ];
      const rows = techniciansReport.map((r) => [
        `"${r.technician?.full_name || r.full_name || 'KTV'}"`,
        `"${r.technician?.email || r.email || '—'}"`,
        r.total_assigned || 0,
        r.in_progress || 0,
        r.completed || 0,
        r.total_revenue || r.revenue || 0,
        r.avg_rating || 5.0
      ]);
      const csvContent =
        'data:text/csv;charset=utf-8,\uFEFF' +
        [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
      const encodedUri = encodeURI(csvContent);
      const link = document.createElement('a');
      link.setAttribute('href', encodedUri);
      link.setAttribute(
        'download',
        `Bao_cao_nang_suat_ktv_${new Date().toISOString().slice(0, 10)}.csv`
      );
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast.success('Đã xuất file báo cáo năng suất KTV CSV');
    }
  };

  const chartData = revenueReport?.chart_data || [];
  const brandData = revenueReport?.by_brand || [];
  const deviceTypeData = revenueReport?.by_device_type || [];
  const ordersList = revenueReport?.orders || [];

  // Filtered orders list by search
  const filteredOrders = ordersList.filter((ord) => {
    if (!orderSearch.trim()) return true;
    const q = orderSearch.toLowerCase();
    const matchCode = (ord.order_code || `ORD-${ord.id}`).toLowerCase().includes(q);
    const matchCustomer = (ord.customer?.full_name || '').toLowerCase().includes(q);
    const matchDevice = (ord.device?.model_name || ord.device?.device_name || '').toLowerCase().includes(q);
    const matchTech = (ord.technician?.full_name || '').toLowerCase().includes(q);
    return matchCode || matchCustomer || matchDevice || matchTech;
  });

  const revenueSummary = revenueReport?.summary || {};

  // Sort technicians for leaderboard
  const sortedTechs = [...techniciansReport].sort(
    (a, b) => (b.total_revenue || b.revenue || 0) - (a.total_revenue || a.revenue || 0)
  );

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="pos-header">
        <div className="flex items-center gap-2.5">
          <div className="p-2.5 bg-blue-600 text-white rounded-xl shadow-xs">
            <BarChart3 className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-base font-bold text-slate-900">Báo cáo doanh thu & Hiệu suất</h1>
            <p className="text-xs text-slate-500">Phân tích dòng tiền, cơ cấu doanh số theo thương hiệu và sản lượng sửa chữa</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => loadReports()}
            disabled={loading}
            className="px-3 py-1.5 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-lg text-xs font-semibold shadow-xs transition-colors flex items-center gap-1.5"
          >
            <RefreshCw className={`h-3.5 w-3.5 text-slate-500 ${loading ? 'animate-spin' : ''}`} />
            <span>Làm mới</span>
          </button>
          <button
            type="button"
            onClick={handleExportCSV}
            className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold shadow-xs transition-colors flex items-center gap-1.5"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Xuất CSV Chi Tiết</span>
          </button>
        </div>
      </div>

      {/* Quick Date Presets & Custom Date Filter Toolbar */}
      <div className="p-3.5 bg-white rounded-xl border border-slate-200 shadow-2xs space-y-3">
        {/* Quick presets pills */}
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
            <span className="text-xs font-bold text-slate-600 mr-1 flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5 text-blue-600" /> Mốc thời gian:
            </span>

            {[
              { id: 'ALL', label: 'Tất cả thời gian' },
              { id: 'TODAY', label: 'Hôm nay' },
              { id: '7DAYS', label: '7 ngày qua' },
              { id: '30DAYS', label: '30 ngày qua' },
              { id: 'THIS_MONTH', label: 'Tháng này' },
              { id: 'LAST_MONTH', label: 'Tháng trước' },
            ].map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => handleApplyPreset(p.id)}
                className={`px-3 py-1 rounded-lg text-xs font-bold whitespace-nowrap transition-colors ${
                  datePreset === p.id
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          <span className="text-[11px] text-slate-400 font-mono">
            {fromDate && toDate ? `${fromDate} ➔ ${toDate}` : 'Toàn bộ lịch sử hệ thống'}
          </span>
        </div>

        {/* Custom manual range */}
        <form
          onSubmit={handleFilterSubmit}
          className="flex flex-wrap items-center gap-3 pt-2.5 border-t border-slate-100 text-xs"
        >
          <div className="flex items-center gap-1.5">
            <span className="font-semibold text-slate-600">Từ ngày:</span>
            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="border border-slate-200 bg-slate-50 rounded-lg px-2.5 py-1 text-xs text-slate-800 focus:bg-white focus:ring-1 focus:ring-blue-500"
            />
          </div>

          <div className="flex items-center gap-1.5">
            <span className="font-semibold text-slate-600">Đến ngày:</span>
            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="border border-slate-200 bg-slate-50 rounded-lg px-2.5 py-1 text-xs text-slate-800 focus:bg-white focus:ring-1 focus:ring-blue-500"
            />
          </div>

          <div className="flex items-center gap-1.5">
            <span className="font-semibold text-slate-600">Nhóm theo:</span>
            <select
              value={groupBy}
              onChange={(e) => setGroupBy(e.target.value)}
              className="border border-slate-200 bg-slate-50 rounded-lg px-2.5 py-1 text-xs text-slate-800 font-semibold focus:bg-white focus:ring-1 focus:ring-blue-500"
            >
              <option value="day">Theo ngày</option>
              <option value="week">Theo tuần</option>
              <option value="month">Theo tháng</option>
            </select>
          </div>

          <button
            type="submit"
            className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg text-xs shadow-xs transition-colors flex items-center gap-1"
          >
            <Filter className="h-3.5 w-3.5" />
            <span>Lọc số liệu</span>
          </button>
        </form>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 text-xs font-bold">
        <button
          onClick={() => setActiveTab('revenue')}
          className={`pb-2.5 px-4 border-b-2 transition-colors flex items-center gap-1.5 ${
            activeTab === 'revenue'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <DollarSign className="w-4 h-4" />
          <span>Báo Cáo Doanh Thu & Cơ Cấu</span>
        </button>
        <button
          onClick={() => setActiveTab('technicians')}
          className={`pb-2.5 px-4 border-b-2 transition-colors flex items-center gap-1.5 ${
            activeTab === 'technicians'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Báo Cáo Năng Suất Kỹ Thuật Viên ({techniciansReport.length})</span>
        </button>
      </div>

      {/* ============================================================== */}
      {/* TAB 1: REVENUE & DETAILED BREAKDOWN */}
      {/* ============================================================== */}
      {activeTab === 'revenue' && (
        <div className="space-y-4">
          {/* 5 Financial Metric Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {/* Card 1: Tổng doanh thu */}
            <div className="p-3.5 bg-white rounded-xl border border-slate-200 shadow-2xs">
              <span className="text-[10px] font-bold text-slate-400 uppercase block">
                Tổng Doanh Thu Đạt Được
              </span>
              <span className="text-xl font-black text-emerald-600 font-mono mt-1 block">
                {formatCurrency(revenueSummary.total_revenue || 0)}
              </span>
              <span className="text-[11px] text-emerald-700 font-semibold mt-1 flex items-center gap-0.5">
                <ArrowUpRight className="h-3 w-3" /> Đã nghiệm thu & thu tiền
              </span>
            </div>

            {/* Card 2: Tổng đơn hoàn thành */}
            <div className="p-3.5 bg-white rounded-xl border border-slate-200 shadow-2xs">
              <span className="text-[10px] font-bold text-slate-400 uppercase block">
                Số Đơn Hoàn Thành
              </span>
              <span className="text-xl font-black text-blue-600 font-mono mt-1 block">
                {revenueSummary.total_orders || 0} đơn
              </span>
              <span className="text-[11px] text-blue-700 font-semibold mt-1 block">
                Tỷ lệ hoàn tất: {revenueSummary.completion_rate || 100}%
              </span>
            </div>

            {/* Card 3: Giá trị trung bình/đơn */}
            <div className="p-3.5 bg-white rounded-xl border border-slate-200 shadow-2xs">
              <span className="text-[10px] font-bold text-slate-400 uppercase block">
                Giá Trị Trung Bình / Đơn
              </span>
              <span className="text-xl font-black text-slate-900 font-mono mt-1 block">
                {formatCurrency(revenueSummary.average_order_value || 0)}
              </span>
              <span className="text-[11px] text-slate-400 mt-1 block">AOV (Average Order Value)</span>
            </div>

            {/* Card 4: Đơn cao nhất / thấp nhất */}
            <div className="p-3.5 bg-white rounded-xl border border-slate-200 shadow-2xs">
              <span className="text-[10px] font-bold text-slate-400 uppercase block">
                Đơn Cao Nhất / Thấp Nhất
              </span>
              <span className="text-xs font-black text-purple-600 font-mono mt-1 block">
                Max: {formatCurrency(revenueSummary.highest_order_value || 0)}
              </span>
              <span className="text-[11px] text-slate-500 font-mono mt-0.5 block">
                Min: {formatCurrency(revenueSummary.lowest_order_value || 0)}
              </span>
            </div>

            {/* Card 5: Tiền cọc đã thu */}
            <div className="p-3.5 bg-white rounded-xl border border-slate-200 shadow-2xs">
              <span className="text-[10px] font-bold text-slate-400 uppercase block">
                Tiền Đặt Cọc Đã Thu
              </span>
              <span className="text-xl font-black text-amber-600 font-mono mt-1 block">
                {formatCurrency(revenueSummary.total_deposit || 0)}
              </span>
              <span className="text-[11px] text-amber-700 font-semibold mt-1 block">
                Thu trước lúc tiếp nhận
              </span>
            </div>
          </div>

          {/* Charts Row: Timeline & Brand Breakdown */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* Timeline Chart (2 cols) */}
            <div className="lg:col-span-2 p-4 bg-white rounded-xl border border-slate-200 shadow-2xs flex flex-col justify-between">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                    Biểu Đồ Doanh Thu Theo Thời Gian
                  </h3>
                  <p className="text-[11px] text-slate-500">Biến động dòng tiền theo các mốc tiếp nhận và hoàn tất</p>
                </div>

                {/* Metric toggle */}
                <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg">
                  <button
                    type="button"
                    onClick={() => setChartMetric('revenue')}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition-all ${
                      chartMetric === 'revenue'
                        ? 'bg-white text-blue-600 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Doanh Thu (VNĐ)
                  </button>
                  <button
                    type="button"
                    onClick={() => setChartMetric('orders')}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition-all ${
                      chartMetric === 'orders'
                        ? 'bg-white text-blue-600 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Số Lượng Đơn
                  </button>
                </div>
              </div>

              <div className="h-64 w-full">
                {chartData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                      <defs>
                        <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#2563eb" stopOpacity={0.25} />
                          <stop offset="95%" stopColor="#2563eb" stopOpacity={0.0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="2 2" vertical={false} stroke="#f1f5f9" />
                      <XAxis dataKey="period" tick={{ fontSize: 10, fill: '#64748b' }} tickLine={false} />
                      <YAxis
                        tick={{ fontSize: 10, fill: '#64748b' }}
                        tickLine={false}
                        tickFormatter={(v) =>
                          chartMetric === 'revenue' ? `${(v / 1000000).toFixed(1)}Tr` : `${v} đơn`
                        }
                      />
                      <Tooltip
                        formatter={(val) => [
                          chartMetric === 'revenue' ? formatCurrency(val) : `${val} đơn`,
                          chartMetric === 'revenue' ? 'Doanh thu' : 'Số đơn',
                        ]}
                      />
                      <Area
                        type="monotone"
                        dataKey={chartMetric === 'revenue' ? 'revenue' : 'order_count'}
                        stroke="#2563eb"
                        strokeWidth={2.5}
                        fill="url(#revGrad)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex items-center justify-center text-xs text-slate-400">
                    Không có dữ liệu trong khoảng thời gian này
                  </div>
                )}
              </div>
            </div>

            {/* Brand Breakdown Chart (1 col) */}
            <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-2xs flex flex-col justify-between">
              <div className="mb-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
                  <Smartphone className="h-4 w-4 text-blue-600" />
                  Doanh Thu Theo Thương Hiệu
                </h3>
                <p className="text-[11px] text-slate-500">Phân bổ doanh số theo hãng thiết bị sửa chữa</p>
              </div>

              <div className="h-48 w-full">
                {brandData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={brandData} layout="vertical" margin={{ top: 5, right: 15, left: 10, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="2 2" horizontal={false} stroke="#f1f5f9" />
                      <XAxis
                        type="number"
                        tick={{ fontSize: 9, fill: '#64748b' }}
                        tickFormatter={(v) => `${(v / 1000000).toFixed(1)}Tr`}
                      />
                      <YAxis
                        dataKey="brand"
                        type="category"
                        tick={{ fontSize: 10, fill: '#334155' }}
                        width={65}
                      />
                      <Tooltip formatter={(val) => [formatCurrency(val), 'Doanh thu']} />
                      <Bar dataKey="revenue" radius={[0, 4, 4, 0]}>
                        {brandData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={BRAND_COLORS[index % BRAND_COLORS.length]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex items-center justify-center text-xs text-slate-400">
                    Chưa có số liệu hãng
                  </div>
                )}
              </div>

              {/* Top Device Types pills */}
              <div className="pt-2 border-t border-slate-100">
                <span className="text-[10px] font-bold text-slate-400 uppercase block mb-1">
                  Cơ cấu loại thiết bị:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {deviceTypeData.map((d, i) => (
                    <span
                      key={i}
                      className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[10px] font-medium flex items-center gap-1"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                      {d.category}: <strong className="font-mono">{d.count} đơn</strong>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Detailed Revenue Orders Breakdown Table */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
            {/* Table Top Header */}
            <div className="p-3.5 border-b border-slate-200 bg-slate-50/70 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div>
                <h3 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                  <ClipboardList className="h-4 w-4 text-blue-600" />
                  Bảng Kê Chi Tiết Đơn Hàng Hoàn Tất
                  <span className="text-[10px] px-2 py-0.2 rounded-full bg-blue-100 text-blue-800 font-mono font-bold">
                    {filteredOrders.length} đơn
                  </span>
                </h3>
                <p className="text-[11px] text-slate-500">Danh sách các ca sửa chữa đã hoàn thành tạo nên doanh số trên</p>
              </div>

              {/* Search in orders */}
              <div className="relative w-full sm:w-64">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                <input
                  type="text"
                  placeholder="Tìm theo mã đơn, khách, thiết bị..."
                  value={orderSearch}
                  onChange={(e) => setOrderSearch(e.target.value)}
                  className="w-full pl-8 pr-2.5 py-1 bg-white border border-slate-200 rounded-lg text-xs placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 text-[11px] font-bold uppercase tracking-wider">
                  <tr>
                    <th className="py-2.5 px-3">Mã Đơn</th>
                    <th className="py-2.5 px-3">Khách Hàng</th>
                    <th className="py-2.5 px-3">Thiết Bị & Thương Hiệu</th>
                    <th className="py-2.5 px-3">Kỹ Thuật Viên</th>
                    <th className="py-2.5 px-3 text-center">Ngày Tiếp Nhận</th>
                    <th className="py-2.5 px-3 text-right">Tiền Cọc</th>
                    <th className="py-2.5 px-3 text-right">Tổng Doanh Thu</th>
                    <th className="py-2.5 px-3 text-center">Trạng Thái</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredOrders.length === 0 ? (
                    <tr>
                      <td colSpan="8" className="py-8 text-center text-slate-400 text-xs">
                        Không có đơn hàng hoàn thành nào phù hợp với bộ lọc
                      </td>
                    </tr>
                  ) : (
                    filteredOrders.map((ord) => (
                      <tr key={ord.id} className="hover:bg-slate-50/70 transition-colors">
                        {/* Mã đơn */}
                        <td className="py-2.5 px-3 font-mono font-bold text-blue-600">
                          #{ord.order_code || ord.id}
                        </td>

                        {/* Khách hàng */}
                        <td className="py-2.5 px-3">
                          <div className="font-bold text-slate-900 text-xs">
                            {ord.customer?.full_name || 'Khách vãng lai'}
                          </div>
                          {ord.customer?.phone && (
                            <div className="text-[11px] text-slate-400 font-mono">
                              {ord.customer.phone}
                            </div>
                          )}
                        </td>

                        {/* Thiết bị & Hãng */}
                        <td className="py-2.5 px-3">
                          <div className="font-medium text-slate-800 text-xs">
                            {ord.device?.model_name || ord.device?.device_name || 'Thiết bị'}
                          </div>
                          <div className="flex items-center gap-1.5 mt-0.5">
                            {ord.device?.brand?.brand_name && (
                              <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-100 text-slate-600 font-semibold">
                                {ord.device.brand.brand_name}
                              </span>
                            )}
                            {ord.device?.category?.category_name && (
                              <span className="text-[10px] text-slate-400">
                                • {ord.device.category.category_name}
                              </span>
                            )}
                          </div>
                        </td>

                        {/* Kỹ thuật viên */}
                        <td className="py-2.5 px-3 text-xs text-slate-700">
                          {ord.technician?.full_name ? (
                            <span className="font-semibold text-slate-800">
                              {ord.technician.full_name}
                            </span>
                          ) : (
                            <span className="text-slate-400 italic">Chưa gán</span>
                          )}
                        </td>

                        {/* Ngày tiếp nhận */}
                        <td className="py-2.5 px-3 text-center font-mono text-[11px] text-slate-600">
                          {new Date(ord.created_at).toLocaleDateString('vi-VN')}
                        </td>

                        {/* Tiền cọc */}
                        <td className="py-2.5 px-3 text-right font-mono text-slate-600 text-xs">
                          {formatCurrency(ord.deposit_amount || 0)}
                        </td>

                        {/* Tổng chi phí / Doanh thu */}
                        <td className="py-2.5 px-3 text-right font-mono font-bold text-emerald-600 text-xs">
                          {formatCurrency(ord.total_cost || 0)}
                        </td>

                        {/* Trạng thái */}
                        <td className="py-2.5 px-3 text-center">
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                            {ord.status?.status_name || 'Đã xong'}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* TAB 2: TECHNICIANS REPORT */}
      {/* ============================================================== */}
      {activeTab === 'technicians' && (
        <div className="space-y-4">
          {/* Top Leaderboard Podium Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {sortedTechs.slice(0, 3).map((tech, idx) => {
              const medalLabel = idx === 0 ? 'Top 1 Xuất Sắc' : idx === 1 ? 'Top 2 Tiêu Biểu' : 'Top 3 Năng Suất';
              const medalBg =
                idx === 0
                  ? 'bg-amber-50 border-amber-300 text-amber-900'
                  : idx === 1
                  ? 'bg-slate-50 border-slate-300 text-slate-900'
                  : 'bg-orange-50 border-orange-300 text-orange-900';
              const techName = tech.technician?.full_name || tech.full_name || 'KTV';
              const techRev = tech.total_revenue || tech.revenue || 0;

              return (
                <div
                  key={idx}
                  className={`p-4 rounded-xl border shadow-2xs flex items-center justify-between ${medalBg}`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl bg-white shadow-xs font-black text-base flex items-center justify-center text-blue-600 shrink-0">
                      {techName.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider flex items-center gap-1">
                        <Award className="w-3 h-3 text-amber-600" />
                        <span>{medalLabel}</span>
                      </span>
                      <h4 className="font-bold text-xs text-slate-900">{techName}</h4>
                      <span className="text-[11px] text-slate-500 font-mono">
                        Hoàn tất: <strong>{tech.completed || 0} ca</strong>
                      </span>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-[10px] font-semibold text-slate-500 block">Doanh số tạo ra:</span>
                    <span className="font-bold font-mono text-sm text-emerald-700">
                      {formatCurrency(techRev)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Technicians Full Table */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
            <div className="p-3 border-b border-slate-200 bg-slate-50">
              <h3 className="text-xs font-bold text-slate-800">
                Bảng Thống Kê Sản Lượng & Hiệu Suất Từng Kỹ Thuật Viên
              </h3>
            </div>
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 text-[11px] font-bold uppercase tracking-wider">
                <tr>
                  <th className="py-2.5 px-3">Kỹ Thuật Viên</th>
                  <th className="py-2.5 px-3 text-center">Tổng Đơn Nhận</th>
                  <th className="py-2.5 px-3 text-center">Đang Thực Hiện</th>
                  <th className="py-2.5 px-3 text-center">Đã Hoàn Thành</th>
                  <th className="py-2.5 px-3 text-center">Tỷ Lệ Hoàn Thành</th>
                  <th className="py-2.5 px-3 text-center">Đánh Giá Sao</th>
                  <th className="py-2.5 px-3 text-right">Doanh Thu Đóng Góp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {sortedTechs.map((row, i) => {
                  const tName = row.technician?.full_name || row.full_name || 'Kỹ thuật viên';
                  const tEmail = row.technician?.email || row.email || '—';
                  const assigned = row.total_assigned || 0;
                  const done = row.completed || 0;
                  const rate = assigned > 0 ? Math.round((done / assigned) * 100) : 100;
                  const rating = row.avg_rating || 5.0;

                  return (
                    <tr key={i} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-2.5 px-3">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 font-bold text-xs flex items-center justify-center border border-blue-200 shrink-0">
                            {tName.charAt(0) || 'K'}
                          </div>
                          <div>
                            <div className="font-bold text-xs text-slate-900">{tName}</div>
                            <div className="text-[11px] text-slate-400">{tEmail}</div>
                          </div>
                        </div>
                      </td>

                      <td className="py-2.5 px-3 text-center font-mono font-bold text-slate-700">
                        {assigned}
                      </td>

                      <td className="py-2.5 px-3 text-center">
                        <span className="font-mono font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded border border-blue-100">
                          {row.in_progress || 0}
                        </span>
                      </td>

                      <td className="py-2.5 px-3 text-center">
                        <span className="font-mono font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100">
                          {done}
                        </span>
                      </td>

                      <td className="py-2.5 px-3 text-center">
                        <span className="font-mono font-bold text-slate-800">{rate}%</span>
                      </td>

                      <td className="py-2.5 px-3 text-center">
                        <div className="inline-flex items-center gap-1">
                          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                          <span className="font-bold text-slate-800 font-mono text-xs">
                            {Number(rating).toFixed(1)}
                          </span>
                        </div>
                      </td>

                      <td className="py-2.5 px-3 text-right font-mono font-bold text-emerald-700 text-xs">
                        {formatCurrency(row.total_revenue || row.revenue || 0)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default DetailedReportsPage;
