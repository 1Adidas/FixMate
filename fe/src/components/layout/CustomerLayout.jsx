import React, { useEffect } from 'react';
import { Outlet, Link, useLocation, useNavigate, Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import PublicHeader from './PublicHeader';
import PublicFooter from './PublicFooter';
import AIChatWidget from '../chat/AIChatWidget';
import {
  LayoutDashboard,
  ClipboardList,
  Smartphone,
  ShieldCheck,
  CalendarCheck,
  Bell,
  ChevronRight,
  Crown,
  Calendar,
  PhoneCall,
  LogOut,
  User,
  Sparkles,
  Settings,
} from 'lucide-react';

const CUSTOMER_TABS = [
  { path: '/customer', label: 'Tổng Quan', icon: LayoutDashboard, exact: true },
  { path: '/customer/orders', label: 'Đơn Sửa Chữa', icon: ClipboardList },
  { path: '/customer/devices', label: 'Thiết Bị Của Tôi', icon: Smartphone },
  { path: '/customer/warranty', label: 'Bảo Hành Điện Tử', icon: ShieldCheck },
  { path: '/customer/booking', label: 'Đặt Lịch Mới', icon: CalendarCheck },
  { path: '/customer/settings', label: 'Cài Đặt & Hồ Sơ', icon: Settings },
  { path: '/customer/notifications', label: 'Thông Báo', icon: Bell, hasBadge: true },
];

export const CustomerLayout = () => {
  const { user, role, logout } = useAuth();
  const { unreadCount = 0 } = useNotification() || {};
  const { pathname } = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    if (role !== 'Technician') {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }, [pathname, role]);

  // If user is a Technician, automatically redirect them to /tech/tasks
  if (role === 'Technician') {
    return <Navigate to="/tech/tasks" replace />;
  }

  const currentTab =
    CUSTOMER_TABS.find((t) => (t.exact ? pathname === t.path : pathname.startsWith(t.path))) ||
    CUSTOMER_TABS[0];

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F7FC] text-slate-900 font-sans antialiased selection:bg-blue-500 selection:text-white">
      {/* ── 1. Global Public Header (Identical to Public Web) ────────────────── */}
      <PublicHeader />

      {/* ── Admin Preview Bar (Chỉ hiển thị khi Quản Trị Viên xem Cổng Khách Hàng) ── */}
      {role === 'Admin' && (
        <div className="bg-gradient-to-r from-slate-950 via-indigo-950 to-slate-900 text-white border-b border-indigo-500/30 px-4 py-2.5 shadow-md">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[10.5px] font-black uppercase tracking-wider shadow-xs">
                <ShieldCheck className="w-3.5 h-3.5 text-slate-950" />
                Chế Độ Quản Trị Xem Trước
              </span>
              <span className="text-slate-300 hidden md:inline">
                Bạn đang xem giao diện Khách Hàng với tài khoản <strong>Quản Trị Viên</strong> (Admin Preview).
              </span>
            </div>

            <div className="flex items-center gap-2">
              <Link
                to="/admin"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-bold rounded-lg shadow-xs transition-colors"
              >
                <span>Quay lại Trang Quản Trị (/admin)</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                to="/tech/tasks"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-white/10 hover:bg-white/20 text-slate-200 text-[11px] font-medium rounded-lg transition-colors"
                title="Chuyển sang Cổng Kỹ Thuật Viên"
              >
                <span>Cổng KTV</span>
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* ── 2. Compact Customer Portal Banner (Breathable & Uncluttered) ─── */}
      <section
        className="relative py-4 sm:py-5 overflow-hidden text-white bg-slate-950"
        style={{
          backgroundImage: "url('/images/bg-breadcrumb-hero.jpg')",
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        {/* Dark overlay & tech ambient lights */}
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950/92 via-slate-900/85 to-indigo-950/90 pointer-events-none" />
        <div className="absolute top-0 right-1/4 w-72 h-72 bg-blue-500/12 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Clean Text Breadcrumb */}
          <nav className="flex items-center gap-1.5 text-blue-300/80 text-[11px] mb-1.5 font-normal">
            <Link to="/" className="hover:text-white transition-colors">
              Trang chủ
            </Link>
            <ChevronRight className="w-3 h-3 opacity-60" />
            <Link to="/customer" className="hover:text-white transition-colors">
              Cổng khách hàng
            </Link>
            <ChevronRight className="w-3 h-3 opacity-60" />
            <span className="text-white font-medium">{currentTab.label}</span>
          </nav>

          {/* Account Profile Greeting Bar */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3.5">
            <div className="flex items-center gap-3.5">
              {/* User Avatar with Glowing Ring */}
              <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-cyan-500 text-white flex items-center justify-center text-lg sm:text-xl font-black shadow-lg shadow-blue-500/25 ring-2 ring-white/20 shrink-0">
                {(user?.full_name || '').replace(/\s*\([^)]*\)/g, '').trim().charAt(0)?.toUpperCase() || 'U'}
              </div>

              {/* User Identity Details */}
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-base sm:text-lg font-bold text-white tracking-tight leading-tight">
                    {(user?.full_name || '').replace(/\s*\([^)]*\)/g, '').trim() || 'Khách Hàng FixMate'}
                  </h1>
                  {role === 'Admin' ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-indigo-500/30 text-indigo-200 border border-indigo-400/40 text-[11px] font-bold backdrop-blur-md shadow-xs">
                      <ShieldCheck className="w-3 h-3 text-indigo-300" />
                      <span>Tài Khoản Quản Trị Viên (Admin)</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-400/30 text-[11px] font-semibold backdrop-blur-md">
                      <Crown className="w-3 h-3 text-amber-400" />
                      <span>Thành Viên Thân Thiết</span>
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-3 text-xs text-blue-200/80">
                  {user?.phone && <span>SĐT: {user.phone}</span>}
                  {user?.phone && user?.email && <span>•</span>}
                  {user?.email && <span>Email: {user.email}</span>}
                  <span>•</span>
                  <span className="text-emerald-300 flex items-center gap-1 font-medium">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    Đã xác thực tài khoản
                  </span>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="flex flex-wrap items-center gap-2 shrink-0 pt-2 md:pt-0">
              {role === 'Admin' && (
                <Link
                  to="/admin"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 border border-indigo-400/30 text-white text-[11.5px] font-bold rounded-lg shadow-sm transition-all"
                >
                  <LayoutDashboard className="w-3.5 h-3.5" />
                  <span>Bảng Quản Trị</span>
                </Link>
              )}

              <Link
                to="/customer/booking"
                className="btn-shimmer inline-flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-[11.5px] font-semibold rounded-lg shadow-sm shadow-blue-600/20 transition-all"
              >
                <Calendar className="w-3.5 h-3.5" />
                <span>Đặt Lịch Hẹn Mới</span>
              </Link>

              <Link
                to="/tracking"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white/10 hover:bg-white/15 border border-white/15 text-white text-[11.5px] font-medium rounded-lg backdrop-blur-md transition-colors"
              >
                <span>Tra Cứu Tiến Độ</span>
              </Link>

              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-rose-500/15 hover:bg-rose-500/25 border border-rose-400/20 text-rose-300 text-[11.5px] font-medium rounded-lg transition-colors cursor-pointer"
                title="Đăng xuất"
              >
                <LogOut className="w-3 h-3" />
                <span className="hidden sm:inline">Đăng xuất</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ── 3. Sticky Consumer Navigation Tab Bar ────────────────────────────── */}
      <div className="sticky top-[72px] sm:top-20 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-2xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex items-center gap-1 sm:gap-1.5 overflow-x-auto scrollbar-none py-1">
            {CUSTOMER_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = tab.exact ? pathname === tab.path : pathname.startsWith(tab.path);

              return (
                <Link
                  key={tab.path}
                  to={tab.path}
                  className={`relative flex items-center gap-1.5 px-3 py-2 text-[11.5px] sm:text-[12px] whitespace-nowrap transition-colors duration-200 group select-none ${
                    isActive
                      ? 'text-blue-600 font-bold'
                      : 'text-slate-600 hover:text-blue-600 font-medium'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 transition-colors ${isActive ? 'text-blue-600' : 'text-slate-400 group-hover:text-blue-500'}`} />
                  <span>{tab.label}</span>

                  {tab.hasBadge && unreadCount > 0 && (
                    <span className="px-1.5 py-0.2 rounded-full bg-rose-500 text-white text-[9.5px] font-black leading-tight shadow-xs animate-pulse">
                      {unreadCount > 99 ? '99+' : unreadCount}
                    </span>
                  )}

                  {/* Smooth underline indicator */}
                  <span
                    className={`absolute bottom-0 inset-x-2 h-[2px] rounded-full transition-all duration-300 ${
                      isActive
                        ? 'bg-blue-600 opacity-100 scale-x-100'
                        : 'bg-blue-600/40 opacity-0 scale-x-0 group-hover:opacity-100 group-hover:scale-x-75'
                    }`}
                  />
                </Link>
              );
            })}
          </nav>
        </div>
      </div>

      {/* ── 4. Main Content Area (Generous bottom room so AI widget never overlaps cards) */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24 w-full flex-1 min-h-[500px]">
        <React.Suspense
          fallback={
            <div className="space-y-5 animate-pulse">
              <div className="h-24 bg-white/80 rounded-2xl border border-slate-200/80 shadow-2xs" />
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="h-28 bg-white/80 rounded-2xl border border-slate-200/80 shadow-2xs" />
                ))}
              </div>
              <div className="h-96 bg-white/80 rounded-2xl border border-slate-200/80 shadow-2xs" />
            </div>
          }
        >
          <Outlet />
        </React.Suspense>
      </main>

      {/* ── 5. Global Public Footer & Floating AI Assistant ─────────────────── */}
      <PublicFooter />
      <AIChatWidget />
    </div>
  );
};

export default CustomerLayout;
