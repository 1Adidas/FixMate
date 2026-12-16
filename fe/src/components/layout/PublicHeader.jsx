import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Wrench,
  Calendar,
  LogIn,
  LogOut,
  PhoneCall,
  Menu,
  X,
  Clock,
  ShieldCheck,
  ChevronRight,
  ChevronDown,
  LayoutDashboard,
  MapPin,
  Package,
  Smartphone,
  Shield,
  Settings,
  Sparkles,
  ArrowRight,
  User,
  Bell,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useSettings } from '../../context/SettingsContext';
import { useNotification } from '../../context/NotificationContext';

export const PublicHeader = () => {
  const { user, role, isAuthenticated, logout } = useAuth();
  const { settings } = useSettings();
  const { unreadCount = 0 } = useNotification() || {};
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const userMenuRef = useRef(null);

  useEffect(() => {
    let ticking = false;
    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const isScrolled = window.scrollY > 20;
          setScrolled((prev) => (prev !== isScrolled ? isScrolled : prev));
          ticking = false;
        });
        ticking = true;
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close menus on path change or click outside
  useEffect(() => {
    setMobileMenuOpen(false);
    setUserMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
        setUserMenuOpen(false);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setUserMenuOpen(false);
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const getPortalLink = () => {
    if (role === 'Admin') return '/admin';
    if (role === 'Technician') return '/tech/tasks';
    return '/customer';
  };

  const navLinks = [
    { name: 'Trang chủ', path: '/' },
    { name: 'Dịch vụ & Bảng giá', path: '/services' },
    { name: 'Tra cứu tiến độ', path: '/tracking' },
    { name: 'Tin tức & Cẩm nang', path: '/news' },
    ...(isAuthenticated && role === 'Customer'
      ? [{ name: 'Đơn của tôi', path: '/customer/orders', isCustomerHighlight: true }]
      : []),
  ];

  const isActive = (path) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  const hotline = settings?.store_hotline || settings?.hotline || '1900 6868';
  const openingHours = settings?.opening_hours || '08:00 – 21:00 (Cả CN & Lễ)';
  const announcement = settings?.topbar_announcement || 'Linh kiện chính hãng 100% · Ký tên linh kiện · Bảo hành điện tử';
  const branchCount = Array.isArray(settings?.branches) && settings.branches.length > 0 ? settings.branches.length : 3;

  const renderBrandLogo = () => {
    return (
      <span className="font-black text-base sm:text-lg tracking-tight leading-none text-slate-900 block">
        Fix<span className="text-blue-600">Mate</span>
      </span>
    );
  };

  // Sanitize full_name to remove any raw parenthesized suffix like (Admin), (Customer), (KTV)
  const cleanFullName = (user?.full_name || '')
    .replace(/\s*\([^)]*\)/g, '')
    .trim();

  const userInitial = cleanFullName ? cleanFullName.charAt(0).toUpperCase() : 'U';
  
  // Format comfortable display name for header pill (e.g. "Quản Trị" or last name)
  const nameParts = cleanFullName ? cleanFullName.split(' ').filter(Boolean) : [];
  const userDisplayName = nameParts.length > 1 
    ? (nameParts.length >= 3 ? `${nameParts[nameParts.length - 2]} ${nameParts[nameParts.length - 1]}` : nameParts.join(' '))
    : (nameParts[0] || 'Tài khoản');

  return (
    <>
      {/* ── Top Announcement Bar (Subtle Dark Mesh Gradient with Live Pulse) ── */}
      <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 text-slate-300 text-[11px] py-2 border-b border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 sm:gap-4 font-normal overflow-hidden">
            {/* Live Status Indicator */}
            <span className="flex items-center gap-2 text-slate-300 shrink-0">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
              </span>
              <span className="text-slate-300 font-medium">Đang mở cửa tiếp nhận máy</span>
            </span>

            <span className="hidden md:inline text-slate-700">|</span>

            <span className="hidden md:flex items-center gap-1.5 text-slate-400 truncate">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span className="truncate">{announcement}</span>
            </span>

            <span className="hidden xl:inline text-slate-700">|</span>

            <span className="hidden xl:flex items-center gap-1.5 text-slate-400 shrink-0">
              <Clock className="w-3.5 h-3.5 text-blue-400 shrink-0" />
              <span>{openingHours}</span>
            </span>
          </div>

          <div className="flex items-center gap-3 sm:gap-4 shrink-0 ml-auto">
            <span className="hidden sm:inline text-slate-400">
              <MapPin className="w-3.5 h-3.5 text-amber-400 inline mr-1" />
              {branchCount} Chi nhánh
            </span>
            <a
              href={`tel:${hotline.replace(/\s/g, '')}`}
              className="flex items-center gap-1.5 text-amber-400 font-semibold hover:text-amber-300 transition-colors"
            >
              <PhoneCall className="w-3.5 h-3.5 animate-pulse" />
              <span>Hotline: {hotline}</span>
            </a>
          </div>
        </div>
      </div>

      {/* ── Main Sticky Clean Header (Backdrop Blur Glassmorphism, Roomy Tall Height) ── */}
      <header
        className={`sticky top-0 z-50 w-full backdrop-blur-md bg-white/95 border-b border-slate-200/80 transition-shadow duration-200 ${
          scrolled ? 'shadow-md shadow-slate-900/5' : ''
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[72px] sm:h-20 flex items-center justify-between gap-6">

          {/* Brand Logo */}
          <Link to="/" className="flex items-center gap-3 shrink-0 group">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center shadow-md shadow-blue-600/25 group-hover:scale-105 transition-all shrink-0">
              <Wrench className="w-5 h-5 text-white" />
            </div>
            <div>
              {renderBrandLogo()}
              <span className="text-[10px] font-semibold text-slate-400 tracking-wider uppercase block mt-0.5">
                Hệ Thống Sửa Chữa Thiết Bị Số
              </span>
            </div>
          </Link>

          {/* Desktop Nav Links - Clean Typography with Smooth Bottom Underline */}
          <nav className="hidden lg:flex items-center gap-1.5 xl:gap-2.5">
            {navLinks.map((link) => {
              const active = isActive(link.path);
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`relative px-3.5 py-2 text-[14px] transition-colors duration-200 whitespace-nowrap group select-none ${
                    active
                      ? 'text-blue-600 font-bold'
                      : 'text-slate-600 hover:text-blue-600 font-medium'
                  }`}
                >
                  <span className="flex items-center gap-1.5">
                    {link.name}
                  </span>
                  {/* Smooth underline indicator */}
                  <span
                    className={`absolute bottom-0 inset-x-2 h-[2.5px] rounded-full transition-all duration-300 ${
                      active
                        ? 'bg-blue-600 opacity-100 scale-x-100'
                        : 'bg-blue-600/40 opacity-0 scale-x-0 group-hover:opacity-100 group-hover:scale-x-75'
                    }`}
                  />
                </Link>
              );
            })}
          </nav>

          {/* Right Action CTAs */}
          <div className="hidden sm:flex items-center gap-2.5 shrink-0">
            {/* Quick Booking Button with Shimmer */}
            <Link
              to={isAuthenticated && role === 'Customer' ? '/customer/booking' : '/booking'}
              className="btn-shimmer inline-flex items-center gap-2 h-10 px-4 bg-gradient-to-r from-blue-600 via-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs sm:text-[13px] font-bold rounded-xl shadow-md shadow-blue-600/25 active:scale-95 transition-all shrink-0"
            >
              <Calendar className="w-4 h-4 text-blue-100" />
              <span>Đặt lịch ngay</span>
            </Link>

            {/* Notification Bell for logged-in users */}
            {isAuthenticated && (
              <Link
                to={role === 'Customer' ? '/customer/notifications' : role === 'Technician' ? '/tech/notifications' : '/admin/notifications'}
                className="relative p-2 rounded-xl text-slate-600 hover:text-blue-600 hover:bg-slate-100 transition-colors shrink-0"
                title="Thông báo của bạn"
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 min-w-[17px] h-[17px] px-1 rounded-full bg-rose-500 text-white text-[9.5px] font-black flex items-center justify-center shadow-xs animate-pulse">
                    {unreadCount > 99 ? '99+' : unreadCount}
                  </span>
                )}
              </Link>
            )}

            {/* Auth / User Profile Capsule & Interactive Popover */}
            {isAuthenticated ? (
              <div className="relative" ref={userMenuRef}>
                <button
                  type="button"
                  onClick={() => setUserMenuOpen((prev) => !prev)}
                  className={`inline-flex items-center gap-2.5 pl-1.5 pr-3 h-10 rounded-xl border transition-all shadow-xs cursor-pointer select-none text-left group ${
                    userMenuOpen
                      ? 'bg-blue-50/70 border-blue-300 ring-2 ring-blue-500/10'
                      : 'bg-slate-50 hover:bg-slate-100/80 border-slate-200 hover:border-slate-300'
                  }`}
                  aria-expanded={userMenuOpen}
                  aria-haspopup="true"
                >
                  <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-blue-600 via-indigo-600 to-blue-700 text-white flex items-center justify-center text-xs font-bold shadow-xs shrink-0 ring-1 ring-blue-500/20">
                    {userInitial}
                  </div>
                  <span className="text-xs font-semibold text-slate-800 max-w-[110px] truncate group-hover:text-blue-600 transition-colors">
                    {userDisplayName}
                  </span>

                  {/* Sleek role tags (only when Admin or Tech, no raw "(Customer)" debug tags) */}
                  {role === 'Admin' && (
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-purple-100 text-purple-700 border border-purple-200/80 leading-none">
                      Admin
                    </span>
                  )}
                  {role === 'Technician' && (
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-amber-100 text-amber-700 border border-amber-200/80 leading-none">
                      Kỹ thuật
                    </span>
                  )}

                  <ChevronDown
                    className={`w-3.5 h-3.5 text-slate-400 group-hover:text-slate-600 transition-transform duration-200 ${
                      userMenuOpen ? 'rotate-180 text-blue-600' : ''
                    }`}
                  />
                </button>

                {/* Dropdown Popover Menu */}
                {userMenuOpen && (
                  <div className="absolute right-0 top-full mt-2 w-72 bg-white rounded-2xl shadow-xl shadow-slate-900/10 border border-slate-200/90 p-2 z-50 animate-fade-in divide-y divide-slate-100">
                    {/* User Header Summary Card */}
                    <div className="p-3 bg-gradient-to-br from-slate-900 via-slate-850 to-blue-950 text-white rounded-xl mb-1.5 relative overflow-hidden">
                      <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/15 rounded-full blur-xl pointer-events-none" />
                      <div className="flex items-center gap-3 relative z-10">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center text-sm font-bold shadow-md shadow-blue-500/30 shrink-0 ring-2 ring-white/20">
                          {userInitial}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-bold text-white truncate">
                            {cleanFullName || 'Khách hàng'}
                          </div>
                          <div className="text-[11px] text-slate-300 truncate">
                            {user?.phone || user?.email || 'Tài khoản thành viên'}
                          </div>
                          <div className="mt-1 flex items-center gap-1.5">
                            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[9px] font-medium border border-emerald-500/30">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                              {role === 'Admin'
                                ? 'Quản trị viên'
                                : role === 'Technician'
                                ? 'Kỹ thuật viên'
                                : 'Khách hàng thân thiết'}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Navigation Items */}
                    <div className="pt-1.5 space-y-0.5">
                      <button
                        onClick={() => {
                          navigate('/customer');
                          setUserMenuOpen(false);
                        }}
                        className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-slate-700 hover:text-blue-600 hover:bg-blue-50/70 rounded-xl transition-colors text-left group"
                      >
                        <div className="w-7 h-7 rounded-lg bg-blue-50 text-blue-600 group-hover:bg-blue-600 group-hover:text-white flex items-center justify-center transition-colors shrink-0">
                          <LayoutDashboard className="w-3.5 h-3.5" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="font-semibold text-slate-800 group-hover:text-blue-600">
                            Cổng khách hàng
                          </div>
                          <div className="text-[10px] text-slate-400">
                            Tổng quan tài khoản & thông số
                          </div>
                        </div>
                        <ChevronRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-blue-500 group-hover:translate-x-0.5 transition-all" />
                      </button>

                      <button
                        onClick={() => {
                          navigate('/customer/orders');
                          setUserMenuOpen(false);
                        }}
                        className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-slate-700 hover:text-blue-600 hover:bg-blue-50/70 rounded-xl transition-colors text-left group"
                      >
                        <div className="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white flex items-center justify-center transition-colors shrink-0">
                          <Package className="w-3.5 h-3.5" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="font-semibold text-slate-800 group-hover:text-blue-600">
                            Đơn sửa chữa của tôi
                          </div>
                          <div className="text-[10px] text-slate-400">
                            Theo dõi tiến độ & lịch sử sửa
                          </div>
                        </div>
                        <ChevronRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-blue-500 group-hover:translate-x-0.5 transition-all" />
                      </button>

                      <button
                        onClick={() => {
                          navigate('/customer/devices');
                          setUserMenuOpen(false);
                        }}
                        className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-slate-700 hover:text-blue-600 hover:bg-blue-50/70 rounded-xl transition-colors text-left group"
                      >
                        <div className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white flex items-center justify-center transition-colors shrink-0">
                          <Smartphone className="w-3.5 h-3.5" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="font-semibold text-slate-800 group-hover:text-blue-600">
                            Thiết bị đã lưu
                          </div>
                          <div className="text-[10px] text-slate-400">
                            Danh sách điện thoại, laptop của tôi
                          </div>
                        </div>
                        <ChevronRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-blue-500 group-hover:translate-x-0.5 transition-all" />
                      </button>

                      <button
                        onClick={() => {
                          navigate('/customer/warranty');
                          setUserMenuOpen(false);
                        }}
                        className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-slate-700 hover:text-blue-600 hover:bg-blue-50/70 rounded-xl transition-colors text-left group"
                      >
                        <div className="w-7 h-7 rounded-lg bg-amber-50 text-amber-600 group-hover:bg-amber-600 group-hover:text-white flex items-center justify-center transition-colors shrink-0">
                          <ShieldCheck className="w-3.5 h-3.5" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="font-semibold text-slate-800 group-hover:text-blue-600">
                            Bảo hành điện tử
                          </div>
                          <div className="text-[10px] text-slate-400">
                            Tra cứu máy đang bảo hành
                          </div>
                        </div>
                        <ChevronRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-blue-500 group-hover:translate-x-0.5 transition-all" />
                      </button>

                      <button
                        onClick={() => {
                          navigate('/customer/settings');
                          setUserMenuOpen(false);
                        }}
                        className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-slate-700 hover:text-blue-600 hover:bg-blue-50/70 rounded-xl transition-colors text-left group"
                      >
                        <div className="w-7 h-7 rounded-lg bg-slate-100 text-slate-600 group-hover:bg-slate-700 group-hover:text-white flex items-center justify-center transition-colors shrink-0">
                          <Settings className="w-3.5 h-3.5" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="font-semibold text-slate-800 group-hover:text-blue-600">
                            Cài đặt & Hồ sơ
                          </div>
                          <div className="text-[10px] text-slate-400">
                            Đổi tên, mật khẩu & thông tin
                          </div>
                        </div>
                        <ChevronRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-blue-500 group-hover:translate-x-0.5 transition-all" />
                      </button>
                    </div>

                    {/* Admin / Tech Role Switcher */}
                    {(role === 'Admin' || role === 'Technician') && (
                      <div className="pt-1.5 space-y-0.5">
                        {role === 'Admin' && (
                          <button
                            onClick={() => {
                              navigate('/admin');
                              setUserMenuOpen(false);
                            }}
                            className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-purple-700 hover:bg-purple-50 rounded-xl transition-colors text-left group"
                          >
                            <div className="w-7 h-7 rounded-lg bg-purple-100 text-purple-700 group-hover:bg-purple-600 group-hover:text-white flex items-center justify-center transition-colors shrink-0">
                              <Settings className="w-3.5 h-3.5" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div>Trang Quản Trị Hệ Thống</div>
                              <div className="text-[10px] text-purple-500 font-normal">
                                Chuyển sang giao diện Admin
                              </div>
                            </div>
                            <ChevronRight className="w-3.5 h-3.5 text-purple-400" />
                          </button>
                        )}
                        {role === 'Technician' && (
                          <button
                            onClick={() => {
                              navigate('/tech/tasks');
                              setUserMenuOpen(false);
                            }}
                            className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-amber-700 hover:bg-amber-50 rounded-xl transition-colors text-left group"
                          >
                            <div className="w-7 h-7 rounded-lg bg-amber-100 text-amber-700 group-hover:bg-amber-600 group-hover:text-white flex items-center justify-center transition-colors shrink-0">
                              <Wrench className="w-3.5 h-3.5" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div>Khu vực Kỹ Thuật Viên</div>
                              <div className="text-[10px] text-amber-600 font-normal">
                                Xem nhiệm vụ & sửa máy
                              </div>
                            </div>
                            <ChevronRight className="w-3.5 h-3.5 text-amber-400" />
                          </button>
                        )}
                      </div>
                    )}

                    {/* Logout Button */}
                    <div className="pt-1.5">
                      <button
                        onClick={() => {
                          logout();
                          setUserMenuOpen(false);
                          navigate('/');
                        }}
                        className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-xl transition-colors text-left group"
                      >
                        <div className="w-7 h-7 rounded-lg bg-rose-50 text-rose-600 group-hover:bg-rose-600 group-hover:text-white flex items-center justify-center transition-colors shrink-0">
                          <LogOut className="w-3.5 h-3.5" />
                        </div>
                        <span>Đăng xuất tài khoản</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 h-10 px-3.5 text-xs font-semibold text-slate-700 hover:text-blue-600 hover:bg-blue-50/60 rounded-xl transition-colors border border-slate-200 hover:border-blue-200 shrink-0"
              >
                <LogIn className="w-4 h-4 text-slate-400" />
                <span>Đăng nhập</span>
              </Link>
            )}
          </div>

          {/* Mobile Hamburger Menu Toggle */}
          <button
            className="lg:hidden p-2 rounded-xl text-slate-600 hover:bg-slate-100 transition-colors"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

        </div>
      </header>

      {/* ── Mobile Overlay & Drawer ────────────────────────────────────────── */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-xs lg:hidden transition-opacity"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      <div
        className={`fixed top-0 right-0 h-full w-80 max-w-[85vw] z-50 bg-white shadow-2xl transition-transform duration-300 ease-out lg:hidden flex flex-col ${
          mobileMenuOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="h-16 flex items-center justify-between px-5 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center shadow-xs">
              <Wrench className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-slate-900 text-base tracking-tight">
              Fix<span className="text-blue-600">Mate</span>
            </span>
          </div>
          <button
            onClick={() => setMobileMenuOpen(false)}
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* User Card in Mobile Drawer if Authenticated */}
        {isAuthenticated && (
          <div className="p-4 border-b border-slate-100 bg-gradient-to-br from-slate-900 to-blue-950 text-white">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center text-sm font-bold shadow-md shadow-blue-500/30 shrink-0 ring-2 ring-white/20">
                {userInitial}
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-xs font-bold truncate">
                  {cleanFullName || 'Khách hàng'}
                </div>
                <div className="text-[11px] text-slate-300 truncate">
                  {user?.phone || user?.email || 'Tài khoản thành viên'}
                </div>
                <div className="mt-1">
                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[9px] font-medium border border-emerald-500/30">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                    {role === 'Admin'
                      ? 'Quản trị viên'
                      : role === 'Technician'
                      ? 'Kỹ thuật viên'
                      : 'Khách hàng thân thiết'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Mobile Navigation Links */}
        <nav className="p-4 space-y-1 flex-1 overflow-y-auto">
          <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider px-3 mb-2">
            Điều hướng chính
          </div>
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                isActive(link.path)
                  ? 'bg-blue-50 text-blue-700 font-bold border border-blue-100'
                  : 'text-slate-700 hover:bg-slate-50'
              }`}
            >
              <span>{link.name}</span>
              <ChevronRight className="w-4 h-4 text-slate-400" />
            </Link>
          ))}

          {/* Quick Customer Portal Section for Mobile */}
          {isAuthenticated && (
            <>
              <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider px-3 pt-4 mb-2">
                Cổng dịch vụ cá nhân
              </div>
              <Link
                to="/customer"
                className="flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                <span className="flex items-center gap-2">
                  <LayoutDashboard className="w-4 h-4 text-blue-600" />
                  <span>Cổng khách hàng</span>
                </span>
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </Link>
              <Link
                to="/customer/orders"
                className="flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                <span className="flex items-center gap-2">
                  <Package className="w-4 h-4 text-indigo-600" />
                  <span>Đơn sửa chữa của tôi</span>
                </span>
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </Link>
              <Link
                to="/customer/devices"
                className="flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                <span className="flex items-center gap-2">
                  <Smartphone className="w-4 h-4 text-emerald-600" />
                  <span>Thiết bị đã lưu</span>
                </span>
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </Link>
              <Link
                to="/customer/warranty"
                className="flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                <span className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-amber-600" />
                  <span>Bảo hành điện tử</span>
                </span>
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </Link>
              <Link
                to="/customer/settings"
                className="flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                <span className="flex items-center gap-2">
                  <Settings className="w-4 h-4 text-slate-600" />
                  <span>Cài đặt & Hồ sơ</span>
                </span>
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </Link>
              {role === 'Admin' && (
                <Link
                  to="/admin"
                  className="flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold text-purple-700 bg-purple-50/60 hover:bg-purple-100/60"
                >
                  <span className="flex items-center gap-2">
                    <Settings className="w-4 h-4 text-purple-600" />
                    <span>Trang Quản Trị Hệ Thống</span>
                  </span>
                  <ChevronRight className="w-4 h-4 text-purple-400" />
                </Link>
              )}
            </>
          )}
        </nav>

        {/* Mobile Drawer Bottom Actions */}
        <div className="p-4 space-y-2 bg-slate-50 border-t border-slate-100">
          <Link
            to="/booking"
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-xs font-bold rounded-xl transition-all shadow-sm"
          >
            <Calendar className="w-4 h-4" />
            <span>Đặt lịch tiếp nhận máy</span>
          </Link>

          <a
            href={`tel:${hotline.replace(/\s/g, '')}`}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-amber-50 hover:bg-amber-100 text-amber-800 text-xs font-semibold rounded-xl transition-colors border border-amber-200"
          >
            <PhoneCall className="w-4 h-4 text-amber-600" />
            <span>Hotline: {hotline}</span>
          </a>

          {isAuthenticated ? (
            <button
              onClick={() => {
                logout();
                setMobileMenuOpen(false);
                navigate('/');
              }}
              className="w-full flex items-center justify-center gap-2 py-2 text-rose-600 text-xs font-semibold rounded-xl hover:bg-rose-50 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span>Đăng xuất tài khoản</span>
            </button>
          ) : (
            <Link
              to="/login"
              className="w-full flex items-center justify-center gap-2 py-2 text-slate-700 text-xs font-semibold rounded-xl hover:bg-slate-100 transition-colors border border-slate-200"
            >
              <LogIn className="w-4 h-4" />
              <span>Đăng nhập tài khoản</span>
            </Link>
          )}
        </div>
      </div>
    </>
  );
};

export default PublicHeader;
