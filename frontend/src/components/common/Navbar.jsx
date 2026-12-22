import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  ShoppingBag,
  User,
  LogOut,
  Menu as MenuIcon,
  X,
  ChefHat,
  Truck,
  ShieldCheck,
  CreditCard,
  Layers,
  Utensils
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';

const Navbar = ({ onOpenCart }) => {
  const { user, logout, quickSwitchRole } = useAuth();
  const { totalItemCount } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [roleDropdownOpen, setRoleDropdownOpen] = useState(false);

  const isActive = (path) => location.pathname === path;

  const handleRoleSwitch = async (role) => {
    setRoleDropdownOpen(false);
    await quickSwitchRole(role);
    if (role === 'admin') navigate('/admin');
    else if (role === 'kitchen') navigate('/kitchen');
    else if (role === 'delivery') navigate('/delivery');
    else if (role === 'finance') navigate('/admin/finance');
    else navigate('/menu');
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-xs">
      <div className="w-full max-w-[1720px] 3xl:max-w-[2100px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16">
        <div className="flex items-center justify-between h-20 xl:h-22">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-brand-600 to-amber-500 flex items-center justify-center text-white shadow-md shadow-brand-500/20 group-hover:scale-105 transition-transform">
              <Utensils className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xl font-extrabold tracking-tight text-slate-900 group-hover:text-brand-600 transition-colors">
                Lanka<span className="text-brand-500">Bite</span>
              </span>
              <span className="block text-[10px] font-semibold text-slate-600 uppercase tracking-widest">
                SmartMeal Portal
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-1">
            <Link
              to="/"
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${
                isActive('/') ? 'text-brand-600 bg-brand-50' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              Home
            </Link>
            <Link
              to="/menu"
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${
                isActive('/menu') ? 'text-brand-600 bg-brand-50' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              Food Menu
            </Link>
            {user && (
              <Link
                to="/orders"
                className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${
                  isActive('/orders') ? 'text-brand-600 bg-brand-50' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                My Orders
              </Link>
            )}

            {/* Portal link for staff */}
            {user && user.role === 'admin' && (
              <Link
                to="/admin"
                className="px-4 py-2 rounded-xl text-sm font-semibold text-purple-700 bg-purple-50 hover:bg-purple-100 transition-colors flex items-center gap-1.5"
              >
                <ShieldCheck className="w-4 h-4" /> Admin Portal
              </Link>
            )}
            {user && user.role === 'kitchen' && (
              <Link
                to="/kitchen"
                className="px-4 py-2 rounded-xl text-sm font-semibold text-amber-700 bg-amber-50 hover:bg-amber-100 transition-colors flex items-center gap-1.5"
              >
                <ChefHat className="w-4 h-4" /> Kitchen Display
              </Link>
            )}
            {user && user.role === 'delivery' && (
              <Link
                to="/delivery"
                className="px-4 py-2 rounded-xl text-sm font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 transition-colors flex items-center gap-1.5"
              >
                <Truck className="w-4 h-4" /> Delivery Route
              </Link>
            )}
            {user && user.role === 'finance' && (
              <Link
                to="/admin/finance"
                className="px-4 py-2 rounded-xl text-sm font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 transition-colors flex items-center gap-1.5"
              >
                <CreditCard className="w-4 h-4" /> Finance Portal
              </Link>
            )}
          </nav>

          {/* Right Action Icons & Role Switcher */}
          <div className="flex items-center gap-3">
            {/* Academic Persona Quick Switcher */}
            <div className="relative">
              <button
                onClick={() => setRoleDropdownOpen(!roleDropdownOpen)}
                className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-700 transition-colors"
                title="Academic Testing: Switch User Role"
              >
                <Layers className="w-3.5 h-3.5 text-brand-600" />
                <span>Role: <strong className="capitalize text-slate-900">{user?.role || 'Guest'}</strong></span>
                <span className="text-[10px] bg-slate-200 text-slate-600 px-1.5 py-0.5 rounded">Demo</span>
              </button>

              {roleDropdownOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-white p-2 shadow-xl border border-slate-100 z-50 text-left animate-in fade-in zoom-in-95">
                  <div className="px-3 py-2 border-b border-slate-100 mb-1">
                    <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Switch Persona (Viva Demo)</p>
                  </div>
                  <button
                    onClick={() => handleRoleSwitch('customer')}
                    className="w-full text-left px-3 py-2 rounded-xl text-xs font-medium hover:bg-slate-50 flex items-center justify-between text-slate-700"
                  >
                    <span className="flex items-center gap-2"><User className="w-4 h-4 text-emerald-500" /> Customer</span>
                    {user?.role === 'customer' && <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>}
                  </button>
                  <button
                    onClick={() => handleRoleSwitch('admin')}
                    className="w-full text-left px-3 py-2 rounded-xl text-xs font-medium hover:bg-slate-50 flex items-center justify-between text-slate-700"
                  >
                    <span className="flex items-center gap-2"><ShieldCheck className="w-4 h-4 text-purple-500" /> Restaurant Admin</span>
                    {user?.role === 'admin' && <span className="w-1.5 h-1.5 rounded-full bg-purple-500"></span>}
                  </button>
                  <button
                    onClick={() => handleRoleSwitch('kitchen')}
                    className="w-full text-left px-3 py-2 rounded-xl text-xs font-medium hover:bg-slate-50 flex items-center justify-between text-slate-700"
                  >
                    <span className="flex items-center gap-2"><ChefHat className="w-4 h-4 text-amber-500" /> Kitchen Head</span>
                    {user?.role === 'kitchen' && <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>}
                  </button>
                  <button
                    onClick={() => handleRoleSwitch('delivery')}
                    className="w-full text-left px-3 py-2 rounded-xl text-xs font-medium hover:bg-slate-50 flex items-center justify-between text-slate-700"
                  >
                    <span className="flex items-center gap-2"><Truck className="w-4 h-4 text-indigo-500" /> Delivery Driver</span>
                    {user?.role === 'delivery' && <span className="w-1.5 h-1.5 rounded-full bg-indigo-500"></span>}
                  </button>
                  <button
                    onClick={() => handleRoleSwitch('finance')}
                    className="w-full text-left px-3 py-2 rounded-xl text-xs font-medium hover:bg-slate-50 flex items-center justify-between text-slate-700"
                  >
                    <span className="flex items-center gap-2"><CreditCard className="w-4 h-4 text-blue-500" /> Finance Staff</span>
                    {user?.role === 'finance' && <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span>}
                  </button>
                </div>
              )}
            </div>

            {/* Shopping Cart Button */}
            <button
              onClick={onOpenCart}
              className="relative p-2.5 rounded-xl border border-slate-200 bg-white hover:bg-brand-50 hover:border-brand-200 text-slate-700 hover:text-brand-600 transition-colors shadow-xs"
              aria-label="View Shopping Cart"
            >
              <ShoppingBag className="w-5 h-5" />
              {totalItemCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-brand-500 text-white font-extrabold text-[11px] w-5 h-5 rounded-full flex items-center justify-center ring-2 ring-white animate-scale">
                  {totalItemCount}
                </span>
              )}
            </button>

            {/* User Profile / Login */}
            {user ? (
              <div className="flex items-center gap-2">
                <Link
                  to="/profile"
                  className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl hover:bg-slate-100 text-slate-700 transition-colors"
                >
                  <div className="w-8 h-8 rounded-lg bg-brand-100 text-brand-700 font-bold flex items-center justify-center text-xs">
                    {user?.name ? user.name.charAt(0).toUpperCase() : (user?.email ? user.email.charAt(0).toUpperCase() : 'U')}
                  </div>
                  <div className="text-left">
                    <p className="text-xs font-bold text-slate-800 leading-tight truncate max-w-[100px]">
                      {user?.name ? user.name.split(' ')[0] : (user?.email ? user.email.split('@')[0] : 'User')}
                    </p>
                    <span className="text-[10px] text-slate-500 capitalize">{user?.role || 'customer'}</span>
                  </div>
                </Link>
                <button
                  onClick={logout}
                  className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                  title="Sign Out"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="px-4 py-2 rounded-xl text-sm font-bold text-slate-700 hover:text-slate-900 transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 rounded-xl text-sm font-bold bg-brand-500 text-white hover:bg-brand-600 shadow-md shadow-brand-500/20 transition-all hover:shadow-lg"
                >
                  Register
                </Link>
              </div>
            )}

            {/* Mobile menu toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-xl text-slate-600 hover:bg-slate-100"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <MenuIcon className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-100 bg-white px-4 pt-3 pb-6 space-y-2">
          <Link
            to="/"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-xl text-base font-semibold text-slate-700 hover:bg-slate-50"
          >
            Home
          </Link>
          <Link
            to="/menu"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-xl text-base font-semibold text-slate-700 hover:bg-slate-50"
          >
            Food Menu
          </Link>
          {user && (
            <Link
              to="/orders"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-xl text-base font-semibold text-slate-700 hover:bg-slate-50"
            >
              My Orders
            </Link>
          )}
          {user && user.role === 'admin' && (
            <Link
              to="/admin"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-xl text-base font-semibold text-purple-700 bg-purple-50"
            >
              Admin Management Portal
            </Link>
          )}
          {user && user.role === 'kitchen' && (
            <Link
              to="/kitchen"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-xl text-base font-semibold text-amber-700 bg-amber-50"
            >
              Kitchen Orders Display
            </Link>
          )}
          {user && user.role === 'delivery' && (
            <Link
              to="/delivery"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-xl text-base font-semibold text-indigo-700 bg-indigo-50"
            >
              Delivery Partner Portal
            </Link>
          )}
          {user && user.role === 'finance' && (
            <Link
              to="/admin/finance"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-xl text-base font-semibold text-blue-700 bg-blue-50"
            >
              Finance & Refunds Portal
            </Link>
          )}
        </div>
      )}
    </header>
  );
};

export default Navbar;
