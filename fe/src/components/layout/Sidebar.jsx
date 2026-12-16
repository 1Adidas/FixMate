import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { NavLink, useLocation, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  ClipboardList,
  Wrench,
  Users,
  Package,
  Layers,
  ShieldCheck,
  BotMessageSquare,
  LogOut,
  X,
  Star,
  Tag,
  TrendingUp,
  UserCog,
  Settings,
  ChevronDown,
  FilePlus2,
  Award,
  BookOpen,
  Search,
  CheckCircle2,
  Bell,
  ArrowLeftRight,
  PanelLeftClose,
  PanelLeftOpen,
  Sparkles,
  Smartphone,
  CalendarCheck,
  ScrollText,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import ProfileModal from '../common/ProfileModal';

export const Sidebar = ({
  isOpen,
  onClose,
  isMobile = false,
  collapsed = false,
  onToggleCollapse,
}) => {
  const { user, role, logout } = useAuth();
  const { unreadCount } = useNotification();
  const location = useLocation();
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Menu Groups của Quản trị viên (Admin) - useMemo để giữ reference ổn định
  const adminMenuGroups = useMemo(() => [
    {
      id: 'admin_overview',
      group: 'TỔNG QUAN',
      items: [
        { label: 'Bảng điều khiển', path: '/admin', icon: LayoutDashboard, exact: true },
        { label: 'Thông báo', path: '/admin/notifications', icon: Bell, badgeKey: 'notif' },
      ],
    },
    {
      id: 'admin_repairs',
      group: 'NGHIỆP VỤ',
      items: [
        { label: 'Đơn sửa chữa', path: '/admin/orders', icon: ClipboardList },
        { label: 'Kỹ thuật viên', path: '/admin/technicians', icon: Wrench },
        { label: 'Khách hàng', path: '/admin/customers', icon: Users },
        { label: 'Đánh giá', path: '/admin/reviews', icon: Star },
      ],
    },
    {
      id: 'admin_inventory',
      group: 'KHO HÀNG',
      items: [
        { label: 'Kho linh kiện', path: '/admin/inventory', icon: Package },
        { label: 'Bảng giá dịch vụ', path: '/admin/services', icon: Layers },
        { label: 'Hãng & Danh mục', path: '/admin/categories', icon: Tag },
      ],
    },
    {
      id: 'admin_reports',
      group: 'BÁO CÁO',
      items: [
        { label: 'Báo cáo doanh thu', path: '/admin/reports', icon: TrendingUp },
      ],
    },
    {
      id: 'admin_system',
      group: 'CẤU HÌNH',
      items: [
        { label: 'Phân quyền RBAC', path: '/admin/roles', icon: ShieldCheck },
        { label: 'Quản trị tài khoản', path: '/admin/users', icon: UserCog },
        { label: 'Trợ lý AI (Chatbot)', path: '/admin/chatbot', icon: BotMessageSquare },
        { label: 'AI Knowledge Base', path: '/admin/ai-knowledge', icon: Sparkles },
        { label: 'Nhật ký hệ thống', path: '/admin/logs', icon: ScrollText },
        { label: 'Cấu hình Website', path: '/admin/settings', icon: Settings },
      ],
    },
  ], []);

  // Menu Groups của Kỹ thuật viên (Technician) - useMemo để giữ reference ổn định
  const techMenuGroups = useMemo(() => [
    {
      id: 'tech_workspace',
      group: 'BÀN LÀM VIỆC',
      items: [
        { label: 'Phiếu việc của tôi', path: '/tech/tasks', icon: ClipboardList },
        { label: 'Tiếp nhận máy', path: '/tech/intake', icon: FilePlus2 },
        { label: 'Thông báo', path: '/tech/notifications', icon: Bell, badgeKey: 'notif' },
      ],
    },
    {
      id: 'tech_lookup',
      group: 'TRA CỨU',
      items: [
        { label: 'Lịch sử bảo hành', path: '/tech/warranty-lookup', icon: ShieldCheck },
        { label: 'Kho linh kiện', path: '/tech/inventory', icon: Package },
        { label: 'Bảng giá dịch vụ', path: '/tech/services', icon: Layers },
      ],
    },
    {
      id: 'tech_technical',
      group: 'HIỆU SUẤT',
      items: [
        { label: 'Năng suất thợ', path: '/tech/performance', icon: Award },
        { label: 'Cẩm nang mã lỗi', path: '/tech/knowledge', icon: BookOpen },
      ],
    },
  ], []);

  // Menu Groups của Khách Hàng (Customer) - useMemo để giữ reference ổn định
  const customerMenuGroups = useMemo(() => [
    {
      id: 'cust_services',
      group: 'DỊCH VỤ CỦA TÔI',
      items: [
        { label: 'Tổng quan', path: '/customer', icon: LayoutDashboard, exact: true },
        { label: 'Đơn sửa chữa của tôi', path: '/customer/orders', icon: ClipboardList },
        { label: 'Thiết bị của tôi', path: '/customer/devices', icon: Smartphone },
        { label: 'Tra cứu & Thẻ bảo hành', path: '/customer/warranty', icon: ShieldCheck },
      ],
    },
    {
      id: 'cust_utilities',
      group: 'TIỆN ÍCH & HỖ TRỢ',
      items: [
        { label: 'Đặt lịch sửa chữa', path: '/customer/booking', icon: CalendarCheck },
        { label: 'Bảng giá dịch vụ', path: '/customer/services', icon: Layers },
        { label: 'Hỗ trợ & Trợ lý AI', path: '/customer/support', icon: BotMessageSquare },
        { label: 'Thông báo', path: '/customer/notifications', icon: Bell, badgeKey: 'notif' },
      ],
    },
  ], []);

  const menuGroups = useMemo(
    () => (role === 'Admin' ? adminMenuGroups : role === 'Technician' ? techMenuGroups : customerMenuGroups),
    [role, adminMenuGroups, techMenuGroups, customerMenuGroups]
  );

  // Quản lý trạng thái mở/đóng từng accordion group
  const [openGroups, setOpenGroups] = useState(() => {
    const initialState = {};
    menuGroups.forEach((g) => {
      initialState[g.id] = true;
    });
    return initialState;
  });

  // Tự động mở nhóm nếu đường dẫn hiện tại nằm trong nhóm đó
  useEffect(() => {
    menuGroups.forEach((group) => {
      const containsActive = group.items.some((item) =>
        item.exact ? location.pathname === item.path : location.pathname.startsWith(item.path)
      );
      if (containsActive) {
        setOpenGroups((prev) => ({ ...prev, [group.id]: true }));
      }
    });
  }, [location.pathname, menuGroups]);

  const toggleGroup = (groupId) => {
    setOpenGroups((prev) => ({
      ...prev,
      [groupId]: !prev[groupId],
    }));
  };

  // Lọc danh sách menu theo tìm kiếm nhanh
  const filteredMenuGroups = useMemo(() => {
    if (!searchQuery.trim()) return menuGroups;
    const q = searchQuery.toLowerCase().trim();
    return menuGroups
      .map((g) => ({
        ...g,
        items: g.items.filter((it) => it.label.toLowerCase().includes(q)),
      }))
      .filter((g) => g.items.length > 0);
  }, [menuGroups, searchQuery]);

  const isMini = !isMobile && collapsed;

  const sidebarContent = (
    <div className="flex h-full flex-col bg-white border-r border-slate-200/80 text-slate-700 select-none transition-all duration-200 shadow-[1px_0_8px_-4px_rgba(15,23,42,0.06)]">
      {/* Brand Header */}
      <div className="flex h-14 items-center justify-between px-3.5 border-b border-slate-200/70 shrink-0 bg-gradient-to-r from-slate-900 via-slate-900 to-blue-950 text-white">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-tr from-blue-500 to-indigo-500 text-white font-bold text-sm shadow-sm shadow-blue-500/30 shrink-0 ring-1 ring-white/20">
            <Wrench className="h-4 w-4" />
          </div>
          {!isMini && (
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-black uppercase tracking-wider text-white leading-none">
                  Fix<span className="text-blue-400">Mate</span>
                </span>
                <span className="text-[9px] font-extrabold bg-blue-500/25 text-blue-200 border border-blue-400/30 px-1.5 py-0.5 rounded uppercase tracking-tighter">
                  ERP
                </span>
              </div>
              <div className="text-[10px] text-slate-300 font-medium mt-0.5 truncate flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
                <span className="truncate">
                  {role === 'Admin' ? 'Hệ thống Quản Trị' : role === 'Technician' ? 'Phân hệ Kỹ Thuật' : 'Cổng Khách Hàng'}
                </span>
              </div>
            </div>
          )}
        </div>

        {isMobile && (
          <button
            onClick={onClose}
            className="rounded-md p-1.5 text-slate-300 hover:bg-white/10 hover:text-white transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Quick Search Menu Input (Only when expanded) */}
      {!isMini && (
        <div className="p-2 border-b border-slate-100 bg-slate-50/50">
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm nhanh menu..."
              className="w-full pl-8 pr-6 py-1.5 bg-white border border-slate-200 rounded-md text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-blue-600 focus:border-blue-600"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Navigation List */}
      <div className="flex-1 overflow-y-auto px-2 py-2.5 space-y-2">
        {filteredMenuGroups.map((group) => {
          const isOpen = openGroups[group.id] ?? true;
          const hasActiveChild = group.items.some((item) =>
            item.exact ? location.pathname === item.path : location.pathname.startsWith(item.path)
          );

          return (
            <div key={group.id} className="rounded-lg transition-colors">
              {/* Accordion Group Header (Hidden in mini mode) */}
              {!isMini && (
                <button
                  type="button"
                  onClick={() => toggleGroup(group.id)}
                  className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-md text-[10px] font-bold uppercase tracking-wider transition-colors ${
                    hasActiveChild
                      ? 'text-blue-700 bg-blue-50/40'
                      : 'text-slate-400 hover:text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center gap-1.5 truncate">
                    <span>{group.group}</span>
                    <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-slate-100 text-slate-500 font-mono">
                      {group.items.length}
                    </span>
                  </div>

                  <ChevronDown
                    className={`h-3 w-3 transition-transform duration-200 shrink-0 ${
                      isOpen ? 'rotate-0 text-slate-500' : '-rotate-90 text-slate-400'
                    }`}
                  />
                </button>
              )}

              {/* Children Items */}
              {(isMini || isOpen) && (
                <div className={`space-y-0.5 ${!isMini ? 'mt-1 pl-1' : ''}`}>
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    const isActive = item.exact
                      ? location.pathname === item.path
                      : location.pathname.startsWith(item.path);

                    return (
                      <div key={item.path} className="relative group">
                        <NavLink
                          to={item.path}
                          onClick={() => isMobile && onClose()}
                          className={`flex items-center justify-between px-2.5 py-2 rounded-xl text-[13px] font-medium transition-all duration-150 ${
                            isMini ? 'justify-center p-2' : ''
                          } ${
                            isActive
                              ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold shadow-sm shadow-blue-600/20'
                              : 'text-slate-600 hover:bg-slate-100/90 hover:text-slate-900'
                          }`}
                        >
                          <div className={`flex items-center gap-2.5 min-w-0 ${isMini ? 'justify-center' : ''}`}>
                            <Icon
                              className={`h-4 w-4 shrink-0 transition-colors ${
                                isActive ? 'text-white' : 'text-slate-400 group-hover:text-blue-600'
                              }`}
                            />
                            {!isMini && <span className="truncate">{item.label}</span>}
                          </div>

                          {!isMini && (
                            <div className="flex items-center gap-1.5">
                              {item.badgeKey === 'notif' && unreadCount > 0 && (
                                <span className={`px-1.5 py-0.2 text-[10px] font-bold rounded-full shrink-0 ${
                                  isActive ? 'bg-white/25 text-white' : 'bg-rose-500 text-white'
                                }`}>
                                  {unreadCount}
                                </span>
                              )}
                              {isActive && (
                                <span className="w-1.5 h-1.5 rounded-full bg-white/90 shrink-0" />
                              )}
                            </div>
                          )}

                          {/* Mini Mode Unread Badge */}
                          {isMini && item.badgeKey === 'notif' && unreadCount > 0 && (
                            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500 ring-2 ring-white" />
                          )}
                        </NavLink>

                        {/* Floating Tooltip in Mini Mode */}
                        {isMini && (
                          <div className="absolute left-full top-1/2 -translate-y-1/2 ml-2 hidden group-hover:flex items-center z-50 pointer-events-none">
                            <div className="bg-slate-900 text-white text-xs font-semibold px-2.5 py-1.5 rounded-md shadow-lg whitespace-nowrap flex items-center gap-1.5">
                              <span>{item.label}</span>
                              {item.badgeKey === 'notif' && unreadCount > 0 && (
                                <span className="px-1.5 py-0.2 bg-rose-500 text-[10px] rounded-full">
                                  {unreadCount}
                                </span>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Switch Portal Button for Admin */}
      {(user?.role_id === 1 || role === 'Admin') && (
        <div className={`p-2 border-t border-slate-100 bg-blue-50/20 ${isMini ? 'flex justify-center' : ''}`}>
          {location.pathname.startsWith('/admin') ? (
            <Link
              to="/tech/tasks"
              title={isMini ? 'Xem Bàn Việc Kỹ Thuật' : undefined}
              className={`flex items-center justify-center gap-1.5 py-1.5 px-2 bg-white hover:bg-blue-50 text-blue-700 border border-blue-200 rounded-lg text-xs font-bold shadow-xs transition-colors ${
                isMini ? 'w-10 h-8 p-0' : 'w-full'
              }`}
            >
              <ArrowLeftRight className="w-3.5 h-3.5 shrink-0" />
              {!isMini && <span>Bàn Việc Kỹ Thuật</span>}
            </Link>
          ) : (
            <Link
              to="/admin"
              title={isMini ? 'Về Trang Quản Trị (Admin)' : undefined}
              className={`flex items-center justify-center gap-1.5 py-1.5 px-2 bg-white hover:bg-blue-50 text-blue-700 border border-blue-200 rounded-lg text-xs font-bold shadow-xs transition-colors ${
                isMini ? 'w-10 h-8 p-0' : 'w-full'
              }`}
            >
              <ArrowLeftRight className="w-3.5 h-3.5 shrink-0" />
              {!isMini && <span>Trang Quản Trị (Admin)</span>}
            </Link>
          )}
        </div>
      )}

      {/* User Info Bar with Click to Open Profile Modal */}
      <div
        onClick={() => setIsProfileOpen(true)}
        className={`px-3 py-2.5 border-t border-slate-100 bg-slate-50/70 hover:bg-slate-100 transition-colors cursor-pointer group ${
          isMini ? 'flex justify-center px-1' : ''
        }`}
        title="Nhấn để xem hồ sơ và đổi mật khẩu"
      >
        <div className={`flex items-center justify-between ${isMini ? 'justify-center' : 'w-full'}`}>
          <div className="flex items-center gap-2 min-w-0">
            <div className="relative">
              <div className="w-7 h-7 rounded-md bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-xs shrink-0">
                {user?.full_name?.charAt(0) || 'U'}
              </div>
              <span className="absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full bg-emerald-500 ring-2 ring-white" />
            </div>
            {!isMini && (
              <div className="min-w-0 flex-1">
                <div className="truncate text-xs font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                  {user?.full_name || 'Người dùng'}
                </div>
                <div className="text-[10px] text-slate-500 font-medium truncate">
                  {role === 'Admin' ? 'Quản trị viên' : role === 'Technician' ? 'Kỹ thuật viên' : 'Khách hàng'}
                </div>
              </div>
            )}
          </div>
          {!isMini && (
            <Settings className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-600 transition-colors shrink-0" />
          )}
        </div>
      </div>

      {/* Footer Collapse Toggle & Logout */}
      <div className="p-2 border-t border-slate-200 shrink-0 bg-slate-50/40 flex items-center justify-between gap-1">
        {!isMobile && onToggleCollapse && (
          <button
            type="button"
            onClick={onToggleCollapse}
            title={collapsed ? 'Mở rộng menu (Ctrl+B)' : 'Thu gọn menu (Ctrl+B)'}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors flex items-center justify-center shrink-0"
          >
            {collapsed ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
          </button>
        )}

        <button
          onClick={logout}
          title="Đăng xuất tài khoản"
          className={`flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 border border-transparent hover:border-rose-100 transition-colors ${
            isMini ? 'w-full p-1.5' : 'flex-1 px-2'
          }`}
        >
          <LogOut className="h-3.5 w-3.5 shrink-0" />
          {!isMini && <span>Đăng xuất</span>}
        </button>
      </div>

      {/* Profile Modal */}
      <ProfileModal isOpen={isProfileOpen} onClose={() => setIsProfileOpen(false)} />
    </div>
  );

  if (isMobile) {
    if (!isOpen) return null;
    return (
      <div className="fixed inset-0 z-50 lg:hidden">
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs" onClick={onClose} />
        <div className="fixed inset-y-0 left-0 w-64 max-w-[85vw] shadow-lg z-10">
          {sidebarContent}
        </div>
      </div>
    );
  }

  return (
    <aside
      className={`hidden lg:block shrink-0 transition-all duration-200 ${
        collapsed ? 'w-[72px]' : 'w-64'
      }`}
    >
      {sidebarContent}
    </aside>
  );
};

export default Sidebar;
