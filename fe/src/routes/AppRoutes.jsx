import React, { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ProtectedRoute, RoleGuard } from './RoleGuard';

// Layouts (eagerly loaded for instant shell)
import AdminLayout from '../components/layout/AdminLayout';
import TechLayout from '../components/layout/TechLayout';
import CustomerLayout from '../components/layout/CustomerLayout';
import PublicLayout from '../components/layout/PublicLayout';

// Public Pages (lazy loaded)
const LandingPage = lazy(() => import('../pages/customer/LandingPage'));
const BookingPage = lazy(() => import('../pages/customer/BookingPage'));
const OrderTrackingPage = lazy(() => import('../pages/customer/OrderTrackingPage'));
const PublicServicesPage = lazy(() => import('../pages/customer/PublicServicesPage'));
const NewsPage = lazy(() => import('../pages/customer/NewsPage'));
const NewsDetailPage = lazy(() => import('../pages/customer/NewsDetailPage'));
const LoginPage = lazy(() => import('../pages/auth/LoginPage'));

// Admin Pages (lazy loaded - isolated from customer bundle)
const DashboardPage = lazy(() => import('../pages/admin/DashboardPage'));
const OrdersPage = lazy(() => import('../pages/admin/OrdersPage'));
const TechniciansPage = lazy(() => import('../pages/admin/TechniciansPage'));
const CustomersPage = lazy(() => import('../pages/admin/CustomersPage'));
const InventoryPage = lazy(() => import('../pages/admin/InventoryPage'));
const ServicesPage = lazy(() => import('../pages/admin/ServicesPage'));
const CategoriesBrandsPage = lazy(() => import('../pages/admin/CategoriesBrandsPage'));
const ReviewsPage = lazy(() => import('../pages/admin/ReviewsPage'));
const DetailedReportsPage = lazy(() => import('../pages/admin/DetailedReportsPage'));
const RolesPage = lazy(() => import('../pages/admin/RolesPage'));
const UsersManagementPage = lazy(() => import('../pages/admin/UsersManagementPage'));
const ChatbotPage = lazy(() => import('../pages/admin/ChatbotPage'));
const SystemSettingsPage = lazy(() => import('../pages/admin/SystemSettingsPage'));
const AIKnowledgePage = lazy(() => import('../pages/admin/AIKnowledgePage'));
const SystemLogsPage = lazy(() => import('../pages/admin/SystemLogsPage'));
const CustomerSupportPage = lazy(() => import('../pages/customer/CustomerSupportPage'));

// Technician Pages (lazy loaded - isolated from customer bundle)
const MyTasksPage = lazy(() => import('../pages/technician/MyTasksPage'));
const StockLookupPage = lazy(() => import('../pages/technician/StockLookupPage'));
const TechServicesLookupPage = lazy(() => import('../pages/technician/TechServicesLookupPage'));
const TechDeviceIntakePage = lazy(() => import('../pages/technician/TechDeviceIntakePage'));
const DeviceWarrantyLookupPage = lazy(() => import('../pages/technician/DeviceWarrantyLookupPage'));
const MyPerformancePage = lazy(() => import('../pages/technician/MyPerformancePage'));
const RepairKnowledgePage = lazy(() => import('../pages/technician/RepairKnowledgePage'));

// Customer Pages (lazy loaded)
const CustomerDashboardPage = lazy(() => import('../pages/customer/CustomerDashboardPage'));
const CustomerOrdersPage = lazy(() => import('../pages/customer/CustomerOrdersPage'));
const CustomerDevicesPage = lazy(() => import('../pages/customer/CustomerDevicesPage'));
const CustomerWarrantyPage = lazy(() => import('../pages/customer/CustomerWarrantyPage'));
const CustomerBookingPage = lazy(() => import('../pages/customer/CustomerBookingPage'));
const CustomerSettingsPage = lazy(() => import('../pages/customer/CustomerSettingsPage'));
const NotificationsPage = lazy(() => import('../pages/common/NotificationsPage'));
const NotFoundPage = lazy(() => import('../pages/NotFoundPage'));

// Global Fallback
const PageFallback = () => (
  <div className="flex min-h-[350px] w-full items-center justify-center p-8">
    <div className="flex flex-col items-center gap-2.5">
      <div className="w-8 h-8 rounded-full border-2 border-indigo-600 border-t-transparent animate-spin" />
      <span className="text-xs font-semibold text-slate-500">Đang tải dữ liệu...</span>
    </div>
  </div>
);

// Login guard: If user is already logged in, redirect them into their portal
const LoginGuard = ({ initialMode = 'login' }) => {
  const { isAuthenticated, role, loading } = useAuth();
  if (loading) return null;
  if (isAuthenticated) {
    if (role === 'Admin') return <Navigate to="/admin" replace />;
    if (role === 'Technician') return <Navigate to="/tech/tasks" replace />;
    if (role === 'Customer') return <Navigate to="/customer/orders" replace />;
  }
  return <LoginPage initialMode={initialMode} />;
};

export const AppRoutes = () => {
  return (
    <Suspense fallback={<PageFallback />}>
      <Routes>
        {/* Public Pages: Landing, Dịch Vụ, Đặt Lịch, Tra Cứu, Tin Tức */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<LandingPage />} />
          <Route path="/home" element={<LandingPage />} />
          <Route path="/services" element={<PublicServicesPage />} />
          <Route path="/booking" element={<BookingPage />} />
          <Route path="/tracking" element={<OrderTrackingPage />} />
          <Route path="/news" element={<NewsPage />} />
          <Route path="/news/:slug" element={<NewsDetailPage />} />
        </Route>

        {/* Auth */}
        <Route path="/login" element={<LoginGuard initialMode="login" />} />
        <Route path="/register" element={<LoginGuard initialMode="register" />} />

        {/* Protected Routes */}
        <Route element={<ProtectedRoute />}>
          {/* Admin Portal (Admin Only) */}
          <Route element={<RoleGuard allowedRoles={['Admin']} />}>
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<DashboardPage />} />
              <Route path="orders" element={<OrdersPage />} />
              <Route path="technicians" element={<TechniciansPage />} />
              <Route path="customers" element={<CustomersPage />} />
              <Route path="reviews" element={<ReviewsPage />} />
              <Route path="inventory" element={<InventoryPage />} />
              <Route path="services" element={<ServicesPage />} />
              <Route path="categories" element={<CategoriesBrandsPage />} />
              <Route path="reports" element={<DetailedReportsPage />} />
              <Route path="roles" element={<RolesPage />} />
              <Route path="users" element={<UsersManagementPage />} />
              <Route path="chatbot" element={<ChatbotPage />} />
              <Route path="ai-knowledge" element={<AIKnowledgePage />} />
              <Route path="settings" element={<SystemSettingsPage />} />
              <Route path="logs" element={<SystemLogsPage />} />
              <Route path="notifications" element={<NotificationsPage />} />
            </Route>
          </Route>

          {/* Technician Portal (Technician and Admin) */}
          <Route element={<RoleGuard allowedRoles={['Admin', 'Technician']} />}>
            <Route path="/tech" element={<TechLayout />}>
              <Route index element={<Navigate to="/tech/tasks" replace />} />
              <Route path="tasks" element={<MyTasksPage />} />
              <Route path="intake" element={<TechDeviceIntakePage />} />
              <Route path="warranty-lookup" element={<DeviceWarrantyLookupPage />} />
              <Route path="inventory" element={<StockLookupPage />} />
              <Route path="services" element={<TechServicesLookupPage />} />
              <Route path="performance" element={<MyPerformancePage />} />
              <Route path="knowledge" element={<RepairKnowledgePage />} />
              <Route path="notifications" element={<NotificationsPage />} />
            </Route>
          </Route>

          {/* Customer Portal (Customer and Admin) */}
          <Route element={<RoleGuard allowedRoles={['Admin', 'Customer']} fallbackPath="/tech/tasks" />}>
            <Route path="/customer" element={<CustomerLayout />}>
              <Route index element={<CustomerDashboardPage />} />
              <Route path="orders" element={<CustomerOrdersPage />} />
              <Route path="devices" element={<CustomerDevicesPage />} />
              <Route path="warranty" element={<CustomerWarrantyPage />} />
              <Route path="booking" element={<CustomerBookingPage />} />
              <Route path="settings" element={<CustomerSettingsPage />} />
              <Route path="notifications" element={<NotificationsPage />} />
              {/* Redirect legacy / redundant customer routes */}
              <Route path="services" element={<Navigate to="/services" replace />} />
              <Route path="support" element={<CustomerSupportPage />} />
            </Route>
          </Route>
        </Route>

        {/* 404 */}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
};

export default AppRoutes;
