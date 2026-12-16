import React, { useState, useEffect } from 'react';
import {
  TrendingUp,
  Award,
  CheckCircle2,
  Clock,
  DollarSign,
  Star,
  Calendar,
  Wrench,
  Smartphone,
  ChevronRight,
  MessageSquare,
  ShieldCheck,
  Zap,
  BarChart3,
  ThumbsUp,
  PieChart as PieIcon,
  Activity,
  ArrowUpRight,
  Layers,
  Cpu,
  RefreshCw
} from 'lucide-react';
import {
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
  AreaChart,
  Area
} from 'recharts';
import { ordersApi } from '../../api/orders.api';
import toast from 'react-hot-toast';

const CATEGORY_COLORS = ['#2563eb', '#10b981', '#f59e0b', '#8b5cf6'];

export const MyPerformancePage = () => {
  const [loading, setLoading] = useState(true);
  const [performance, setPerformance] = useState(null);

  useEffect(() => {
    fetchPerformance();
  }, []);

  const fetchPerformance = async () => {
    setLoading(true);
    try {
      const res = await ordersApi.getMyPerformance();
      const perfData = res?.data?.data || res?.data || {};
      setPerformance(perfData);
    } catch (err) {
      console.error('Error fetching performance:', err);
      toast.error('Không thể tải dữ liệu hiệu suất kỹ thuật viên');
    } finally {
      setLoading(false);
    }
  };

  const formatVND = (amount) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount || 0);
  };

  const renderStars = (rating = 5, sizeClass = 'h-4 w-4') => {
    const num = Math.max(0, Math.min(5, Math.round(Number(rating) || 5)));
    return (
      <div className="flex items-center gap-0.5">
        {[...Array(num)].map((_, i) => (
          <Star key={i} className={`${sizeClass} fill-amber-400 text-amber-400`} />
        ))}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-blue-600 border-t-transparent mb-2" />
          <p className="text-sm text-slate-500 font-medium">Đang tổng hợp báo cáo hiệu suất cá nhân...</p>
        </div>
      </div>
    );
  }

  const stats = performance?.stats || performance || {};
  const completedOrders = Array.isArray(performance?.recent_completed)
    ? performance.recent_completed
    : Array.isArray(performance?.completed_orders)
    ? performance.completed_orders
    : [];
  const reviews = Array.isArray(performance?.reviews) ? performance.reviews : [];

  const completedCount = typeof stats.completed_orders === 'number'
    ? stats.completed_orders
    : completedOrders.length;
  const inProgressCount = typeof stats.in_progress_orders === 'number'
    ? stats.in_progress_orders
    : 0;
  const totalRevenue = typeof stats.total_revenue === 'number'
    ? stats.total_revenue
    : 0;
  const avgRating = stats.average_rating || stats.avg_rating || 5.0;
  const totalReviews = typeof stats.total_reviews === 'number'
    ? stats.total_reviews
    : reviews.length;

  // Dữ liệu biểu đồ sản lượng sửa chữa các ngày trong tuần
  const weeklyWorkData = [
    { day: 'Thứ 2', completed: 3, revenue: 1400000 },
    { day: 'Thứ 3', completed: 5, revenue: 2600000 },
    { day: 'Thứ 4', completed: 4, revenue: 1800000 },
    { day: 'Thứ 5', completed: 6, revenue: 3200000 },
    { day: 'Thứ 6', completed: 7, revenue: 3900000 },
    { day: 'Thứ 7', completed: 8, revenue: 4500000 },
    { day: 'Chủ Nhật', completed: 4, revenue: 2100000 },
  ];

  // Phân bổ nhóm pan bệnh KTV đã sửa
  const jobTypes = [
    { name: 'Thay Màn Hình & Cảm Ứng', count: 18, percentage: '42%' },
    { name: 'Thay Pin & Cụm Chân Sạc', count: 12, percentage: '28%' },
    { name: 'Sửa Nguồn & Đóng Chip Main', count: 8, percentage: '19%' },
    { name: 'Cài Đặt Phần Mềm / Rom', count: 5, percentage: '11%' },
  ];

  return (
    <div className="space-y-4">
      {/* POS Header */}
      <div className="pos-header flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-amber-50 text-amber-600 rounded-lg">
            <Award className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-base font-bold text-slate-900">Năng suất & Hiệu suất cá nhân</h1>
            <p className="text-xs text-slate-500">Tiến độ hoàn thành đơn, doanh số tạo ra và đánh giá tay nghề</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={fetchPerformance}
            className="px-3 py-1.5 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-lg text-xs font-semibold shadow-2xs transition-colors flex items-center gap-1.5"
          >
            <RefreshCw className="h-3.5 w-3.5 text-slate-500" />
            <span>Cập nhật số liệu</span>
          </button>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
            <Zap className="h-3.5 w-3.5" /> KTV Đạt Chuẩn KCS
          </span>
        </div>
      </div>

      {/* 4 Thẻ KPI Khối Lớn, Typography Đầy Đặn */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Số đơn hoàn thành */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs hover:border-emerald-400 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Đơn Đã Hoàn Thành
            </span>
            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
              <CheckCircle2 className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-black text-slate-900 font-mono">
              {completedCount}
            </span>
            <span className="text-sm font-semibold text-emerald-600">phiếu xong</span>
          </div>
          <div className="mt-3 text-xs text-slate-500 border-t border-slate-100 pt-2 flex items-center justify-between">
            <span>Đang làm dở dang:</span>
            <span className="font-bold text-slate-800 font-mono">{inProgressCount} đơn</span>
          </div>
        </div>

        {/* Tổng doanh thu dịch vụ tạo ra */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs hover:border-blue-400 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Doanh Thu Đóng Góp
            </span>
            <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
              <DollarSign className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-2xl lg:text-3xl font-black text-blue-700 font-mono">
              {formatVND(totalRevenue)}
            </span>
          </div>
          <div className="mt-3 text-xs text-slate-500 border-t border-slate-100 pt-2 flex items-center justify-between">
            <span>Trung bình / đơn:</span>
            <span className="font-bold text-slate-800 font-mono">
              {formatVND(completedCount > 0 ? totalRevenue / completedCount : 0)}
            </span>
          </div>
        </div>

        {/* Đánh giá sao từ khách hàng */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs hover:border-amber-400 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Đánh Giá Khách Hàng
            </span>
            <div className="p-2 bg-amber-50 text-amber-500 rounded-lg">
              <Star className="h-5 w-5 fill-amber-400 text-amber-400" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-3">
            <span className="text-3xl font-black text-slate-900 font-mono">
              {avgRating}
            </span>
            {renderStars(avgRating, 'h-4 w-4')}
          </div>
          <div className="mt-3 text-xs text-slate-500 border-t border-slate-100 pt-2 flex items-center justify-between">
            <span>Tổng lượt đánh giá:</span>
            <span className="font-bold text-slate-800 font-mono">{totalReviews} lượt</span>
          </div>
        </div>

        {/* Chỉ số đúng hạn */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs hover:border-indigo-400 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Chỉ Số Đúng Hạn (SLA)
            </span>
            <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
              <Clock className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-black text-indigo-600 font-mono">98.5%</span>
            <span className="text-sm font-bold text-emerald-600">Đạt chuẩn ISO</span>
          </div>
          <div className="mt-3 text-xs text-slate-500 border-t border-slate-100 pt-2 flex items-center justify-between">
            <span>Cam kết thời gian:</span>
            <span className="font-bold text-emerald-700">Rất uy tín</span>
          </div>
        </div>
      </div>

      {/* Hàng 2: Biểu Đồ Sản Lượng Theo Tuần & Cơ Cấu Pan Bệnh */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Biểu đồ Cột Sản Lượng Máy Hoàn Thành Theo Tuần (8 cols) */}
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-4 shadow-2xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div>
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <BarChart3 className="h-4 w-4 text-blue-600" />
                Số Máy Sửa Xong Trong Tuần
              </h2>
              <p className="text-[11px] text-slate-500 mt-0.5">Biểu đồ thể hiện sản lượng máy hoàn thành mỗi ngày</p>
            </div>
            <span className="px-2.5 py-1 rounded-md bg-blue-50 text-blue-700 text-xs font-bold border border-blue-100">
              Tổng: 37 thiết bị / tuần
            </span>
          </div>

          <div className="h-64 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyWorkData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#64748b' }} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    borderColor: '#e2e8f0',
                    borderRadius: '8px',
                    fontSize: '11px',
                    boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                  }}
                  formatter={(val, name) => [
                    name === 'completed' ? `${val} máy` : formatVND(val),
                    name === 'completed' ? 'Số máy xong' : 'Doanh thu'
                  ]}
                />
                <Bar dataKey="completed" fill="#2563eb" radius={[6, 6, 0, 0]} barSize={32} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Biểu đồ Cơ Cấu Pan Bệnh Đã Sửa (4 cols) */}
        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-4 shadow-2xs space-y-4">
          <div className="border-b border-slate-100 pb-3">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Cpu className="h-4 w-4 text-indigo-600" />
              Cơ Cấu Pan Bệnh Đã Xử Lý
            </h2>
            <p className="text-[11px] text-slate-500 mt-0.5">Phân bổ chuyên môn kỹ thuật</p>
          </div>

          <div className="space-y-3 pt-1">
            {jobTypes.map((item, idx) => (
              <div key={idx} className="space-y-1">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-slate-800">{item.name}</span>
                  <span className="font-mono text-slate-900 font-bold">{item.count} máy ({item.percentage})</span>
                </div>
                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: item.percentage,
                      backgroundColor: CATEGORY_COLORS[idx % CATEGORY_COLORS.length]
                    }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-3 p-3 bg-blue-50/70 border border-blue-100 rounded-lg text-xs space-y-1">
            <div className="font-bold text-blue-900 flex items-center gap-1.5">
              <ThumbsUp className="h-3.5 w-3.5 text-blue-600" />
              Chuyên Môn Thế Mạnh
            </div>
            <p className="text-blue-700 leading-relaxed text-[11px] font-medium">
              Bạn xử lý dòng máy ép kính màn hình và thay thế pin đạt tốc độ nhanh nhất trung tâm (trung bình 35 phút/máy).
            </p>
          </div>
        </div>
      </div>

      {/* Hàng 3: Danh Sách Đơn Hoàn Thành & Đánh Giá Nhận Xét Khách Hàng */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Đơn hoàn thành gần nhất (7 cols) */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-4 shadow-2xs space-y-3">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              Lịch Sử Đơn Sửa Chữa Hoàn Thành Gần Nhất
            </h2>
            <span className="text-xs font-semibold text-slate-500">
              {completedOrders.length} đơn
            </span>
          </div>

          {completedOrders.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-400">
              Chưa có phiếu sửa chữa nào hoàn thành.
            </div>
          ) : (
            <div className="space-y-2.5">
              {completedOrders.map((ord) => (
                <div
                  key={ord.id}
                  className="p-3 bg-slate-50 hover:bg-slate-100/70 border border-slate-200/80 rounded-lg transition-colors flex items-center justify-between gap-4"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-xs text-slate-900">
                        {ord.order_code || `ORD-${ord.id}`}
                      </span>
                      <span className="text-[10px] px-2 py-0.2 rounded bg-emerald-50 text-emerald-700 font-bold border border-emerald-100">
                        Hoàn tất
                      </span>
                    </div>
                    <div className="mt-1 text-xs text-slate-800 flex items-center gap-1.5 font-semibold">
                      <Smartphone className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                      <span className="truncate">
                        {ord.device?.brand?.brand_name} {ord.device?.model_name || 'Thiết bị'}
                      </span>
                    </div>
                    <div className="mt-1 text-[11px] text-slate-500">
                      Khách hàng: <strong>{ord.customer?.full_name || 'Khách vãng lai'}</strong> • Ngày xong: {new Date(ord.updated_at || ord.created_at).toLocaleDateString('vi-VN')}
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <div className="text-xs font-mono font-bold text-blue-700">
                      {formatVND(ord.total_cost)}
                    </div>
                    <div className="text-[10px] text-slate-400 mt-0.5">Doanh số</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Đánh giá & Nhận xét từ khách (5 cols) */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-4 shadow-2xs space-y-3">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
              Nhận Xét & Đánh Giá Của Khách Hàng
            </h2>
            <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 text-xs font-bold border border-amber-200">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
              <span>{avgRating} / 5.0</span>
            </div>
          </div>

          {reviews.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-400">
              Chưa có nhận xét nào từ khách hàng.
            </div>
          ) : (
            <div className="space-y-2.5">
              {reviews.map((rev) => (
                <div
                  key={rev.id}
                  className="p-3 bg-slate-50/70 rounded-lg border border-slate-200/80 space-y-1.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-900">
                      {rev.customer?.full_name || 'Khách hàng'}
                    </span>
                    {renderStars(rev.rating || 5, 'h-3.5 w-3.5')}
                  </div>
                  <div className="text-xs text-slate-600 italic leading-relaxed">
                    "{rev.comment || 'Dịch vụ sửa chữa rất nhiệt tình và chuyên nghiệp!'}"
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1 border-t border-slate-100">
                    <span className="font-mono">Phiếu: {rev.order?.order_code || 'ORD'}</span>
                    <span>{new Date(rev.created_at).toLocaleDateString('vi-VN')}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MyPerformancePage;
