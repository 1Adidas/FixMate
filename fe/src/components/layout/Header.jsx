import React, { useState, useEffect, useRef } from 'react';
import {
  Menu,
  LogOut,
  Store,
  Settings,
  User,
  FilePlus2,
  Search,
  Maximize2,
  Minimize2,
  ChevronRight,
  PanelLeftClose,
  PanelLeftOpen,
  Clock,
  Home,
  Sparkles,
  CalendarCheck,
} from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import ProfileModal from '../common/ProfileModal';
import NotificationBellDropdown from '../notifications/NotificationBellDropdown';

// Realtime Live Clock component (isolated render tree to prevent Header re-renders every second)
const LiveClock = React.memo(() => {
  const [time, setTime] = useState('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const timeStr = now.toLocaleTimeString('vi-VN', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      });
      const dateStr = now.toLocaleDateString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      });
      setTime(`${dateStr} • ${timeStr}`);
    };
    updateTime();
    const timer = setInterval(updateTime, 1000);
    return () => clearInterval(timer);
  }, []);

  if (!time) return null;

  return (
    <div className="hidden xl:flex items-center gap-1.5 text-[11px] font-mono text-slate-500 px-2 py-1 bg-slate-50 rounded-lg border border-slate-100">
      <Clock className="w-3 h-3 text-slate-400" />
      <span>{time}</span>
    </div>
  );
});

export const Header = ({ onMenuClick, collapsed = false, onToggleCollapse }) => {
  const { user, role, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [quickSearch, setQuickSearch] = useState('');
  const searchInputRef = useRef(null);

  // Phím tắt bàn phím toàn cục: Ctrl + K (Search), Ctrl + B (Sidebar)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'b') {
        e.preventDefault();
        onToggleCollapse?.();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onToggleCollapse]);

  // Fullscreen Handler
  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
    }
  };

  // Quick Search Submit Handler
  const handleQuickSearchSubmit = (e) => {
    e.preventDefault();
    if (!quickSearch.trim()) return;
    const term = quickSearch.trim();
    setQuickSearch('');
    if (role === 'Admin') {
      navigate(`/admin/orders?keyword=${encodeURIComponent(term)}`);
    } else if (role === 'Technician') {
      navigate(`/tech/warranty-lookup?keyword=${encodeURIComponent(term)}`);
    } else {
      navigate(`/customer/orders?keyword=${encodeURIComponent(term)}`);
    }
  };

  // Breadcrumbs Generator
  const breadcrumbMap = {
    admin: 'Quản trị',
    orders: 'Đơn sửa chữa',
    technicians: 'Kỹ thuật viên',
    customers: 'Khách hàng',
    reviews: 'Đánh giá',
    inventory: 'Kho linh kiện',
    services: 'Bảng giá',
    categories: 'Hãng & Danh mục',
    reports: 'Báo cáo',
    roles: 'Phân quyền',
    users: 'Tài khoản',
    chatbot: 'Trợ lý AI',
    notifications: 'Thông báo',
    tech: 'Bàn việc',
    tasks: 'Phiếu việc',
    intake: 'Tiếp nhận máy',
    'warranty-lookup': 'Tra cứu bảo hành',
    performance: 'Năng suất',
    knowledge: 'Cẩm nang',
    customer: 'Khách hàng',
    devices: 'Thiết bị của tôi',
    warranty: 'Bảo hành điện tử',
    booking: 'Đặt lịch sửa',
    support: 'Trợ lý AI',
  };

  const pathSegments = location.pathname.split('/').filter(Boolean);

  return (
    <>
      <header className="sticky top-0 z-30 flex h-14 w-full items-center justify-between border-b border-slate-200/80 bg-white/95 backdrop-blur-md px-3.5 sm:px-6 shadow-[0_1px_3px_0_rgba(15,23,42,0.03)]">
        {/* Left section: Drawer trigger & Breadcrumbs */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          {/* Mobile hamburger */}
          <button
            onClick={onMenuClick}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 lg:hidden focus:outline-none shrink-0"
            aria-label="Mở menu"
          >
            <Menu className="h-5 w-5" />
          </button>

          {/* Desktop Sidebar Collapse Toggle */}
          {onToggleCollapse && (
            <button
              onClick={onToggleCollapse}
              title={collapsed ? 'Mở rộng sidebar (Ctrl+B)' : 'Thu gọn sidebar (Ctrl+B)'}
              className="hidden lg:flex items-center justify-center p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors shrink-0"
            >
              {collapsed ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
            </button>
          )}

          {/* Dynamic Breadcrumbs */}
          <nav className="hidden md:flex items-center gap-1.5 text-xs text-slate-500 truncate">
            <Link
              to={role === 'Admin' ? '/admin' : '/tech/tasks'}
              className="flex items-center gap-1 text-slate-400 hover:text-blue-600 transition-colors shrink-0 font-medium"
            >
              <Home className="w-3.5 h-3.5" />
              <span>FixMate</span>
            </Link>

            {pathSegments.map((segment, index) => {
              const url = `/${pathSegments.slice(0, index + 1).join('/')}`;
              const isLast = index === pathSegments.length - 1;
              const label = breadcrumbMap[segment] || segment;

              return (
                <React.Fragment key={url}>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-300 shrink-0" />
                  {isLast ? (
                    <span className="font-bold text-slate-900 truncate max-w-[180px]">
                      {label}
                    </span>
                  ) : (
                    <Link
                      to={url}
                      className="hover:text-blue-600 transition-colors truncate max-w-[140px]"
                    >
                      {label}
                    </Link>
                  )}
                </React.Fragment>
              );
            })}
          </nav>

          {/* Mobile short title */}
          <div className="md:hidden flex items-center gap-1.5 text-xs font-bold text-slate-900 truncate">
            <span className="truncate">
              {breadcrumbMap[pathSegments[pathSegments.length - 1]] || 'FixMate'}
            </span>
          </div>
        </div>

        {/* Center section: Global Quick Search Input */}
        <div className="hidden lg:flex items-center flex-1 max-w-sm xl:max-w-lg mx-4">
          <form onSubmit={handleQuickSearchSubmit} className="relative w-full group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 group-focus-within:text-blue-600 transition-colors" />
            <input
              ref={searchInputRef}
              type="text"
              value={quickSearch}
              onChange={(e) => setQuickSearch(e.target.value)}
              placeholder="Tìm mã đơn #RP, SĐT, IMEI hoặc tên máy..."
              className="w-full pl-9 pr-14 py-1.5 bg-slate-50/90 border border-slate-200/90 rounded-xl text-xs font-medium text-slate-800 placeholder-slate-400 outline-none focus:bg-white focus:border-blue-400 focus:ring-2 focus:ring-blue-500/15 transition-all"
            />
            <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1 pointer-events-none">
              <span className="text-[10px] font-mono font-semibold bg-white border border-slate-200 rounded-md px-1.5 py-0.2 text-slate-400 shadow-2xs">
                Ctrl K
              </span>
            </div>
          </form>
        </div>

        {/* Right section: Station status, Clock, Actions, Notifications & Profile */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {/* Realtime Live Clock */}
          <LiveClock />

          {/* Quick Intake / Booking Button */}
          {role === 'Customer' ? (
            <Link
              to="/customer/booking"
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-xs transition-colors shrink-0"
            >
              <CalendarCheck className="w-3.5 h-3.5" />
              <span>+ Đặt Lịch Sửa</span>
            </Link>
          ) : role === 'Technician' ? (
            <Link
              to="/tech/intake"
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-xs transition-colors shrink-0"
            >
              <FilePlus2 className="w-3.5 h-3.5" />
              <span>+ Tiếp Nhận Máy</span>
            </Link>
          ) : (
            <Link
              to="/admin/orders"
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-xs transition-colors shrink-0"
            >
              <FilePlus2 className="w-3.5 h-3.5" />
              <span>Quản Lý Đơn</span>
            </Link>
          )}

          {/* Fullscreen Toggle */}
          <button
            type="button"
            onClick={toggleFullscreen}
            title={isFullscreen ? 'Thu nhỏ cửa sổ' : 'Toàn màn hình quầy dịch vụ'}
            className="hidden sm:flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 hover:bg-slate-50 hover:text-slate-800 transition-colors"
          >
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>

          <div className="hidden sm:block h-4 w-[1px] bg-slate-200" />

          {/* Realtime Notification Bell */}
          <NotificationBellDropdown />

          <div className="h-4 w-[1px] bg-slate-200" />

          {/* User Profile Card Button */}
          <button
            onClick={() => setIsProfileOpen(true)}
            className="flex items-center gap-2 text-xs text-left p-1 rounded-lg hover:bg-slate-50 transition-colors"
            title="Xem hồ sơ & đổi mật khẩu"
          >
            <div className="text-right hidden md:block">
              <span className="font-bold text-slate-800 block leading-tight truncate max-w-[120px]">
                {user?.full_name || 'Người dùng'}
              </span>
              <span className="text-[10px] text-blue-600 font-medium block">
                {role === 'Admin' ? 'Quản trị viên' : role === 'Technician' ? 'Kỹ thuật viên' : 'Khách hàng'}
              </span>
            </div>
            <div className="w-7 h-7 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center font-bold text-xs border border-blue-100">
              {user?.full_name?.charAt(0) || 'U'}
            </div>
          </button>

          {/* Fast Logout Button */}
          <button
            onClick={logout}
            title="Đăng xuất tài khoản"
            className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-400 hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200 transition-colors"
          >
            <LogOut className="h-3.5 w-3.5" />
          </button>
        </div>
      </header>

      {/* Profile Modal */}
      <ProfileModal isOpen={isProfileOpen} onClose={() => setIsProfileOpen(false)} />
    </>
  );
};

export default Header;
