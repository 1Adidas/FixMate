import React, { useState, useEffect } from 'react';
import {
  Wrench,
  UserCheck,
  CheckCircle,
  Phone,
  Mail,
  Plus,
  RefreshCw,
  Star,
  Clock,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  ShieldCheck,
  TrendingUp
} from 'lucide-react';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import Input from '../../components/common/Input';
import { usersApi } from '../../api/users.api';
import { reportsApi } from '../../api/reports.api';
import { formatCurrency } from '../../utils/formatters';
import toast from 'react-hot-toast';

export const TechniciansPage = () => {
  const [techWorkloads, setTechWorkloads] = useState([]);
  const [techReports, setTechReports] = useState([]);
  const [loading, setLoading] = useState(false);
  const [expandedTechId, setExpandedTechId] = useState(null);

  // Add Tech Modal
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (isAddOpen) {
      setFullName('');
      setEmail('');
      setPhone('');
      setPassword('');
    }
  }, [isAddOpen]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [wlRes, repRes] = await Promise.all([
        usersApi.getTechnicianWorkload().catch(() => ({ data: [] })),
        reportsApi.getTechniciansReport({}).catch(() => ({ data: [] })),
      ]);
      setTechWorkloads(wlRes?.data?.data || wlRes?.data || []);
      setTechReports(repRes?.data?.data || repRes?.data || []);
    } catch (err) {
      toast.error('Không thể tải danh sách kỹ thuật viên');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTech = async (e) => {
    e.preventDefault();
    if (!fullName || !email || !password) {
      toast.error('Vui lòng điền đủ thông tin');
      return;
    }

    setSubmitting(true);
    try {
      await usersApi.create({
        full_name: fullName,
        email,
        phone,
        password,
        role_id: 2, // Role 2: Technician
      });
      toast.success('Thêm kỹ thuật viên mới thành công!');
      setIsAddOpen(false);
      setFullName('');
      setEmail('');
      setPhone('');
      setPassword('');
      loadData();
    } catch (err) {
      toast.error(err.message || 'Lỗi thêm kỹ thuật viên');
    } finally {
      setSubmitting(false);
    }
  };

  const totalActiveOrders = techWorkloads.reduce(
    (acc, t) => acc + (t.active_orders_count ?? t.active_tasks_count ?? 0),
    0
  );
  const readyCount = techWorkloads.filter(
    (t) => (t.active_orders_count ?? t.active_tasks_count ?? 0) <= 2
  ).length;
  const totalCompleted = techReports.reduce(
    (acc, r) => acc + (r.completed || 0),
    0
  );

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="pos-header">
        <div className="flex items-center gap-2.5">
          <div className="p-2.5 bg-blue-600 text-white rounded-xl shadow-xs">
            <Wrench className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-bold text-slate-900">Kỹ thuật viên & Tải việc</h1>
              <span className="bg-blue-50 text-blue-700 border border-blue-200 text-[11px] font-bold px-2.5 py-0.5 rounded-full font-mono">
                {techWorkloads.length} nhân sự
              </span>
            </div>
            <p className="text-xs text-slate-500">Giám sát năng suất làm việc, tiến độ sửa chữa và ca trực</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={loadData}
            disabled={loading}
            className="px-3 py-1.5 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-lg text-xs font-semibold shadow-xs transition-colors flex items-center gap-1.5"
          >
            <RefreshCw className={`h-3.5 w-3.5 text-slate-500 ${loading ? 'animate-spin' : ''}`} />
            <span>Làm mới</span>
          </button>
          <button
            type="button"
            onClick={() => setIsAddOpen(true)}
            className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold shadow-xs transition-colors flex items-center gap-1.5"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Thêm kỹ thuật viên</span>
          </button>
        </div>
      </div>

      {/* KPI Overview Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
          <span className="text-xs font-medium text-slate-500 flex items-center justify-between">
            Tổng Kỹ Thuật Viên
            <ShieldCheck className="h-4 w-4 text-slate-400" />
          </span>
          <span className="text-2xl font-black text-slate-900 font-mono mt-1 block">
            {techWorkloads.length}
          </span>
          <span className="text-[11px] text-slate-400 mt-1 block">Đội ngũ kỹ thuật chính thức</span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
          <span className="text-xs font-medium text-slate-500 flex items-center justify-between">
            Sẵn Sàng Nhận Máy
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
          </span>
          <span className="text-2xl font-black text-emerald-600 font-mono mt-1 block">
            {readyCount}
          </span>
          <span className="text-[11px] text-emerald-700 font-medium mt-1 block">
            Tải việc dưới 2 máy
          </span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
          <span className="text-xs font-medium text-slate-500 flex items-center justify-between">
            Đơn Đang Xử Lý
            <Clock className="h-4 w-4 text-blue-500" />
          </span>
          <span className="text-2xl font-black text-blue-600 font-mono mt-1 block">
            {totalActiveOrders}
          </span>
          <span className="text-[11px] text-blue-700 font-medium mt-1 block">
            Đang trong ca tiếp nhận & sửa
          </span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
          <span className="text-xs font-medium text-slate-500 flex items-center justify-between">
            Đơn Đã Hoàn Thành
            <TrendingUp className="h-4 w-4 text-purple-500" />
          </span>
          <span className="text-2xl font-black text-purple-600 font-mono mt-1 block">
            {totalCompleted}
          </span>
          <span className="text-[11px] text-purple-700 font-medium mt-1 block">
            Đã bàn giao cho khách
          </span>
        </div>
      </div>

      {/* Technicians Grid Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {techWorkloads.map((tech) => {
          const techInfo = tech.technician || tech;
          const techId = techInfo.id || tech.id;
          const fullNameVal = techInfo.full_name || tech.full_name || 'Kỹ thuật viên';
          const emailVal = techInfo.email || tech.email || '';
          const phoneVal = techInfo.phone || tech.phone || '';
          const activeOrders = tech.active_orders_count ?? tech.active_tasks_count ?? tech.in_progress ?? 0;
          const report = techReports.find((r) => (r.id || r.technician?.id) === techId) || {};
          const completedCount = report.completed ?? tech.completed_count ?? 0;
          const totalAssigned = report.total_assigned ?? (activeOrders + completedCount);
          const revenue = report.total_revenue ?? report.revenue ?? 0;
          const avgRating = report.avg_rating || 5.0;
          const totalReviews = report.total_reviews || 0;
          const activeOrdersList = tech.active_orders || [];
          const isExpanded = expandedTechId === techId;

          // Status calculation
          const isOverloaded = activeOrders > 4;
          const isBusy = activeOrders > 2;

          return (
            <div
              key={techId}
              className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs hover:shadow-xs transition-shadow flex flex-col justify-between"
            >
              <div>
                {/* Header Profile */}
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-500 text-white font-black text-sm flex items-center justify-center shadow-xs shrink-0">
                      {fullNameVal.charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-bold text-xs text-slate-900 truncate" title={fullNameVal}>
                        {fullNameVal}
                      </h3>
                      <div className="flex items-center gap-1 text-[11px] text-slate-500 mt-0.5 truncate">
                        <Mail className="w-3 h-3 text-slate-400 shrink-0" />
                        <span className="truncate">{emailVal || 'Chưa cập nhật email'}</span>
                      </div>
                      {phoneVal && (
                        <div className="flex items-center gap-1 text-[11px] text-slate-500 mt-0.5">
                          <Phone className="w-3 h-3 text-slate-400 shrink-0" />
                          <span>{phoneVal}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold border shrink-0 ${
                      isOverloaded
                        ? 'bg-rose-50 text-rose-700 border-rose-200'
                        : isBusy
                        ? 'bg-amber-50 text-amber-700 border-amber-200'
                        : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        isOverloaded ? 'bg-rose-500' : isBusy ? 'bg-amber-500' : 'bg-emerald-500'
                      }`}
                    />
                    {isOverloaded ? 'Quá tải' : isBusy ? 'Bận rộn' : 'Sẵn sàng'}
                  </span>
                </div>

                {/* Metrics 3-box Grid */}
                <div className="grid grid-cols-3 gap-2 mt-4 p-2.5 rounded-xl bg-slate-50/80 border border-slate-150 text-center">
                  <div>
                    <span className="block text-[10px] uppercase font-bold text-slate-400">
                      Đang Sửa
                    </span>
                    <span className="text-base font-black text-blue-600 font-mono">
                      {activeOrders}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[10px] uppercase font-bold text-slate-400">
                      Đã Xong
                    </span>
                    <span className="text-base font-black text-emerald-600 font-mono">
                      {completedCount}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[10px] uppercase font-bold text-slate-400">
                      Tổng Nhận
                    </span>
                    <span className="text-base font-black text-slate-700 font-mono">
                      {totalAssigned}
                    </span>
                  </div>
                </div>

                {/* Star Rating & Revenue */}
                <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    <span className="font-bold text-slate-800 text-xs font-mono">
                      {Number(avgRating).toFixed(1)}
                    </span>
                    <span className="text-[10px] text-slate-400">
                      ({totalReviews} đánh giá)
                    </span>
                  </div>

                  <div className="text-right">
                    <span className="text-[10px] text-slate-400 mr-1">Doanh thu:</span>
                    <span className="font-bold text-slate-900 font-mono">
                      {formatCurrency(revenue)}
                    </span>
                  </div>
                </div>

                {/* Active orders toggle */}
                {activeOrdersList.length > 0 && (
                  <div className="mt-3 pt-2 border-t border-dashed border-slate-200">
                    <button
                      type="button"
                      onClick={() => setExpandedTechId(isExpanded ? null : techId)}
                      className="w-full py-1 text-[11px] font-semibold text-blue-600 hover:text-blue-700 flex items-center justify-between group transition-colors"
                    >
                      <span>Xem {activeOrdersList.length} đơn máy đang nhận</span>
                      {isExpanded ? (
                        <ChevronUp className="h-3.5 w-3.5 group-hover:-translate-y-0.5 transition-transform" />
                      ) : (
                        <ChevronDown className="h-3.5 w-3.5 group-hover:translate-y-0.5 transition-transform" />
                      )}
                    </button>

                    {isExpanded && (
                      <div className="mt-2 space-y-1.5 animate-in fade-in duration-150 max-h-40 overflow-y-auto pr-0.5">
                        {activeOrdersList.map((ord) => (
                          <div
                            key={ord.id}
                            className="p-2 rounded-lg bg-slate-50 border border-slate-200 text-[11px] flex items-center justify-between gap-2"
                          >
                            <div className="min-w-0">
                              <span className="font-bold text-slate-800 font-mono">
                                #{ord.order_code}
                              </span>
                              <p className="text-[10px] text-slate-500 truncate">
                                {ord.issue_description || 'Kiểm tra lỗi'}
                              </p>
                            </div>
                            <span className="shrink-0 text-[10px] font-medium px-2 py-0.5 rounded bg-blue-100 text-blue-800">
                              {ord.status?.status_name || 'Đang xử lý'}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Modal */}
      <Modal
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        title="Thêm Kỹ Thuật Viên Mới"
        description="Đăng ký tài khoản phân quyền Kỹ thuật viên để phân công việc"
        footer={
          <>
            <Button variant="secondary" onClick={() => setIsAddOpen(false)} disabled={submitting}>
              Hủy
            </Button>
            <Button variant="primary" onClick={handleCreateTech} loading={submitting}>
              Tạo Kỹ Thuật Viên
            </Button>
          </>
        }
      >
        <form onSubmit={handleCreateTech} autoComplete="off" className="space-y-3">
          <Input
            label="Họ và Tên *"
            name="tech_create_full_name"
            autoComplete="off"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="VD: Nguyễn Văn Kỹ Thuật"
          />
          <Input
            label="Email Đăng Nhập *"
            name="tech_create_email"
            type="email"
            autoComplete="new-email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="kythuat@repairsystem.vn"
          />
          <Input
            label="Số Điện Thoại"
            name="tech_create_phone"
            autoComplete="off"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="0987654321"
          />
          <Input
            label="Mật Khẩu Ban Đầu *"
            name="tech_create_password"
            type="password"
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
          />
        </form>
      </Modal>
    </div>
  );
};

export default TechniciansPage;
