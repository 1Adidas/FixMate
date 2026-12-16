import React, { useState, useEffect } from 'react';
import Modal from '../common/Modal';
import Button from '../common/Button';
import StatusBadge from '../common/StatusBadge';
import OrderStatusTimeline from './OrderStatusTimeline';
import OrderAttachmentsManager from '../common/OrderAttachmentsManager';
import { ordersApi } from '../../api/orders.api';
import { formatCurrency, formatDateTime, formatDeviceDisplayName } from '../../utils/formatters';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import {
  Wrench,
  Smartphone,
  Package,
  UserCheck,
  CheckCircle2,
  Camera,
  FileText,
  ClipboardList,
  Calendar,
  AlertCircle,
  KeyRound,
  ShieldCheck,
  CreditCard,
  CheckSquare,
  XCircle,
  Clock,
  Eye,
  EyeOff,
  Copy,
  Receipt,
  FileCheck,
  Printer,
  Zap,
  Cpu,
  Battery,
  ShieldAlert,
  Building,
  Info,
  DollarSign,
  Truck,
  Sparkles,
  Layers,
} from 'lucide-react';
import PrintOrderVoucherModal from './PrintOrderVoucherModal';
import HandoverModal from './HandoverModal';
import HandoverSummaryCard from './HandoverSummaryCard';

export const OrderDetailModal = ({
  isOpen,
  onClose,
  orderId,
  onOpenAssign,
  onOpenProcess,
  onOpenPrint,
  onRefresh,
}) => {
  const { role, user } = useAuth();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(false);
  const [activeModalTab, setActiveModalTab] = useState('INFO'); // 'INFO' | 'CHECKLIST' | 'WARRANTY' | 'ATTACHMENTS'
  const [showPasscode, setShowPasscode] = useState(false);
  const [isPrintOpen, setIsPrintOpen] = useState(false);
  const [showDeliverModal, setShowDeliverModal] = useState(false);

  useEffect(() => {
    if (isOpen && orderId) {
      loadOrderDetail();
      setActiveModalTab('INFO');
      setShowPasscode(false);
      setShowDeliverModal(false);
    }
  }, [isOpen, orderId]);

  const loadOrderDetail = async () => {
    setLoading(true);
    try {
      const res = await ordersApi.getOrderById(orderId);
      setOrder(res.data?.data || res.data);
    } catch (err) {
      toast.error('Không thể tải chi tiết đơn hàng');
    } finally {
      setLoading(false);
    }
  };

  const openDeliverModal = () => {
    setShowDeliverModal(true);
  };

  const copyToClipboard = (text, label) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    toast.success(`Đã sao chép ${label}!`);
  };

  if (!isOpen) return null;

  // Parse JSON checklists an toàn
  let initialChecklist = {};
  try {
    if (typeof order?.initial_condition_checklist === 'string') {
      initialChecklist = JSON.parse(order.initial_condition_checklist);
    } else if (order?.initial_condition_checklist) {
      initialChecklist = order.initial_condition_checklist;
    }
  } catch {
    initialChecklist = {};
  }

  let qcChecklist = {};
  try {
    if (typeof order?.qc_checklist === 'string') {
      qcChecklist = JSON.parse(order.qc_checklist);
    } else if (order?.qc_checklist) {
      qcChecklist = order.qc_checklist;
    }
  } catch {
    qcChecklist = {};
  }

  const remainingCost = Math.max(0, (order?.total_cost || 0) - (order?.deposit_amount || 0));

  const powerStatusMap = {
    on: { label: 'Còn nguồn hoạt động', color: 'text-emerald-700 bg-emerald-50 border-emerald-200' },
    good: { label: 'Còn nguồn hoạt động', color: 'text-emerald-700 bg-emerald-50 border-emerald-200' },
    bootloop: { label: 'Treo Logo / Bootloop', color: 'text-amber-700 bg-amber-50 border-amber-200' },
    no_power: { label: 'Mất nguồn hoàn toàn', color: 'text-rose-700 bg-rose-50 border-rose-200' },
    off: { label: 'Mất nguồn hoàn toàn', color: 'text-rose-700 bg-rose-50 border-rose-200' },
    dead: { label: 'Mất nguồn hoàn toàn', color: 'text-rose-700 bg-rose-50 border-rose-200' },
    intermittent: { label: 'Nguồn chập chờn', color: 'text-purple-700 bg-purple-50 border-purple-200' },
  };

  const powerKey = String(order?.power_status || '').trim().toLowerCase();
  const powerInfo = powerStatusMap[powerKey] || {
    label: order?.power_status || 'Còn nguồn hoạt động',
    color: 'text-slate-700 bg-slate-50 border-slate-200',
  };

  if (isPrintOpen && order) {
    return (
      <PrintOrderVoucherModal
        isOpen={true}
        onClose={() => {
          setIsPrintOpen(false);
          onClose();
        }}
        order={order}
      />
    );
  }

  return (
    <>
    <Modal
      isOpen={isOpen}
      onClose={() => {
        if (!showDeliverModal) onClose();
      }}
      maxWidth="max-w-4xl"
      title={`Hồ Sơ Phiếu Sửa Chữa #${order?.order_code || order?.id || '...'}`}
      description="Quy trình sửa chữa toàn diện: Cấu hình phần cứng, chẩn đoán KTV, kiểm định KCS, bóc tách chi phí & bàn giao nghiệm thu"
      footer={
        <div className="flex items-center justify-between w-full">
          <Button variant="secondary" size="sm" onClick={onClose}>
            Đóng
          </Button>

          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                if (onOpenPrint) {
                  onOpenPrint(order);
                } else {
                  setIsPrintOpen(true);
                }
              }}
              icon={Printer}
            >
              In Phiếu Dịch Vụ
            </Button>

            {(role === 'Admin' || role === 'Technician') &&
              onOpenAssign &&
              order?.status_id === 1 && (
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => onOpenAssign?.(order)}
                  icon={UserCheck}
                >
                  Gán Kỹ Thuật Viên
                </Button>
              )}

            {(role === 'Admin' || role === 'Technician') &&
              onOpenProcess &&
              [1, 2, 3, 4, 5].includes(order?.status_id) && (
                <Button
                  variant={order?.status_id === 1 && role === 'Admin' ? 'secondary' : 'primary'}
                  size="sm"
                  onClick={() => onOpenProcess?.(order)}
                  icon={Wrench}
                >
                  Xử lý & Báo giá KCS
                </Button>
              )}

            {(role === 'Admin' || role === 'Technician') && order?.status_id === 6 && (
              <Button
                variant="success"
                size="sm"
                onClick={openDeliverModal}
                icon={CheckCircle2}
              >
                Bàn Giao & Nghiệm Thu
              </Button>
            )}
          </div>
        </div>
      }
    >
      {loading || !order ? (
        <div className="py-16 text-center text-sm text-slate-500 font-medium">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-blue-600 border-t-transparent mb-3" />
          <p>Đang tải hồ sơ sửa chữa chi tiết...</p>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Header Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-200 gap-3">
            <div>
              <span className="text-xs text-slate-500 block font-semibold">Mã tiếp nhận dịch vụ</span>
              <div className="flex items-center gap-2">
                <span className="text-lg font-black text-slate-900 font-mono tracking-wide">
                  #{order.order_code || order.id}
                </span>
                <button
                  onClick={() => copyToClipboard(order.order_code || order.id, 'Mã đơn')}
                  className="text-slate-400 hover:text-slate-600 p-1 rounded"
                  title="Sao chép mã đơn"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>

                {order.is_urgent && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-black bg-rose-100 text-rose-700 border border-rose-200 px-2 py-0.5 rounded-md uppercase tracking-wider">
                    <Zap className="w-3.5 h-3.5 fill-rose-600 text-rose-600" />
                    HỎA TỐC / LẤY NGAY
                  </span>
                )}
              </div>
            </div>

            <div className="flex items-center gap-4">
              {/* Payment status badge */}
              <div className="text-left sm:text-right">
                <span className="text-[11px] text-slate-400 block font-medium">Thanh toán</span>
                <span
                  className={`inline-block text-xs font-bold px-2 py-0.5 rounded-md ${
                    order.payment_status === 'paid'
                      ? 'bg-emerald-100 text-emerald-800'
                      : order.payment_status === 'partially_paid'
                      ? 'bg-blue-100 text-blue-800'
                      : 'bg-rose-100 text-rose-800'
                  }`}
                >
                  {order.payment_status === 'paid'
                    ? 'Đã thanh toán đủ'
                    : order.payment_status === 'partially_paid'
                    ? 'Đã cọc một phần'
                    : 'Chưa thanh toán'}
                </span>
              </div>

              {/* Order Status */}
              <div className="text-left sm:text-right">
                <span className="text-[11px] text-slate-400 block font-medium">Trạng thái</span>
                <StatusBadge
                  statusId={order.status_id}
                  statusName={order.OrderStatus?.status_name || order.status?.status_name || order.status_name}
                />
              </div>
            </div>
          </div>

          {/* Sub-tabs điều hướng nội bộ Modal */}
          <div className="flex flex-wrap items-center gap-1 border-b border-slate-200 pb-2">
            {[
              { id: 'INFO', label: 'Thông tin & Tiến độ', icon: ClipboardList },
              { id: 'CHECKLIST', label: 'Chẩn đoán & KCS', icon: CheckSquare },
              { id: 'WARRANTY', label: 'Bảo hành & Chi phí', icon: ShieldCheck },
              { id: 'ATTACHMENTS', label: 'Bàn giao & Ảnh', icon: Camera },
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveModalTab(tab.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                    activeModalTab === tab.id
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* TAB 1: THÔNG TIN & TIẾN ĐỘ */}
          {activeModalTab === 'INFO' && (
            <div className="space-y-3.5">
              {/* Stepper Timeline */}
              <div className="p-3.5 bg-white rounded-xl border border-slate-200">
                <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-2.5">
                  Tiến độ xử lý
                </h4>
                <OrderStatusTimeline
                  currentStatusId={order.status_id}
                  timeline={order.OrderStatusHistories || order.statusHistory || order.timeline}
                />
              </div>

              {(order.status_id === 7 || order.handover_receiver_name) && (
                <div className="p-3 rounded-xl bg-emerald-50/80 border border-emerald-200 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2 text-emerald-900">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>
                      Đã bàn giao cho{' '}
                      <strong>
                        {order.handover_receiver_name ||
                          order.Customer?.full_name ||
                          order.customer?.full_name ||
                          'Khách hàng'}
                      </strong>
                      {order.handover_datetime ? ` lúc ${formatDateTime(order.handover_datetime)}` : ''}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveModalTab('ATTACHMENTS')}
                    className="text-[11px] font-bold text-emerald-700 hover:text-emerald-900 underline"
                  >
                    Xem biên bản bàn giao →
                  </button>
                </div>
              )}

              {/* Info Grid: Khách hàng & Cấu hình thiết bị */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Customer & Detailed Hardware Specs */}
                <div className="p-3.5 bg-white rounded-xl border border-slate-200 space-y-2">
                  <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-700 flex items-center justify-between pb-1.5 border-b border-slate-100">
                    <span className="flex items-center gap-1.5">
                      <Smartphone className="w-3.5 h-3.5 text-blue-600" />
                      Khách hàng & Thiết bị
                    </span>
                    <span className={`text-[10px] px-2 py-0.5 rounded border font-bold ${powerInfo.color}`}>
                      {powerInfo.label}
                    </span>
                  </h4>

                  <div className="text-xs space-y-2 text-slate-600 font-medium">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Khách hàng: </span>
                      <span className="font-bold text-slate-900">
                        {order.Customer?.full_name || order.customer?.full_name || order.User?.full_name || 'Khách vãng lai'}
                      </span>
                    </div>

                    <div className="flex justify-between">
                      <span className="text-slate-400">Số điện thoại: </span>
                      <span className="font-mono font-semibold text-slate-800">
                        {order.Customer?.phone || order.customer?.phone || order.User?.phone || '—'}
                      </span>
                    </div>

                    <div className="flex justify-between">
                      <span className="text-slate-400">Dòng máy: </span>
                      <span className="font-bold text-slate-800">
                        {formatDeviceDisplayName(
                          order.device?.brand?.brand_name || order.CustomerDevice?.brand,
                          order.device?.model_name || order.CustomerDevice?.device_name
                        )}
                      </span>
                    </div>

                    <div className="flex justify-between">
                      <span className="text-slate-400">Số Serial: </span>
                      <span className="font-mono font-semibold text-slate-800">
                        {order.device?.serial_number || order.CustomerDevice?.serial_number || '—'}
                      </span>
                    </div>

                    <div className="flex justify-between items-center">
                      <span className="text-slate-400">Mã IMEI máy: </span>
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono font-bold text-blue-700">
                          {order.imei || order.device?.imei || order.CustomerDevice?.imei || 'Chưa cập nhật'}
                        </span>
                        {(order.imei || order.device?.imei || order.CustomerDevice?.imei) && (
                          <button
                            type="button"
                            onClick={() => copyToClipboard(order.imei || order.device?.imei || order.CustomerDevice?.imei, 'IMEI')}
                            className="text-slate-400 hover:text-slate-600"
                            title="Sao chép IMEI"
                          >
                            <Copy className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 pt-1 border-t border-slate-100 text-[11px]">
                      <div className="p-2 rounded bg-slate-50 border border-slate-100">
                        <span className="text-slate-400 block">Màu sắc máy:</span>
                        <span className="font-bold text-slate-800">
                          {order.device_color || order.CustomerDevice?.color || 'Tiêu chuẩn'}
                        </span>
                      </div>
                      <div className="p-2 rounded bg-slate-50 border border-slate-100">
                        <span className="text-slate-400 block">Dung lượng ổ cứng:</span>
                        <span className="font-bold text-slate-800 font-mono">
                          {order.device_capacity || order.CustomerDevice?.storage_capacity || 'N/A'}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-[11px]">
                      <div className="p-2 rounded bg-slate-50 border border-slate-100">
                        <span className="text-slate-400 block">Độ chai pin:</span>
                        <span className="font-bold text-emerald-700 font-mono">
                          {order.battery_health ? `${order.battery_health}% (Tốt)` : 'Chưa đo'}
                        </span>
                      </div>
                      <div className="p-2 rounded bg-slate-50 border border-slate-100">
                        <span className="text-slate-400 block">Cam kết dữ liệu:</span>
                        <span className={`font-bold ${order.customer_backup_consent ? 'text-blue-700' : 'text-slate-500'}`}>
                          {order.customer_backup_consent ? 'Đã sao lưu' : 'Chưa cam kết'}
                        </span>
                      </div>
                    </div>

                    <div className="pt-1 text-[11px]">
                      <span className="text-slate-400 block">Phụ kiện giữ lại:</span>
                      <span className="font-semibold text-slate-700">
                        {order.included_accessories || 'Chỉ nhận thân máy, không giữ sạc/cáp'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Technician & Planning & Quick Breakdown */}
                <div className="p-4 bg-white rounded-xl border border-slate-200 space-y-2.5">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5 pb-2 border-b border-slate-100">
                    <Wrench className="w-4 h-4 text-blue-600" />
                    Kỹ Thuật Phụ Trách & Tiến Độ Thời Gian
                  </h4>

                  <div className="text-xs space-y-2 text-slate-600 font-medium">
                    <div className="flex justify-between">
                      <span className="text-slate-400">KTV phụ trách: </span>
                      {order.technician?.full_name || order.Technician?.full_name ? (
                        <span className="font-bold text-blue-700">
                          {order.technician?.full_name || order.Technician?.full_name}
                        </span>
                      ) : (
                        <span className="text-amber-700 font-semibold italic bg-amber-50 px-2 py-0.5 rounded">
                          Chưa phân công
                        </span>
                      )}
                    </div>

                    <div className="flex justify-between">
                      <span className="text-slate-400">Thời điểm tiếp nhận: </span>
                      <span className="font-mono">{formatDateTime(order.created_at)}</span>
                    </div>

                    <div className="flex justify-between">
                      <span className="text-slate-400">Hẹn hoàn thành: </span>
                      <span className="font-mono font-semibold text-slate-800">
                        {formatDateTime(order.expected_completion) || 'Chưa hẹn giờ'}
                      </span>
                    </div>

                    <div className="flex justify-between">
                      <span className="text-slate-400">Ước tính thời gian xử lý: </span>
                      <span className="font-semibold text-blue-800">
                        {order.estimated_duration_minutes
                          ? `${order.estimated_duration_minutes} phút (~${(order.estimated_duration_minutes / 60).toFixed(1)} giờ)`
                          : 'Chưa ước lượng'}
                      </span>
                    </div>

                    {/* Quick Cost Breakdown Box */}
                    <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1.5 mt-2">
                      <div className="flex justify-between text-[11px]">
                        <span className="text-slate-500">Tiền công kỹ thuật:</span>
                        <span className="font-mono font-semibold text-slate-700">
                          {formatCurrency(order.labor_cost || 0)}
                        </span>
                      </div>
                      <div className="flex justify-between text-[11px]">
                        <span className="text-slate-500">Tiền linh kiện thay thế:</span>
                        <span className="font-mono font-semibold text-slate-700">
                          {formatCurrency(order.parts_cost || 0)}
                        </span>
                      </div>
                      {Number(order.discount_amount) > 0 && (
                        <div className="flex justify-between text-[11px]">
                          <span className="text-emerald-600 font-medium">Chiết khấu / Giảm giá:</span>
                          <span className="font-mono font-semibold text-emerald-600">
                            -{formatCurrency(order.discount_amount)}
                          </span>
                        </div>
                      )}
                      {Number(order.vat_tax_percent) > 0 && (
                        <div className="flex justify-between text-[11px]">
                          <span className="text-slate-500">Thuế GTGT (VAT {order.vat_tax_percent}%):</span>
                          <span className="font-mono font-semibold text-slate-700">
                            +{formatCurrency(((order.labor_cost || 0) + (order.parts_cost || 0) - (order.discount_amount || 0)) * (order.vat_tax_percent / 100))}
                          </span>
                        </div>
                      )}
                      <div className="flex justify-between items-baseline pt-1.5 border-t border-slate-200">
                        <span className="text-xs font-bold text-slate-800">Tổng chi phí dự kiến:</span>
                        <span className="font-bold text-blue-700 font-mono text-sm">
                          {formatCurrency(order.total_cost)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Hiện tượng lỗi ban đầu */}
              <div className="p-4 bg-white rounded-xl border border-slate-200">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-600 flex items-center gap-1.5 mb-1.5">
                  <AlertCircle className="h-4 w-4 text-amber-500" />
                  Hiện Tượng Lỗi / Triệu Chứng Ban Đầu Lúc Tiếp Nhận
                </span>
                <div className="p-3 bg-slate-50 rounded-lg text-xs text-slate-700 leading-relaxed border border-slate-100 font-medium">
                  {order.issue_description || 'Khách báo máy hoạt động không bình thường, yêu cầu kiểm tra toàn diện.'}
                </div>
              </div>

              {/* Gói Dịch Vụ & Linh Kiện Kho */}
              <div className="p-4 bg-white rounded-xl border border-slate-200 space-y-3">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5 pb-2 border-b border-slate-100">
                  <Package className="w-4 h-4 text-blue-600" />
                  Dịch Vụ Đã Đăng Ký & Linh Kiện Xuất Kho
                </span>

                <div>
                  <span className="text-xs font-bold text-slate-600">Tiền công dịch vụ:</span>
                  {order.orderServices?.length > 0 || order.OrderServices?.length > 0 ? (
                    <div className="mt-1 divide-y divide-slate-100 border border-slate-200 rounded-lg overflow-hidden">
                      {(order.orderServices || order.OrderServices).map((svc, i) => (
                        <div key={i} className="flex items-center justify-between p-2.5 text-xs text-slate-700 bg-white">
                          <span className="font-medium">{svc.service?.service_name || svc.Service?.service_name || 'Dịch vụ sửa chữa'}</span>
                          <span className="font-bold font-mono text-blue-700">{formatCurrency(svc.price_applied || svc.price_at_time || svc.price)}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-400 italic mt-1">Chưa gắn gói dịch vụ niêm yết</p>
                  )}
                </div>

                <div>
                  <span className="text-xs font-bold text-slate-600">Linh kiện thay thế:</span>
                  {order.orderSpareParts?.length > 0 || order.OrderSpareParts?.length > 0 ? (
                    <div className="mt-1 divide-y divide-slate-100 border border-slate-200 rounded-lg overflow-hidden">
                      {(order.orderSpareParts || order.OrderSpareParts).map((pt, i) => (
                        <div key={i} className="flex items-center justify-between p-2.5 text-xs text-slate-700 bg-white">
                          <div>
                            <span className="font-medium">{pt.sparePart?.part_name || pt.SparePart?.part_name || 'Linh kiện'}</span>
                            <span className="text-slate-400 ml-2 font-mono">x{pt.quantity}</span>
                          </div>
                          <span className="font-bold font-mono text-blue-700">
                            {formatCurrency((pt.price_applied || pt.price_at_time || pt.price) * pt.quantity)}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-400 italic mt-1">Chưa sử dụng linh kiện từ kho</p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: CHẨN ĐOÁN & KCS KIỂM THỬ */}
          {activeModalTab === 'CHECKLIST' && (
            <div className="space-y-4">
              {/* Chẩn đoán chuyên sâu & Phương án sửa chữa của KTV */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 bg-white rounded-xl border border-slate-200 space-y-1.5">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5 pb-2 border-b border-slate-100">
                    <Cpu className="w-4 h-4 text-blue-600" />
                    Chẩn Đoán Kỹ Thuật (Nguyên Nhân Hư Hỏng)
                  </span>
                  <div className="p-3 bg-blue-50/50 rounded-lg text-xs text-slate-800 leading-relaxed border border-blue-100 font-medium min-h-[70px]">
                    {order.technician_diagnosis || 'Kỹ thuật viên đang trong quá trình đo đạc và chẩn đoán phần cứng.'}
                  </div>
                </div>

                <div className="p-4 bg-white rounded-xl border border-slate-200 space-y-1.5">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5 pb-2 border-b border-slate-100">
                    <Wrench className="w-4 h-4 text-emerald-600" />
                    Phương Án Xử Lý & Kỹ Thuật Thay Thế
                  </span>
                  <div className="p-3 bg-emerald-50/50 rounded-lg text-xs text-slate-800 leading-relaxed border border-emerald-100 font-medium min-h-[70px]">
                    {order.repair_method || 'Theo quy trình kỹ thuật tiêu chuẩn của trung tâm sửa chữa.'}
                  </div>
                </div>
              </div>

              {/* Passcode & Phụ kiện giữ lại */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 bg-white rounded-xl border border-slate-200 space-y-2">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                      <KeyRound className="w-4 h-4 text-blue-600" />
                      Mật Khẩu Mở Khóa Màn Hình
                    </span>
                    <button
                      onClick={() => setShowPasscode(!showPasscode)}
                      className="text-xs text-blue-600 hover:text-blue-700 flex items-center gap-1 font-semibold"
                    >
                      {showPasscode ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      {showPasscode ? 'Ẩn' : 'Hiện'}
                    </button>
                  </div>
                  <div className="p-3 bg-slate-50 rounded-lg flex items-center justify-between">
                    <span className="text-sm font-mono font-bold text-slate-800">
                      {order.passcode ? (showPasscode ? order.passcode : '••••••') : 'Không có mật khẩu'}
                    </span>
                    {order.passcode && (
                      <button
                        onClick={() => copyToClipboard(order.passcode, 'Mật khẩu')}
                        className="text-slate-400 hover:text-slate-600"
                        title="Sao chép mật khẩu"
                      >
                        <Copy className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                <div className="p-4 bg-white rounded-xl border border-slate-200 space-y-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-700 block pb-2 border-b border-slate-100">
                    Phụ Kiện Kèm Theo Máy
                  </span>
                  <div className="grid grid-cols-2 gap-2 text-xs pt-1">
                    <div className="p-2.5 rounded-lg border border-slate-100 bg-slate-50 flex items-center justify-between">
                      <span className="text-slate-600">Thẻ SIM:</span>
                      <span className={`font-bold ${order.customer_sim_card ? 'text-blue-600' : 'text-slate-400'}`}>
                        {order.customer_sim_card ? 'Có giữ SIM' : 'Không giữ'}
                      </span>
                    </div>
                    <div className="p-2.5 rounded-lg border border-slate-100 bg-slate-50 flex items-center justify-between">
                      <span className="text-slate-600">Thẻ nhớ:</span>
                      <span className={`font-bold ${order.customer_memory_card ? 'text-blue-600' : 'text-slate-400'}`}>
                        {order.customer_memory_card ? 'Có giữ thẻ' : 'Không giữ'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Ngoại quan lúc nhận máy */}
              <div className="p-4 bg-white rounded-xl border border-slate-200 space-y-3">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5 pb-2 border-b border-slate-100">
                  <CheckSquare className="w-4 h-4 text-blue-600" />
                  Tình Trạng Ngoại Quan Lúc Tiếp Nhận Ban Đầu
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                  <div className="p-2.5 rounded-lg border border-slate-100 bg-slate-50 space-y-0.5">
                    <span className="text-slate-400 block text-[11px]">Màn hình & Cảm ứng:</span>
                    <span className="font-semibold text-slate-800">{initialChecklist.screen || 'Bình thường'}</span>
                  </div>
                  <div className="p-2.5 rounded-lg border border-slate-100 bg-slate-50 space-y-0.5">
                    <span className="text-slate-400 block text-[11px]">Vỏ lưng & Sườn máy:</span>
                    <span className="font-semibold text-slate-800">{initialChecklist.back_cover || 'Nguyên vẹn'}</span>
                  </div>
                  <div className="p-2.5 rounded-lg border border-slate-100 bg-slate-50 space-y-0.5">
                    <span className="text-slate-400 block text-[11px]">Camera & Kính cam:</span>
                    <span className="font-semibold text-slate-800">{initialChecklist.camera || 'Bình thường'}</span>
                  </div>
                  <div className="p-2.5 rounded-lg border border-slate-100 bg-slate-50 space-y-0.5">
                    <span className="text-slate-400 block text-[11px]">FaceID / Vân tay:</span>
                    <span className="font-semibold text-slate-800">{initialChecklist.face_id || 'Hoạt động'}</span>
                  </div>
                  <div className="p-2.5 rounded-lg border border-slate-100 bg-slate-50 space-y-0.5">
                    <span className="text-slate-400 block text-[11px]">Tình trạng nguồn:</span>
                    <span className="font-semibold text-slate-800">{initialChecklist.power || powerInfo.label}</span>
                  </div>
                  <div className="p-2.5 rounded-lg border border-slate-100 bg-slate-50 space-y-0.5">
                    <span className="text-slate-400 block text-[11px]">Dấu hiệu dính nước:</span>
                    <span className={`font-semibold ${initialChecklist.water_damage ? 'text-rose-600' : 'text-emerald-600'}`}>
                      {initialChecklist.water_damage ? 'Có dính nước / Ẩm mạch' : 'Không dính nước'}
                    </span>
                  </div>
                </div>
              </div>

              {/* KCS Kiểm thử xuất xưởng */}
              <div className="p-4 bg-white rounded-xl border border-slate-200 space-y-3">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5 pb-2 border-b border-slate-100">
                  <FileCheck className="w-4 h-4 text-emerald-600" />
                  Biên Bản Kiểm Định KCS Xuất Xưởng (QC Checklist - 8 Hạng Mục)
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                  {[
                    { label: 'Cảm ứng & Màn hình', key: 'touch_screen' },
                    { label: 'Chất lượng hiển thị', key: 'display_quality' },
                    { label: 'Sạc & Cổng kết nối', key: 'charging' },
                    { label: 'Camera trước nét', key: 'front_camera' },
                    { label: 'Camera sau & Flash', key: 'rear_camera' },
                    { label: 'Loa trong & Loa ngoài', key: 'speaker_mic' },
                    { label: 'Wifi, 4G & Bluetooth', key: 'wifi_bluetooth' },
                    { label: 'FaceID / Vân tay', key: 'biometrics' },
                  ].map((qc) => {
                    const passed = qcChecklist[qc.key] !== false;
                    return (
                      <div
                        key={qc.key}
                        className={`p-2.5 rounded-lg border flex items-center justify-between ${
                          passed
                            ? 'bg-emerald-50/50 border-emerald-200 text-emerald-800'
                            : 'bg-rose-50/50 border-rose-200 text-rose-800'
                        }`}
                      >
                        <span className="font-medium text-[11px]">{qc.label}</span>
                        {passed ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        ) : (
                          <XCircle className="w-4 h-4 text-rose-600" />
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: BẢO HÀNH & BÓC TÁCH CHI PHÍ */}
          {activeModalTab === 'WARRANTY' && (
            <div className="space-y-4">
              {/* Thông tin bảo hành & Tem niêm phong vỡ */}
              <div className="p-4 bg-white rounded-xl border border-slate-200 space-y-3">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5 pb-2 border-b border-slate-100">
                  <ShieldCheck className="w-4 h-4 text-blue-600" />
                  Chính Sách Bảo Hành & Tem Vỡ Niêm Phong
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div className="p-3 rounded-lg border border-slate-100 bg-slate-50 space-y-1">
                    <span className="text-slate-400 block text-[11px]">Thời hạn bảo hành:</span>
                    <span className="text-sm font-bold text-blue-700 font-mono">
                      {order.warranty_period_months || 6} Tháng
                    </span>
                  </div>
                  <div className="p-3 rounded-lg border border-slate-100 bg-slate-50 space-y-1">
                    <span className="text-slate-400 block text-[11px]">Hạn bảo hành đến:</span>
                    <span className="text-sm font-bold text-slate-800 font-mono">
                      {order.warranty_expiry_date
                        ? new Date(order.warranty_expiry_date).toLocaleDateString('vi-VN')
                        : 'Tính từ ngày nghiệm thu'}
                    </span>
                  </div>
                  <div className="p-3 rounded-lg border border-slate-100 bg-slate-50 space-y-1">
                    <span className="text-slate-400 block text-[11px]">Mã tem niêm phong:</span>
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-emerald-700 font-mono">
                        {order.warranty_seal_code || 'TEM-RF-CHUADAN'}
                      </span>
                      {order.warranty_seal_code && (
                        <button
                          type="button"
                          onClick={() => copyToClipboard(order.warranty_seal_code, 'Mã tem')}
                          className="text-slate-400 hover:text-slate-600"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Bảng bóc tách tài chính chi tiết */}
              <div className="p-4 bg-white rounded-xl border border-slate-200 space-y-3">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5 pb-2 border-b border-slate-100">
                  <Receipt className="w-4 h-4 text-blue-600" />
                  Bóc Tách Chi Phí & Tiến Độ Thanh Toán
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div className="p-3 rounded-lg border border-slate-100 bg-slate-50 space-y-1">
                    <span className="text-slate-400 block text-[11px]">Tiền công thợ:</span>
                    <span className="text-sm font-bold text-slate-800 font-mono">
                      {formatCurrency(order.labor_cost || 0)}
                    </span>
                  </div>
                  <div className="p-3 rounded-lg border border-slate-100 bg-slate-50 space-y-1">
                    <span className="text-slate-400 block text-[11px]">Tiền linh kiện:</span>
                    <span className="text-sm font-bold text-slate-800 font-mono">
                      {formatCurrency(order.parts_cost || 0)}
                    </span>
                  </div>
                  <div className="p-3 rounded-lg border border-slate-100 bg-slate-50 space-y-1">
                    <span className="text-slate-400 block text-[11px]">Giảm giá / Ưu đãi:</span>
                    <span className="text-sm font-bold text-emerald-600 font-mono">
                      {formatCurrency(order.discount_amount || 0)}
                    </span>
                  </div>
                  <div className="p-3 rounded-lg border border-slate-100 bg-slate-50 space-y-1">
                    <span className="text-slate-400 block text-[11px]">Thuế GTGT (VAT):</span>
                    <span className="text-sm font-bold text-slate-800 font-mono">
                      {order.vat_tax_percent || 0}%
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs pt-1">
                  <div className="p-3 rounded-lg border border-slate-200 bg-blue-50/50 space-y-1">
                    <span className="text-slate-500 block text-[11px]">Tổng chi phí đơn:</span>
                    <span className="text-base font-black text-blue-700 font-mono">
                      {formatCurrency(order.total_cost)}
                    </span>
                  </div>
                  <div className="p-3 rounded-lg border border-slate-200 bg-slate-50 space-y-1">
                    <span className="text-slate-500 block text-[11px]">Đã đặt cọc:</span>
                    <span className="text-sm font-bold text-blue-600 font-mono">
                      {formatCurrency(order.deposit_amount || 0)}
                    </span>
                  </div>
                  <div className="p-3 rounded-lg border border-rose-200 bg-rose-50/50 space-y-1">
                    <span className="text-rose-600 block text-[11px] font-semibold">Còn lại phải thu:</span>
                    <span className="text-base font-black text-rose-600 font-mono">
                      {formatCurrency(remainingCost)}
                    </span>
                  </div>
                  <div className="p-3 rounded-lg border border-slate-200 bg-slate-50 space-y-1">
                    <span className="text-slate-500 block text-[11px]">Phương thức:</span>
                    <span className="text-xs font-bold text-slate-800 uppercase font-mono">
                      {order.payment_method === 'transfer'
                        ? 'Chuyển khoản'
                        : order.payment_method === 'card'
                        ? 'Thẻ tín dụng'
                        : 'Tiền mặt'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Thông tin xuất hóa đơn VAT điện tử (nếu có yêu cầu) */}
              {(order.vat_company_name || order.vat_tax_code) && (
                <div className="p-4 bg-white rounded-xl border border-slate-200 space-y-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5 pb-2 border-b border-slate-100">
                    <Building className="w-4 h-4 text-blue-600" />
                    Thông Tin Xuất Hóa Đơn Giá Trị Gia Tăng (VAT)
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                    <div className="p-2.5 rounded-lg border border-slate-100 bg-slate-50 space-y-0.5 sm:col-span-2">
                      <span className="text-slate-400 block text-[11px]">Tên đơn vị / Doanh nghiệp:</span>
                      <span className="font-bold text-slate-900">{order.vat_company_name || '—'}</span>
                    </div>
                    <div className="p-2.5 rounded-lg border border-slate-100 bg-slate-50 space-y-0.5">
                      <span className="text-slate-400 block text-[11px]">Mã số thuế (MST):</span>
                      <span className="font-mono font-bold text-blue-700">{order.vat_tax_code || '—'}</span>
                    </div>
                    <div className="p-2.5 rounded-lg border border-slate-100 bg-slate-50 space-y-0.5 sm:col-span-3">
                      <span className="text-slate-400 block text-[11px]">Địa chỉ công ty:</span>
                      <span className="font-medium text-slate-700">{order.vat_company_address || '—'}</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Ghi chú kỹ thuật nội bộ */}
              <div className="p-4 bg-white rounded-xl border border-slate-200 space-y-1.5 text-xs">
                <span className="font-bold text-slate-700 block pb-1 border-b border-slate-100">
                  Ghi Chú Kỹ Thuật Nội Bộ
                </span>
                <p className="text-slate-600 leading-relaxed bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                  {order.internal_tech_notes || 'Chưa có ghi chú nội bộ từ kỹ thuật viên phụ trách.'}
                </p>
              </div>
            </div>
          )}

          {/* TAB 4: BÀN GIAO & HỒ SƠ ẢNH */}
          {activeModalTab === 'ATTACHMENTS' && (
            <div className="space-y-4">
              <HandoverSummaryCard order={order} currentUser={user} />

              {/* Album ảnh & tài liệu đính kèm */}
              <div className="p-1">
                <OrderAttachmentsManager
                  orderId={order.id}
                  order={order}
                  readOnly={role !== 'Admin' && role !== 'Technician'}
                />
              </div>
            </div>
          )}
        </div>
      )}
    </Modal>

    <HandoverModal
      isOpen={showDeliverModal}
      onClose={() => setShowDeliverModal(false)}
      order={order}
      currentUser={user}
      onSuccess={() => {
        loadOrderDetail();
        onRefresh?.();
      }}
    />
    </>
  );
};

export default OrderDetailModal;
