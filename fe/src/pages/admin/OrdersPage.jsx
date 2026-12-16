import React, { useState, useEffect } from 'react';
import {
  Search,
  Plus,
  UserCheck,
  Eye,
  RefreshCw,
  SlidersHorizontal,
  RotateCcw,
  Clock,
  Wrench,
  Layers,
  CheckCircle2,
  Camera,
  Calendar,
  Filter,
  Printer,
  Zap,
} from 'lucide-react';
import PrintOrderVoucherModal from '../../components/orders/PrintOrderVoucherModal';
import StatusBadge from '../../components/common/StatusBadge';
import { ordersApi } from '../../api/orders.api';
import { reportsApi } from '../../api/reports.api';
import { formatCurrency, formatDateTime, formatDeviceDisplayName } from '../../utils/formatters';
import AssignTechModal from '../../components/orders/AssignTechModal';
import AiDispatchModal from '../../components/orders/AiDispatchModal';
import OrderDetailModal from '../../components/orders/OrderDetailModal';
import CreateOrderModal from '../../components/orders/CreateOrderModal';
import TaskProcessModal from '../../components/tech/TaskProcessModal';
import OrderAttachmentsManager from '../../components/common/OrderAttachmentsManager';
import Modal from '../../components/common/Modal';
import toast from 'react-hot-toast';

export const OrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);

  // Filters
  const [search, setSearch] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [page, setPage] = useState(1);
  const [showAdvancedFilter, setShowAdvancedFilter] = useState(false);
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  // Modals state
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isAssignOpen, setIsAssignOpen] = useState(false);
  const [isAiDispatchOpen, setIsAiDispatchOpen] = useState(false);
  const [isProcessOpen, setIsProcessOpen] = useState(false);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [attachmentOrder, setAttachmentOrder] = useState(null);
  const [printOrder, setPrintOrder] = useState(null);


  useEffect(() => {
    loadOrders();
  }, [page, selectedStatus]);

  const loadOrders = async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const params = {
        page,
        limit: 15,
        keyword: search || undefined,
        status_id: selectedStatus ? Number(selectedStatus) : undefined,
        from_date: fromDate || undefined,
        to_date: toDate || undefined,
      };
      const res = await ordersApi.getOrders(params);
      const list = res?.data?.rows || res?.data?.orders || res?.data || [];
      setOrders(list);
      setTotal(res?.data?.count || res?.data?.pagination?.total || list.length);
      setSelectedOrder((prev) => {
        if (!prev) return null;
        const found = list.find((o) => o.id === prev.id);
        return found || prev;
      });
    } catch (err) {
      if (!silent) toast.error('Không thể tải danh sách đơn hàng');
    } finally {
      if (!silent) setLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    loadOrders();
  };

  const resetFilters = () => {
    setSearch('');
    setSelectedStatus('');
    setFromDate('');
    setToDate('');
    setPage(1);
  };

  const statusTabs = [
    { id: '', label: 'Tất cả' },
    { id: '1', label: 'Chờ xác nhận', icon: Clock },
    { id: '2', label: 'Đã tiếp nhận', icon: Clock },
    { id: '3', label: 'Đang kiểm tra', icon: Wrench },
    { id: '4', label: 'Chờ linh kiện', icon: Layers },
    { id: '5', label: 'Đang sửa chữa', icon: Wrench },
    { id: '6', label: 'Hoàn thành', icon: CheckCircle2 },
    { id: '7', label: 'Đã bàn giao', icon: CheckCircle2 },
    { id: '8', label: 'Đã hủy', icon: CheckCircle2 },
  ];

  return (
    <div className="space-y-4">
      {/* POS Top Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-200">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold shadow-xs">
            <Wrench className="w-4 h-4" />
          </div>
          <div>
            <h1 className="text-base font-bold text-slate-900">Quản lý phiếu sửa chữa</h1>
            <p className="text-[11px] text-slate-500">Tiếp nhận, phân công & theo dõi tiến độ đơn</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={loadOrders}
            disabled={loading}
            className="px-3 py-1.5 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-lg text-xs font-semibold shadow-xs transition-colors flex items-center gap-1.5"
          >
            <RefreshCw className={`h-3.5 w-3.5 text-slate-500 ${loading ? 'animate-spin' : ''}`} />
            <span>Làm mới</span>
          </button>
          <button
            type="button"
            onClick={() => setIsCreateOpen(true)}
            className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold shadow-xs transition-colors flex items-center gap-1.5"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Tạo phiếu mới</span>
          </button>
        </div>
      </div>

      {/* Thanh Tabs Trạng Thái Đơn Hàng */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 border-b border-slate-100">
        {statusTabs.map((tab) => {
          const isSelected = selectedStatus === tab.id;
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setSelectedStatus(tab.id);
                setPage(1);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors flex items-center gap-1.5 ${
                isSelected
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-white hover:bg-slate-100 text-slate-700 border border-slate-200'
              }`}
            >
              {Icon && <Icon className="h-3.5 w-3.5" />}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Hộp Tìm Kiếm & Bộ Lọc Nâng Cao */}
      <div className="pos-card p-3 space-y-2.5">
        <form onSubmit={handleSearchSubmit} className="flex flex-col md:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm mã đơn (#ORD-...), tên máy, số IMEI/Serial, khách hàng..."
              className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-800 placeholder-slate-400 focus:bg-white focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition-all"
            />
          </div>

          <div className="flex items-center gap-2">
            <button
              type="submit"
              className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold shadow-xs transition-colors flex items-center gap-1"
            >
              <Search className="h-3.5 w-3.5" />
              <span>Tìm kiếm</span>
            </button>

            <button
              type="button"
              onClick={() => setShowAdvancedFilter(!showAdvancedFilter)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 border ${
                showAdvancedFilter || fromDate || toDate
                  ? 'bg-blue-50 text-blue-700 border-blue-200'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200'
              }`}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>Lọc ngày</span>
              {(fromDate || toDate) && <span className="w-1.5 h-1.5 rounded-full bg-blue-600" />}
            </button>

            {(search || selectedStatus || fromDate || toDate) && (
              <button
                type="button"
                onClick={resetFilters}
                className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium rounded-lg transition-colors flex items-center gap-1"
                title="Xóa bộ lọc"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Đặt lại</span>
              </button>
            )}
          </div>
        </form>

        {/* Khối Bộ Lọc Thời Gian Nâng Cao */}
        {showAdvancedFilter && (
          <div className="pt-3 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-3 gap-3 animate-in fade-in duration-150">
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Từ ngày tiếp nhận</label>
              <input
                type="date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-800 focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Đến ngày</label>
              <input
                type="date"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-800 focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>

            <div className="flex items-end">
              <button
                type="button"
                onClick={loadOrders}
                className="w-full px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-lg text-xs font-bold transition-colors"
              >
                Áp dụng khoảng ngày
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Bảng Danh Sách Đơn Hàng Chuẩn ERP */}
      <div className="pos-card overflow-hidden">
        {loading ? (
          <div className="py-12 text-center text-xs text-slate-500">
            <div className="inline-block animate-spin rounded-full h-6 w-6 border-2 border-blue-600 border-t-transparent mb-2" />
            <p>Đang tải danh sách phiếu sửa chữa...</p>
          </div>
        ) : orders.length === 0 ? (
          <div className="py-12 text-center text-xs text-slate-400">
            Không tìm thấy phiếu sửa chữa nào phù hợp.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 text-[11px] font-bold uppercase tracking-wider">
                <tr>
                  <th className="py-2.5 px-3.5">Mã đơn</th>
                  <th className="py-2.5 px-3.5">Khách hàng</th>
                  <th className="py-2.5 px-3.5">Thiết bị</th>
                  <th className="py-2.5 px-3.5">KTV</th>
                  <th className="py-2.5 px-3.5">Trạng thái</th>
                  <th className="py-2.5 px-3.5 text-right">Chi phí</th>
                  <th className="py-2.5 px-3.5 text-center">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {orders.map((order) => (
                  <tr key={order.id} className="hover:bg-blue-50/40 transition-colors">
                    <td className="py-2.5 px-3.5 whitespace-nowrap">
                      <div className="flex items-center gap-1.5 flex-nowrap">
                        <span className="font-mono tabular-nums font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-md border border-blue-200/70 text-[11px] whitespace-nowrap">
                          #{order.order_code || order.id}
                        </span>
                        {order.is_urgent && (
                          <span className="inline-flex items-center gap-0.5 text-[9.5px] font-black bg-rose-100 text-rose-700 px-1.5 py-0.5 rounded-md border border-rose-200 uppercase whitespace-nowrap">
                            <Zap className="w-2.5 h-2.5 fill-rose-600 text-rose-600" />
                            Gấp
                          </span>
                        )}
                      </div>
                      <div className="text-[10px] text-slate-400 mt-0.5 font-mono tabular-nums">
                        {formatDateTime(order.created_at)}
                      </div>
                    </td>

                    <td className="py-2.5 px-3.5">
                      <div className="font-bold text-slate-900">
                        {order.customer?.full_name || order.Customer?.full_name || order.User?.full_name || 'Khách vãng lai'}
                      </div>
                      <div className="text-[11px] text-slate-500 font-mono">
                        {order.customer?.phone || order.Customer?.phone || order.User?.phone || '—'}
                      </div>
                    </td>

                    <td className="py-2.5 px-3.5">
                      <div className="font-semibold text-slate-800">
                        {formatDeviceDisplayName(
                          order.device?.brand?.brand_name || order.CustomerDevice?.brand,
                          order.device?.model_name || order.CustomerDevice?.device_name
                        )}
                      </div>
                      <div className="text-[10px] text-blue-700 font-mono">
                        IMEI: {order.imei || order.device?.imei || order.device?.serial_number || order.CustomerDevice?.serial_number || 'N/A'}
                      </div>
                    </td>

                    <td className="py-2.5 px-3.5">
                      {order.technician?.full_name || order.Technician?.full_name ? (
                        <div className="flex items-center gap-1.5">
                          <span className="font-medium text-slate-800">
                            {order.technician?.full_name || order.Technician?.full_name}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedOrder(order);
                              setIsAiDispatchOpen(true);
                            }}
                            className="p-1 rounded text-slate-400 hover:text-blue-600 hover:bg-slate-100"
                            title="Điều phối lại KTV"
                          >
                            <Zap className="h-3 w-3" />
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedOrder(order);
                              setIsAiDispatchOpen(true);
                            }}
                            className="px-2 py-1 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-md text-[11px] font-bold inline-flex items-center gap-1 shadow-2xs transition-all"
                            title="AI tự động phân tích và gán KTV tối ưu"
                          >
                            <Zap className="h-3 w-3 text-amber-300" />
                            <span>AI Phân Bổ</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedOrder(order);
                              setIsAssignOpen(true);
                            }}
                            className="px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-md text-[11px] font-semibold transition-colors"
                            title="Admin tự chọn KTV"
                          >
                            Thủ công
                          </button>
                        </div>
                      )}
                    </td>

                    <td className="py-2.5 px-3.5 whitespace-nowrap">
                      <StatusBadge
                        statusId={order.status_id}
                        statusName={order.status?.status_name || order.OrderStatus?.status_name}
                      />
                    </td>

                    <td className="py-2.5 px-3.5 text-right whitespace-nowrap">
                      <div className={`font-mono tabular-nums font-bold ${Number(order.total_cost) > 0 ? 'text-slate-900' : 'text-slate-400 font-normal'}`}>
                        {Number(order.total_cost) > 0 ? formatCurrency(order.total_cost) : 'Chưa báo giá'}
                      </div>
                      {Number(order.deposit_amount) > 0 && (
                        <div className="text-[10px] text-emerald-600 font-mono tabular-nums">
                          Cọc: {formatCurrency(order.deposit_amount)}
                        </div>
                      )}
                    </td>

                    <td className="py-2.5 px-3.5 text-center">
                      <div className="flex items-center justify-center gap-1">
                        {/* Nút xem ảnh & tệp đính kèm */}
                        <button
                          type="button"
                          onClick={() => setAttachmentOrder(order)}
                          className="p-1 bg-slate-100 hover:bg-blue-50 hover:text-blue-600 rounded text-slate-600 transition-colors"
                          title="Hồ sơ ảnh & tệp đính kèm"
                        >
                          <Camera className="h-3.5 w-3.5" />
                        </button>

                        {/* In phiếu tiếp nhận / bảo hành */}
                        <button
                          type="button"
                          onClick={() => setPrintOrder(order)}
                          className="p-1 bg-slate-100 hover:bg-slate-200 hover:text-slate-900 rounded text-slate-600 transition-colors"
                          title="In phiếu"
                        >
                          <Printer className="h-3.5 w-3.5" />
                        </button>

                        {/* Xem chi tiết */}
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedOrder(order);
                            setIsDetailOpen(true);
                          }}
                          className="p-1 bg-slate-100 hover:bg-slate-200 rounded text-slate-600 transition-colors"
                          title="Xem chi tiết"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modals */}
      {isDetailOpen && selectedOrder && (
        <OrderDetailModal
          isOpen={isDetailOpen}
          onClose={() => {
            setIsDetailOpen(false);
            setSelectedOrder(null);
          }}
          orderId={selectedOrder.id}
          onOpenAssign={(ord) => {
            setSelectedOrder(ord);
            setIsAssignOpen(true);
          }}
          onOpenProcess={(ord) => {
            setIsDetailOpen(false);
            setSelectedOrder(ord || selectedOrder);
            setIsProcessOpen(true);
          }}
          onOpenPrint={(ord) => {
            setIsDetailOpen(false);
            setPrintOrder(ord || selectedOrder);
          }}
          onRefresh={loadOrders}
        />
      )}

      {/* Modal Phân bổ thông minh AI */}
      {isAiDispatchOpen && selectedOrder && (
        <AiDispatchModal
          isOpen={isAiDispatchOpen}
          onClose={() => {
            setIsAiDispatchOpen(false);
            setSelectedOrder(null);
          }}
          order={selectedOrder}
          onSuccess={() => {
            setIsAiDispatchOpen(false);
            loadOrders();
          }}
          onSwitchManual={() => {
            setIsAssignOpen(true);
          }}
        />
      )}

      {isAssignOpen && selectedOrder && (
        <AssignTechModal
          isOpen={isAssignOpen}
          onClose={() => {
            setIsAssignOpen(false);
            setSelectedOrder(null);
          }}
          order={selectedOrder}
          onSuccess={() => {
            setIsAssignOpen(false);
            loadOrders();
          }}
        />
      )}


      {isProcessOpen && selectedOrder && (
        <TaskProcessModal
          isOpen={isProcessOpen}
          onClose={() => {
            setIsProcessOpen(false);
            setSelectedOrder(null);
          }}
          order={selectedOrder}
          orderId={selectedOrder.id}
          onSuccess={() => {
            // Chỉ reload dữ liệu, KHÔNG đóng modal
            // (modal tự đóng khi bấm "Lưu cập nhật" hoặc "Hoàn thành")
            loadOrders(true);
          }}
        />
      )}

      {isCreateOpen && (
        <CreateOrderModal
          isOpen={isCreateOpen}
          onClose={() => setIsCreateOpen(false)}
          onSuccess={() => {
            setIsCreateOpen(false);
            loadOrders();
          }}
        />
      )}

      {/* Modal Xem & Quản Lý Hồ Sơ Ảnh / File Đính Kèm */}
      {attachmentOrder && (
        <Modal
          isOpen={!!attachmentOrder}
          onClose={() => setAttachmentOrder(null)}
          maxWidth="max-w-4xl"
          title={`Hồ Sơ Ảnh & Tài Liệu: #${attachmentOrder.order_code || attachmentOrder.id}`}
          description={`Thiết bị: ${attachmentOrder.device?.model_name || attachmentOrder.CustomerDevice?.device_name || 'Thiết bị sửa chữa'} • Khách: ${attachmentOrder.customer?.full_name || attachmentOrder.Customer?.full_name || 'Khách vãng lai'}`}
        >
          <div className="py-1">
            <OrderAttachmentsManager orderId={attachmentOrder.id} order={attachmentOrder} readOnly={false} />
          </div>
        </Modal>
      )}

      {/* Modal In Phiếu Tiếp Nhận / Bảo Hành */}
      {printOrder && (
        <PrintOrderVoucherModal
          isOpen={!!printOrder}
          onClose={() => setPrintOrder(null)}
          order={printOrder}
        />
      )}
    </div>
  );
};

export default OrdersPage;
