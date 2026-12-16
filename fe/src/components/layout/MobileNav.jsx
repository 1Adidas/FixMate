import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  ClipboardList,
  Wrench,
  Package,
  TrendingUp,
  FilePlus2,
  Bell,
  Menu,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';

export const MobileNav = ({ onOpenMenu }) => {
  const { role } = useAuth();
  const { unreadCount } = useNotification();

  const adminItems = [
    { label: 'Tổng quan', path: '/admin', icon: LayoutDashboard },
    { label: 'Đơn hàng', path: '/admin/orders', icon: ClipboardList },
    { label: 'Báo cáo', path: '/admin/reports', icon: TrendingUp },
    { label: 'Thông báo', path: '/admin/notifications', icon: Bell, badge: unreadCount },
  ];

  const techItems = [
    { label: 'Bàn việc', path: '/tech/tasks', icon: ClipboardList },
    { label: 'Tiếp nhận', path: '/tech/intake', icon: FilePlus2 },
    { label: 'Kho vật tư', path: '/tech/inventory', icon: Package },
    { label: 'Thông báo', path: '/tech/notifications', icon: Bell, badge: unreadCount },
  ];

  const items = role === 'Admin' ? adminItems : techItems;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 lg:hidden bg-white/95 border-t border-slate-200 backdrop-blur-md px-1 py-1 shadow-lg">
      <div className="flex items-center justify-around">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center py-1 px-2.5 rounded-xl text-[10px] font-semibold transition-colors relative ${
                  isActive ? 'text-blue-600 font-bold' : 'text-slate-500 hover:text-slate-800'
                }`
              }
            >
              <div className="relative">
                <Icon className="h-5 w-5 mb-0.5" />
                {item.badge > 0 && (
                  <span className="absolute -top-1 -right-1 px-1 min-w-[14px] h-[14px] text-[9px] font-bold rounded-full bg-rose-500 text-white flex items-center justify-center">
                    {item.badge}
                  </span>
                )}
              </div>
              <span>{item.label}</span>
            </NavLink>
          );
        })}

        {/* Drawer Menu Button */}
        <button
          type="button"
          onClick={onOpenMenu}
          className="flex flex-col items-center justify-center py-1 px-2.5 rounded-xl text-[10px] font-semibold text-slate-500 hover:text-slate-800 transition-colors"
        >
          <Menu className="h-5 w-5 mb-0.5" />
          <span>Menu</span>
        </button>
      </div>
    </div>
  );
};

export default MobileNav;
