import React, { useState, useEffect } from 'react';
import Modal from '../common/Modal';
import Button from '../common/Button';
import { ordersApi } from '../../api/orders.api';
import { formatCurrency, formatDateTime } from '../../utils/formatters';
import {
  PAYMENT_STATUS_OPTIONS,
  PAYMENT_METHOD_OPTIONS,
  PROXY_RELATION_SUGGESTIONS,
  resolveHandoverParties,
  validateVnPhoneBasic,
} from '../../utils/handoverHelpers';
import toast from 'react-hot-toast';
import {
  CheckCircle2,
  AlertCircle,
  UserCheck,
  UserPlus,
  ArrowRight,
  Smartphone,
  ShieldCheck,
  Phone,
  Package,
  Banknote,
  QrCode,
  CreditCard,
  Clock,
  FileCheck,
  Sparkles,
  Wrench,
} from 'lucide-react';

const METHOD_ICONS = {
  cash: Banknote,
  transfer: QrCode,
  card: CreditCard,
};

export const HandoverModal = ({
  isOpen,
  onClose,
  order,
  currentUser,
  onSuccess,
}) => {
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [openedAt, setOpenedAt] = useState(() => new Date());

  const [form, setForm] = useState({
    is_proxy_receiver: false,
    handover_receiver_name: '',
    handover_receiver_phone: '',
    receiver_relationship: '',
    payment_status: 'paid',
    payment_method: 'cash',
    handover_notes: '',
    after_repair_advice: '',
    handover_checklist: {
      function_checked: true,
      accessories_returned: true,
      warranty_explained: true,
    },
  });

  const parties = resolveHandoverParties(order, currentUser);

  useEffect(() => {
    if (!isOpen || !order) return;
    const p = resolveHandoverParties(order, currentUser);
    const defaultPaymentStatus =
      order.payment_status === 'paid'
        ? 'paid'
        : p.totalCost > 0 && p.remainingCost > 0
        ? p.depositAmount > 0
          ? 'partially_paid'
          : 'unpaid'
        : order.payment_status || 'paid';
    setOpenedAt(new Date());
    setErrorMsg('');
    setForm({
      is_proxy_receiver: false,
      handover_receiver_name: order.handover_receiver_name || (p.customerName !== 'Khách hàng' ? p.customerName : ''),
      handover_receiver_phone: p.customerPhone || '',
      receiver_relationship: '',
      payment_status: defaultPaymentStatus,
      payment_method: order.payment_method || 'cash',
      handover_notes:
        order.handover_notes && !order.handover_notes.startsWith('[Biên bản bàn giao]')
          ? order.handover_notes
          : 'Khách hàng đã kiểm tra ngoại quan, chức năng máy hoạt động ổn định và nhận đủ phụ kiện kèm theo.',
      after_repair_advice:
        order.after_repair_advice ||
        'Vui lòng sử dụng củ/cáp sạc chính hãng, tránh ẩm ướt/nhiệt độ cao và giữ nguyên tem niêm phong bảo hành.',
      handover_checklist: {
        function_checked: true,
        accessories_returned: true,
        warranty_explained: true,
      },
    });
  }, [isOpen, order?.id]);

  const handleModeSwitch = (isProxy) => {
    setErrorMsg('');
    if (isProxy) {
      setForm((prev) => ({
        ...prev,
        is_proxy_receiver: true,
        handover_receiver_name: prev.handover_receiver_name === parties.customerName ? '' : prev.handover_receiver_name,
        handover_receiver_phone: prev.handover_receiver_phone === parties.customerPhone ? '' : prev.handover_receiver_phone,
      }));
    } else {
      setForm((prev) => ({
        ...prev,
        is_proxy_receiver: false,
        handover_receiver_name: parties.customerName !== 'Khách hàng' ? parties.customerName : prev.handover_receiver_name,
        handover_receiver_phone: parties.customerPhone || prev.handover_receiver_phone,
        receiver_relationship: '',
      }));
    }
  };

  const toggleChecklist = (key) => {
    setForm((prev) => ({
      ...prev,
      handover_checklist: {
        ...prev.handover_checklist,
        [key]: !prev.handover_checklist[key],
      },
    }));
  };

  const handleSubmit = async (e) => {
    e?.preventDefault?.();
    if (!order?.id) return;

    const cleanReceiver = (form.handover_receiver_name || '').trim();
    if (cleanReceiver.length < 2) {
      setErrorMsg('Vui lòng nhập đầy đủ họ tên người nhận máy (ít nhất 2 ký tự).');
      return;
    }
    if (cleanReceiver.length > 100) {
      setErrorMsg('Tên người nhận máy không vượt quá 100 ký tự.');
      return;
    }

    const cleanPhoneRaw = (form.handover_receiver_phone || '').trim();
    if (form.is_proxy_receiver && !cleanPhoneRaw) {
      setErrorMsg('Vui lòng nhập số điện thoại liên hệ của người nhận hộ để đối chiếu khi cần.');
      return;
    }

    const phoneCheck = validateVnPhoneBasic(cleanPhoneRaw, { strict: form.is_proxy_receiver });
    if (!phoneCheck.valid) {
      setErrorMsg(phoneCheck.message);
      return;
    }

    setErrorMsg('');
    setSubmitting(true);
    try {
      const receiverSummary = form.is_proxy_receiver
        ? `${cleanReceiver} (Nhận hộ${form.receiver_relationship ? ` - ${form.receiver_relationship.trim()}` : ''})`
        : cleanReceiver;

      await ordersApi.deliverOrder(order.id, {
        note: `${parties.deliverStaffName} đã bàn giao ${parties.deviceTitle} cho ${receiverSummary}${phoneCheck.cleanPhone ? ` (${phoneCheck.cleanPhone})` : ''}`,
        handover_staff_name: parties.deliverStaffName,
        handover_receiver_name: cleanReceiver,
        handover_receiver_phone: phoneCheck.cleanPhone || '',
        is_proxy_receiver: form.is_proxy_receiver,
        receiver_relationship: (form.receiver_relationship || '').trim(),
        handover_checklist: form.handover_checklist,
        handover_notes: (form.handover_notes || '').trim(),
        after_repair_advice: (form.after_repair_advice || '').trim(),
        payment_status: form.payment_status,
        payment_method: form.payment_method,
      });

      toast.success(`Đã bàn giao #${order.order_code || order.id} cho ${cleanReceiver} thành công!`);
      onSuccess?.();
      onClose?.();
    } catch (err) {
      const msg = err.message || 'Lỗi khi bàn giao thiết bị';
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  if (!order) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => {
        if (!submitting) onClose?.();
      }}
      maxWidth="max-w-2xl"
      title={`Bàn Giao & Nghiệm Thu #${order.order_code || order.id}`}
      description="Xác thực rõ Bên Giao, Bên Nhận, tình trạng thiết bị & hoàn tất thanh toán"
      footer={
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 w-full">
          <span className="text-[11px] text-slate-500 flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-slate-400" />
            Ghi nhận lúc <strong className="text-slate-700 font-mono">{formatDateTime(openedAt)}</strong>
          </span>
          <div className="flex items-center justify-end gap-2">
            <Button variant="secondary" size="sm" onClick={onClose} disabled={submitting}>
              Đóng
            </Button>
            <Button
              variant="success"
              size="sm"
              onClick={handleSubmit}
              loading={submitting}
              icon={CheckCircle2}
            >
              Xác Nhận Bàn Giao
            </Button>
          </div>
        </div>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4 text-xs">
        {errorMsg && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 font-medium flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* 1. THÔNG TIN THIẾT BỊ & BẢO HÀNH */}
        <div className="p-3.5 rounded-xl bg-gradient-to-r from-slate-50 via-blue-50/50 to-slate-50 border border-slate-200 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                <Smartphone className="w-4 h-4" />
              </div>
              <div>
                <div className="font-extrabold text-slate-900 text-sm leading-tight">
                  {parties.deviceTitle}
                </div>
                <div className="text-[11px] text-slate-500 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 mt-0.5">
                  {parties.deviceImei && (
                    <span>IMEI: <strong className="font-mono text-blue-700">{parties.deviceImei}</strong></span>
                  )}
                  {parties.deviceSerial && (
                    <span>Serial: <strong className="font-mono text-slate-700">{parties.deviceSerial}</strong></span>
                  )}
                  {(order.device_color || order.device_capacity) && (
                    <span>
                      {[order.device_color, order.device_capacity].filter(Boolean).join(' • ')}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-white border border-blue-200 text-blue-800 font-bold text-[11px]">
                <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
                BH {parties.warrantyMonths} tháng
                {parties.warrantySealCode ? ` • Tem ${parties.warrantySealCode}` : ''}
              </span>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-200/80 flex flex-wrap items-center gap-2 text-[11px] text-slate-600">
            <span className="inline-flex items-center gap-1 font-semibold text-slate-700">
              <Package className="w-3.5 h-3.5 text-amber-600" />
              Phụ kiện bàn giao:
            </span>
            <span className="text-slate-800 font-medium">{parties.accessories}</span>
            {order.customer_sim_card && (
              <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 font-bold text-[10px]">
                Có thẻ SIM
              </span>
            )}
            {order.customer_memory_card && (
              <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 font-bold text-[10px]">
                Có thẻ nhớ
              </span>
            )}
          </div>
        </div>

        {/* 2. BÊN GIAO -> BÊN NHẬN */}
        <div className="relative grid grid-cols-1 md:grid-cols-2 gap-3">
          {/* Card Trái: BÊN GIAO */}
          <div className="p-3.5 rounded-xl bg-blue-50/40 border border-blue-200/90 space-y-2.5">
            <div className="flex items-center justify-between pb-2 border-b border-blue-100">
              <span className="text-[11px] font-black uppercase tracking-wider text-blue-800 flex items-center gap-1.5">
                <UserCheck className="w-3.5 h-3.5 text-blue-600" />
                Bên Giao (Trung Tâm)
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-700">
                RepairFlow
              </span>
            </div>

            <div className="space-y-2">
              <div className="p-2.5 rounded-lg bg-white border border-blue-100 space-y-1">
                <span className="text-[10px] uppercase tracking-wide font-semibold text-slate-400 block">
                  Nhân viên thực hiện bàn giao
                </span>
                <div className="font-bold text-slate-900 text-[13px]">{parties.deliverStaffName}</div>
                <div className="text-[11px] text-slate-600 flex flex-wrap items-center gap-x-2">
                  <span className="text-blue-700 font-semibold">{parties.deliverRoleLabel}</span>
                  {parties.deliverStaffPhone && (
                    <span className="font-mono">• {parties.deliverStaffPhone}</span>
                  )}
                </div>
              </div>

              <div className="p-2.5 rounded-lg bg-white/80 border border-slate-200/80 space-y-0.5">
                <span className="text-[10px] uppercase tracking-wide font-semibold text-slate-400 flex items-center gap-1">
                  <Wrench className="w-3 h-3 text-slate-400" />
                  Kỹ thuật viên phụ trách sửa chữa
                </span>
                <div className="font-semibold text-slate-800">{parties.techName}</div>
                {parties.techPhone && (
                  <div className="text-[11px] font-mono text-slate-500">SĐT KTV: {parties.techPhone}</div>
                )}
              </div>
            </div>
          </div>

          {/* Mũi tên chỉ hướng chuyển giao trên desktop */}
          <div className="hidden md:flex items-center justify-center absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10 w-7 h-7 rounded-full bg-white border-2 border-emerald-500 text-emerald-600 shadow-sm">
            <ArrowRight className="w-3.5 h-3.5" />
          </div>

          {/* Card Phải: BÊN NHẬN */}
          <div className="p-3.5 rounded-xl bg-emerald-50/40 border border-emerald-200/90 space-y-2.5">
            <div className="flex items-center justify-between pb-2 border-b border-emerald-100">
              <span className="text-[11px] font-black uppercase tracking-wider text-emerald-800 flex items-center gap-1.5">
                {form.is_proxy_receiver ? (
                  <UserPlus className="w-3.5 h-3.5 text-emerald-600" />
                ) : (
                  <UserCheck className="w-3.5 h-3.5 text-emerald-600" />
                )}
                Bên Nhận (Khách Hàng)
              </span>
              <span className="text-[10px] font-semibold text-slate-600 truncate max-w-[160px]" title={`${parties.customerName} ${parties.customerPhone}`}>
                Chủ đơn: <strong>{parties.customerName}</strong>
              </span>
            </div>

            {/* Mode Switch: Chính chủ vs Nhận hộ */}
            <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-white border border-emerald-100">
              <button
                type="button"
                onClick={() => handleModeSwitch(false)}
                className={`py-1.5 px-2 rounded-md text-[11px] font-bold transition-all ${
                  !form.is_proxy_receiver
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                Chính chủ nhận
              </button>
              <button
                type="button"
                onClick={() => handleModeSwitch(true)}
                className={`py-1.5 px-2 rounded-md text-[11px] font-bold transition-all ${
                  form.is_proxy_receiver
                    ? 'bg-amber-600 text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                Nhận hộ / Ủy quyền
              </button>
            </div>

            <div className="space-y-2">
              <div>
                <label className="block font-semibold text-slate-700 mb-1 text-[11px]">
                  {form.is_proxy_receiver ? 'Họ tên người nhận hộ' : 'Họ tên người nhận máy'}{' '}
                  <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={form.handover_receiver_name}
                  onChange={(e) => {
                    setForm((prev) => ({ ...prev, handover_receiver_name: e.target.value }));
                    if (errorMsg) setErrorMsg('');
                  }}
                  placeholder={form.is_proxy_receiver ? 'Nhập họ tên người đến nhận hộ...' : 'Nhập họ tên khách nhận máy...'}
                  className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 text-slate-900 font-medium"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1 text-[11px]">
                  Số điện thoại người nhận {form.is_proxy_receiver && <span className="text-rose-500">*</span>}
                </label>
                <div className="relative">
                  <Phone className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="tel"
                    value={form.handover_receiver_phone}
                    onChange={(e) => {
                      setForm((prev) => ({ ...prev, handover_receiver_phone: e.target.value }));
                      if (errorMsg) setErrorMsg('');
                    }}
                    placeholder="VD: 0912345678"
                    className="w-full pl-8 pr-2.5 py-1.5 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 text-slate-900 font-mono"
                  />
                </div>
              </div>

              {form.is_proxy_receiver && (
                <div>
                  <label className="block font-semibold text-slate-700 mb-1 text-[11px]">
                    Mối quan hệ với chủ máy / Đối chiếu CCCD
                  </label>
                  <input
                    type="text"
                    value={form.receiver_relationship}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, receiver_relationship: e.target.value }))
                    }
                    placeholder="VD: Vợ, Anh trai, Đồng nghiệp, CCCD ...1234"
                    className="w-full px-2.5 py-1.5 bg-white border border-amber-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500/30 focus:border-amber-500 text-slate-900"
                  />
                  <div className="flex flex-wrap gap-1 mt-1.5">
                    {PROXY_RELATION_SUGGESTIONS.map((chip) => (
                      <button
                        key={chip}
                        type="button"
                        onClick={() => setForm((prev) => ({ ...prev, receiver_relationship: chip }))}
                        className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border transition-colors ${
                          form.receiver_relationship === chip
                            ? 'bg-amber-100 text-amber-800 border-amber-300'
                            : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        {chip}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 3. QUYẾT TOÁN & HÌNH THỨC THANH TOÁN */}
        <div className="p-3.5 rounded-xl bg-white border border-slate-200 space-y-3">
          <div className="grid grid-cols-3 gap-2 p-2.5 rounded-lg bg-slate-50 border border-slate-200/80 text-center">
            <div>
              <span className="text-[11px] text-slate-500 block">Tổng chi phí</span>
              <span className="font-bold text-slate-900 text-sm font-mono">
                {formatCurrency(parties.totalCost)}
              </span>
            </div>
            <div className="border-x border-slate-200">
              <span className="text-[11px] text-slate-500 block">Đã đặt cọc trước</span>
              <span className="font-bold text-blue-700 text-sm font-mono">
                {formatCurrency(parties.depositAmount)}
              </span>
            </div>
            <div>
              <span className="text-[11px] text-slate-500 block">Còn phải thu khi giao</span>
              <span
                className={`font-black text-sm font-mono ${
                  parties.remainingCost > 0 ? 'text-emerald-700' : 'text-slate-600'
                }`}
              >
                {formatCurrency(parties.remainingCost)}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1.5 text-[11px]">
                Trạng thái thanh toán
              </label>
              <div className="space-y-1.5">
                {PAYMENT_STATUS_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setForm((prev) => ({ ...prev, payment_status: opt.value }))}
                    className={`w-full text-left px-3 py-1.5 rounded-lg border text-[11px] font-bold transition-all flex items-center justify-between ${
                      form.payment_status === opt.value
                        ? 'border-blue-600 bg-blue-50/70 text-blue-900 ring-1 ring-blue-600/20'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <span>{opt.label}</span>
                    {form.payment_status === opt.value && (
                      <CheckCircle2 className="w-3.5 h-3.5 text-blue-600" />
                    )}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1.5 text-[11px]">
                Phương thức thanh toán
              </label>
              <div className="space-y-1.5">
                {PAYMENT_METHOD_OPTIONS.map((opt) => {
                  const Icon = METHOD_ICONS[opt.value] || Banknote;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setForm((prev) => ({ ...prev, payment_method: opt.value }))}
                      className={`w-full text-left px-3 py-1.5 rounded-lg border text-[11px] transition-all flex items-center justify-between ${
                        form.payment_method === opt.value
                          ? 'border-emerald-600 bg-emerald-50/70 text-emerald-900 ring-1 ring-emerald-600/20'
                          : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <Icon className="w-3.5 h-3.5 shrink-0" />
                        <span>
                          <strong className="block leading-tight">{opt.label}</strong>
                          <span className="text-[10px] text-slate-400 font-normal">{opt.hint}</span>
                        </span>
                      </span>
                      {form.payment_method === opt.value && (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* 4. CHECKLIST XÁC NHẬN & BIÊN BẢN NGHIỆM THU */}
        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
          <div className="space-y-1.5">
            <span className="font-bold text-slate-700 text-[11px] flex items-center gap-1.5">
              <FileCheck className="w-3.5 h-3.5 text-blue-600" />
              Xác nhận trực tiếp khi bàn giao
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {[
                { key: 'function_checked', label: 'Đã test chức năng cùng khách' },
                { key: 'accessories_returned', label: 'Đủ máy, phụ kiện & SIM/thẻ' },
                { key: 'warranty_explained', label: 'Đã dán tem & dặn bảo hành' },
              ].map((item) => (
                <label
                  key={item.key}
                  className={`flex items-center gap-2 p-2 rounded-lg border cursor-pointer text-[11px] font-medium transition-colors ${
                    form.handover_checklist[item.key]
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                      : 'bg-white border-slate-200 text-slate-600'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={Boolean(form.handover_checklist[item.key])}
                    onChange={() => toggleChecklist(item.key)}
                    className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                  />
                  <span>{item.label}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1 text-[11px]">
                Ghi chú biên bản nghiệm thu
              </label>
              <textarea
                rows={3}
                value={form.handover_notes}
                onChange={(e) => setForm((prev) => ({ ...prev, handover_notes: e.target.value }))}
                className="w-full px-2.5 py-2 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 text-slate-900 leading-relaxed"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1 text-[11px] flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-emerald-600" />
                Lời dặn dò kỹ thuật sau sửa chữa
              </label>
              <textarea
                rows={3}
                value={form.after_repair_advice}
                onChange={(e) => setForm((prev) => ({ ...prev, after_repair_advice: e.target.value }))}
                className="w-full px-2.5 py-2 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 text-slate-900 leading-relaxed"
              />
            </div>
          </div>
        </div>
      </form>
    </Modal>
  );
};

export default HandoverModal;
