import React, { useState, useEffect, useRef } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';
import MobileNav from './MobileNav';

export const AdminLayout = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const mainRef = useRef(null);
  const { pathname } = useLocation();
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return localStorage.getItem('repairflow_sidebar_collapsed') === 'true';
    } catch {
      return false;
    }
  });

  const handleToggleCollapse = () => {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('repairflow_sidebar_collapsed', String(next));
      } catch {}
      return next;
    });
  };

  // Scroll main về top mỗi khi chuyển trang
  useEffect(() => {
    mainRef.current?.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#F4F7FB]">
      {/* Desktop Sidebar with collapsible mode */}
      <Sidebar
        isMobile={false}
        collapsed={collapsed}
        onToggleCollapse={handleToggleCollapse}
      />

      {/* Mobile Drawer Sidebar */}
      <Sidebar
        isMobile={true}
        isOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
      />

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col overflow-hidden min-w-0">
        <Header
          onMenuClick={() => setMobileOpen(true)}
          collapsed={collapsed}
          onToggleCollapse={handleToggleCollapse}
        />

        <main ref={mainRef} className="flex-1 overflow-y-auto px-4 py-5 sm:px-8 pb-20 lg:pb-8">
          <Outlet />
        </main>

        <MobileNav onOpenMenu={() => setMobileOpen(true)} />
      </div>
    </div>
  );
};

export default AdminLayout;
