import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck, ShieldAlert, Shield, Search, RefreshCw, Calendar, CheckCircle2,
  Clock, AlertTriangle, ArrowRight, Smartphone, Wrench, Download, Printer,
  FileCheck, ExternalLink, Sparkles, LayoutList, LayoutGrid, Eye, X, Copy,
  Check, ChevronLeft, ChevronRight, ChevronDown, ChevronUp, UserCheck
} from 'lucide-react';
import { ordersApi } from '../../api/orders.api';

export const CustomerWarrantyPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('all'); // all, active, expired
  const [viewMode, setViewMode] = useState('table'); // 'table' (default) or 'cards'
  const [selectedWarranty, setSelectedWarranty] = useState(null);
  const [expandedId, setExpandedId] = useState(null); // ID of currently expanded row
  const [copiedCode, setCopiedCode] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  // Fetch completed or delivered orders to extract warranty data
  const fetchCompletedOrders = async () => {
    try {
      setLoading(true);
      const res = await ordersApi.getOrders({ limit: 100 });
      const list = res?.data?.data?.orders || res?.data?.data || res?.data?.orders || res?.data || [];
      // completed or delivered orders (status_id: 6 = Sẵn sàng giao, 7 = Đã hoàn thành/giao)
      const completed = Array.isArray(list) ? list.filter(o => [6, 7].includes(o.status_id)) : [];
      setOrders(completed);
    } catch (err) {
      console.error('Lỗi khi tải danh sách bảo hành:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCompletedOrders();
  }, []);

  // Compute warranty cards & table records
  const warrantyList = useMemo(() => {
    return orders.map((order) => {
      // Base date: delivered_at or updated_at or created_at
      const rawDate = order.delivered_at || order.updated_at || order.created_at || order.createdAt || order.updatedAt;
      const parsed = rawDate ? new Date(rawDate) : new Date();
      const baseDate = isNaN(parsed.getTime()) ? new Date() : parsed;

      // Warranty duration in days (default: 90 days)
      const durationDays = 90;
      const expireDate = new Date(baseDate.getTime() + durationDays * 24 * 60 * 60 * 1000);
      const now = new Date();
      const diffTime = expireDate - now;
      const remainingDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      const isExpired = remainingDays <= 0;

      // Extract parts replaced or services applied
      const parts = order.orderSpareParts?.map(p => p.sparePart?.part_name).filter(Boolean) || [];
      const services = order.orderServices?.map(s => s.service?.service_name).filter(Boolean) || [];

      return {
        orderId: order.id,
        orderCode: order.order_code || `RP-${order.id}`,
        warrantyCode: `WTY-${order.order_code ? order.order_code.replace('RP-', '') : order.id}-${expireDate.getFullYear()}`,
        deviceModel: order.device?.model_name || order.device_model || 'Thiết bị công nghệ',
        brandName: order.device?.brand?.brand_name || order.brand?.brand_name || '',
        serialNumber: order.device?.serial_number || 'N/A',
        imei: order.device?.imei || '',
        startDate: baseDate,
        expireDate: expireDate,
        durationDays,
        remainingDays: isExpired ? 0 : remainingDays,
        isExpired,
        coveredItems: [...parts, ...services].length > 0 ? [...parts, ...services] : ['Toàn bộ linh kiện và công thợ sửa chữa'],
        technician: order.technician?.full_name || 'Kỹ thuật viên FixMate',
        customerName: order.customer?.full_name || order.customer_name || 'Quý khách hàng',
        customerPhone: order.customer?.phone || order.phone || '',
      };
    });
  }, [orders]);

  // Filter list
  const filteredList = useMemo(() => {
    return warrantyList.filter((item) => {
      // Status filter
      if (filterType === 'active' && item.isExpired) return false;
      if (filterType === 'expired' && !item.isExpired) return false;

      // Search
      if (search.trim()) {
        const q = search.toLowerCase().trim();
        const modelMatch = item.deviceModel.toLowerCase().includes(q);
        const brandMatch = item.brandName.toLowerCase().includes(q);
        const codeMatch = item.orderCode.toLowerCase().includes(q);
        const wtyMatch = item.warrantyCode.toLowerCase().includes(q);
        const serialMatch = item.serialNumber.toLowerCase().includes(q);
        const imeiMatch = item.imei.toLowerCase().includes(q);
        const techMatch = item.technician.toLowerCase().includes(q);
        const partsMatch = item.coveredItems.some(part => part.toLowerCase().includes(q));
        if (!modelMatch && !brandMatch && !codeMatch && !wtyMatch && !serialMatch && !imeiMatch && !techMatch && !partsMatch) {
          return false;
        }
      }

      return true;
    });
  }, [warrantyList, filterType, search]);

  // Reset pagination when search or filter changes
  useEffect(() => {
    setCurrentPage(1);
    setExpandedId(null);
  }, [search, filterType]);

  const activeCount = warrantyList.filter(c => !c.isExpired).length;
  const expiredCount = warrantyList.filter(c => c.isExpired).length;

  // Pagination calculation
  const totalPages = Math.ceil(filteredList.length / pageSize) || 1;
  const paginatedList = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredList.slice(start, start + pageSize);
  }, [filteredList, currentPage, pageSize]);

  // Copy code handler
  const handleCopyCode = (code, e) => {
    e.stopPropagation();
    navigator.clipboard?.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 1800);
  };

  // Toggle row expansion
  const toggleExpand = (id) => {
    setExpandedId(prev => (prev === id ? null : id));
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 sm:p-6 rounded-2xl border border-slate-200/80 shadow-sm">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">Sổ Bảo Hành Điện Tử</h1>
            <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
              {activeCount} Đang bảo hành
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Tra cứu thời hạn bảo hành linh kiện, số ngày còn lại và kích hoạt yêu cầu bảo hành nhanh chóng
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={fetchCompletedOrders}
            className="p-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 transition-colors"
            title="Làm mới dữ liệu"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <Link
            to="/customer/booking"
            className="flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs sm:text-sm font-semibold shadow-sm shadow-emerald-200 transition-colors"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>+ Đặt Lịch Bảo Hành</span>
          </Link>
        </div>
      </div>

      {/* KPI Stats Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs flex items-center gap-4 hover:border-emerald-200 hover:shadow-sm transition-all group">
          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center group-hover:scale-105 transition-transform">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Đang còn bảo hành</span>
            <div className="text-2xl font-black text-emerald-600 font-mono mt-0.5">
              {activeCount} <span className="text-xs font-sans font-medium text-slate-500">thiết bị</span>
            </div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs flex items-center gap-4 hover:border-slate-300 hover:shadow-sm transition-all group">
          <div className="w-12 h-12 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center group-hover:scale-105 transition-transform">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Hết hạn bảo hành</span>
            <div className="text-2xl font-black text-slate-700 font-mono mt-0.5">
              {expiredCount} <span className="text-xs font-sans font-medium text-slate-500">thiết bị</span>
            </div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs flex items-center gap-4 hover:border-indigo-200 hover:shadow-sm transition-all group">
          <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center group-hover:scale-105 transition-transform">
            <Sparkles className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Cam kết tiêu chuẩn</span>
            <div className="text-base font-bold text-indigo-700 mt-0.5">1 Đổi 1 trong 30 ngày</div>
          </div>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3">
        {/* Filter tabs */}
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-100 w-full sm:w-auto">
          {[
            { id: 'all', label: `Tất cả (${warrantyList.length})` },
            { id: 'active', label: `Còn hạn (${activeCount})` },
            { id: 'expired', label: `Hết hạn (${expiredCount})` },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilterType(tab.id)}
              className={`flex-1 sm:flex-initial px-3.5 py-1.5 text-xs font-bold rounded-lg transition-all ${
                filterType === tab.id
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search & View Mode Switcher */}
        <div className="flex items-center gap-2.5 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm theo model, mã thẻ, số serial..."
              className="w-full pl-9 pr-8 py-2 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* View mode toggle */}
          <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200/60 shrink-0">
            <button
              onClick={() => setViewMode('table')}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                viewMode === 'table'
                  ? 'bg-white text-emerald-700 shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
              title="Chế độ xem dạng bảng gọn"
            >
              <LayoutList className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Dạng Bảng Gọn</span>
            </button>
            <button
              onClick={() => setViewMode('cards')}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                viewMode === 'cards'
                  ? 'bg-white text-emerald-700 shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
              title="Chế độ xem dạng thẻ"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Dạng Thẻ</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content: Compact Expandable Table or Cards */}
      {loading ? (
        <div className="p-16 text-center bg-white rounded-2xl border border-slate-200 shadow-sm">
          <RefreshCw className="w-8 h-8 text-emerald-600 animate-spin mx-auto mb-3" />
          <p className="text-slate-600 font-medium">Đang kiểm tra sổ thẻ bảo hành điện tử...</p>
        </div>
      ) : filteredList.length === 0 ? (
        <div className="p-16 text-center bg-white rounded-2xl border border-slate-200 shadow-sm">
          <Shield className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-800">Không tìm thấy thẻ bảo hành phù hợp</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1 mb-4">
            {search
              ? 'Không có kết quả nào khớp với từ khóa tìm kiếm của bạn. Hãy thử từ khóa khác.'
              : 'Thẻ bảo hành sẽ tự động được cấp ngay khi đơn sửa chữa của bạn hoàn tất và bàn giao.'}
          </p>
          <div className="flex items-center justify-center gap-3">
            {search && (
              <button
                onClick={() => setSearch('')}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition-colors"
              >
                Xóa bộ lọc tìm kiếm
              </button>
            )}
            <Link
              to="/customer/orders"
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-colors"
            >
              Xem danh sách đơn hàng <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      ) : viewMode === 'table' ? (
        /* ========================================================
           COMPACT ACCORDION TABLE (GỌN GÀNG, KHÔNG SCROLL NGANG)
           ======================================================== */
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
          <div className="w-full">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/90 border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  <th className="py-3 px-4 w-12 text-center">#</th>
                  <th className="py-3 px-4 w-[32%]">Thiết Bị</th>
                  <th className="py-3 px-4 w-[24%]">Mã Thẻ BH & Đơn</th>
                  <th className="py-3 px-4 w-[22%]">Hạn Bảo Hành</th>
                  <th className="py-3 px-4 w-[22%] text-right">Trạng Thái & Chi Tiết</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {paginatedList.map((item, index) => {
                  const percentRemaining = Math.max(0, Math.min(100, (item.remainingDays / item.durationDays) * 100));
                  const isExpiringSoon = !item.isExpired && item.remainingDays <= 15;
                  const itemIndex = (currentPage - 1) * pageSize + index + 1;
                  const isExpanded = expandedId === item.orderId;

                  return (
                    <React.Fragment key={item.orderId}>
                      {/* Compact Master Row */}
                      <tr
                        onClick={() => toggleExpand(item.orderId)}
                        className={`cursor-pointer transition-colors group select-none ${
                          isExpanded
                            ? 'bg-emerald-50/40 border-b border-emerald-100'
                            : 'hover:bg-slate-50/80'
                        }`}
                      >
                        {/* Index */}
                        <td className="py-3.5 px-4 text-center align-middle font-mono text-slate-400 font-semibold text-xs">
                          {itemIndex}
                        </td>

                        {/* Device Info */}
                        <td className="py-3.5 px-4 align-middle">
                          <div className="flex items-center gap-3">
                            <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                              isExpanded
                                ? 'bg-emerald-600 text-white'
                                : 'bg-slate-100 text-slate-600 group-hover:bg-emerald-50 group-hover:text-emerald-700'
                            }`}>
                              <Smartphone className="w-4 h-4" />
                            </div>
                            <div className="min-w-0">
                              <span className="font-bold text-slate-900 block text-xs sm:text-sm truncate">
                                {item.deviceModel}
                              </span>
                              <span className="text-[11px] text-slate-400 font-mono block mt-0.5 truncate">
                                SN: <span className="text-slate-600 font-medium">{item.serialNumber}</span>
                              </span>
                            </div>
                          </div>
                        </td>

                        {/* Warranty Code & Order Code */}
                        <td className="py-3.5 px-4 align-middle">
                          <div className="flex flex-col items-start gap-1">
                            <span className="font-mono font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200/70 inline-flex items-center gap-1.5 whitespace-nowrap text-xs">
                              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                              {item.warrantyCode}
                            </span>
                            <span className="text-[11px] font-mono text-slate-500 whitespace-nowrap">
                              Đơn: <span className="font-semibold text-indigo-600">#{item.orderCode}</span>
                            </span>
                          </div>
                        </td>

                        {/* Expiry Date */}
                        <td className="py-3.5 px-4 align-middle">
                          <div className="whitespace-nowrap">
                            <span className="font-bold text-slate-800 block text-xs">
                              Đến {item.expireDate.toLocaleDateString('vi-VN')}
                            </span>
                            <span className="text-[11px] text-slate-400 block mt-0.5">
                              Gói chuẩn {item.durationDays} ngày
                            </span>
                          </div>
                        </td>

                        {/* Status Badge & Expand Toggle */}
                        <td className="py-3.5 px-4 align-middle text-right">
                          <div className="flex items-center justify-end gap-2.5">
                            {item.isExpired ? (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-slate-100 text-slate-600 border border-slate-200 whitespace-nowrap">
                                <Clock className="w-3 h-3 text-slate-400" />
                                Hết hạn
                              </span>
                            ) : isExpiringSoon ? (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-50 text-amber-700 border border-amber-200 whitespace-nowrap">
                                <AlertTriangle className="w-3 h-3 text-amber-500" />
                                Còn {item.remainingDays} ngày
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 whitespace-nowrap">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                                Còn {item.remainingDays} ngày
                              </span>
                            )}

                            {/* Chevron expand trigger */}
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleExpand(item.orderId);
                              }}
                              className={`p-1.5 rounded-lg border transition-all flex items-center justify-center shrink-0 ${
                                isExpanded
                                  ? 'bg-emerald-600 text-white border-emerald-600'
                                  : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-100 hover:text-slate-800'
                              }`}
                              title={isExpanded ? 'Thu gọn chi tiết' : 'Bấm để xem đầy đủ chi tiết'}
                            >
                              {isExpanded ? (
                                <ChevronUp className="w-4 h-4" />
                              ) : (
                                <ChevronDown className="w-4 h-4" />
                              )}
                            </button>
                          </div>
                        </td>
                      </tr>

                      {/* ====================================================
                          EXPANDED DETAIL PANEL (ẤN VÀO MỚI HIỆN RA ĐỦ)
                          ==================================================== */}
                      {isExpanded && (
                        <tr className="bg-slate-50/90 border-b border-slate-200">
                          <td colSpan={5} className="p-4 sm:p-5">
                            <div className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 shadow-xs space-y-4 animate-fade-in">
                              {/* Top row: Specifications & Progress */}
                              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pb-4 border-b border-slate-100 text-xs">
                                {/* Device details */}
                                <div className="space-y-1.5">
                                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                                    Chi tiết thiết bị & Đơn hàng
                                  </span>
                                  <p className="text-sm font-bold text-slate-900">{item.deviceModel}</p>
                                  <p className="font-mono text-slate-600">
                                    Số Serial: <span className="font-semibold text-slate-800">{item.serialNumber}</span>
                                  </p>
                                  {item.imei && (
                                    <p className="font-mono text-slate-600">
                                      IMEI: <span className="font-semibold text-slate-800">{item.imei}</span>
                                    </p>
                                  )}
                                  <p className="text-slate-500 font-mono">
                                    Mã đơn: <Link to={`/customer/orders?keyword=${item.orderCode}`} className="font-bold text-indigo-600 hover:underline">#{item.orderCode}</Link>
                                  </p>
                                </div>

                                {/* Warranty period & countdown */}
                                <div className="space-y-1.5">
                                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                                    Thời hạn & Tiến trình bảo hành
                                  </span>
                                  <div className="flex items-center justify-between text-slate-700">
                                    <span>Bắt đầu:</span>
                                    <span className="font-semibold text-slate-900">{item.startDate.toLocaleDateString('vi-VN')}</span>
                                  </div>
                                  <div className="flex items-center justify-between text-slate-700">
                                    <span>Hết hạn:</span>
                                    <span className="font-bold text-slate-900">{item.expireDate.toLocaleDateString('vi-VN')}</span>
                                  </div>
                                  <div className="flex items-center justify-between text-slate-700">
                                    <span>Thời gian còn lại:</span>
                                    <span className={`font-bold ${item.isExpired ? 'text-slate-500' : 'text-emerald-700'}`}>
                                      {item.isExpired ? 'Đã hết hạn' : `Còn ${item.remainingDays} / ${item.durationDays} ngày`}
                                    </span>
                                  </div>
                                  {/* Progress bar */}
                                  <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden mt-1">
                                    <div
                                      className={`h-full rounded-full transition-all duration-300 ${
                                        item.isExpired
                                          ? 'bg-slate-300'
                                          : isExpiringSoon
                                          ? 'bg-amber-500'
                                          : 'bg-emerald-500'
                                      }`}
                                      style={{ width: `${percentRemaining}%` }}
                                    ></div>
                                  </div>
                                </div>

                                {/* Technician & Service Team */}
                                <div className="space-y-1.5">
                                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                                    Phụ trách kỹ thuật & Cam kết
                                  </span>
                                  <div className="flex items-center gap-2 mt-1">
                                    <div className="w-8 h-8 rounded-full bg-indigo-50 text-indigo-700 flex items-center justify-center font-bold text-xs">
                                      {item.technician?.charAt(0) || 'K'}
                                    </div>
                                    <div>
                                      <p className="font-bold text-slate-800">{item.technician}</p>
                                      <p className="text-[11px] text-slate-500">Chuyên viên kỹ thuật FixMate</p>
                                    </div>
                                  </div>
                                  <div className="p-2 rounded-xl bg-indigo-50/50 border border-indigo-100 text-[11px] text-indigo-900 mt-2">
                                    ✨ <strong>Cam kết vàng:</strong> 1 Đổi 1 linh kiện trong 30 ngày nếu phát sinh lỗi kỹ thuật.
                                  </div>
                                </div>
                              </div>

                              {/* Covered Items Section */}
                              <div>
                                <span className="text-[11px] font-bold text-slate-700 uppercase tracking-wider block mb-2">
                                  Phạm vi linh kiện & Dịch vụ được bảo hành:
                                </span>
                                <div className="flex flex-wrap gap-2">
                                  {item.coveredItems.map((cov, idx) => (
                                    <span
                                      key={idx}
                                      className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 text-emerald-900 rounded-xl text-xs font-semibold border border-emerald-200/70"
                                    >
                                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                                      {cov}
                                    </span>
                                  ))}
                                </div>
                              </div>

                              {/* Bottom Action Bar */}
                              <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                                <div className="flex items-center gap-2">
                                  <button
                                    type="button"
                                    onClick={(e) => handleCopyCode(item.warrantyCode, e)}
                                    className="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-medium inline-flex items-center gap-1.5 transition-colors"
                                  >
                                    {copiedCode === item.warrantyCode ? (
                                      <>
                                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                                        <span className="text-emerald-700 font-semibold">Đã chép mã</span>
                                      </>
                                    ) : (
                                      <>
                                        <Copy className="w-3.5 h-3.5 text-slate-400" />
                                        <span>Sao chép mã thẻ</span>
                                      </>
                                    )}
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() => setSelectedWarranty(item)}
                                    className="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-medium inline-flex items-center gap-1.5 transition-colors"
                                  >
                                    <Eye className="w-3.5 h-3.5 text-slate-400" />
                                    <span>Xem giấy chứng nhận (QR)</span>
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() => {
                                      setSelectedWarranty(item);
                                      setTimeout(() => window.print(), 300);
                                    }}
                                    className="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-medium inline-flex items-center gap-1.5 transition-colors"
                                  >
                                    <Printer className="w-3.5 h-3.5 text-slate-400" />
                                    <span>In thẻ</span>
                                  </button>
                                </div>

                                <div className="flex items-center gap-2">
                                  {!item.isExpired ? (
                                    <Link
                                      to={`/customer/booking?model=${encodeURIComponent(item.deviceModel)}&note=${encodeURIComponent(`Yêu cầu bảo hành lại đơn ${item.orderCode} (Mã thẻ: ${item.warrantyCode})`)}`}
                                      className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold inline-flex items-center gap-1.5 shadow-sm transition-colors"
                                    >
                                      <Wrench className="w-3.5 h-3.5" />
                                      <span>Gửi Yêu Cầu Bảo Hành Ngay</span>
                                    </Link>
                                  ) : (
                                    <Link
                                      to={`/customer/booking?model=${encodeURIComponent(item.deviceModel)}`}
                                      className="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
                                    >
                                      <Wrench className="w-3.5 h-3.5" />
                                      <span>Đặt Lịch Bảo Trì / Sửa Chữa</span>
                                    </Link>
                                  )}
                                </div>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Table Footer / Pagination */}
          <div className="p-4 bg-slate-50/70 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
            <div>
              Hiển thị <span className="font-semibold text-slate-800">{(currentPage - 1) * pageSize + 1}</span> -{' '}
              <span className="font-semibold text-slate-800">
                {Math.min(currentPage * pageSize, filteredList.length)}
              </span>{' '}
              trong tổng số <span className="font-semibold text-slate-800">{filteredList.length}</span> thẻ bảo hành
            </div>

            {totalPages > 1 && (
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  title="Trang trước"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                  <button
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    className={`w-7 h-7 rounded-lg text-xs font-bold transition-all ${
                      currentPage === page
                        ? 'bg-emerald-600 text-white shadow-xs'
                        : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {page}
                  </button>
                ))}
                <button
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  title="Trang sau"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* ========================================================
           CARDS VIEW FORMAT (DẠNG THẺ)
           ======================================================== */
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {paginatedList.map((card) => {
            const percentRemaining = Math.max(0, Math.min(100, (card.remainingDays / card.durationDays) * 100));

            return (
              <div
                key={card.orderId}
                className="relative bg-white rounded-3xl border border-slate-200/90 shadow-sm hover:shadow-md transition-all overflow-hidden flex flex-col justify-between"
              >
                {/* Header ribbon */}
                <div
                  style={{
                    background: card.isExpired
                      ? 'linear-gradient(135deg, #475569 0%, #334155 100%)'
                      : 'linear-gradient(135deg, #059669 0%, #0d9488 60%, #047857 100%)',
                  }}
                  className="px-6 py-4 flex items-center justify-between text-white"
                >
                  <div className="flex items-center gap-2.5">
                    <ShieldCheck className="w-5 h-5 text-emerald-200" />
                    <div>
                      <span className="text-[10px] tracking-wider uppercase opacity-80 block font-semibold">
                        THẺ BẢO HÀNH ĐIỆN TỬ
                      </span>
                      <span className="font-mono font-extrabold text-sm tracking-wide">
                        {card.warrantyCode}
                      </span>
                    </div>
                  </div>

                  <span
                    className={`px-3 py-1 rounded-full text-xs font-bold ${
                      card.isExpired
                        ? 'bg-white/20 text-slate-200'
                        : 'bg-white text-emerald-800 shadow-xs'
                    }`}
                  >
                    {card.isExpired ? 'Hết hạn bảo hành' : `Còn ${card.remainingDays} ngày`}
                  </span>
                </div>

                {/* Card Content */}
                <div className="p-6 space-y-4">
                  {/* Device Info */}
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-bold text-slate-900 text-base">{card.deviceModel}</h3>
                      <p className="text-xs text-slate-500 font-mono mt-0.5">
                        Số Serial: <span className="font-semibold text-slate-700">{card.serialNumber}</span>
                        {card.imei && ` • IMEI: ${card.imei}`}
                      </p>
                    </div>

                    <span className="font-mono text-xs font-semibold text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-lg border border-indigo-100">
                      Đơn: {card.orderCode}
                    </span>
                  </div>

                  {/* Warranty Progress Bar */}
                  <div>
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="text-slate-500 flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        Bắt đầu: {card.startDate.toLocaleDateString('vi-VN')}
                      </span>
                      <span className="font-bold text-slate-700">
                        Hết hạn: {card.expireDate.toLocaleDateString('vi-VN')}
                      </span>
                    </div>
                    <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          card.isExpired
                            ? 'bg-slate-300'
                            : percentRemaining < 20
                            ? 'bg-rose-500'
                            : percentRemaining < 50
                            ? 'bg-amber-500'
                            : 'bg-emerald-500'
                        }`}
                        style={{ width: `${percentRemaining}%` }}
                      ></div>
                    </div>
                  </div>

                  {/* Covered Items */}
                  <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-100 text-xs">
                    <span className="font-bold text-slate-700 block mb-1.5">Phạm vi bảo hành bao gồm:</span>
                    <div className="flex flex-wrap gap-1.5">
                      {card.coveredItems.map((item, idx) => (
                        <span
                          key={idx}
                          className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-600 font-medium"
                        >
                          ✓ {item}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Card Footer Actions */}
                <div className="px-6 py-3.5 bg-slate-50/70 border-t border-slate-100 flex items-center justify-between gap-3">
                  <span className="text-[11px] text-slate-500">
                    Phụ trách: <span className="font-medium text-slate-700">{card.technician}</span>
                  </span>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedWarranty(card)}
                      className="px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-200/60 transition-colors flex items-center gap-1"
                      title="Xem chi tiết thẻ bảo hành điện tử này"
                    >
                      <Eye className="w-3.5 h-3.5 text-slate-500" />
                      <span>Xem thẻ</span>
                    </button>

                    <Link
                      to={`/customer/orders?keyword=${card.orderCode}`}
                      className="px-3 py-1.5 text-xs font-semibold text-slate-600 hover:text-indigo-600 rounded-lg hover:bg-slate-100 transition-colors"
                    >
                      Hồ sơ sửa
                    </Link>

                    {!card.isExpired ? (
                      <Link
                        to={`/customer/booking?model=${encodeURIComponent(card.deviceModel)}&note=${encodeURIComponent(`Yêu cầu bảo hành lại đơn ${card.orderCode} (Mã thẻ: ${card.warrantyCode})`)}`}
                        className="flex items-center gap-1 px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-xs transition-colors"
                      >
                        <Wrench className="w-3 h-3" />
                        Yêu cầu bảo hành
                      </Link>
                    ) : (
                      <Link
                        to={`/customer/booking?model=${encodeURIComponent(card.deviceModel)}`}
                        className="flex items-center gap-1 px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-xs transition-colors"
                      >
                        Bảo trì định kỳ
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Warranty Policy Highlights */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm space-y-4">
        <div className="flex items-center gap-2.5">
          <ShieldCheck className="w-5 h-5 text-emerald-600" />
          <h2 className="text-base font-bold text-slate-900">Cam Kết Chất Lượng & Chính Sách Bảo Hành</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div className="p-4 rounded-2xl bg-emerald-50/60 border border-emerald-100">
            <h4 className="font-bold text-emerald-900 text-sm mb-1">1. Linh Kiện Chính Hãng</h4>
            <p className="text-emerald-800 leading-relaxed">
              100% linh kiện thay thế là hàng chính hãng có tem kiểm định, rõ nguồn gốc xuất xứ và thông số kỹ thuật chuẩn.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-indigo-50/60 border border-indigo-100">
            <h4 className="font-bold text-indigo-900 text-sm mb-1">2. 1 Đổi 1 Trong 30 Ngày</h4>
            <p className="text-indigo-800 leading-relaxed">
              Nếu linh kiện phát sinh lỗi kỹ thuật do nhà sản xuất trong vòng 30 ngày, quý khách được thay mới miễn phí 100%.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-teal-50/60 border border-teal-100">
            <h4 className="font-bold text-teal-900 text-sm mb-1">3. Xử Lý Trong 24 Giờ</h4>
            <p className="text-teal-800 leading-relaxed">
              Các thiết bị bảo hành được ưu tiên đưa vào line kỹ thuật cấp tốc, cam kết kiểm tra và xử lý xong trong 24 giờ.
            </p>
          </div>
        </div>
      </div>

      {/* ========================================================
          DIGITAL WARRANTY CERTIFICATE MODAL
          ======================================================== */}
      {selectedWarranty && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto animate-fade-in">
          <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden my-8">
            {/* Certificate Header Banner */}
            <div
              style={{
                background: selectedWarranty.isExpired
                  ? 'linear-gradient(135deg, #334155 0%, #1e293b 100%)'
                  : 'linear-gradient(135deg, #065f46 0%, #059669 50%, #0d9488 100%)',
              }}
              className="p-6 text-white relative overflow-hidden"
            >
              {/* Background watermark badge */}
              <ShieldCheck className="absolute -right-6 -bottom-8 w-44 h-44 text-white/10 pointer-events-none" />

              <div className="flex items-start justify-between relative z-10">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-white/20 text-white text-[11px] font-bold uppercase tracking-wider backdrop-blur-xs">
                      FixMate Official Certificate
                    </span>
                    <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${selectedWarranty.isExpired ? 'bg-rose-500/80 text-white' : 'bg-emerald-400 text-emerald-950'}`}>
                      {selectedWarranty.isExpired ? 'Đã hết hạn' : `Còn ${selectedWarranty.remainingDays} ngày`}
                    </span>
                  </div>
                  <h3 className="text-xl font-black mt-2 tracking-tight">
                    GIẤY CHỨNG NHẬN BẢO HÀNH ĐIỆN TỬ
                  </h3>
                  <p className="text-xs text-white/80 mt-0.5 font-mono">
                    Mã xác thực: <span className="font-bold text-white">{selectedWarranty.warrantyCode}</span>
                  </p>
                </div>

                <button
                  onClick={() => setSelectedWarranty(null)}
                  className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
                  title="Đóng cửa sổ"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Certificate Body */}
            <div className="p-6 space-y-6">
              {/* Device and Customer Info Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-200/80 text-xs">
                <div>
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                    Thông tin thiết bị
                  </span>
                  <div className="space-y-1 font-medium text-slate-700">
                    <p className="font-bold text-sm text-slate-900">{selectedWarranty.deviceModel}</p>
                    <p className="font-mono text-slate-600">Số Serial: <span className="font-semibold text-slate-900">{selectedWarranty.serialNumber}</span></p>
                    {selectedWarranty.imei && <p className="font-mono text-slate-600">IMEI: {selectedWarranty.imei}</p>}
                    <p className="font-mono text-indigo-600">Mã đơn sửa: #{selectedWarranty.orderCode}</p>
                  </div>
                </div>

                <div>
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                    Thời hạn bảo hành
                  </span>
                  <div className="space-y-1 font-medium text-slate-700">
                    <p className="flex items-center justify-between">
                      <span className="text-slate-500">Ngày bắt đầu:</span>
                      <span className="font-bold text-slate-800">{selectedWarranty.startDate.toLocaleDateString('vi-VN')}</span>
                    </p>
                    <p className="flex items-center justify-between">
                      <span className="text-slate-500">Ngày hết hạn:</span>
                      <span className="font-bold text-slate-800">{selectedWarranty.expireDate.toLocaleDateString('vi-VN')}</span>
                    </p>
                    <p className="flex items-center justify-between">
                      <span className="text-slate-500">Thời lượng chuẩn:</span>
                      <span className="font-bold text-emerald-600">{selectedWarranty.durationDays} ngày</span>
                    </p>
                    <p className="flex items-center justify-between">
                      <span className="text-slate-500">Kỹ thuật viên:</span>
                      <span className="font-semibold text-slate-800">{selectedWarranty.technician}</span>
                    </p>
                  </div>
                </div>
              </div>

              {/* Covered Parts & Services */}
              <div>
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  Hạng mục được bảo hành theo tiêu chuẩn
                </h4>
                <div className="p-3.5 rounded-2xl bg-emerald-50/50 border border-emerald-100 flex flex-wrap gap-2">
                  {selectedWarranty.coveredItems.map((item, idx) => (
                    <span
                      key={idx}
                      className="px-2.5 py-1 rounded-lg bg-white border border-emerald-200 text-emerald-900 font-semibold text-xs shadow-2xs"
                    >
                      ✓ {item}
                    </span>
                  ))}
                </div>
              </div>

              {/* Policy & QR simulation */}
              <div className="flex flex-col sm:flex-row items-center gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-200/80">
                <div className="w-20 h-20 bg-white rounded-xl border border-slate-200 flex flex-col items-center justify-center p-1.5 shrink-0 shadow-2xs">
                  {/* SVG QR Code Simulation */}
                  <svg className="w-14 h-14 text-slate-800" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M2 2h8v8H2V2zm2 2v4h4V4H4zm10-2h8v8h-8V2zm2 2v4h4V4h-4zM2 14h8v8H2v-8zm2 2v4h4v-4H4zm14 2h2v4h-2v-4zm-4-2h4v2h-4v-2zm2 4h4v2h-4v-2zm-2-4h2v2h-2v-2zm4-6h2v2h-2v-2zM6 6h2v2H6V6zm12 0h2v2h-2V6zM6 18h2v2H6v-2z" />
                  </svg>
                  <span className="text-[8px] font-mono text-slate-400 mt-0.5">QUÉT XÁC THỰC</span>
                </div>
                <div className="text-xs text-slate-600 space-y-1">
                  <p className="font-bold text-slate-800">Chính sách bảo hành FixMate:</p>
                  <p className="text-[11px] leading-relaxed text-slate-500">
                    Bảo hành 1 đổi 1 miễn phí đối với linh kiện lỗi sản xuất. Quý khách chỉ cần đọc số điện thoại hoặc xuất trình mã thẻ này tại bất kỳ chi nhánh nào thuộc hệ thống để được hỗ trợ nhanh nhất.
                  </p>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3">
              <span className="text-xs text-slate-400 font-mono">
                FixMate Service Guarantee • Hotline: 1900 6868
              </span>

              <div className="flex items-center gap-2.5 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="flex-1 sm:flex-initial px-4 py-2 bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-1.5 shadow-2xs"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>In Phiếu Bảo Hành</span>
                </button>

                {!selectedWarranty.isExpired ? (
                  <Link
                    to={`/customer/booking?model=${encodeURIComponent(selectedWarranty.deviceModel)}&note=${encodeURIComponent(`Yêu cầu bảo hành lại đơn ${selectedWarranty.orderCode} (Mã thẻ: ${selectedWarranty.warrantyCode})`)}`}
                    className="flex-1 sm:flex-initial px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-1.5 shadow-xs"
                  >
                    <Wrench className="w-3.5 h-3.5" />
                    <span>Gửi Yêu Cầu Bảo Hành</span>
                  </Link>
                ) : (
                  <button
                    onClick={() => setSelectedWarranty(null)}
                    className="flex-1 sm:flex-initial px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-xl text-xs font-bold transition-colors"
                  >
                    Đóng
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomerWarrantyPage;
