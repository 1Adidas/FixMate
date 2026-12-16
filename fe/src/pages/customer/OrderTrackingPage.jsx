import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  Search,
  CheckCircle2,
  Clock,
  Wrench,
  UserCheck,
  ShieldCheck,
  AlertCircle,
  Smartphone,
  PhoneCall,
  Calendar,
  Layers,
  ArrowRight,
  Sparkles,
  MapPin,
  RefreshCw,
  Award,
  ChevronRight,
  HelpCircle,
  Printer,
  FileText,
  Check,
  Cpu,
  BatteryCharging,
  Zap,
  Home,
} from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';
import { useAuth } from '../../context/AuthContext';
import { ordersApi } from '../../api/orders.api';
import { formatCurrency, formatDateTime, formatDate } from '../../utils/formatters';
import { PrintOrderVoucherModal } from '../../components/orders/PrintOrderVoucherModal';
import HandoverSummaryCard from '../../components/orders/HandoverSummaryCard';
import toast from 'react-hot-toast';

export const OrderTrackingPage = () => {
  const { settings } = useSettings();
  const { user, isAuthenticated, role } = useAuth();
  const isCustomer = isAuthenticated && role === 'Customer';
  const hotline = settings?.store_hotline || settings?.hotline || '1900 6868';

  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') || '';

  const [keyword, setKeyword] = useState(initialQuery);
  const [loading, setLoading] = useState(false);
  const [orders, setOrders] = useState([]);
  const [selectedOrderIndex, setSelectedOrderIndex] = useState(0);
  const [hasSearched, setHasSearched] = useState(false);
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);

  useEffect(() => {
    if (initialQuery.trim()) {
      executeSearch(initialQuery.trim());
    }
  }, [initialQuery]);

  const executeSearch = async (term) => {
    if (!term.trim()) return;
    setLoading(true);
    setHasSearched(true);
    try {
      const isPhone = /^[0-9+ ]{8,15}$/.test(term.trim());
      const params = isPhone ? { phone: term.trim() } : { code: term.trim() };
      const res = await ordersApi.publicTrack(params);
      const list = res?.data?.data || res?.data || [];
      const validList = Array.isArray(list) ? list : [];
      setOrders(validList);
      setSelectedOrderIndex(0);

      if (validList.length === 0) {
        toast.error('Không tìm thấy thông tin đơn sửa chữa phù hợp');
      } else {
        toast.success(`Tìm thấy ${validList.length} phiếu sửa chữa`);
      }
    } catch (err) {
      console.error(err);
      toast.error('Không thể tra cứu thông tin. Vui lòng kiểm tra lại');
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (!keyword.trim()) {
      toast.error('Vui lòng nhập Mã đơn hàng hoặc Số điện thoại');
      return;
    }
    setSearchParams({ q: keyword.trim() });
    executeSearch(keyword.trim());
  };

  const activeOrder = orders[selectedOrderIndex] || null;

  // 5 bước tiến độ chuẩn
  const getProgressStage = (statusId) => {
    if (statusId === 1) return 1;
    if (statusId === 2) return 2;
    if ([3, 4, 5].includes(statusId)) return 3;
    if (statusId === 6) return 4;
    if (statusId === 7) return 5;
    return 1;
  };

  const currentStage = activeOrder ? getProgressStage(activeOrder.status_id) : 1;

  const stages = [
    {
      num: 1,
      title: 'Tiếp Nhận Đơn',
      desc: 'Hệ thống đã nhận yêu cầu từ khách',
      icon: Clock,
    },
    {
      num: 2,
      title: 'Phân Bổ KTV',
      desc: 'Chỉ định KTV chuyên sâu phụ trách',
      icon: UserCheck,
    },
    {
      num: 3,
      title: 'Bắt Đầu Sửa Chữa',
      desc: 'Kiểm tra pan bệnh & thay thế linh kiện',
      icon: Wrench,
    },
    {
      num: 4,
      title: 'Kiểm Định KCS',
      desc: 'Nghiệm thu 12 tiêu chí chất lượng',
      icon: ShieldCheck,
    },
    {
      num: 5,
      title: 'Sẵn Sàng Bàn Giao',
      desc: 'Đã hoàn tất & kích hoạt bảo hành',
      icon: CheckCircle2,
    },
  ];

  return (
    <div>
      {/* ── Breadcrumb Hero Banner (Sleek Tech Gradient) ────────────────────── */}
      <section
        className="relative py-8 sm:py-12 overflow-hidden text-white bg-slate-950"
        style={{
          backgroundImage: "url('/images/bg-breadcrumb-hero.jpg')",
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        {/* Dark overlay — giữ chữ trắng nổi rõ */}
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-900/80 to-blue-950/90 pointer-events-none" />
        {/* Ambient lighting */}
        <div className="absolute top-0 right-1/4 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 w-60 h-60 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex items-center gap-1.5 text-blue-300/80 text-xs mb-2.5 font-normal">
            <Link to="/" className="hover:text-white transition-colors">Trang chủ</Link>
            <ChevronRight className="w-3.5 h-3.5 opacity-60" />
            <span className="text-white font-medium">Tra cứu đơn sửa chữa</span>
          </nav>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/20 text-blue-200 border border-blue-400/30 backdrop-blur-md text-[11px] font-semibold mb-2">
                <Sparkles className="w-3.5 h-3.5 text-blue-300" />
                <span>Tra cứu minh bạch — Nhật ký kỹ thuật viên theo thời gian thực</span>
              </div>
              <h1 className="text-xl sm:text-2xl lg:text-3xl font-black tracking-tight text-white leading-tight">
                Theo Dõi Tiến Độ Sửa Chữa
              </h1>
              <p className="text-xs sm:text-sm text-slate-200 mt-1.5 max-w-xl leading-relaxed font-normal">
                Nhập mã phiếu tiếp nhận hoặc số điện thoại để kiểm tra trạng thái máy, chi tiết linh kiện và hóa đơn bảo hành.
              </p>
            </div>

            <div className="flex items-center gap-3 bg-white/10 backdrop-blur-md px-4 py-2.5 rounded-2xl border border-white/15 shrink-0">
              <PhoneCall className="w-4 h-4 text-emerald-400" />
              <div>
                <p className="text-[10px] text-blue-200">Hỗ trợ tra cứu nhanh:</p>
                <p className="text-xs font-bold text-white tracking-wide">
                  {hotline}
                </p>
              </div>
            </div>
          </div>

          {/* 3 Trust highlight pills */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-6 pt-4 border-t border-white/15">
            <div className="flex items-center gap-2.5 text-xs text-slate-200 font-medium">
              <span className="w-6 h-6 rounded-lg bg-amber-400/15 border border-amber-400/25 flex items-center justify-center shrink-0">
                <Zap className="w-3.5 h-3.5 text-amber-300" />
              </span>
              <span>Cập nhật trạng thái từng bước</span>
            </div>
            <div className="flex items-center gap-2.5 text-xs text-slate-200 font-medium">
              <span className="w-6 h-6 rounded-lg bg-emerald-400/15 border border-emerald-400/25 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" />
              </span>
              <span>Ký tên niêm phong linh kiện</span>
            </div>
            <div className="flex items-center gap-2.5 text-xs text-slate-200 font-medium">
              <span className="w-6 h-6 rounded-lg bg-blue-400/15 border border-blue-400/25 flex items-center justify-center shrink-0">
                <Clock className="w-3.5 h-3.5 text-blue-300" />
              </span>
              <span>Ước tính thời gian nhận máy chính xác</span>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
        {/* Search Bar */}
        <form onSubmit={handleSearchSubmit} className="max-w-2xl mx-auto">
          <div className="p-2 rounded-3xl bg-white shadow-sm flex flex-col sm:flex-row items-center gap-2 transition-colors">
            <div className="flex-1 flex items-center gap-2.5 px-4 py-2 w-full">
              <Search className="w-4 h-4 text-slate-400 shrink-0" />
              <input
                type="text"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="Nhập mã đơn (RP-2026...) hoặc Số điện thoại..."
                className="w-full bg-transparent text-slate-900 placeholder-slate-400 text-sm focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full sm:w-auto px-6 py-2.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shrink-0 transition-colors shadow-xs flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>Đang Tra Cứu...</span>
                </>
              ) : (
                <>
                  <span>Tra Cứu Tiến Độ</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </div>
        </form>

        {isCustomer && (
          <div className="max-w-2xl mx-auto flex flex-wrap items-center justify-between gap-2.5 px-4 py-2.5 rounded-2xl bg-blue-50/80 border border-blue-200/70 text-xs shadow-2xs">
            {user?.phone ? (
              <button
                type="button"
                onClick={() => {
                  setKeyword(user.phone);
                  setSearchParams({ q: user.phone });
                  executeSearch(user.phone);
                }}
                className="inline-flex items-center gap-1.5 text-blue-700 hover:text-blue-900 font-medium transition-colors cursor-pointer"
              >
                <span>🔍 Tra cứu nhanh theo SĐT của bạn: <strong className="underline decoration-blue-400 font-bold">{user.phone}</strong></span>
              </button>
            ) : (
              <span className="text-slate-600">Đang đăng nhập với tài khoản: <strong>{user?.full_name}</strong></span>
            )}
            <Link
              to="/customer/orders"
              className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-800 font-bold transition-colors ml-auto"
            >
              <span>Xem Cổng Đơn Hàng Của Tôi</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        )}

      {/* RESULT SECTION */}
      {activeOrder && (
        <div className="space-y-6">
          {/* Multiple orders tabs if found by phone */}
          {orders.length > 1 && (
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              <span className="text-xs text-slate-500 font-semibold shrink-0">Các phiếu sửa của bạn:</span>
              {orders.map((ord, idx) => (
                <button
                  key={ord.id}
                  type="button"
                  onClick={() => setSelectedOrderIndex(idx)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 ${
                    selectedOrderIndex === idx
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'bg-slate-100/80 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  #{ord.order_code} ({ord.device?.model_name || 'Thiết bị'})
                </button>
              ))}
            </div>
          )}

          {/* Authentic Electronic Service Ticket Container */}
          <div className="bg-white rounded-3xl shadow-sm p-6 sm:p-10 space-y-8">
            {/* Header: Store badge, Order Code, Print Action */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-1 rounded-xl bg-blue-50 text-blue-700 text-xs font-bold font-mono">
                    #{activeOrder.order_code}
                  </span>
                  <span className="text-xs text-slate-400">• Ngày tiếp nhận: {formatDate(activeOrder.created_at)}</span>

                  {activeOrder.expected_completion && (
                    <span className="px-2.5 py-1 rounded-xl bg-amber-50 text-amber-800 border border-amber-200/80 text-xs font-semibold inline-flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-amber-600" />
                      <span>Hẹn trả: {formatDateTime(activeOrder.expected_completion)}</span>
                    </span>
                  )}

                  {(activeOrder.has_passcode || activeOrder.passcode) && (
                    <span className="px-2.5 py-1 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200/80 text-[11px] font-medium inline-flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Mật khẩu: Đã bàn giao</span>
                    </span>
                  )}
                </div>

                <h2 className="text-lg sm:text-2xl font-black text-slate-900 tracking-tight">
                  {activeOrder.device?.model_name && activeOrder.device?.brand?.brand_name &&
                   activeOrder.device.model_name.toLowerCase().includes(activeOrder.device.brand.brand_name.toLowerCase())
                    ? activeOrder.device.model_name
                    : `${activeOrder.device?.brand?.brand_name || ''} ${activeOrder.device?.model_name || 'Thiết bị'}`.trim()}
                </h2>
                <div className="font-mono text-[11px] text-slate-400 tracking-widest">
                  ||| | ||||| || |||||| | ||| |||| | |||||
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
                <button
                  type="button"
                  onClick={() => setIsPrintModalOpen(true)}
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-sm transition-colors"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>In Phiếu A4 Chuẩn ERP</span>
                </button>

                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>In Nhanh</span>
                </button>

                <span
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 shadow-2xs ${
                    activeOrder.status_id === 6 || activeOrder.status_id === 7
                      ? 'bg-emerald-50 text-emerald-800'
                      : activeOrder.status_id === 8
                      ? 'bg-rose-50 text-rose-800'
                      : 'bg-blue-50 text-blue-800'
                  }`}
                >
                  <span className="w-2 h-2 rounded-full bg-current animate-pulse" />
                  <span>{activeOrder.status?.status_name || 'Đang xử lý'}</span>
                </span>
              </div>
            </div>

            {/* 5-STAGE PROGRESS STEPPER */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Tiến Trình Kỹ Thuật Viên Xử Lý
              </h3>

              {activeOrder.status_id === 8 ? (
                <div className="p-5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 flex items-center gap-3">
                  <AlertCircle className="w-5 h-5 shrink-0 text-rose-600" />
                  <div>
                    <div className="text-sm font-bold">Đơn hàng này đã bị hủy</div>
                    <p className="text-xs text-rose-700 mt-0.5">
                      Đơn sửa chữa đã kết thúc ở trạng thái Đã hủy. Nếu cần hỗ trợ hoặc đặt lịch mới, vui lòng liên hệ cửa hàng hoặc tạo lịch hẹn mới.
                    </p>
                  </div>
                </div>
              ) : (
              <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
                {stages.map((st) => {
                  const Icon = st.icon;
                  const isDone = currentStage > st.num;
                  const isCurrent = currentStage === st.num;
                  return (
                    <div
                      key={st.num}
                      className={`p-4 rounded-2xl transition-all flex flex-col justify-between ${
                        isDone
                          ? 'bg-emerald-50/70 text-emerald-950'
                          : isCurrent
                          ? 'bg-blue-50/90 text-blue-950 shadow-xs ring-2 ring-blue-500/20'
                          : 'bg-slate-100/60 text-slate-400'
                      }`}
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span
                            className={`w-7 h-7 rounded-full text-xs font-bold flex items-center justify-center ${
                              isDone
                                ? 'bg-emerald-600 text-white'
                                : isCurrent
                                ? 'bg-blue-600 text-white'
                                : 'bg-slate-200 text-slate-500'
                            }`}
                          >
                            {isDone ? <CheckCircle2 className="w-4 h-4" /> : st.num}
                          </span>
                          <Icon
                            className={`w-4 h-4 ${
                              isDone ? 'text-emerald-600' : isCurrent ? 'text-blue-600' : 'text-slate-300'
                            }`}
                          />
                        </div>

                        <div className="text-xs font-bold leading-snug text-slate-900">{st.title}</div>
                        <p className="text-[11px] text-slate-500 leading-tight">{st.desc}</p>
                      </div>

                      {isCurrent && (
                        <div className="mt-3 pt-2 border-t border-blue-200/60">
                          <span className="text-[10px] font-bold text-blue-700 uppercase tracking-wider block">
                            ● Đang thực hiện
                          </span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
              )}
            </div>

            {/* TWO MAIN COLUMNS: TECHNICIAN & DIAGNOSIS */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
              {/* Thẻ Kỹ Thuật Viên Phụ Trách Thực Tế */}
              <div className="p-5 rounded-3xl bg-slate-50/80 space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                    <UserCheck className="w-4 h-4 text-blue-600" />
                    <span>Kỹ Thuật Viên Phụ Trách Ca Sửa</span>
                  </h4>
                  <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-700">
                    Bậc 4/5 Phần Cứng
                  </span>
                </div>

                {activeOrder.technician ? (
                  <div className="space-y-3.5">
                    <div className="flex items-center gap-3.5">
                      <div className="relative shrink-0">
                        <img
                          src={activeOrder.technician.avatar || "/images/vn-chief-tech.jpg"}
                          alt={activeOrder.technician.full_name}
                          className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl object-cover shadow-sm border border-slate-200/80"
                          style={{ width: '60px', height: '60px' }}
                        />
                        <span className="absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full bg-emerald-500 border-2 border-white ring-1 ring-emerald-400" title="Đang trực ca" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-sm sm:text-base font-bold text-slate-900 leading-snug">
                          {activeOrder.technician.full_name}
                        </div>
                        <p className="text-xs text-blue-600 font-medium mt-0.5">
                          {activeOrder.technician.specialty || 'Chuyên viên kỹ thuật FixMate (ESD Certified)'}
                        </p>
                        <div className="flex items-center gap-2 mt-1 text-[11px] text-slate-500">
                          <span className="inline-flex items-center gap-1 text-emerald-600 font-semibold">
                            ● Đã phân công trực tiếp
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-slate-200/60 space-y-2 text-xs text-slate-600">
                      <div className="flex justify-between items-center">
                        <span className="text-slate-500">Đường dây nóng KTV:</span>
                        <a
                          href={`tel:${activeOrder.technician.phone || '19006868'}`}
                          className="font-bold font-mono text-blue-600 hover:text-blue-700 bg-blue-50/80 hover:bg-blue-100/80 px-2.5 py-1 rounded-lg transition-colors inline-flex items-center gap-1.5"
                        >
                          <PhoneCall className="w-3.5 h-3.5 text-blue-600" />
                          <span>{activeOrder.technician.phone || '1900 6868'}</span>
                        </a>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-slate-500">Trạng thái KTV:</span>
                        <strong className="text-emerald-700 font-semibold bg-emerald-50 px-2 py-0.5 rounded-md inline-flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                          <span>Đang trực tiếp xử lý máy</span>
                        </strong>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="py-4 text-center space-y-1.5">
                    <Clock className="w-6 h-6 text-slate-400 mx-auto" />
                    <p className="text-xs font-semibold text-slate-700">
                      Hệ thống đang điều phối kỹ thuật viên...
                    </p>
                    <p className="text-[11px] text-slate-500">
                      Kỹ thuật viên chuyên sâu đúng dòng máy và đang rảnh sẽ tiếp nhận trong ít phút.
                    </p>
                  </div>
                )}
              </div>

              {/* Thẻ Chẩn Đoán & Chi Phí Thực Tế */}
              <div className="p-5 rounded-3xl bg-slate-50/80 space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                  <Wrench className="w-4 h-4 text-blue-600" />
                  <span>Chẩn Đoán Pan Bệnh & Chi Phí</span>
                </h4>

                <div className="space-y-2 text-xs">
                  <div>
                    <span className="text-slate-500 font-medium">Sự cố ghi nhận từ khách:</span>
                    <p className="text-slate-800 font-medium mt-1 bg-white p-3 rounded-2xl shadow-2xs">
                      {activeOrder.issue_description || 'Kiểm tra tổng thể'}
                    </p>
                  </div>

                  {activeOrder.technician_diagnosis && (
                    <div>
                      <span className="text-blue-700 font-bold">Kết luận chẩn đoán của KTV:</span>
                      <p className="text-slate-800 font-semibold mt-1 bg-blue-50/80 p-3 rounded-2xl">
                        {activeOrder.technician_diagnosis}
                      </p>
                    </div>
                  )}

                  {/* Chi tiết phân bổ chi phí nếu có */}
                  {(parseFloat(activeOrder.labor_cost) > 0 || parseFloat(activeOrder.parts_cost) > 0 || parseFloat(activeOrder.deposit_amount) > 0) && (
                    <div className="p-3 bg-white rounded-2xl border border-slate-200/80 space-y-1.5 text-[11px]">
                      {parseFloat(activeOrder.parts_cost) > 0 && (
                        <div className="flex justify-between text-slate-600">
                          <span>Chi phí linh kiện:</span>
                          <span className="font-semibold text-slate-800">{formatCurrency(activeOrder.parts_cost)}</span>
                        </div>
                      )}
                      {parseFloat(activeOrder.labor_cost) > 0 && (
                        <div className="flex justify-between text-slate-600">
                          <span>Tiền công kỹ thuật:</span>
                          <span className="font-semibold text-slate-800">{formatCurrency(activeOrder.labor_cost)}</span>
                        </div>
                      )}
                      {parseFloat(activeOrder.deposit_amount) > 0 && (
                        <div className="flex justify-between text-emerald-700 font-medium">
                          <span>Đã đặt cọc / tạm ứng:</span>
                          <span>- {formatCurrency(activeOrder.deposit_amount)}</span>
                        </div>
                      )}
                      {activeOrder.payment_status && (
                        <div className="flex justify-between pt-1 border-t border-slate-100 text-slate-500">
                          <span>Trạng thái thanh toán:</span>
                          <span className="font-bold text-slate-800 uppercase">
                            {activeOrder.payment_status === 'paid'
                              ? '✓ Đã thanh toán đủ'
                              : (activeOrder.payment_status === 'partially_paid' || activeOrder.payment_status === 'deposit')
                              ? 'Đã cọc / Tạm ứng'
                              : 'Chưa thanh toán'}
                          </span>
                        </div>
                      )}
                    </div>
                  )}

                  <div className="pt-2 border-t border-slate-200/60 flex justify-between items-baseline">
                    <div>
                      <span className="text-slate-500 font-medium">Chi phí thanh toán:</span>
                      <div className="text-lg font-black text-blue-600">
                        {parseFloat(activeOrder.total_cost) > 0
                          ? formatCurrency(activeOrder.total_cost)
                          : 'Báo giá sau kiểm tra'}
                      </div>
                    </div>

                    <div className="text-right">
                      <span className="text-slate-500 font-medium">Bảo hành điện tử:</span>
                      <div className="text-xs font-bold text-slate-900">
                        {activeOrder.warranty_period_months || 6} tháng (1 đổi 1)
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Biên bản Bàn giao & Nghiệm thu (hiển thị khi đơn đã bàn giao hoặc có ghi nhận người nhận) */}
            {(activeOrder.status_id === 7 || activeOrder.handover_receiver_name || activeOrder.handover_notes) && (
              <HandoverSummaryCard order={activeOrder} currentUser={user} />
            )}

            {/* BẢNG KIỂM TRA CHẤT LƯỢNG NGHIỆM THU KCS */}
            <div className="p-5 rounded-3xl bg-slate-50/80 space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-900 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  Biên Bản Kiểm Định Nghiệm Thu KCS (12 Tiêu Chí)
                </span>
                <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2.5 py-0.5 rounded-full">
                  ĐẠT TIÊU CHUẨN XUẤT XƯỞNG
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1 text-slate-600">
                <div className="flex items-center gap-1.5 bg-white p-2.5 rounded-xl shadow-2xs">
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Màn hình & Cảm ứng</span>
                </div>
                <div className="flex items-center gap-1.5 bg-white p-2.5 rounded-xl shadow-2xs">
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Pin & Dòng sạc ổn định</span>
                </div>
                <div className="flex items-center gap-1.5 bg-white p-2.5 rounded-xl shadow-2xs">
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Camera & Cảm biến Face ID</span>
                </div>
                <div className="flex items-center gap-1.5 bg-white p-2.5 rounded-xl shadow-2xs">
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Loa, Mic & Sóng đàm thoại</span>
                </div>
              </div>
            </div>

            {/* STATUS HISTORY TIMELINE */}
            {activeOrder.statusHistory && activeOrder.statusHistory.length > 0 && (
              <div className="space-y-3 pt-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Nhật Ký Tiến Trình Chi Tiết
                </h3>

                <div className="space-y-2">
                  {activeOrder.statusHistory.map((item, idx) => (
                    <div
                      key={item.id || idx}
                      className="p-3.5 rounded-2xl bg-slate-50/80 flex items-start gap-3 text-xs"
                    >
                      <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center shrink-0 text-[11px] font-bold mt-0.5">
                        {idx + 1}
                      </div>
                      <div className="flex-1">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                          <strong className="text-slate-900 font-bold">
                            {item.status?.status_name || 'Cập nhật trạng thái'}
                          </strong>
                          <span className="text-[11px] text-slate-500">
                            {formatDateTime(item.created_at)}
                          </span>
                        </div>
                        {item.note && <p className="text-slate-600 mt-1 font-medium">{item.note}</p>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Warranty Certificate Banner for Completed Orders */}
            {[6, 7].includes(activeOrder.status_id) && (
              <div className="p-5 rounded-2xl bg-gradient-to-r from-emerald-500/10 via-teal-500/5 to-transparent border border-emerald-300 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-emerald-950">
                      Thẻ Bảo Hành Điện Tử Đã Kích Hoạt ({activeOrder.warranty_period_months || 6} tháng)
                    </h4>
                    <p className="text-xs text-emerald-800 mt-0.5">
                      Thiết bị được bảo hành 1 đổi 1 linh kiện thay thế trên toàn hệ thống trung tâm FixMate.
                    </p>
                  </div>
                </div>

                <Link
                  to="/customer/warranty"
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-xs transition-colors shrink-0 flex items-center gap-1.5 self-start sm:self-auto"
                >
                  <Award className="w-3.5 h-3.5" />
                  <span>Xem Thẻ Bảo Hành Điện Tử</span>
                </Link>
              </div>
            )}
          </div>
        </div>
      )}

      {/* If searched and not found */}
      {hasSearched && orders.length === 0 && !loading && (
        <div className="text-center py-12 bg-white rounded-3xl shadow-sm p-8 space-y-4 max-w-md mx-auto">
          <AlertCircle className="w-12 h-12 text-slate-400 mx-auto" />
          <div className="space-y-1">
            <h3 className="text-base font-bold text-slate-900">Không Tìm Thấy Phiếu Sửa Chữa</h3>
            <p className="text-xs text-slate-500">
              Vui lòng kiểm tra lại Mã phiếu tiếp nhận (VD: RP-2026...) hoặc Số điện thoại bạn đã dùng khi đặt hẹn.
            </p>
          </div>
          <Link
            to={isCustomer ? '/customer/booking' : '/booking'}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-bold shadow-xs hover:bg-blue-700 transition-colors"
          >
            <span>Tạo Phiếu Đặt Lịch Mới</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}

      {/* Idle / Welcome Information before searching */}
      {!activeOrder && !hasSearched && (
        <div className="space-y-8 pt-4">
          <div className="text-center space-y-1">
            <h3 className="text-base sm:text-lg font-bold text-slate-900">
              Quy Trình Tra Cứu & Nhận Máy Tại Cửa Hàng
            </h3>
            <p className="text-xs text-slate-500 max-w-lg mx-auto">
              Thông tin tiến độ được kỹ thuật viên trực tiếp cập nhật qua hệ thống mã vạch KCS khép kín
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white rounded-2xl overflow-hidden shadow-xs hover:shadow-md border border-slate-200/80 transition-all duration-300">
              <div className="h-48 sm:h-52 overflow-hidden relative bg-slate-100">
                <img
                  src="/images/store-counter-new.jpg"
                  alt="Quầy tiếp nhận FixMate"
                  className="w-full h-full object-cover object-top"
                />
                <span className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-blue-600 text-white text-[10px] font-bold">
                  Bước 1: Tiếp nhận
                </span>
              </div>
              <div className="p-5 space-y-2">
                <h4 className="text-sm font-bold text-slate-900">Cấp Mã Phiếu & Ký Linh Kiện</h4>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Lễ tân in phiếu có mã vạch RP-2026 và khách trực tiếp ký tên lên linh kiện gốc tại quầy.
                </p>
              </div>
            </div>

            <div className="bg-white rounded-2xl overflow-hidden shadow-xs hover:shadow-md border border-slate-200/80 transition-all duration-300">
              <div className="h-48 sm:h-52 overflow-hidden relative bg-slate-100">
                <img
                  src="/images/genuine-parts.jpg"
                  alt="Kỹ thuật viên thao tác sửa máy với linh kiện chính hãng"
                  className="w-full h-full object-cover object-top"
                />
                <span className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-blue-600 text-white text-[10px] font-bold">
                  Bước 2: Sửa chữa
                </span>
              </div>
              <div className="p-5 space-y-2">
                <h4 className="text-sm font-bold text-slate-900">KTV Chuyên Sâu Xử Lý</h4>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Thiết bị được giao đúng KTV chuyên dòng máy, đo đạc vi mạch và cập nhật tình trạng theo thời gian thực.
                </p>
              </div>
            </div>

            <div className="bg-white rounded-2xl overflow-hidden shadow-xs hover:shadow-md border border-slate-200/80 transition-all duration-300">
              <div className="h-48 sm:h-52 overflow-hidden relative bg-slate-100">
                <img
                  src="/images/vn-handover-customer.jpg"
                  alt="Bàn giao máy và thẻ bảo hành"
                  className="w-full h-full object-cover object-center"
                />
                <span className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-[10px] font-bold">
                  Bước 3: Hoàn tất
                </span>
              </div>
              <div className="p-5 space-y-2">
                <h4 className="text-sm font-bold text-slate-900">Đồng Kiểm & Kích Hoạt Bảo Hành</h4>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Khách hàng test 12 tính năng tại quầy, nhận thẻ bảo hành điện tử chính hãng và linh kiện cũ mang về.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
      </div>

      {/* Official A4 Print Voucher Modal */}
      {isPrintModalOpen && activeOrder && (
        <PrintOrderVoucherModal
          isOpen={isPrintModalOpen}
          onClose={() => setIsPrintModalOpen(false)}
          order={activeOrder}
        />
      )}
    </div>
  );
};

export default OrderTrackingPage;

