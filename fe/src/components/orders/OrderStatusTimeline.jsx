import React from 'react';
import { CheckCircle2, Clock, Wrench, PackageCheck, AlertCircle, Sparkles } from 'lucide-react';
import { ORDER_STATUS_MAP } from '../../utils/constants';
import { formatDateTime } from '../../utils/formatters';

const STATUS_STEPS = [
  { id: 1, label: 'Chờ xác nhận' },
  { id: 2, label: 'Đã tiếp nhận' },
  { id: 3, label: 'Đang kiểm tra' },
  { id: 4, label: 'Chờ linh kiện' },
  { id: 5, label: 'Đang sửa chữa' },
  { id: 6, label: 'Hoàn thành' },
  { id: 7, label: 'Đã bàn giao' },
];

export const OrderStatusTimeline = ({ currentStatusId, timeline = [] }) => {
  const isCancelled = currentStatusId === 8;

  if (isCancelled) {
    return (
      <div className="rounded-xl bg-rose-50 border border-rose-200 p-4 flex items-center gap-3 text-rose-700">
        <AlertCircle className="w-5 h-5 shrink-0" />
        <div>
          <div className="font-semibold text-sm">Đơn hàng đã bị hủy</div>
          <div className="text-xs text-rose-600 mt-0.5">
            Đơn này đã kết thúc với trạng thái Hủy đơn.
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="py-2">
      <div className="relative flex items-center justify-between">
        <div className="absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-slate-200 w-full -z-0" />
        <div
          className="absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-indigo-600 transition-all duration-500 -z-0"
          style={{
            width: `${((Math.min(currentStatusId, 7) - 1) / (STATUS_STEPS.length - 1)) * 100}%`,
          }}
        />

        {STATUS_STEPS.map((step) => {
          const isPassed = step.id < currentStatusId;
          const isCurrent = step.id === currentStatusId;

          return (
            <div key={step.id} className="relative z-10 flex flex-col items-center group">
              <div
                className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold transition-all duration-200 ${
                  isPassed
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : isCurrent
                    ? 'bg-white border-2 border-indigo-600 text-indigo-600 ring-4 ring-indigo-100 scale-110'
                    : 'bg-white border border-slate-300 text-slate-600'
                }`}
              >
                {isPassed ? (
                  <CheckCircle2 className="w-4 h-4" />
                ) : isCurrent ? (
                  <span className="h-2 w-2 rounded-full bg-indigo-600 animate-ping" />
                ) : (
                  step.id
                )}
              </div>
              <span
                className={`mt-2 text-[10px] sm:text-xs font-semibold whitespace-nowrap ${
                  isCurrent
                    ? 'text-indigo-600 font-bold'
                    : isPassed
                    ? 'text-slate-700'
                    : 'text-slate-600'
                }`}
              >
                {step.label}
              </span>
            </div>
          );
        })}
      </div>

      {/* History notes if available */}
      {timeline && timeline.length > 0 && (
        <div className="mt-6 pt-4 border-t border-slate-100">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
            Nhật ký cập nhật
          </h4>
          <div className="space-y-2 max-h-40 overflow-y-auto pr-2">
            {timeline.map((item, idx) => (
              <div key={idx} className="text-xs flex items-start gap-2 text-slate-600">
                <span className="text-[11px] text-slate-400 shrink-0 font-mono">
                  {formatDateTime(item.created_at || item.createdAt)}
                </span>
                <span className="font-semibold text-slate-800 shrink-0 whitespace-nowrap">
                  {item.OrderStatus?.status_name || item.status_name || 'Cập nhật'}:
                </span>
                <span className="italic text-slate-600">{item.note || 'Không có ghi chú'}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default OrderStatusTimeline;
