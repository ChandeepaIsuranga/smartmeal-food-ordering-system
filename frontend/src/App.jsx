import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { NotificationProvider } from './context/NotificationContext';

// Components
import Navbar from './components/common/Navbar';
import CartDrawer from './components/customer/CartDrawer';
import ErrorBoundary from './components/common/ErrorBoundary';

// Customer Pages
import HomePage from './pages/customer/HomePage';
import MenuPage from './pages/customer/MenuPage';
import CheckoutPage from './pages/customer/CheckoutPage';
import OrderHistoryPage from './pages/customer/OrderHistoryPage';
import OrderTrackingPage from './pages/customer/OrderTrackingPage';
import ProfilePage from './pages/customer/ProfilePage';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import MenuManagementPage from './pages/admin/MenuManagementPage';
import OrderManagementPage from './pages/admin/OrderManagementPage';
import DeliveryManagementPage from './pages/admin/DeliveryManagementPage';
import FinanceRefundsPage from './pages/admin/FinanceRefundsPage';
import AuditLogsPage from './pages/admin/AuditLogsPage';

// Staff Portals
import KitchenDashboard from './pages/kitchen/KitchenDashboard';
import DeliveryPortal from './pages/delivery/DeliveryPortal';

// Auth Pages
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import NotFoundPage from './pages/NotFoundPage';

// Protected Route Guard
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="w-10 h-10 rounded-full border-4 border-brand-500 border-t-transparent animate-spin" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return children;
};

const AppContent = () => {
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col justify-between bg-slate-50 text-slate-800">
      <Navbar onOpenCart={() => setCartDrawerOpen(true)} />

      <main className="flex-1">
        <Routes>
          {/* Customer Storefront */}
          <Route path="/" element={<HomePage />} />
          <Route path="/menu" element={<MenuPage />} />
          <Route
            path="/checkout"
            element={
              <ProtectedRoute allowedRoles={['customer', 'admin', 'kitchen', 'delivery', 'finance']}>
                <CheckoutPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/orders"
            element={
              <ProtectedRoute allowedRoles={['customer', 'admin', 'kitchen', 'delivery', 'finance']}>
                <OrderHistoryPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/orders/:id"
            element={
              <ProtectedRoute allowedRoles={['customer', 'admin', 'kitchen', 'delivery', 'finance']}>
                <OrderTrackingPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute allowedRoles={['customer', 'admin', 'kitchen', 'delivery', 'finance']}>
                <ProfilePage />
              </ProtectedRoute>
            }
          />

          {/* Admin Portal */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/menu"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <MenuManagementPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/orders"
            element={
              <ProtectedRoute allowedRoles={['admin', 'kitchen', 'delivery', 'finance']}>
                <OrderManagementPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/deliveries"
            element={
              <ProtectedRoute allowedRoles={['admin', 'delivery']}>
                <DeliveryManagementPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/finance"
            element={
              <ProtectedRoute allowedRoles={['admin', 'finance']}>
                <FinanceRefundsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/audit-logs"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AuditLogsPage />
              </ProtectedRoute>
            }
          />

          {/* Staff Portals */}
          <Route
            path="/kitchen"
            element={
              <ProtectedRoute allowedRoles={['kitchen', 'admin']}>
                <KitchenDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/delivery"
            element={
              <ProtectedRoute allowedRoles={['delivery', 'admin']}>
                <DeliveryPortal />
              </ProtectedRoute>
            }
          />

          {/* Auth */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* 404 */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>

      {/* Cart Drawer */}
      <CartDrawer isOpen={cartDrawerOpen} onClose={() => setCartDrawerOpen(false)} />

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 border-t border-slate-800 text-xs py-10 xl:py-14">
        <div className="w-full max-w-[1720px] 3xl:max-w-[2100px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 grid grid-cols-1 md:grid-cols-4 gap-8 xl:gap-12">
          <div className="space-y-3">
            <h4 className="text-white font-black text-base xl:text-lg">LankaBite Restaurant Group</h4>
            <p className="text-slate-400 text-xs xl:text-sm leading-relaxed">
              SmartMeal Online Ordering Portal. Digitizing food ordering, kitchen dispatch, and customer delivery tracking across Sri Lanka.
            </p>
          </div>

          <div>
            <h5 className="text-white font-bold text-xs xl:text-sm uppercase tracking-wider mb-3">Quick Navigation</h5>
            <ul className="space-y-2 xl:space-y-3 xl:text-sm">
              <li><Link to="/menu" className="hover:text-white transition-colors">Food Menu & Specials</Link></li>
              <li><Link to="/orders" className="hover:text-white transition-colors">Live Order Tracking</Link></li>
              <li><Link to="/login" className="hover:text-white transition-colors">Staff Portals & Login</Link></li>
            </ul>
          </div>

          <div>
            <h5 className="text-white font-bold text-xs xl:text-sm uppercase tracking-wider mb-3">Demonstration Roles</h5>
            <ul className="space-y-2 text-[11px] xl:text-xs">
              <li><span className="text-emerald-400">Customer:</span> customer@lankabite.lk</li>
              <li><span className="text-purple-400">Admin:</span> admin@lankabite.lk</li>
              <li><span className="text-amber-400">Kitchen:</span> kitchen@lankabite.lk</li>
              <li><span className="text-indigo-400">Delivery:</span> delivery@lankabite.lk</li>
            </ul>
          </div>

          <div>
            <h5 className="text-white font-bold text-xs xl:text-sm uppercase tracking-wider mb-3">Academic Context</h5>
            <p className="text-slate-400 leading-relaxed text-[11px] xl:text-xs">
              SLIIT SE2030 Software Engineering Final Assignment 2026.<br />
              <strong>Student:</strong> Sendanayaka D.C.I<br />
              <strong>Reg No:</strong> IT21112164<br />
              <strong>Core Focus:</strong> Customer Order Placement & Tracking Module
            </p>
          </div>
        </div>

        <div className="w-full max-w-[1720px] 3xl:max-w-[2100px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 pt-8 mt-8 border-t border-slate-800/80 text-center text-slate-500 text-[11px] xl:text-xs">
          © 2026 LankaBite Restaurant Group • SmartMeal Portal • All Rights Reserved.
        </div>
      </footer>
    </div>
  );
};

function App() {
  return (
    <Router>
      <ErrorBoundary>
        <NotificationProvider>
          <AuthProvider>
            <CartProvider>
              <AppContent />
            </CartProvider>
          </AuthProvider>
        </NotificationProvider>
      </ErrorBoundary>
    </Router>
  );
}

export default App;
