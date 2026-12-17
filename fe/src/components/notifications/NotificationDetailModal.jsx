import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  X,
  Bell,
  PackagePlus,
  UserCheck,
  RefreshCw,
  AlertTriangle,
  Star,
  CheckCircle2,
  Clock,
  ExternalLink,
  Smartphone,
  Calendar,
  DollarSign,
  User,
  Trash2,
} from 'lucide-react';
import { useNotification } from '../../context/NotificationContext';
import { useAuth } from '../../context/AuthContext';

const getNotifMeta = (type) => {
  switch (type) {
    case 'order_created':
      return {
        label: 'Đơn hàng mới',
        icon: PackagePlus,
        bgColor: 'bg-blue-50',
        textColor: 'text-blue-700',
        borderColor: 'border-blue-200',
      };
    case 'order_assigned':
      return {
        label: 'Phân công kỹ thuật',
        icon: UserCheck,
        bgColor: 'bg-indigo-50',
        textColor: 'text-indigo-700',
        borderColor: 'border-indigo-200',
      };
    case 'status_changed':
      return {
        label: 'Đổi trạng thái',
        icon: RefreshCw,
        bgColor: 'bg-emerald-50',
        textColor: 'text-emerald-700',
        borderColor: 'border-emerald-200',
      };
    case 'low_stock':
      return {
        label: 'Cảnh báo kho',
        icon: AlertTriangle,
        bgColor: 'bg-amber-50',
        textColor: 'text-amber-700',
        borderColor: 'border-amber-200',
      };
    case 'review_received':
      return {
        label: 'Đánh giá dịch vụ',
        icon: Star,
        bgColor: 'bg-yellow-50',
        textColor: 'text-yellow-700',
        borderColor: 'border-yellow-200',
      };
    default:
      return {
        label: 'Hệ thống',
        icon: Bell,
        bgColor: 'bg-slate-50',
        textColor: 'text-slate-700',
        borderColor: 'border-slate-200',
      };
  }
};

export const NotificationDetailModal = () => {
  const { selectedNotification, isDetailOpen, closeDetail, deleteNotification, markAsRead } =
    useNotification();
  const { role } = useAuth();
  const navigate = useNavigate();

  if (!isDetailOpen || !selectedNotification) return null;

  const notif = selectedNotification;
  const meta = getNotifMeta(notif.type);
  const Icon = meta.icon;

  const handleNavigateLink = () => {
    closeDetail();
    if (notif.link) {
      navigate(notif.link);
    } else if (notif.order_id) {
      if (role === 'Admin') {
        navigate('/admin/orders');
      } else if (role === 'Technician') {
        navigate('/tech/tasks');
      } else if (role === 'Customer') {
        navigate('/customer/orders');
      }
    }
  };

  const handleDelete = async () => {
    await deleteNotification(notif.id);
  };

  const formattedTime = notif.created_at
    ? new Date(notif.created_at).toLocaleString('vi-VN', {
        hour: '2-digit',
        minute: '2-digit',
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      })
    : '';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-xl shadow-2xl border border-slate-200 max-w-lg w-full overflow-hidden animate-scaleUp">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 bg-slate-50/50">
          <div className="flex items-center gap-2.5">
            <div className={`w-9 h-9 rounded-lg ${meta.bgColor} ${meta.textColor} flex items-center justify-center border ${meta.borderColor}`}>
              <Icon className="w-5 h-5" />
            </div>
            <div>
              <span className={`inline-block text-[11px] font-semibold px-2 py-0.5 rounded-full ${meta.bgColor} ${meta.textColor} border ${meta.borderColor}`}>
                {meta.label}
              </span>
              <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-1">
                <Clock className="w-3 h-3" /> {formattedTime}
              </p>
            </div>
          </div>
          <button
            onClick={closeDetail}
            className="text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg p-1.5 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 space-y-4">
          <div>
            <h3 className="text-base font-bold text-slate-900 leading-snug">
              {notif.title}
            </h3>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed whitespace-pre-line bg-slate-50/80 p-3.5 rounded-lg border border-slate-100">
              {notif.message}
            </p>
          </div>

          {/* Related Order Card if available */}
          {notif.order && (
            <div className="border border-blue-100 bg-blue-50/30 rounded-xl p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-blue-900 uppercase tracking-wide flex items-center gap-1.5">
                  <Smartphone className="w-4 h-4 text-blue-600" />
                  Đơn Hàng #{notif.order.order_code}
                </span>
                {notif.order.status && (
                  <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800">
                    {notif.order.status.status_name}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs pt-1 text-slate-600">
                <div>
                  <span className="text-slate-400 block text-[11px]">Thiết bị:</span>
                  <span className="font-semibold text-slate-800">
                    {notif.order.device?.model_name || 'Không xác định'}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[11px]">Khách hàng:</span>
                  <span className="font-semibold text-slate-800">
                    {notif.order.customer?.full_name || 'Khách vãng lai'}
                  </span>
                </div>
                {notif.order.total_cost !== undefined && (
                  <div>
                    <span className="text-slate-400 block text-[11px]">Chi phí:</span>
                    <span className="font-bold text-blue-600">
                      {Number(notif.order.total_cost).toLocaleString('vi-VN')} đ
                    </span>
                  </div>
                )}
                {notif.order.created_at && (
                  <div>
                    <span className="text-slate-400 block text-[11px]">Thời gian tiếp nhận:</span>
                    <span className="font-medium text-slate-700">
                      {new Date(notif.order.created_at).toLocaleDateString('vi-VN')}
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Read Status Badge */}
          <div className="flex items-center justify-between text-xs text-slate-500 pt-1">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              Đã xác nhận xem thông báo
            </span>
            {notif.read_at && (
              <span className="text-[11px] text-slate-400">
                Đọc lúc: {new Date(notif.read_at).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
              </span>
            )}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between px-5 py-3.5 border-t border-slate-100 bg-slate-50/50">
          <button
            onClick={handleDelete}
            className="inline-flex items-center gap-1 text-xs font-medium text-rose-600 hover:text-rose-700 hover:bg-rose-50 px-2.5 py-1.5 rounded-md transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" /> Xóa thông báo
          </button>

          <div className="flex items-center gap-2">
            {(notif.link || notif.order_id) && (
              <button
                onClick={handleNavigateLink}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 px-3.5 py-1.5 rounded-lg shadow-sm transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5" /> Đến trang liên quan
              </button>
            )}
            <button
              onClick={closeDetail}
              className="text-xs font-medium text-slate-700 hover:bg-slate-200 bg-slate-100 px-3 py-1.5 rounded-lg transition-colors"
            >
              Đóng
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NotificationDetailModal;
