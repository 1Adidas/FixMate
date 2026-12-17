import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bell,
  CheckCheck,
  Check,
  PackagePlus,
  UserCheck,
  RefreshCw,
  AlertTriangle,
  Star,
  ExternalLink,
  Wifi,
  WifiOff,
  Inbox,
} from 'lucide-react';
import { useNotification } from '../../context/NotificationContext';
import { useAuth } from '../../context/AuthContext';

const getNotifIcon = (type) => {
  switch (type) {
    case 'order_created':
      return <PackagePlus className="w-4 h-4 text-blue-600" />;
    case 'order_assigned':
      return <UserCheck className="w-4 h-4 text-indigo-600" />;
    case 'status_changed':
      return <RefreshCw className="w-4 h-4 text-emerald-600" />;
    case 'low_stock':
      return <AlertTriangle className="w-4 h-4 text-amber-600" />;
    case 'review_received':
      return <Star className="w-4 h-4 text-amber-500 fill-amber-400" />;
    default:
      return <Bell className="w-4 h-4 text-slate-600" />;
  }
};

const formatRelativeTime = (dateStr) => {
  if (!dateStr) return '';
  const now = new Date();
  const date = new Date(dateStr);
  const diffSec = Math.floor((now - date) / 1000);

  if (diffSec < 60) return 'Vừa xong';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin} phút trước`;
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return `${diffHour} giờ trước`;
  const diffDay = Math.floor(diffHour / 24);
  if (diffDay < 7) return `${diffDay} ngày trước`;
  return date.toLocaleDateString('vi-VN');
};

export const NotificationBellDropdown = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [filterTab, setFilterTab] = useState('all'); // 'all' | 'unread'
  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  const {
    notifications,
    unreadCount,
    isConnected,
    markAsRead,
    markAllAsRead,
    openDetail,
  } = useNotification();
  const { role } = useAuth();

  // Đóng dropdown khi click ngoài
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  const filteredNotifications = notifications.filter((n) => {
    if (filterTab === 'unread') return !n.is_read;
    return true;
  });

  const handleGoToAll = () => {
    setIsOpen(false);
    if (role === 'Admin') {
      navigate('/admin/notifications');
    } else if (role === 'Technician') {
      navigate('/tech/notifications');
    } else if (role === 'Customer') {
      navigate('/customer/notifications');
    }
  };

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Nút Chuông Thông Báo */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors focus:outline-none"
        title={isConnected ? 'Realtime kết nối sẵn sàng' : 'Mất kết nối realtime'}
      >
        <Bell className="h-4 w-4" />

        {/* Badge số lượng thông báo chưa đọc */}
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 flex h-4 min-w-[16px] px-1 items-center justify-center rounded-full bg-rose-500 text-[10px] font-bold text-white shadow-sm ring-2 ring-white animate-pulse">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}

        {/* Chấm trạng thái kết nối realtime */}
        <span
          className={`absolute bottom-0 right-0 h-2 w-2 rounded-full ring-2 ring-white ${
            isConnected ? 'bg-emerald-500' : 'bg-slate-300'
          }`}
        />
      </button>

      {/* Popover Dropdown */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-xl border border-slate-200 bg-white shadow-2xl z-50 overflow-hidden animate-scaleUp">
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 bg-slate-50/70">
            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-800 text-sm">Thông Báo</span>
              {unreadCount > 0 && (
                <span className="bg-rose-100 text-rose-700 text-[11px] font-semibold px-2 py-0.5 rounded-full">
                  {unreadCount} mới
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              {unreadCount > 0 && (
                <button
                  onClick={markAllAsRead}
                  className="flex items-center gap-1 text-[11px] text-blue-600 hover:text-blue-800 font-medium transition-colors"
                  title="Đánh dấu tất cả là đã đọc"
                >
                  <CheckCheck className="w-3.5 h-3.5" /> Đọc hết
                </button>
              )}
              <span
                className="flex items-center text-[10px] text-slate-400 gap-1 pl-1 border-l border-slate-200"
                title={isConnected ? 'Kết nối Socket.IO thời gian thực' : 'Mất kết nối realtime'}
              >
                {isConnected ? (
                  <Wifi className="w-3 h-3 text-emerald-500" />
                ) : (
                  <WifiOff className="w-3 h-3 text-slate-400" />
                )}
              </span>
            </div>
          </div>

          {/* Filter Tabs */}
          <div className="flex border-b border-slate-100 bg-white px-3 pt-2 gap-2 text-xs">
            <button
              onClick={() => setFilterTab('all')}
              className={`pb-2 font-medium transition-colors border-b-2 ${
                filterTab === 'all'
                  ? 'border-blue-600 text-blue-600 font-semibold'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              Tất cả ({notifications.length})
            </button>
            <button
              onClick={() => setFilterTab('unread')}
              className={`pb-2 font-medium transition-colors border-b-2 ${
                filterTab === 'unread'
                  ? 'border-blue-600 text-blue-600 font-semibold'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              Chưa đọc ({unreadCount})
            </button>
          </div>

          {/* Danh sách thông báo */}
          <div className="max-h-[380px] overflow-y-auto divide-y divide-slate-100">
            {filteredNotifications.length === 0 ? (
              <div className="py-12 text-center text-slate-400">
                <Inbox className="w-8 h-8 mx-auto stroke-1 text-slate-300 mb-2" />
                <p className="text-xs">
                  {filterTab === 'unread'
                    ? 'Bạn đã đọc hết mọi thông báo'
                    : 'Chưa có thông báo nào'}
                </p>
              </div>
            ) : (
              filteredNotifications.map((notif) => {
                const isUnread = !notif.is_read;
                return (
                  <div
                    key={notif.id}
                    onClick={() => {
                      setIsOpen(false);
                      openDetail(notif);
                    }}
                    className={`flex items-start gap-3 p-3.5 hover:bg-slate-50 cursor-pointer transition-colors relative ${
                      isUnread ? 'bg-blue-50/40' : 'bg-white'
                    }`}
                  >
                    {/* Icon loại thông báo */}
                    <div className="flex-shrink-0 mt-0.5">
                      <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center border border-slate-200">
                        {getNotifIcon(notif.type)}
                      </div>
                    </div>

                    {/* Nội dung */}
                    <div className="flex-1 min-w-0 pr-4">
                      <p
                        className={`text-xs leading-snug line-clamp-1 ${
                          isUnread ? 'font-bold text-slate-900' : 'font-medium text-slate-700'
                        }`}
                      >
                        {notif.title}
                      </p>
                      <p className="text-[11px] text-slate-500 line-clamp-2 mt-0.5 leading-relaxed">
                        {notif.message}
                      </p>
                      <span className="text-[10px] text-slate-400 mt-1 block">
                        {formatRelativeTime(notif.created_at)}
                      </span>
                    </div>

                    {/* Chấm tròn chưa đọc */}
                    {isUnread && (
                      <span className="absolute right-3 top-4 h-2 w-2 rounded-full bg-blue-600" />
                    )}
                  </div>
                );
              })
            )}
          </div>

          {/* Footer */}
          <div className="p-2 border-t border-slate-100 bg-slate-50/70 text-center">
            <button
              onClick={handleGoToAll}
              className="text-xs font-semibold text-blue-600 hover:text-blue-700 hover:underline inline-flex items-center gap-1 py-1"
            >
              Xem tất cả thông báo <ExternalLink className="w-3 h-3" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationBellDropdown;
