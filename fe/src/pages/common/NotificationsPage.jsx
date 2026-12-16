import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bell,
  CheckCheck,
  Trash2,
  Search,
  CheckCircle2,
  PackagePlus,
  UserCheck,
  RefreshCw,
  AlertTriangle,
  Star,
  Clock,
  Inbox,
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
        label: 'Cập nhật trạng thái',
        icon: RefreshCw,
        bgColor: 'bg-emerald-50',
        textColor: 'text-emerald-700',
        borderColor: 'border-emerald-200',
      };
    case 'low_stock':
      return {
        label: 'Cảnh báo tồn kho',
        icon: AlertTriangle,
        bgColor: 'bg-amber-50',
        textColor: 'text-amber-700',
        borderColor: 'border-amber-200',
      };
    case 'review_received':
      return {
        label: 'Đánh giá khách hàng',
        icon: Star,
        bgColor: 'bg-yellow-50',
        textColor: 'text-yellow-700',
        borderColor: 'border-yellow-200',
      };
    default:
      return {
        label: 'Thông báo hệ thống',
        icon: Bell,
        bgColor: 'bg-slate-50',
        textColor: 'text-slate-700',
        borderColor: 'border-slate-200',
      };
  }
};

export const NotificationsPage = () => {
  const {
    notifications,
    unreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    openDetail,
    loadNotifications,
  } = useNotification();
  const { role } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('all'); // all, unread, orders, stock, reviews, system
  const [searchTerm, setSearchTerm] = useState('');

  const isCustomerView = role === 'Customer' || window.location.pathname.startsWith('/customer');

  const availableTabs = isCustomerView
    ? [
        { id: 'all', label: 'Tất cả', count: notifications.length },
        { id: 'unread', label: 'Chưa đọc', count: unreadCount },
        { id: 'orders', label: 'Tiến độ đơn hàng' },
        { id: 'system', label: 'Hệ thống' },
      ]
    : [
        { id: 'all', label: 'Tất cả', count: notifications.length },
        { id: 'unread', label: 'Chưa đọc', count: unreadCount },
        { id: 'orders', label: 'Đơn hàng' },
        { id: 'stock', label: 'Kho linh kiện' },
        { id: 'reviews', label: 'Đánh giá' },
        { id: 'system', label: 'Hệ thống' },
      ];

  // Lọc theo tabs & từ khóa
  const filteredNotifications = notifications.filter((item) => {
    // Lọc theo Tab
    if (activeTab === 'unread' && item.is_read) return false;
    if (
      activeTab === 'orders' &&
      !['order_created', 'order_assigned', 'status_changed'].includes(item.type)
    )
      return false;
    if (activeTab === 'stock' && item.type !== 'low_stock') return false;
    if (activeTab === 'reviews' && item.type !== 'review_received') return false;
    if (activeTab === 'system' && item.type !== 'system') return false;

    // Lọc theo từ khóa tìm kiếm
    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      const matchTitle = item.title?.toLowerCase().includes(q);
      const matchMsg = item.message?.toLowerCase().includes(q);
      return matchTitle || matchMsg;
    }

    return true;
  });

  return (
    <div className="space-y-4">
      {/* Header */}
      {isCustomerView ? (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 sm:p-6 rounded-2xl border border-slate-200/80 shadow-sm">
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">Hộp Thư Thông Báo</h1>
              {unreadCount > 0 ? (
                <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-rose-50 text-rose-700 border border-rose-200 font-mono">
                  {unreadCount} Chưa đọc
                </span>
              ) : (
                <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                  Đã đọc hết
                </span>
              )}
            </div>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Cập nhật thông tin tiếp nhận đơn, tiến độ sửa chữa và các thông báo từ hệ thống
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={loadNotifications}
              className="p-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 transition-colors"
              title="Làm mới"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
            {unreadCount > 0 && (
              <button
                onClick={markAllAsRead}
                className="flex items-center gap-1.5 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs sm:text-sm font-semibold shadow-sm shadow-indigo-200 transition-colors"
              >
                <CheckCheck className="w-4 h-4" />
                <span>Đánh dấu đã đọc tất cả</span>
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="pos-header">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-blue-50 text-blue-600 rounded-lg">
              <Bell className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-sm sm:text-base font-bold text-slate-900">Trung tâm thông báo</h1>
                {unreadCount > 0 ? (
                  <span className="bg-rose-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-xs font-mono">
                    {unreadCount} chưa đọc
                  </span>
                ) : (
                  <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full font-mono">
                    Đã đọc hết
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500">Thông báo phân công sửa chữa, tồn kho và tiến độ thời gian thực</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {unreadCount > 0 && (
              <button
                onClick={markAllAsRead}
                className="px-2.5 py-1 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg shadow-xs transition-colors flex items-center gap-1.5"
              >
                <CheckCheck className="w-3.5 h-3.5 text-blue-600" />
                <span>Đọc hết</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Filter Tabs & Search Bar */}
      <div className={`bg-white ${isCustomerView ? 'rounded-2xl' : 'rounded-xl'} border border-slate-200/80 shadow-xs overflow-hidden`}>
        <div className="p-3 sm:p-4 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Tabs */}
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            {availableTabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  activeTab === tab.id
                    ? isCustomerView
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                {tab.label}
                {tab.count !== undefined && (
                  <span
                    className={`ml-1.5 text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                      activeTab === tab.id
                        ? isCustomerView ? 'bg-indigo-700 text-indigo-100' : 'bg-blue-700 text-blue-100'
                        : 'bg-slate-200 text-slate-600'
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* Search Box */}
          <div className="relative min-w-[220px]">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Tìm kiếm thông báo..."
              className="w-full pl-8 pr-3 py-1 text-xs rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* Notification List */}
        <div className="divide-y divide-slate-100">
          {filteredNotifications.length === 0 ? (
            <div className="py-12 text-center text-slate-400">
              <Inbox className="w-8 h-8 mx-auto stroke-1 text-slate-300 mb-1.5" />
              <p className="text-xs font-medium text-slate-600">
                Không tìm thấy thông báo nào phù hợp
              </p>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Hãy thử chọn bộ lọc khác hoặc kiểm tra lại từ khóa tìm kiếm
              </p>
            </div>
          ) : (
            filteredNotifications.map((item) => {
              const meta = getNotifMeta(item.type);
              const Icon = meta.icon;
              const isUnread = !item.is_read;

              return (
                <div
                  key={item.id}
                  className={`flex items-center justify-between py-2 px-3 sm:px-4 hover:bg-slate-50 transition-colors gap-3 ${
                    isUnread ? 'bg-blue-50/40 border-l-2 border-blue-500' : 'bg-white'
                  }`}
                >
                  <div
                    onClick={() => openDetail(item)}
                    className="flex items-start gap-2.5 flex-1 cursor-pointer min-w-0"
                  >
                    <div
                      className={`w-7 h-7 rounded-md ${meta.bgColor} ${meta.textColor} flex items-center justify-center flex-shrink-0 border ${meta.borderColor} mt-0.5`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                    </div>

                    <div className="space-y-0.5 min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`text-[10px] font-semibold px-1.5 py-0.5 rounded ${meta.bgColor} ${meta.textColor} border ${meta.borderColor}`}
                        >
                          {meta.label}
                        </span>
                        <h4
                          className={`text-xs sm:text-sm leading-tight truncate ${
                            isUnread ? 'font-bold text-slate-900' : 'font-medium text-slate-700'
                          }`}
                        >
                          {item.title}
                        </h4>
                        {isUnread && (
                          <span className="h-1.5 w-1.5 rounded-full bg-blue-600 flex-shrink-0" />
                        )}
                      </div>

                      <p className="text-xs text-slate-600 leading-snug line-clamp-1">
                        {item.message}
                      </p>

                      <div className="flex items-center gap-3 text-[11px] text-slate-400">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {new Date(item.created_at).toLocaleString('vi-VN')}
                        </span>
                        {item.order_id && (
                          <span className="text-blue-600 font-medium hover:underline">
                            Đơn hàng liên quan
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-1 flex-shrink-0">
                    {isUnread && (
                      <button
                        onClick={() => markAsRead(item.id)}
                        className="p-1 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded transition-colors"
                        title="Đánh dấu đã đọc"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      </button>
                    )}

                    <button
                      onClick={() => openDetail(item)}
                      className="inline-flex items-center px-2 py-0.5 text-[11px] font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded transition-colors"
                    >
                      Chi tiết
                    </button>

                    <button
                      onClick={() => deleteNotification(item.id)}
                      className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded transition-colors"
                      title="Xóa thông báo"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

export default NotificationsPage;
