import React from 'react';
import {
  Truck,
  Sparkles,
  UserCheck,
  Clock,
  CheckCircle2,
  ArrowRight,
} from 'lucide-react';
import { formatDateTime } from '../../utils/formatters';
import {
  resolveHandoverParties,
  parseHandoverNotes,
  extractReceiverPhoneFromNotes,
  getPaymentStatusMeta,
  getPaymentMethodLabel,
} from '../../utils/handoverHelpers';

/**
 * Thẻ hiển thị Biên Bản Nghiệm Thu & Bàn Giao dùng chung cho Admin/KTV và Khách hàng.
 * Làm rõ Bên Giao, Bên Nhận, thanh toán, thời điểm bàn giao và lời dặn kỹ thuật.
 */
export const HandoverSummaryCard = ({
  order,
  currentUser = null,
  showAdvice = true,
  className = '',
}) => {
  if (!order) return null;

  const parties = resolveHandoverParties(order, currentUser);
  const parsedHandover = parseHandoverNotes(order.handover_notes);
  const receiverPhone = extractReceiverPhoneFromNotes(parsedHandover);
  const displayReceiverPhone = receiverPhone || parties.customerPhone;
  const hasDistinctProxyPhone = Boolean(
    receiverPhone && parties.customerPhone && receiverPhone !== parties.customerPhone
  );
  const payStatusMeta = getPaymentStatusMeta(order.payment_status);

  return (
    <div className={`space-y-3 text-xs ${className}`}>
      <div className="p-4 bg-white rounded-2xl border border-slate-200 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
          <span className="font-bold text-slate-800 flex items-center gap-1.5">
            <Truck className="w-4 h-4 text-blue-600" />
            Biên Bản Nghiệm Thu & Bàn Giao Thiết Bị
          </span>
          <span
            className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${payStatusMeta.badgeClass}`}
          >
            {payStatusMeta.shortLabel} • {getPaymentMethodLabel(order.payment_method)}
          </span>
        </div>

        {/* Bên Giao -> Bên Nhận */}
        <div className="relative grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-[11px]">
          <div className="p-2.5 rounded-xl bg-blue-50/70 border border-blue-100 space-y-0.5">
            <span className="text-[10px] uppercase tracking-wider font-bold text-blue-700 flex items-center gap-1">
              <UserCheck className="w-3 h-3" />
              Bên giao (Trung tâm)
            </span>
            <div className="font-bold text-slate-900 text-xs">
              {order.status_id === 7
                ? parties.deliverStaffName
                : `${parties.deliverStaffName} (Dự kiến)`}
            </div>
            <div className="text-slate-600">
              {parties.deliverRoleLabel}
              {parties.deliverStaffPhone ? ` • ${parties.deliverStaffPhone}` : ''}
            </div>
            <div className="text-blue-700 font-medium">
              KTV sửa chữa: {parties.techName}
            </div>
          </div>

          <div className="hidden sm:flex items-center justify-center absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10 w-6 h-6 rounded-full bg-white border border-emerald-400 text-emerald-600 shadow-xs">
            <ArrowRight className="w-3 h-3" />
          </div>

          <div className="p-2.5 rounded-xl bg-emerald-50/70 border border-emerald-100 space-y-0.5">
            <span className="text-[10px] uppercase tracking-wider font-bold text-emerald-700 flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3" />
              Bên nhận (Khách hàng)
            </span>
            <div className="font-bold text-slate-900 text-xs">
              {order.handover_receiver_name || parties.customerName}
            </div>
            <div className="text-slate-600">
              Chủ đơn: <strong>{parties.customerName}</strong>
            </div>
            <div className="text-emerald-700 font-mono">
              {hasDistinctProxyPhone
                ? `SĐT người nhận: ${displayReceiverPhone}`
                : `SĐT: ${displayReceiverPhone || 'Chưa cập nhật'}`}
            </div>
            {hasDistinctProxyPhone && (
              <div className="text-[10px] text-slate-500 font-mono">
                SĐT chủ đơn: {parties.customerPhone}
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 pt-0.5">
          <span className="inline-flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-slate-400" />
            Thời điểm bàn giao:
          </span>
          <span className="font-mono font-semibold text-slate-800">
            {order.handover_datetime
              ? formatDateTime(order.handover_datetime)
              : order.status_id === 7
              ? 'Đã hoàn tất bàn giao'
              : 'Chờ khách đến nhận máy'}
          </span>
        </div>

        {/* Chi tiết biên bản nghiệm thu */}
        <div className="pt-1">
          <span className="text-slate-400 block mb-1 text-[11px]">
            Chi tiết nghiệm thu bàn giao:
          </span>
          {parsedHandover.isStructured ? (
            <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 space-y-1 text-[11px] text-slate-700">
              {parsedHandover.fields.sender && (
                <p>
                  <strong className="text-slate-900">Bên giao:</strong>{' '}
                  {parsedHandover.fields.sender}
                </p>
              )}
              {parsedHandover.fields.receiver && (
                <p>
                  <strong className="text-slate-900">Bên nhận:</strong>{' '}
                  {parsedHandover.fields.receiver}
                </p>
              )}
              {parsedHandover.fields.device && (
                <p>
                  <strong className="text-slate-900">Thiết bị:</strong>{' '}
                  {parsedHandover.fields.device}
                </p>
              )}
              {parsedHandover.fields.payment && (
                <p>
                  <strong className="text-slate-900">Thanh toán:</strong>{' '}
                  {parsedHandover.fields.payment}
                </p>
              )}
              {parsedHandover.fields.checklist && (
                <p className="text-emerald-700 font-semibold">
                  {parsedHandover.fields.checklist}
                </p>
              )}
              {parsedHandover.fields.notes && (
                <p className="pt-1 border-t border-slate-200/70 italic text-slate-600">
                  {parsedHandover.fields.notes}
                </p>
              )}
            </div>
          ) : (
            <p className="text-slate-600 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-100 whitespace-pre-line">
              {order.handover_notes ||
                'Khách hàng đã kiểm tra đầy đủ các chức năng và nhận đủ máy cùng phụ kiện.'}
            </p>
          )}
        </div>
      </div>

      {showAdvice && (
        <div className="p-4 bg-white rounded-2xl border border-slate-200 space-y-2">
          <span className="font-bold text-slate-700 block pb-1.5 border-b border-slate-100 flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-emerald-600" />
            Lời Dặn Dò Kỹ Thuật Sau Sửa Chữa
          </span>
          <div className="p-3 bg-emerald-50/60 rounded-xl border border-emerald-100 text-emerald-900 leading-relaxed font-medium whitespace-pre-line">
            {order.after_repair_advice ||
              'Quý khách vui lòng sạc bằng củ sạc chính hãng, không để máy ở nơi nhiệt độ cao hoặc ẩm ướt. Giữ gìn tem vỡ niêm phong để được hưởng trọn vẹn chính sách bảo hành.'}
          </div>
        </div>
      )}
    </div>
  );
};

export default HandoverSummaryCard;
