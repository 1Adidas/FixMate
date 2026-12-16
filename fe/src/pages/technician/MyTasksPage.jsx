import React, { useState, useEffect } from 'react';
import {
  Wrench,
  Clock,
  CheckCircle2,
  Smartphone,
  Search,
  RefreshCw,
  Camera,
  FileText,
  Filter,
  Layers,
  Calendar,
  DollarSign,
  AlertCircle,
  Eye,
  ArrowRight,
  RotateCcw,
  SlidersHorizontal,
  Printer,
  Zap,
} from 'lucide-react';
import PrintOrderVoucherModal from '../../components/orders/PrintOrderVoucherModal';
import StatusBadge from '../../components/common/StatusBadge';
import { ordersApi } from '../../api/orders.api';
import { formatCurrency, formatDateTime, formatDeviceDisplayName } from '../../utils/formatters';
import TaskProcessModal from '../../components/tech/TaskProcessModal';
import OrderDetailModal from '../../components/orders/OrderDetailModal';
import OrderAttachmentsManager from '../../components/common/OrderAttachmentsManager';
import Modal from '../../components/common/Modal';
import toast from 'react-hot-toast';

export const MyTasksPage = () => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  // Bộ lọc Trạng thái (Tabs)
  const [filterTab, setFilterTab] = useState('all');

  // Tìm kiếm & Bộ lọc nâng cao
  const [search, setSearch] = useState('');
  const [selectedBrand, setSelectedBrand] = useState('ALL');
  const [showAdvancedFilter, setShowAdvancedFilter] = useState(false);
  const [dateFilter, setDateFilter] = useState('');

  // Modals
  const [selectedTask, setSelectedTask] = useState(null);
  const [isProcessOpen, setIsProcessOpen] = useState(false);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [attachmentTask, setAttachmentTask] = useState(null);
  const [printTask, setPrintTask] = useState(null);

  useEffect(() => {
    loadTasks();
  }, []);

  const loadTasks = async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const res = await ordersApi.getMyTasks();
      const list = res?.data?.data || res?.data || [];
      setTasks(list);
      setSelectedTask((prev) => {
        if (!prev) return null;
        const found = list.find((t) => t.id === prev.id);
        return found || prev;
      });
    } catch (err) {
      if (!silent) toast.error('Không thể tải danh sách công việc');
    } finally {
      if (!silent) setLoading(false);
    }
  };

  const handleQuickReceive = async (task, e) => {
    e.stopPropagation();
    try {
      await ordersApi.receiveDevice(task.id, 'KTV đã nhận máy tại bàn làm việc.');
      toast.success(`Đã tiếp nhận đơn #${task.order_code || task.id} vào sửa chữa!`);
      loadTasks();
    } catch (err) {
      toast.error(err.message || 'Lỗi tiếp nhận');
    }
  };

  // Danh sách hãng xuất hiện trong đơn
  const brandsList = ['ALL', ...new Set(tasks.map(t => t.CustomerDevice?.brand || t.device?.brand?.brand_name).filter(Boolean))];

  // Logic lọc đa chiều
  const filteredTasks = tasks.filter((t) => {
    // 1. Lọc theo search input
    if (search.trim()) {
      const q = search.toLowerCase();
      const codeMatch = (t.order_code || `${t.id}`).toLowerCase().includes(q);
      const devMatch = (t.CustomerDevice?.device_name || t.device?.model_name || '').toLowerCase().includes(q);
      const descMatch = (t.issue_description || '').toLowerCase().includes(q);
      const custMatch = (t.Customer?.full_name || t.customer?.full_name || '').toLowerCase().includes(q);
      const serialMatch = (t.CustomerDevice?.serial_number || t.device?.serial_number || '').toLowerCase().includes(q);
      if (!codeMatch && !devMatch && !descMatch && !custMatch && !serialMatch) return false;
    }

    // 2. Lọc theo Hãng
    if (selectedBrand !== 'ALL') {
      const b = t.CustomerDevice?.brand || t.device?.brand?.brand_name;
      if (b !== selectedBrand) return false;
    }

    // 3. Lọc theo Ngày tiếp nhận
    if (dateFilter) {
      const orderDate = new Date(t.created_at).toISOString().slice(0, 10);
      if (orderDate !== dateFilter) return false;
    }

    // 4. Lọc theo Tab trạng thái (khớp 100% bảng order_statuses 1..8)
    if (filterTab === 'urgent') return Boolean(t.is_urgent);
    if (filterTab === 'pending') return [1, 2].includes(t.status_id);
    if (filterTab === 'repairing') return [3, 5].includes(t.status_id);
    if (filterTab === 'waiting_parts') return t.status_id === 4;
    if (filterTab === 'done') return t.status_id === 6;
    if (filterTab === 'delivered') return t.status_id === 7;
    return true;
  });

  // Đếm số lượng theo trạng thái (khớp DB order_statuses)
  const totalCount = tasks.length;
  const urgentCount = tasks.filter((t) => Boolean(t.is_urgent)).length;
  const pendingCount = tasks.filter((t) => [1, 2].includes(t.status_id)).length;
  const repairingCount = tasks.filter((t) => [3, 5].includes(t.status_id)).length;
  const waitingPartsCount = tasks.filter((t) => t.status_id === 4).length;
  const doneCount = tasks.filter((t) => t.status_id === 6).length;
  const deliveredCount = tasks.filter((t) => t.status_id === 7).length;

  const resetFilters = () => {
    setSearch('');
    setSelectedBrand('ALL');
    setDateFilter('');
    setFilterTab('all');
  };

  return (
    <div className="space-y-4">
      {/* Top POS Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-200">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold shadow-xs">
            <Wrench className="w-4 h-4" />
          </div>
          <div>
            <h1 className="text-base font-bold text-slate-900">Bàn làm việc kỹ thuật</h1>
            <p className="text-[11px] text-slate-500">Quản lý tiến độ sửa chữa thiết bị</p>
          </div>
        </div>

        <button
          type="button"
          onClick={loadTasks}
          disabled={loading}
          className="px-3 py-1.5 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-lg text-xs font-semibold shadow-xs transition-colors flex items-center gap-1.5 shrink-0"
        >
          <RefreshCw className={`h-3.5 w-3.5 text-slate-500 ${loading ? 'animate-spin' : ''}`} />
          <span>Làm mới</span>
        </button>
      </div>

      {/* Thanh Tabs Chuyển Trạng Thái (Status Filter Tabs) */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 border-b border-slate-100">
        <button
          type="button"
          onClick={() => setFilterTab('all')}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors flex items-center gap-1.5 ${
            filterTab === 'all'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'bg-white hover:bg-slate-100 text-slate-700 border border-slate-200'
          }`}
        >
          <span>Tất cả</span>
          <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
            filterTab === 'all' ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-700'
          }`}>
            {totalCount}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setFilterTab('urgent')}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors flex items-center gap-1.5 ${
            filterTab === 'urgent'
              ? 'bg-rose-600 text-white shadow-xs'
              : 'bg-white hover:bg-rose-50 text-rose-700 border border-rose-200'
          }`}
        >
          <Zap className="h-3.5 w-3.5 fill-rose-600 text-rose-600" />
          <span>Hỏa tốc</span>
          <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
            filterTab === 'urgent' ? 'bg-white/20 text-white' : 'bg-rose-100 text-rose-800'
          }`}>
            {urgentCount}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setFilterTab('pending')}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors flex items-center gap-1.5 ${
            filterTab === 'pending'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'bg-white hover:bg-slate-100 text-slate-700 border border-slate-200'
          }`}
        >
          <Clock className="h-3.5 w-3.5" />
          <span>Chờ nhận</span>
          <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
            filterTab === 'pending' ? 'bg-white/20 text-white' : 'bg-amber-100 text-amber-800'
          }`}>
            {pendingCount}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setFilterTab('repairing')}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors flex items-center gap-1.5 ${
            filterTab === 'repairing'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'bg-white hover:bg-slate-100 text-slate-700 border border-slate-200'
          }`}
        >
          <Wrench className="h-3.5 w-3.5" />
          <span>Đang sửa</span>
          <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
            filterTab === 'repairing' ? 'bg-white/20 text-white' : 'bg-blue-100 text-blue-800'
          }`}>
            {repairingCount}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setFilterTab('waiting_parts')}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors flex items-center gap-1.5 ${
            filterTab === 'waiting_parts'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'bg-white hover:bg-slate-100 text-slate-700 border border-slate-200'
          }`}
        >
          <Layers className="h-3.5 w-3.5" />
          <span>Chờ linh kiện</span>
          <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
            filterTab === 'waiting_parts' ? 'bg-white/20 text-white' : 'bg-orange-100 text-orange-800'
          }`}>
            {waitingPartsCount}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setFilterTab('done')}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors flex items-center gap-1.5 ${
            filterTab === 'done'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'bg-white hover:bg-slate-100 text-slate-700 border border-slate-200'
          }`}
        >
          <CheckCircle2 className="h-3.5 w-3.5" />
          <span>Hoàn thành (Chờ giao)</span>
          <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
            filterTab === 'done' ? 'bg-white/20 text-white' : 'bg-emerald-100 text-emerald-800'
          }`}>
            {doneCount}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setFilterTab('delivered')}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors flex items-center gap-1.5 ${
            filterTab === 'delivered'
              ? 'bg-emerald-600 text-white shadow-xs'
              : 'bg-white hover:bg-slate-100 text-slate-700 border border-slate-200'
          }`}
        >
          <CheckCircle2 className="h-3.5 w-3.5" />
          <span>Đã bàn giao</span>
          <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
            filterTab === 'delivered' ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-700'
          }`}>
            {deliveredCount}
          </span>
        </button>
      </div>

      {/* Hộp Tìm Kiếm & Bộ Lọc Nâng Cao (Advanced Search Filter Bar) */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs space-y-3">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm kiếm theo mã phiếu (#ORD-...), tên máy, số Serial, tên khách hoặc mô tả lỗi..."
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm font-medium text-slate-800 placeholder-slate-400 focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
            />
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowAdvancedFilter(!showAdvancedFilter)}
              className={`px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors flex items-center gap-2 border ${
                showAdvancedFilter || selectedBrand !== 'ALL' || dateFilter
                  ? 'bg-blue-50 text-blue-700 border-blue-200'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200'
              }`}
            >
              <SlidersHorizontal className="h-4 w-4" />
              <span>Bộ lọc nâng cao</span>
              {(selectedBrand !== 'ALL' || dateFilter) && (
                <span className="w-2 h-2 rounded-full bg-blue-600" />
              )}
            </button>

            {(search || selectedBrand !== 'ALL' || dateFilter || filterTab !== 'all') && (
              <button
                type="button"
                onClick={resetFilters}
                className="px-3.5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-medium rounded-lg transition-colors flex items-center gap-1.5"
                title="Xóa tất cả bộ lọc"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Đặt lại</span>
              </button>
            )}
          </div>
        </div>

        {/* Khối Lọc Nâng Cao mở rộng */}
        {showAdvancedFilter && (
          <div className="pt-3 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 animate-in fade-in duration-150">
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Lọc theo Hãng thiết bị</label>
              <select
                value={selectedBrand}
                onChange={(e) => setSelectedBrand(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold text-slate-800 focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              >
                <option value="ALL">Tất cả hãng sản xuất</option>
                {brandsList.filter(b => b !== 'ALL').map((b, i) => (
                  <option key={i} value={b}>{b}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Lọc theo Ngày tiếp nhận</label>
              <input
                type="date"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-800 focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>

            <div className="flex items-end">
              <span className="text-xs text-slate-500 pb-2">
                Đang hiển thị <strong>{filteredTasks.length}</strong> / {tasks.length} phiếu việc
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Danh Sách Thẻ Phiếu Việc (Cards Khối To, Rộng Rãi) */}
      {loading ? (
        <div className="py-16 text-center text-sm text-slate-500">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-blue-600 border-t-transparent mb-3" />
          <p>Đang tải danh sách công việc của bạn...</p>
        </div>
      ) : filteredTasks.length === 0 ? (
        <div className="py-16 bg-white border border-slate-200 rounded-xl text-center p-8 space-y-3">
          <div className="w-14 h-14 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center mx-auto">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <h3 className="text-base font-bold text-slate-800">Không có phiếu việc nào phù hợp</h3>
          <p className="text-sm text-slate-500 max-w-md mx-auto">
            Bạn đã xử lý hết các thiết bị trong danh mục này hoặc không tìm thấy kết quả khớp với bộ lọc hiện tại.
          </p>
          {(search || selectedBrand !== 'ALL' || dateFilter) && (
            <button
              onClick={resetFilters}
              className="px-4 py-2 bg-blue-600 text-white text-xs font-bold rounded-lg hover:bg-blue-700 transition-colors inline-flex items-center gap-1.5"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Xóa bộ lọc để xem tất cả</span>
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredTasks.map((task) => {
            const isPending = [1, 2].includes(task.status_id);
            const isChecking = task.status_id === 3 || task.status_id === 4;
            const isDone = [6, 7].includes(task.status_id);
            const isReadyToHandover = task.status_id === 6;
            const isClosedOrder = [7, 8].includes(task.status_id);
            const statusAccent = isDone
              ? 'border-l-4 border-l-emerald-500'
              : isPending
              ? 'border-l-4 border-l-blue-600'
              : isChecking
              ? 'border-l-4 border-l-amber-500'
              : 'border-l-4 border-l-indigo-600';

            return (
              <div
                key={task.id}
                className={`pos-card ${statusAccent} p-4 hover:border-blue-300 hover:shadow-md transition-all flex flex-col justify-between space-y-3`}
              >
                {/* Card Header: Mã đơn + Trạng thái */}
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-sm font-black text-slate-900 font-mono tabular-nums whitespace-nowrap">
                        #{task.order_code || task.id}
                      </span>
                      <StatusBadge
                        statusId={task.status_id}
                        statusName={task.OrderStatus?.status_name || task.status?.status_name}
                      />
                      {task.is_urgent && (
                        <span className="inline-flex items-center gap-0.5 text-[9px] font-black bg-rose-100 text-rose-700 px-1.5 py-0.5 rounded border border-rose-200 uppercase tracking-wider whitespace-nowrap">
                          <Zap className="w-2.5 h-2.5 fill-rose-600 text-rose-600" />
                          Hỏa tốc
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-slate-400 mt-0.5 font-mono tabular-nums">
                      {formatDateTime(task.created_at)}
                    </div>
                  </div>

                  {/* Chi phí */}
                  <div className="text-right shrink-0">
                    {Number(task.total_cost) > 0 ? (
                      <span className="text-sm font-black text-blue-700 font-mono tabular-nums block">
                        {formatCurrency(task.total_cost)}
                      </span>
                    ) : (
                      <span className="inline-block text-[10.5px] font-semibold text-amber-700 bg-amber-50 border border-amber-200/70 px-2 py-0.5 rounded-md">
                        Chưa báo giá
                      </span>
                    )}
                    {(task.labor_cost > 0 || task.parts_cost > 0) && (
                      <div className="text-[10px] text-slate-400 font-mono tabular-nums mt-0.5">
                        Công: {formatCurrency(task.labor_cost || 0)} • LK: {formatCurrency(task.parts_cost || 0)}
                      </div>
                    )}
                  </div>
                </div>

                {/* Thông tin Máy & Khách hàng */}
                <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-100 space-y-1.5 text-xs">
                  <div className="flex items-center justify-between font-bold text-slate-900">
                    <div className="flex items-center gap-1.5 truncate">
                      <Smartphone className="h-3.5 w-3.5 text-blue-600 shrink-0" />
                      <span className="truncate">
                        {formatDeviceDisplayName(
                          task.device?.brand?.brand_name || task.CustomerDevice?.brand,
                          task.device?.model_name || task.CustomerDevice?.device_name
                        )}
                      </span>
                    </div>
                    {task.battery_health && (
                      <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.2 rounded border border-emerald-200 font-mono shrink-0">
                        Pin {task.battery_health}%
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-1 text-[11px] text-slate-600 font-medium">
                    <div className="truncate">
                      <span className="text-slate-400">Khách: </span>
                      <span className="font-bold text-slate-800">{task.customer?.full_name || task.Customer?.full_name || 'Khách vãng lai'}</span>
                    </div>
                    <div className="text-right truncate font-mono">
                      <span className="text-slate-400">SĐT: </span>
                      <span className="text-slate-800">{task.customer?.phone || task.Customer?.phone || '—'}</span>
                    </div>
                    <div className="col-span-2 truncate font-mono text-[10px] text-blue-700">
                      <span className="text-slate-400">IMEI/Serial: </span>
                      <span>{task.imei || task.device?.imei || task.device?.serial_number || task.CustomerDevice?.serial_number || 'N/A'}</span>
                    </div>
                  </div>
                </div>

                {/* Triệu chứng lỗi */}
                <div className="text-xs text-slate-700 bg-amber-50/50 p-2 rounded-lg border border-amber-200/60 font-medium line-clamp-2">
                  <span className="font-bold text-amber-800 mr-1">Lỗi:</span>
                  {task.issue_description || 'Không có mô tả chi tiết.'}
                </div>

                {/* Card Actions Footer */}
                <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-1.5">
                  <button
                    type="button"
                    onClick={() => setAttachmentTask(task)}
                    className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded text-xs font-semibold flex items-center gap-1 transition-colors"
                  >
                    <Camera className="h-3 w-3 text-blue-600" />
                    <span>Tệp/Ảnh</span>
                  </button>

                  <div className="flex items-center gap-1.5 ml-auto">
                    <button
                      type="button"
                      onClick={() => setPrintTask(task)}
                      className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded text-xs font-semibold transition-colors flex items-center gap-1"
                      title="In phiếu"
                    >
                      <Printer className="h-3 w-3" />
                      <span>In</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setSelectedTask(task);
                        setIsDetailOpen(true);
                      }}
                      className="px-2.5 py-1 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded text-xs font-semibold transition-colors flex items-center gap-1"
                    >
                      <Eye className="h-3 w-3" />
                      <span>Chi tiết</span>
                    </button>

                    {isPending ? (
                      <button
                        type="button"
                        onClick={(e) => handleQuickReceive(task, e)}
                        className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded text-xs font-bold shadow-xs transition-colors flex items-center gap-1"
                      >
                        <Wrench className="h-3 w-3" />
                        <span>{task.status_id === 1 ? 'Tiếp nhận' : 'Nhận kiểm tra'}</span>
                      </button>
                    ) : isReadyToHandover ? (
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedTask(task);
                          setIsDetailOpen(true);
                        }}
                        className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded text-xs font-bold shadow-xs transition-colors flex items-center gap-1"
                      >
                        <CheckCircle2 className="h-3 w-3" />
                        <span>Bàn giao</span>
                      </button>
                    ) : !isClosedOrder ? (
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedTask(task);
                          setIsProcessOpen(true);
                        }}
                        className="px-3 py-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded text-xs font-bold shadow-xs transition-colors flex items-center gap-1"
                      >
                        <Wrench className="h-3 w-3" />
                        <span>Xử lý</span>
                      </button>
                    ) : null}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal Xử Lý Tiến Độ & Thêm Linh Kiện */}
      {isProcessOpen && selectedTask && (
        <TaskProcessModal
          isOpen={isProcessOpen}
          onClose={() => {
            setIsProcessOpen(false);
            setSelectedTask(null);
          }}
          order={selectedTask}
          orderId={selectedTask.id}
          onSuccess={() => {
            // Chỉ reload dữ liệu, KHÔNG đóng modal
            // (modal tự đóng khi KTV bấm "Lưu cập nhật" hoặc "Hoàn thành")
            loadTasks(true);
          }}
        />
      )}

      {/* Modal Chi Tiết Phiếu Sửa Chữa */}
      {isDetailOpen && selectedTask && (
        <OrderDetailModal
          isOpen={isDetailOpen}
          onClose={() => {
            setIsDetailOpen(false);
            setSelectedTask(null);
          }}
          orderId={selectedTask.id}
          onOpenProcess={(task) => {
            setIsDetailOpen(false);
            setSelectedTask(task || selectedTask);
            setIsProcessOpen(true);
          }}
          onOpenPrint={(task) => {
            setIsDetailOpen(false);
            setPrintTask(task || selectedTask);
          }}
          onRefresh={loadTasks}
        />
      )}

      {/* Modal Xem & Tải Lên Hồ Sơ Ảnh / Tệp Đính Kèm (Before / After / Docs) */}
      {attachmentTask && (
        <Modal
          isOpen={!!attachmentTask}
          onClose={() => setAttachmentTask(null)}
          maxWidth="max-w-4xl"
          title={`Hồ Sơ Ảnh & Tài Liệu: #${attachmentTask.order_code || attachmentTask.id}`}
          description={`Thiết bị: ${attachmentTask.device?.model_name || attachmentTask.CustomerDevice?.device_name || 'Máy sửa'} • Khách: ${attachmentTask.customer?.full_name || attachmentTask.Customer?.full_name || 'Khách hàng'}`}
        >
          <div className="py-1">
            <OrderAttachmentsManager orderId={attachmentTask.id} order={attachmentTask} readOnly={false} />
          </div>
        </Modal>
      )}

      {/* Modal In Phiếu */}
      {printTask && (
        <PrintOrderVoucherModal
          isOpen={!!printTask}
          onClose={() => setPrintTask(null)}
          order={printTask}
        />
      )}
    </div>
  );
};

export default MyTasksPage;
