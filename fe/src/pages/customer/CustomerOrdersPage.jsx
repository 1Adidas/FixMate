import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  Search, Filter, RefreshCw, Eye, Star, X, CheckCircle2, Clock, AlertCircle,
  Wrench, Check, ArrowRight, ShieldCheck, FileText, Phone, User, Calendar,
  DollarSign, Image as ImageIcon, Send, MessageSquare, ChevronRight, ChevronLeft,
  XCircle, Printer, LayoutGrid, List, Sparkles, CheckSquare, Zap, BadgePercent
} from 'lucide-react';
import { ordersApi } from '../../api/orders.api';
import { reviewsApi } from '../../api/reviews.api';
import { PrintOrderVoucherModal } from '../../components/orders/PrintOrderVoucherModal';
import HandoverSummaryCard from '../../components/orders/HandoverSummaryCard';
import OrderAttachmentsManager from '../../components/common/OrderAttachmentsManager';
import { formatDateTime, formatDate, formatCurrency, getApiErrorMessage } from '../../utils/formatters';
import toast from 'react-hot-toast';

// Map status id to customer-friendly styling & text
const STATUS_CONFIG = {
  1: { label: 'Chờ xác nhận', color: 'bg-amber-50 text-amber-700 border-amber-200', step: 1, icon: Clock },
  2: { label: 'Đã tiếp nhận', color: 'bg-blue-50 text-blue-700 border-blue-200', step: 2, icon: CheckCircle2 },
  3: { label: 'Đang kiểm tra & báo giá', color: 'bg-indigo-50 text-indigo-700 border-indigo-200', step: 2, icon: Wrench },
  4: { label: 'Chờ linh kiện', color: 'bg-orange-50 text-orange-700 border-orange-200', step: 3, icon: Clock },
  5: { label: 'Đang sửa chữa', color: 'bg-purple-50 text-purple-700 border-purple-200', step: 3, icon: Wrench },
  6: { label: 'Đã sửa xong - Chờ nhận', color: 'bg-emerald-50 text-emerald-700 border-emerald-200', step: 4, icon: CheckCircle2 },
  7: { label: 'Đã nhận máy & thanh toán', color: 'bg-teal-50 text-teal-700 border-teal-200', step: 5, icon: ShieldCheck },
  8: { label: 'Đã hủy đơn', color: 'bg-rose-50 text-rose-700 border-rose-200', step: 0, icon: XCircle },
};

export const CustomerOrdersPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState(searchParams.get('tab') || 'all');
  const [keyword, setKeyword] = useState(searchParams.get('keyword') || '');

  // Modals state
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [reviewOrder, setReviewOrder] = useState(null);
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewSuccess, setReviewSuccess] = useState(false);

  // Cancel order modal
  const [cancelOrderTarget, setCancelOrderTarget] = useState(null);
  const [cancelReason, setCancelReason] = useState('');
  const [cancelling, setCancelling] = useState(false);

  // Print voucher modal state
  const [printModalOrder, setPrintModalOrder] = useState(null);

  // Quotation approval state (persistent client acknowledgment)
  const [approvedQuotations, setApprovedQuotations] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('approved_customer_quotations') || '[]');
    } catch {
      return [];
    }
  });

  const [approvingQuoteId, setApprovingQuoteId] = useState(null);

  const handleApproveQuotation = async (orderId) => {
    if (approvingQuoteId === orderId) return;
    setApprovingQuoteId(orderId);
    try {
      await ordersApi.confirmQuote(orderId, { decision: 'approved' });
      const updated = approvedQuotations.includes(orderId)
        ? approvedQuotations
        : [...approvedQuotations, orderId];
      setApprovedQuotations(updated);
      try {
        localStorage.setItem('approved_customer_quotations', JSON.stringify(updated));
      } catch {}
      toast.success('Đã xác nhận duyệt báo giá & gửi thông báo tới kỹ thuật viên!');
    } catch (err) {
      toast.error(err.message || 'Không thể xác nhận báo giá. Vui lòng thử lại.');
    } finally {
      setApprovingQuoteId(null);
    }
  };

  // View mode and pagination state
  const [viewMode, setViewMode] = useState('card'); // 'card' | 'table'
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);

  // Keep search input responsive, debounce URL history synchronization
  const isTypingRef = React.useRef(false);
  const activeDetailIdRef = React.useRef(null);

  // Mở modal chi tiết và nạp đầy đủ dịch vụ, linh kiện & ảnh đính kèm
  const handleOpenOrderDetail = async (order) => {
    if (!order?.id) return;
    activeDetailIdRef.current = order.id;
    setSelectedOrder(order);
    setDetailModalOpen(true);
    try {
      const res = await ordersApi.getOrderById(order.id);
      const fullOrder = res?.data?.data || res?.data;
      if (fullOrder && activeDetailIdRef.current === order.id) {
        setSelectedOrder(fullOrder);
      }
    } catch (err) {
      console.error('Không thể tải chi tiết đầy đủ đơn hàng:', err);
    }
  };

  // Sync keyword from URL search params on mount or browser back/forward
  useEffect(() => {
    const q = searchParams.get('keyword');
    if (!isTypingRef.current && q !== null && q !== undefined && q !== keyword) {
      setKeyword(q);
    }
  }, [searchParams]);

  // Debounced URL sync (300ms) with replace to avoid router thrashing
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearchParams(
        (prev) => {
          const current = prev.get('keyword') || '';
          const trimmed = keyword.trim();
          if (current === trimmed) return prev;
          const next = new URLSearchParams(prev);
          if (!trimmed) next.delete('keyword');
          else next.set('keyword', trimmed);
          return next;
        },
        { replace: true }
      );
      isTypingRef.current = false;
    }, 300);

    return () => clearTimeout(timer);
  }, [keyword, setSearchParams]);

  // Fetch customer orders
  const fetchOrders = async () => {
    try {
      setLoading(true);
      const res = await ordersApi.getOrders({ limit: 100 });
      if (res?.data?.data) {
        setOrders(res.data.data);
      } else if (Array.isArray(res?.data)) {
        setOrders(res.data);
      }
    } catch (err) {
      console.error('Lỗi khi tải danh sách đơn hàng:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  // Filter tabs logic
  const filteredOrders = useMemo(() => {
    return orders.filter(order => {
      // Tab filter
      if (activeTab === 'repairing') {
        if (![1, 2, 3, 4, 5].includes(order.status_id)) return false;
      } else if (activeTab === 'ready') {
        if (order.status_id !== 6) return false;
      } else if (activeTab === 'completed') {
        if (order.status_id !== 7) return false;
      } else if (activeTab === 'cancelled') {
        if (order.status_id !== 8) return false;
      }

      // Keyword filter
      if (keyword.trim()) {
        const q = keyword.toLowerCase().trim();
        const codeMatch = order.order_code?.toLowerCase().includes(q);
        const deviceMatch = (order.device?.model_name || order.device_model || '').toLowerCase().includes(q);
        const serialMatch = (order.device?.serial_number || order.serial_number || '').toLowerCase().includes(q);
        const issueMatch = order.issue_description?.toLowerCase().includes(q);
        if (!codeMatch && !deviceMatch && !serialMatch && !issueMatch) return false;
      }

      return true;
    });
  }, [orders, activeTab, keyword]);

  // Tab counts
  const tabCounts = useMemo(() => {
    return {
      all: orders.length,
      repairing: orders.filter(o => [1, 2, 3, 4, 5].includes(o.status_id)).length,
      ready: orders.filter(o => o.status_id === 6).length,
      completed: orders.filter(o => o.status_id === 7).length,
      cancelled: orders.filter(o => o.status_id === 8).length,
    };
  }, [orders]);

  // Reset pagination when filter or page size changes
  useEffect(() => {
    setCurrentPage(1);
  }, [activeTab, keyword, pageSize]);

  const totalPages = Math.max(1, Math.ceil(filteredOrders.length / pageSize));
  const paginatedOrders = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredOrders.slice(start, start + pageSize);
  }, [filteredOrders, currentPage, pageSize]);

  // Handle Cancel Order
  const handleConfirmCancel = async () => {
    if (!cancelOrderTarget) return;
    try {
      setCancelling(true);
      await ordersApi.cancelOrder(cancelOrderTarget.id, cancelReason || 'Khách hàng yêu cầu hủy đơn');
      setCancelOrderTarget(null);
      setCancelReason('');
      fetchOrders();
      if (selectedOrder && selectedOrder.id === cancelOrderTarget.id) {
        setDetailModalOpen(false);
      }
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Không thể hủy đơn hàng vào lúc này'));
    } finally {
      setCancelling(false);
    }
  };

  // Handle Submit Review
  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!reviewOrder) return;
    try {
      setSubmittingReview(true);
      await reviewsApi.create({
        order_id: reviewOrder.id,
        rating: rating,
        comment: comment.trim(),
      });
      setReviewSuccess(true);
      setTimeout(() => {
        setReviewModalOpen(false);
        setReviewSuccess(false);
        setReviewOrder(null);
        setComment('');
        fetchOrders();
      }, 1200);
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Lỗi khi gửi đánh giá'));
    } finally {
      setSubmittingReview(false);
    }
  };

  // Quick review tags
  const QUICK_TAGS = ['Sửa rất nhanh, lấy ngay', 'Kỹ thuật viên nhiệt tình', 'Máy chạy êm tốt', 'Giá hợp lý minh bạch', 'Bảo hành an tâm'];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">Đơn Sửa Chữa Của Tôi</h1>
            <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
              {orders.length} Đơn
            </span>
          </div>
          <p className="text-sm text-slate-500 mt-1">
            Theo dõi tiến trình sửa chữa chi tiết, hóa đơn linh kiện và đánh giá chất lượng dịch vụ
          </p>
        </div>

        <div className="flex items-center flex-wrap gap-2.5">
          {/* View Mode Switcher */}
          <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200/80">
            <button
              onClick={() => setViewMode('card')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                viewMode === 'card'
                  ? 'bg-white text-indigo-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
              title="Chế độ xem dạng thẻ chi tiết"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Dạng Thẻ</span>
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                viewMode === 'table'
                  ? 'bg-white text-indigo-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
              title="Chế độ xem bảng gọn"
            >
              <List className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Bảng Gọn</span>
            </button>
          </div>

          <button
            onClick={fetchOrders}
            className="p-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 transition-colors"
            title="Làm mới"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <Link
            to="/customer/booking"
            className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-semibold shadow-sm shadow-indigo-200 transition-colors"
          >
            + Đặt Lịch Mới
          </Link>
        </div>
      </div>

      {/* Filter Tabs & Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none border-b border-slate-100">
          {[
            { id: 'all', label: 'Tất cả đơn', count: tabCounts.all },
            { id: 'repairing', label: 'Đang xử lý / Sửa', count: tabCounts.repairing },
            { id: 'ready', label: 'Sẵn sàng nhận máy', count: tabCounts.ready, highlight: tabCounts.ready > 0 },
            { id: 'completed', label: 'Đã hoàn tất', count: tabCounts.completed },
            { id: 'cancelled', label: 'Đã hủy', count: tabCounts.cancelled },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id);
                setSearchParams(prev => {
                  const n = new URLSearchParams(prev);
                  if (tab.id === 'all') n.delete('tab');
                  else n.set('tab', tab.id);
                  return n;
                });
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap transition-all ${
                activeTab === tab.id
                  ? 'bg-indigo-50 text-indigo-700 border border-indigo-200/80 shadow-xs'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 border border-transparent'
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`px-1.5 py-0.5 text-[10.5px] rounded-full font-bold ${
                  tab.highlight
                    ? 'bg-emerald-500 text-white animate-pulse'
                    : activeTab === tab.id
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        {/* Search input */}
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={keyword}
            onChange={(e) => {
              isTypingRef.current = true;
              setKeyword(e.target.value);
            }}
            placeholder="Tìm theo mã đơn (RP-...), tên thiết bị (iPhone, Dell, iPad...), số serial hoặc lỗi..."
            className="w-full pl-10 pr-10 py-2.5 text-sm rounded-xl border border-slate-200 bg-slate-50/60 focus:bg-white focus:outline-none focus:border-indigo-500 transition-colors duration-150"
          />
          {keyword && (
            <button
              type="button"
              onClick={() => {
                isTypingRef.current = false;
                setKeyword('');
                setSearchParams((prev) => {
                  const n = new URLSearchParams(prev);
                  n.delete('keyword');
                  return n;
                }, { replace: true });
              }}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors p-1"
              aria-label="Xóa bộ lọc"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Orders List */}
      {loading ? (
        <div className="p-12 text-center bg-white rounded-2xl border border-slate-200 shadow-sm">
          <RefreshCw className="w-8 h-8 text-indigo-600 animate-spin mx-auto mb-3" />
          <p className="text-slate-600 font-medium">Đang đồng bộ dữ liệu đơn sửa chữa...</p>
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-2xl border border-slate-200 shadow-sm">
          <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-400">
            <Wrench className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-slate-800">Không tìm thấy đơn sửa chữa nào</h3>
          <p className="text-sm text-slate-500 max-w-md mx-auto mt-1 mb-5">
            {keyword
              ? `Không có đơn hàng nào khớp với từ khóa "${keyword}". Vui lòng kiểm tra lại.`
              : 'Bạn chưa có đơn sửa chữa nào trong mục này.'}
          </p>
          <Link
            to="/customer/booking"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-semibold transition-colors shadow-sm"
          >
            + Đặt lịch kiểm tra thiết bị ngay
          </Link>
        </div>
      ) : (
        <>
          {viewMode === 'table' ? (
            /* Compact Table View */
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50/80 border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                      <th className="py-3 px-4">Mã đơn & Ngày tạo</th>
                      <th className="py-3 px-4">Thiết bị</th>
                      <th className="py-3 px-4">Tình trạng lỗi</th>
                      <th className="py-3 px-4">Trạng thái</th>
                      <th className="py-3 px-4 text-right">Chi phí</th>
                      <th className="py-3 px-4 text-center">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {paginatedOrders.map((order) => {
                      const statusCfg = STATUS_CONFIG[order.status_id] || {
                        label: order.status?.status_name || 'Đang cập nhật',
                        color: 'bg-slate-100 text-slate-700 border-slate-200',
                        step: 1,
                      };
                      const deviceName = order.device?.model_name || order.device_model || 'Thiết bị';
                      const brandName = order.device?.brand?.brand_name || order.brand?.brand_name || '';
                      const totalCost = Number(order.total_cost || order.estimated_cost || 0);

                      return (
                        <tr key={order.id} className="hover:bg-slate-50/80 transition-colors">
                          <td className="py-3 px-4 align-middle">
                            <div className="flex flex-col">
                              <span className="font-mono font-bold text-indigo-600">
                                {order.order_code || `RP-#${order.id}`}
                              </span>
                              <span className="text-[11px] text-slate-400 mt-0.5">
                                {(order.created_at || order.createdAt) ? new Date(order.created_at || order.createdAt).toLocaleDateString('vi-VN') : 'Mới đây'}
                              </span>
                            </div>
                          </td>
                          <td className="py-3 px-4 align-middle">
                            <div className="flex flex-col">
                              <span className="font-semibold text-slate-900">
                                {brandName ? `${brandName} ${deviceName}` : deviceName}
                              </span>
                              {order.device?.serial_number && (
                                <span className="text-[10.5px] text-slate-400 font-mono">
                                  SN: {order.device.serial_number}
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="py-3 px-4 align-middle max-w-xs">
                            <p className="text-slate-600 line-clamp-1" title={order.issue_description}>
                              {order.issue_description || 'Kiểm tra tổng quát theo yêu cầu'}
                            </p>
                            {order.technician && (
                              <span className="text-[10.5px] text-slate-400">
                                KTV: {order.technician.full_name}
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-4 align-middle">
                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border ${statusCfg.color}`}>
                              <span className="w-1.5 h-1.5 rounded-full bg-current"></span>
                              {statusCfg.label}
                            </span>
                          </td>
                          <td className="py-3 px-4 align-middle text-right">
                            {totalCost > 0 ? (
                              <span className="font-bold text-emerald-600 text-sm">
                                {totalCost.toLocaleString('vi-VN')} <span className="text-[10px] text-slate-500 font-normal">đ</span>
                              </span>
                            ) : (
                              <span className="text-[11px] text-amber-600 font-medium">Chờ báo giá</span>
                            )}
                          </td>
                          <td className="py-3 px-4 align-middle text-center">
                            <div className="flex items-center justify-center gap-1.5">
                              <button
                                onClick={() => handleOpenOrderDetail(order)}
                                className="p-1.5 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                                title="Xem chi tiết đơn"
                              >
                                <Eye className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setPrintModalOrder(order)}
                                className="p-1.5 text-slate-500 hover:text-indigo-600 hover:bg-slate-100 rounded-lg transition-colors"
                                title="In phiếu tiếp nhận / sửa chữa"
                              >
                                <Printer className="w-4 h-4" />
                              </button>
                              {[6, 7].includes(order.status_id) && (
                                <>
                                  <Link
                                    to={`/customer/warranty?search=${encodeURIComponent(order.order_code || order.id)}`}
                                    className="p-1.5 text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 rounded-lg transition-colors"
                                    title="Xem thẻ bảo hành điện tử"
                                  >
                                    <ShieldCheck className="w-4 h-4" />
                                  </Link>
                                  <button
                                    onClick={() => {
                                      setReviewOrder(order);
                                      setRating(order.review?.rating || 5);
                                      setComment(order.review?.comment || '');
                                      setReviewModalOpen(true);
                                    }}
                                    className="p-1.5 text-amber-500 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-colors"
                                    title={order.review ? 'Xem đánh giá' : 'Đánh giá dịch vụ'}
                                  >
                                    <Star className="w-4 h-4 fill-amber-400" />
                                  </button>
                                </>
                              )}
                              {[1, 2].includes(order.status_id) && (
                                <button
                                  onClick={() => setCancelOrderTarget(order)}
                                  className="p-1.5 text-rose-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                                  title="Hủy đơn"
                                >
                                  <X className="w-4 h-4" />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            /* Card View */
            <div className="grid grid-cols-1 gap-4">
              {paginatedOrders.map((order) => {
                const statusCfg = STATUS_CONFIG[order.status_id] || {
                  label: order.status?.status_name || 'Đang cập nhật',
                  color: 'bg-slate-100 text-slate-700 border-slate-200',
                  step: 1,
                };
                const deviceName = order.device?.model_name || order.device_model || 'Thiết bị chưa rõ tên';
                const brandName = order.device?.brand?.brand_name || order.brand?.brand_name || '';
                const totalCost = Number(order.total_cost || order.estimated_cost || 0);

                return (
                  <div
                    key={order.id}
                    className="bg-white rounded-2xl border border-slate-200/80 hover:border-indigo-200 hover:shadow-md transition-all overflow-hidden"
                  >
                    {/* Header bar */}
                    <div className="px-5 py-3.5 bg-slate-50/70 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span className="font-mono font-bold text-sm text-indigo-600 bg-indigo-50/80 px-2.5 py-1 rounded-lg border border-indigo-100">
                          {order.order_code || `RP-#${order.id}`}
                        </span>
                        <span className="text-xs text-slate-500 flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-slate-400" />
                          Tiếp nhận: {(order.created_at || order.createdAt) ? new Date(order.created_at || order.createdAt).toLocaleDateString('vi-VN') : 'Mới đây'}
                        </span>
                        {order.expected_completion && (
                          <span className="text-xs text-blue-700 font-semibold flex items-center gap-1 bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-200">
                            <Clock className="w-3 h-3 text-blue-600" />
                            Hẹn giao: {formatDateTime(order.expected_completion)}
                          </span>
                        )}
                        {order.is_urgent && (
                          <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-600 border border-rose-200">
                            ⚡ Hỏa tốc
                          </span>
                        )}
                        {order.priority && !['normal', 'low'].includes(String(order.priority).toLowerCase()) && !order.is_urgent && (
                          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                            {String(order.priority).toLowerCase() === 'urgent' ? 'Khẩn cấp' : 'Ưu tiên cao'}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        <span className={`text-xs font-bold px-3 py-1 rounded-full border flex items-center gap-1.5 ${statusCfg.color}`}>
                          <span className="w-1.5 h-1.5 rounded-full bg-current"></span>
                          {statusCfg.label}
                        </span>
                      </div>
                    </div>

                    {/* Main Content */}
                    <div className="p-5">
                      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
                        {/* Left: Device & issue info */}
                        <div className="lg:col-span-7 space-y-2.5">
                          <div>
                            <div className="flex items-center gap-2">
                              <h3 className="text-base font-bold text-slate-900 group-hover:text-indigo-600">
                                {brandName ? `${brandName} ${deviceName}` : deviceName}
                              </h3>
                              {order.device?.color && (
                                <span className="text-xs px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                                  Màu: {order.device.color}
                                </span>
                              )}
                            </div>
                            {order.device?.serial_number && (
                              <p className="text-xs text-slate-500 font-mono mt-0.5">
                                Serial: <span className="text-slate-700 font-medium">{order.device.serial_number}</span>
                                {order.device?.imei && ` • IMEI: ${order.device.imei}`}
                              </p>
                            )}
                          </div>

                          <div className="bg-slate-50/80 rounded-xl p-3 border border-slate-100 text-xs">
                            <span className="font-semibold text-slate-700">Mô tả tình trạng lỗi: </span>
                            <span className="text-slate-600">{order.issue_description || 'Kiểm tra tổng quát theo yêu cầu'}</span>
                          </div>

                          {order.technician && (
                            <div className="flex items-center gap-2 text-xs text-slate-600">
                              <User className="w-3.5 h-3.5 text-indigo-500" />
                              <span>Kỹ thuật viên: </span>
                              <span className="font-semibold text-slate-800">{order.technician.full_name}</span>
                              {order.technician.phone && (
                                <span className="text-slate-400 font-mono">({order.technician.phone})</span>
                              )}
                            </div>
                          )}
                        </div>

                        {/* Right: Pricing & Quick Actions */}
                        <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col items-start lg:items-end justify-between gap-3 border-t lg:border-t-0 lg:border-l border-slate-100 lg:pl-5 pt-3 lg:pt-0">
                          <div>
                            <span className="text-xs text-slate-500 block lg:text-right">Tổng chi phí thanh toán</span>
                            <div className="text-lg font-extrabold text-slate-900 lg:text-right flex items-baseline gap-1 lg:justify-end">
                              {totalCost > 0 ? (
                                <>
                                  <span className="text-emerald-600">{totalCost.toLocaleString('vi-VN')}</span>
                                  <span className="text-xs text-slate-500 font-medium">đ</span>
                                </>
                              ) : (
                                <span className="text-xs font-semibold text-amber-600">Đang kiểm tra & báo giá</span>
                              )}
                            </div>
                            {order.status_id >= 6 && (
                              <span className="text-[11px] text-emerald-700 font-semibold flex items-center gap-1 mt-0.5 lg:justify-end">
                                <ShieldCheck className="w-3.5 h-3.5" /> Có tem & sổ bảo hành điện tử
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-2 flex-wrap w-full lg:w-auto">
                            <button
                              onClick={() => handleOpenOrderDetail(order)}
                              className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
                            >
                              <Eye className="w-3.5 h-3.5 text-slate-500" />
                              Chi tiết
                            </button>

                            <button
                              type="button"
                              onClick={() => setPrintModalOrder(order)}
                              className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
                              title="In phiếu sửa chữa"
                            >
                              <Printer className="w-3.5 h-3.5 text-slate-500" />
                              In phiếu
                            </button>

                            {/* Electronic Warranty Button if completed */}
                            {[6, 7].includes(order.status_id) && (
                              <Link
                                to={`/customer/warranty?search=${encodeURIComponent(order.order_code || order.id)}`}
                                className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 transition-colors"
                              >
                                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                                Thẻ bảo hành
                              </Link>
                            )}

                            {/* Review Button if completed */}
                            {[6, 7].includes(order.status_id) && (
                              <button
                                onClick={() => {
                                  setReviewOrder(order);
                                  setRating(order.review?.rating || 5);
                                  setComment(order.review?.comment || '');
                                  setReviewModalOpen(true);
                                }}
                                className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200 transition-colors"
                              >
                                <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-400" />
                                {order.review ? 'Xem đánh giá' : 'Đánh giá'}
                              </button>
                            )}

                            {/* Cancel button if pending or received */}
                            {[1, 2].includes(order.status_id) && (
                              <button
                                onClick={() => setCancelOrderTarget(order)}
                                className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 transition-colors"
                              >
                                <X className="w-3.5 h-3.5" />
                                Hủy đơn
                              </button>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Progress Mini Stepper */}
                      {order.status_id !== 8 && (
                        <div className="mt-4 pt-3.5 border-t border-slate-100">
                          <div className="relative flex items-center justify-between">
                            {/* Connecting Line */}
                            <div className="absolute left-4 right-4 top-3.5 h-0.5 bg-slate-200 -z-0"></div>
                            <div
                              className="absolute left-4 top-3.5 h-0.5 bg-indigo-600 -z-0 transition-all duration-500"
                              style={{
                                width: `${Math.max(0, Math.min(100, ((statusCfg.step - 1) / 4) * 100))}%`,
                              }}
                            ></div>

                            {[
                              { step: 1, label: 'Tiếp nhận' },
                              { step: 2, label: 'Chẩn đoán' },
                              { step: 3, label: 'Đang sửa' },
                              { step: 4, label: 'Sẵn sàng' },
                              { step: 5, label: 'Đã nhận máy' },
                            ].map((s) => {
                              const isDone = statusCfg.step >= s.step;
                              const isCurrent = statusCfg.step === s.step;
                              return (
                                <div key={s.step} className="flex flex-col items-center z-10">
                                  <div
                                    className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold transition-all ${
                                      isCurrent
                                        ? 'bg-indigo-600 text-white ring-4 ring-indigo-100 scale-110'
                                        : isDone
                                        ? 'bg-indigo-600 text-white'
                                        : 'bg-white border-2 border-slate-300 text-slate-400'
                                    }`}
                                  >
                                    {isDone ? <Check className="w-3 h-3" /> : s.step}
                                  </div>
                                  <span
                                    className={`text-[10.5px] font-medium mt-1 hidden sm:block ${
                                      isCurrent ? 'text-indigo-600 font-bold' : isDone ? 'text-slate-800' : 'text-slate-400'
                                    }`}
                                  >
                                    {s.label}
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Pagination Controls Bar */}
          {filteredOrders.length > 0 && (
            <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
              <div className="flex items-center gap-2 text-slate-500">
                <span>
                  Hiển thị <span className="font-semibold text-slate-800">{(currentPage - 1) * pageSize + 1}</span> -{' '}
                  <span className="font-semibold text-slate-800">
                    {Math.min(currentPage * pageSize, filteredOrders.length)}
                  </span>{' '}
                  trong tổng số <span className="font-semibold text-slate-800">{filteredOrders.length}</span> đơn hàng
                </span>
              </div>

              <div className="flex items-center gap-3 flex-wrap">
                {/* Page Size Selector */}
                <div className="flex items-center gap-2 text-slate-600">
                  <span className="hidden sm:inline">Số đơn / trang:</span>
                  <select
                    value={pageSize}
                    onChange={(e) => setPageSize(Number(e.target.value))}
                    className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  >
                    <option value={5}>5 đơn / trang</option>
                    <option value={10}>10 đơn / trang</option>
                    <option value={20}>20 đơn / trang</option>
                  </select>
                </div>

                {/* Page navigation buttons */}
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-600 disabled:opacity-40 disabled:hover:bg-transparent transition-colors"
                    title="Trang trước"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>

                  {Array.from({ length: totalPages }, (_, i) => i + 1)
                    .filter((page) => {
                      if (totalPages <= 5) return true;
                      return page === 1 || page === totalPages || Math.abs(page - currentPage) <= 1;
                    })
                    .map((page, idx, arr) => {
                      const prev = arr[idx - 1];
                      const hasGap = prev && page - prev > 1;
                      return (
                        <React.Fragment key={page}>
                          {hasGap && <span className="px-1 text-slate-400">...</span>}
                          <button
                            onClick={() => setCurrentPage(page)}
                            className={`w-8 h-8 rounded-lg font-semibold text-xs transition-colors ${
                              currentPage === page
                                ? 'bg-indigo-600 text-white shadow-xs'
                                : 'text-slate-600 hover:bg-slate-100'
                            }`}
                          >
                            {page}
                          </button>
                        </React.Fragment>
                      );
                    })}

                  <button
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                    className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-600 disabled:opacity-40 disabled:hover:bg-transparent transition-colors"
                    title="Trang tiếp theo"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {/* Detail Modal */}
      {detailModalOpen && selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl w-full max-w-3xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
            {/* Modal Header */}
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-bold text-slate-900">
                    Chi Tiết Đơn Sửa Chữa
                  </h2>
                  <span className="font-mono text-sm font-bold text-indigo-600 bg-indigo-50 px-2.5 py-0.5 rounded-lg border border-indigo-200">
                    {selectedOrder.order_code || `RP-#${selectedOrder.id}`}
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  Ngày tiếp nhận: {(selectedOrder.created_at || selectedOrder.createdAt) ? new Date(selectedOrder.created_at || selectedOrder.createdAt).toLocaleString('vi-VN') : 'N/A'}
                </p>
              </div>
              <button
                onClick={() => setDetailModalOpen(false)}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* Device Overview */}
              <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200/80 space-y-3">
                <div className="flex items-center justify-between border-b border-slate-200/60 pb-2.5">
                  <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Thông Tin Thiết Bị & Thời Gian</h4>
                  {selectedOrder.is_urgent && (
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200">
                      ⚡ Hỏa tốc lấy ngay
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                  <div>
                    <span className="text-[11px] text-slate-400 block">Dòng máy</span>
                    <span className="font-bold text-slate-900 text-sm">
                      {selectedOrder.device?.model_name || selectedOrder.device_model || 'Thiết bị'}
                    </span>
                  </div>
                  <div>
                    <span className="text-[11px] text-slate-400 block">Serial / IMEI</span>
                    <span className="font-mono font-medium text-slate-700">
                      {selectedOrder.device?.serial_number || selectedOrder.device?.imei || 'Chưa ghi nhận'}
                    </span>
                  </div>
                  <div>
                    <span className="text-[11px] text-slate-400 block">Màu sắc</span>
                    <span className="font-medium text-slate-700">{selectedOrder.device?.color || 'Mặc định'}</span>
                  </div>
                  <div>
                    <span className="text-[11px] text-slate-400 block">Hẹn giao máy dự kiến</span>
                    <span className="font-bold text-blue-700">
                      {selectedOrder.expected_completion ? formatDateTime(selectedOrder.expected_completion) : 'Đang sắp xếp ca'}
                    </span>
                  </div>
                </div>

                {selectedOrder.technician && (
                  <div className="pt-2 border-t border-slate-200/60 flex items-center justify-between text-xs">
                    <span className="text-slate-500 flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-indigo-600" />
                      Kỹ thuật viên phụ trách: <strong className="text-slate-800">{selectedOrder.technician.full_name}</strong>
                    </span>
                    {selectedOrder.technician.phone && (
                      <a href={`tel:${selectedOrder.technician.phone}`} className="font-mono text-blue-600 hover:underline">
                        SĐT KTV: {selectedOrder.technician.phone}
                      </a>
                    )}
                  </div>
                )}
              </div>

              {/* Quotation Review & Approval Box (Nếu đơn đang kiểm tra / báo giá) */}
              {[3, 4].includes(selectedOrder.status_id) && (
                <div className="p-4 rounded-2xl bg-amber-50/90 border border-amber-200 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-amber-900 font-bold text-sm">
                      <AlertCircle className="w-5 h-5 text-amber-600 shrink-0" />
                      <span>Báo Giá Sửa Chữa Chờ Bạn Xác Nhận</span>
                    </div>
                    <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-amber-200/60 text-amber-900">
                      Minh bạch 100%
                    </span>
                  </div>
                  <p className="text-xs text-amber-900/90 leading-relaxed">
                    Kỹ thuật viên đã kiểm tra tình trạng máy và gửi phương án sửa chữa kèm bảng giá linh kiện chính hãng. Vui lòng xác nhận đồng ý để kỹ thuật viên bắt đầu thay thế linh kiện, hoặc liên hệ để được tư vấn thêm.
                  </p>
                  <div className="flex flex-wrap items-center gap-2.5 pt-1">
                    {approvedQuotations.includes(selectedOrder.id) ? (
                      <div className="px-4 py-2 bg-emerald-100 text-emerald-800 rounded-xl text-xs font-bold flex items-center gap-1.5 border border-emerald-300">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        <span>Bạn đã duyệt báo giá này. Kỹ thuật viên đang tiến hành sửa chữa!</span>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleApproveQuotation(selectedOrder.id)}
                        className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 cursor-pointer"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Xác Nhận Duyệt Báo Giá</span>
                      </button>
                    )}
                    {selectedOrder.technician?.phone && (
                      <a
                        href={`tel:${selectedOrder.technician.phone}`}
                        className="px-3.5 py-2 bg-white hover:bg-amber-100/60 text-amber-900 border border-amber-300 rounded-xl text-xs font-semibold transition-colors flex items-center gap-1.5"
                      >
                        <Phone className="w-3.5 h-3.5 text-amber-600" />
                        <span>Gọi KTV ({selectedOrder.technician.phone})</span>
                      </a>
                    )}
                  </div>
                </div>
              )}

              {/* Issue & Tech Diagnosis */}
              <div className="space-y-3">
                <div className="bg-amber-50/70 border border-amber-200/70 rounded-2xl p-4">
                  <h4 className="text-xs font-bold text-amber-800 uppercase tracking-wider mb-1">Hiện tượng lỗi khách báo</h4>
                  <p className="text-sm text-amber-950 font-medium">{selectedOrder.issue_description || 'Không có mô tả chi tiết'}</p>
                </div>

                {(selectedOrder.technician_diagnosis || selectedOrder.technician_note) && (
                  <div className="bg-indigo-50/70 border border-indigo-200/70 rounded-2xl p-4 space-y-1">
                    <h4 className="text-xs font-bold text-indigo-800 uppercase tracking-wider mb-1">Chẩn đoán từ kỹ thuật viên</h4>
                    <p className="text-sm text-indigo-950 font-medium">{selectedOrder.technician_diagnosis || selectedOrder.technician_note}</p>
                    {selectedOrder.repair_method && (
                      <p className="text-xs text-indigo-700 pt-1 border-t border-indigo-100">
                        <strong>Phương án xử lý:</strong> {selectedOrder.repair_method}
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* Services and Spare Parts Breakdown */}
              <div className="border border-slate-200 rounded-2xl overflow-hidden">
                <div className="bg-slate-50 px-4 py-3 border-b border-slate-200 font-bold text-sm text-slate-800 flex items-center justify-between">
                  <span>Dịch Vụ Sửa Chữa & Linh Kiện Thay Thế</span>
                  <span className="text-xs font-normal text-slate-500">Ký tên linh kiện & bảo hành chuẩn</span>
                </div>
                <div className="divide-y divide-slate-100">
                  {/* Services */}
                  {selectedOrder.orderServices && selectedOrder.orderServices.length > 0 ? (
                    selectedOrder.orderServices.map((item, idx) => (
                      <div key={idx} className="p-4 flex items-center justify-between text-sm">
                        <div className="flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full bg-indigo-600"></span>
                          <span className="font-semibold text-slate-800">
                            {item.service?.service_name || 'Dịch vụ kỹ thuật'}
                          </span>
                        </div>
                        <span className="font-bold text-slate-900">
                          {Number(item.price_applied ?? item.price ?? item.service?.base_price ?? 0).toLocaleString('vi-VN')} đ
                        </span>
                      </div>
                    ))
                  ) : null}

                  {/* Spare parts */}
                  {selectedOrder.orderSpareParts && selectedOrder.orderSpareParts.length > 0 ? (
                    selectedOrder.orderSpareParts.map((item, idx) => (
                      <div key={idx} className="p-4 flex items-center justify-between text-sm">
                        <div className="flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full bg-emerald-600"></span>
                          <div>
                            <span className="font-semibold text-slate-800">
                              {item.sparePart?.part_name || 'Linh kiện thay thế'}
                            </span>
                            <span className="text-xs text-slate-500 ml-2">x {item.quantity || 1}</span>
                          </div>
                        </div>
                        <span className="font-bold text-slate-900">
                          {Number((item.price_applied ?? item.unit_price ?? item.sparePart?.unit_price ?? 0) * (item.quantity || 1)).toLocaleString('vi-VN')} đ
                        </span>
                      </div>
                    ))
                  ) : null}

                  {(!selectedOrder.orderServices?.length && !selectedOrder.orderSpareParts?.length) && (
                    <div className="p-4 text-center text-sm text-slate-500 italic">
                      Chưa có dịch vụ hoặc linh kiện cụ thể được lập biểu phí (Đang trong giai đoạn chẩn đoán).
                    </div>
                  )}
                </div>

                {/* Total Summary Breakdown */}
                <div className="bg-slate-50 p-4 border-t border-slate-200 space-y-2 text-xs">
                  {Number(selectedOrder.deposit_amount) > 0 && (
                    <div className="flex justify-between text-emerald-600 font-semibold">
                      <span>Đã đặt cọc trước:</span>
                      <span>-{Number(selectedOrder.deposit_amount).toLocaleString('vi-VN')} đ</span>
                    </div>
                  )}
                  {Number(selectedOrder.discount_amount) > 0 && (
                    <div className="flex justify-between text-indigo-600 font-semibold">
                      <span>Ưu đãi / Chiết khấu thành viên:</span>
                      <span>-{Number(selectedOrder.discount_amount).toLocaleString('vi-VN')} đ</span>
                    </div>
                  )}
                  <div className="pt-2 border-t border-slate-200 flex items-center justify-between">
                    <div>
                      <span className="font-bold text-slate-900 text-sm block">Tổng cộng thanh toán:</span>
                      <span className="text-[11px] text-slate-400">
                        {selectedOrder.warranty_period_months ? `Bảo hành ${selectedOrder.warranty_period_months} tháng chính hãng` : 'Bảo hành chuẩn 1 đổi 1'}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="text-lg font-black text-indigo-600">
                        {Number(selectedOrder.total_cost || selectedOrder.estimated_cost || 0).toLocaleString('vi-VN')} đ
                      </span>
                      <div className="text-[10.5px] mt-0.5">
                        {selectedOrder.payment_status === 'paid' ? (
                          <span className="text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">Đã thanh toán</span>
                        ) : selectedOrder.payment_status === 'partially_paid' ? (
                          <span className="text-amber-700 font-bold bg-amber-50 px-2 py-0.5 rounded border border-amber-200">Đã cọc 1 phần</span>
                        ) : (
                          <span className="text-slate-500 font-medium">Thanh toán khi nhận máy</span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Handover & Acceptance Summary when delivered */}
              {(selectedOrder.status_id === 7 || selectedOrder.handover_receiver_name || selectedOrder.handover_notes) && (
                <HandoverSummaryCard order={selectedOrder} />
              )}

              {/* Attachments / Photos */}
              {selectedOrder.attachments && selectedOrder.attachments.length > 0 && (
                <div>
                  <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Hình Ảnh / Biên Bản Đính Kèm</h4>
                  <OrderAttachmentsManager
                    orderId={selectedOrder.id}
                    order={selectedOrder}
                    initialAttachments={selectedOrder.attachments}
                    readOnly={true}
                  />
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
              <button
                onClick={() => setDetailModalOpen(false)}
                className="px-4 py-2 text-sm font-semibold rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-100 transition-colors"
              >
                Đóng
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPrintModalOrder(selectedOrder)}
                  className="flex items-center gap-1.5 px-3.5 py-2 text-sm font-semibold rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-100 transition-colors"
                  title="In phiếu sửa chữa"
                >
                  <Printer className="w-4 h-4 text-slate-500" />
                  <span>In phiếu</span>
                </button>

                {[6, 7].includes(selectedOrder.status_id) && (
                  <>
                    <Link
                      to={`/customer/warranty?search=${encodeURIComponent(selectedOrder.order_code || selectedOrder.id)}`}
                      className="flex items-center gap-1.5 px-3.5 py-2 text-sm font-semibold rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 transition-colors"
                    >
                      <ShieldCheck className="w-4 h-4 text-emerald-600" />
                      <span>Sổ bảo hành</span>
                    </Link>
                    <button
                      onClick={() => {
                        setDetailModalOpen(false);
                        setReviewOrder(selectedOrder);
                        setRating(selectedOrder.review?.rating || 5);
                        setComment(selectedOrder.review?.comment || '');
                        setReviewModalOpen(true);
                      }}
                      className="flex items-center gap-1.5 px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-sm font-semibold shadow-xs transition-colors"
                    >
                      <Star className="w-4 h-4 fill-white" />
                      Đánh giá dịch vụ
                    </button>
                  </>
                )}

                {[1, 2].includes(selectedOrder.status_id) && (
                  <button
                    onClick={() => {
                      setDetailModalOpen(false);
                      setCancelOrderTarget(selectedOrder);
                    }}
                    className="px-4 py-2 text-sm font-semibold rounded-xl bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200 transition-colors"
                  >
                    Yêu cầu hủy lịch
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Professional Print Voucher Modal */}
      <PrintOrderVoucherModal
        isOpen={!!printModalOrder}
        onClose={() => setPrintModalOrder(null)}
        order={printModalOrder}
      />

      {/* Review Modal */}
      {reviewModalOpen && reviewOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden border border-slate-100">
            <div className="px-6 py-4 bg-amber-50 border-b border-amber-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Star className="w-5 h-5 text-amber-500 fill-amber-400" />
                <h3 className="text-base font-bold text-amber-900">Đánh Giá Dịch Vụ Sửa Chữa</h3>
              </div>
              <button
                onClick={() => setReviewModalOpen(false)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitReview} className="p-6 space-y-5">
              {reviewSuccess ? (
                <div className="text-center py-8">
                  <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto mb-2 animate-bounce" />
                  <h4 className="text-lg font-bold text-slate-800">Cảm ơn bạn đã đánh giá!</h4>
                  <p className="text-sm text-slate-500 mt-1">
                    Ý kiến đóng góp quý báu của bạn giúp FixMate nâng cao chất lượng dịch vụ tốt hơn mỗi ngày.
                  </p>
                </div>
              ) : (
                <>
                  <div className="text-center">
                    <p className="text-xs text-slate-500 mb-1">Mã đơn: {reviewOrder.order_code}</p>
                    <p className="font-bold text-slate-800">
                      Bạn hài lòng với dịch vụ sửa chữa thiết bị {reviewOrder.device?.model_name || reviewOrder.device_model} chứ?
                    </p>

                    {/* Star Rating selector */}
                    <div className="flex items-center justify-center gap-2 my-4">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          type="button"
                          key={star}
                          onMouseEnter={() => setHoverRating(star)}
                          onMouseLeave={() => setHoverRating(0)}
                          onClick={() => setRating(star)}
                          className="p-1 text-slate-300 hover:scale-125 transition-transform"
                        >
                          <Star
                            className={`w-8 h-8 transition-colors ${
                              (hoverRating || rating) >= star
                                ? 'text-amber-400 fill-amber-400'
                                : 'text-slate-200'
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                    <span className="text-xs font-semibold text-amber-600">
                      {rating === 5 && 'Tuyệt vời, trên cả mong đợi (5/5)'}
                      {rating === 4 && 'Rất hài lòng (4/5)'}
                      {rating === 3 && 'Bình thường, chấp nhận được (3/5)'}
                      {rating === 2 && 'Cần cải thiện chất lượng (2/5)'}
                      {rating === 1 && 'Rất không hài lòng (1/5)'}
                    </span>
                  </div>

                  {/* Quick Tags */}
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-2">Chọn nhanh điểm nổi bật:</label>
                    <div className="flex flex-wrap gap-2">
                      {QUICK_TAGS.map((tag) => (
                        <button
                          type="button"
                          key={tag}
                          onClick={() => {
                            if (!comment.includes(tag)) {
                              setComment(prev => prev ? `${prev} - ${tag}` : tag);
                            }
                          }}
                          className="text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-indigo-50 hover:border-indigo-200 text-slate-600 transition-colors"
                        >
                          + {tag}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Comment Input */}
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1.5">
                      Góp ý hoặc nhận xét chi tiết (tùy chọn)
                    </label>
                    <textarea
                      rows={3}
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      placeholder="Chia sẻ trải nghiệm của bạn về thời gian sửa, tay nghề kỹ thuật viên, thái độ phục vụ..."
                      className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                    ></textarea>
                  </div>

                  {/* Buttons */}
                  <div className="flex items-center justify-end gap-2.5 pt-2">
                    <button
                      type="button"
                      onClick={() => setReviewModalOpen(false)}
                      className="px-4 py-2 text-sm font-semibold rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-50 transition-colors"
                    >
                      Bỏ qua
                    </button>
                    <button
                      type="submit"
                      disabled={submittingReview}
                      className="flex items-center gap-2 px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-semibold shadow-xs transition-colors disabled:opacity-50"
                    >
                      {submittingReview ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                      Gửi đánh giá
                    </button>
                  </div>
                </>
              )}
            </form>
          </div>
        </div>
      )}

      {/* Cancel Order Confirm Modal */}
      {cancelOrderTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden p-6 space-y-4">
            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto">
              <AlertCircle className="w-6 h-6" />
            </div>
            <div className="text-center">
              <h3 className="text-lg font-bold text-slate-900">Xác nhận hủy lịch sửa chữa</h3>
              <p className="text-sm text-slate-500 mt-1">
                Bạn có chắc chắn muốn hủy đơn hàng <span className="font-bold text-slate-800">{cancelOrderTarget.order_code}</span>?
              </p>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1.5">Lý do hủy đơn:</label>
              <textarea
                rows={2}
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                placeholder="Ví dụ: Đổi lịch bận việc, tự khắc phục được..."
                className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
              ></textarea>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setCancelOrderTarget(null)}
                className="px-4 py-2 text-sm font-semibold rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-50 transition-colors"
              >
                Giữ lại đơn
              </button>
              <button
                type="button"
                disabled={cancelling}
                onClick={handleConfirmCancel}
                className="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-sm font-semibold transition-colors disabled:opacity-50"
              >
                {cancelling ? 'Đang hủy...' : 'Đồng ý hủy đơn'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomerOrdersPage;
