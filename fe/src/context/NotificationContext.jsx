import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { io } from 'socket.io-client';
import toast from 'react-hot-toast';
import { Bell, PackagePlus, UserCheck, RefreshCw, AlertTriangle, Star, CheckCircle, ExternalLink } from 'lucide-react';
import { useAuth } from './AuthContext';
import { notificationsApi } from '../api/notifications.api';
import { API_ORIGIN } from '../api/client';

const NotificationContext = createContext(null);

// Âm thanh thông báo nhẹ nhàng qua Web Audio API Synthesizer (không cần file mp3 ngoài)
const playNotificationSound = () => {
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    const ctx = new AudioContext();

    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();

    osc1.type = 'sine';
    osc2.type = 'sine';
    osc1.frequency.setValueAtTime(587.33, ctx.currentTime); // D5
    osc2.frequency.setValueAtTime(880.00, ctx.currentTime + 0.1); // A5

    gain.gain.setValueAtTime(0.05, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);

    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(ctx.destination);

    osc1.start(ctx.currentTime);
    osc1.stop(ctx.currentTime + 0.15);
    osc2.start(ctx.currentTime + 0.1);
    osc2.stop(ctx.currentTime + 0.4);
  } catch {
    // Trình duyệt có thể chặn autoplay nếu chưa có tương tác
  }
};

export const NotificationProvider = ({ children }) => {
  const { token, isAuthenticated } = useAuth();
  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [selectedNotification, setSelectedNotification] = useState(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);

  // 1. Tải danh sách thông báo và số lượng chưa đọc ban đầu
  const loadNotifications = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      setLoading(true);
      const res = await notificationsApi.getNotifications({ limit: 30 });
      if (res?.data) {
        setNotifications(res.data.notifications || []);
        setUnreadCount(res.data.unread_count || 0);
      }
    } catch (err) {
      console.warn('Lỗi tải danh sách thông báo:', err.message);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  const loadUnreadCount = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      const res = await notificationsApi.getUnreadCount();
      if (res?.data) {
        setUnreadCount(res.data.unread_count || 0);
      }
    } catch {}
  }, [isAuthenticated]);

  useEffect(() => {
    if (isAuthenticated) {
      loadNotifications();
    } else {
      setNotifications([]);
      setUnreadCount(0);
    }
  }, [isAuthenticated, loadNotifications]);

  // 2. Thiết lập Socket.IO connection realtime
  useEffect(() => {
    if (!isAuthenticated || !token) {
      if (socket) {
        socket.disconnect();
        setSocket(null);
        setIsConnected(false);
      }
      return;
    }

    const socketUrl = API_ORIGIN || window.location.origin;
    const newSocket = io(socketUrl, {
      auth: { token },
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 5,
      reconnectionDelay: 2000,
    });

    newSocket.on('connect', () => {
      setIsConnected(true);
    });

    newSocket.on('disconnect', () => {
      setIsConnected(false);
    });

    // Lắng nghe thông báo mới phát từ Server
    newSocket.on('new_notification', (notif) => {
      playNotificationSound();

      // Cập nhật danh sách thông báo và tăng badge
      setNotifications((prev) => [notif, ...prev.filter((n) => n.id !== notif.id)]);
      setUnreadCount((prev) => prev + 1);

      // Hiển thị Toast thông báo nổi góc phải màn hình
      toast.custom(
        (t) => (
          <div
            className={`${
              t.visible ? 'animate-enter' : 'animate-leave'
            } max-w-md w-full bg-white shadow-xl rounded-xl pointer-events-auto flex ring-1 ring-slate-200 border-l-4 border-blue-600 p-4 transition-all`}
          >
            <div className="flex-1 w-0">
              <div className="flex items-start">
                <div className="flex-shrink-0 pt-0.5">
                  <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                    {notif.type === 'order_created' && <PackagePlus className="w-4 h-4" />}
                    {notif.type === 'order_assigned' && <UserCheck className="w-4 h-4" />}
                    {notif.type === 'status_changed' && <RefreshCw className="w-4 h-4 text-emerald-600" />}
                    {notif.type === 'low_stock' && <AlertTriangle className="w-4 h-4 text-amber-600" />}
                    {notif.type === 'review_received' && <Star className="w-4 h-4 text-amber-500 fill-amber-400" />}
                    {(!notif.type || notif.type === 'system') && <Bell className="w-4 h-4" />}
                  </div>
                </div>
                <div className="ml-3 flex-1">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold text-slate-800 line-clamp-1">{notif.title}</p>
                    <span className="text-[10px] text-blue-600 font-medium bg-blue-50 px-1.5 py-0.5 rounded">
                      Vừa xong
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-600 line-clamp-2 leading-relaxed">{notif.message}</p>
                  <div className="mt-2 flex items-center gap-2">
                    <button
                      onClick={() => {
                        toast.dismiss(t.id);
                        openDetail(notif);
                      }}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 px-2 py-1 rounded transition-colors"
                    >
                      <ExternalLink className="w-3 h-3" /> Xem chi tiết
                    </button>
                    <button
                      onClick={() => toast.dismiss(t.id)}
                      className="text-[11px] text-slate-400 hover:text-slate-600 px-2 py-1"
                    >
                      Bỏ qua
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ),
        { duration: 6000, position: 'top-right' }
      );
    });

    setSocket(newSocket);

    return () => {
      newSocket.disconnect();
    };
  }, [isAuthenticated, token]);

  // 3. Đánh dấu 1 thông báo là đã đọc
  const markAsRead = async (id) => {
    try {
      const res = await notificationsApi.markAsRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, is_read: true, read_at: new Date() } : n))
      );
      if (res?.data?.unread_count !== undefined) {
        setUnreadCount(res.data.unread_count);
      } else {
        setUnreadCount((prev) => Math.max(0, prev - 1));
      }
    } catch (err) {
      console.error('Lỗi đánh dấu đã đọc:', err);
    }
  };

  // 4. Đánh dấu tất cả là đã đọc
  const markAllAsRead = async () => {
    try {
      await notificationsApi.markAllAsRead();
      setNotifications((prev) =>
        prev.map((n) => ({ ...n, is_read: true, read_at: new Date() }))
      );
      setUnreadCount(0);
      toast.success('Đã đánh dấu tất cả thông báo là đã đọc');
    } catch (err) {
      toast.error('Lỗi khi cập nhật trạng thái thông báo');
    }
  };

  // 5. Xóa thông báo
  const deleteNotification = async (id) => {
    try {
      await notificationsApi.deleteNotification(id);
      setNotifications((prev) => {
        const item = prev.find((n) => n.id === id);
        if (item && !item.is_read) {
          setUnreadCount((c) => Math.max(0, c - 1));
        }
        return prev.filter((n) => n.id !== id);
      });
      if (selectedNotification?.id === id) {
        setIsDetailOpen(false);
      }
      toast.success('Đã xóa thông báo');
    } catch (err) {
      toast.error('Không thể xóa thông báo');
    }
  };

  // 6. Mở xem chi tiết thông báo
  const openDetail = async (notif) => {
    setSelectedNotification(notif);
    setIsDetailOpen(true);
    if (!notif.is_read) {
      await markAsRead(notif.id);
    }
  };

  const closeDetail = () => {
    setIsDetailOpen(false);
    setSelectedNotification(null);
  };

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        loading,
        isConnected,
        selectedNotification,
        isDetailOpen,
        loadNotifications,
        loadUnreadCount,
        markAsRead,
        markAllAsRead,
        deleteNotification,
        openDetail,
        closeDetail,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotification = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotification must be used within a NotificationProvider');
  }
  return context;
};

export default NotificationContext;
