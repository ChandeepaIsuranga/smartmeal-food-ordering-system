import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Mail, Lock, LogIn, ArrowRight, ShieldCheck, User, ChefHat, Truck, CreditCard, Sparkles } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';

const LoginPage = () => {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const { showToast } = useNotification();
  const navigate = useNavigate();
  const location = useLocation();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!identifier || !password) {
      showToast('Please enter both email/phone and password.', 'error');
      return;
    }

    try {
      setLoading(true);
      const res = await login(identifier, password);
      if (res.success) {
        showToast(res.message || 'Login successful!', 'success');
        const from = location.state?.from?.pathname;
        if (from && from !== '/login') {
          navigate(from);
        } else if (res.user.role === 'admin') {
          navigate('/admin');
        } else if (res.user.role === 'kitchen') {
          navigate('/kitchen');
        } else if (res.user.role === 'delivery') {
          navigate('/delivery');
        } else if (res.user.role === 'finance') {
          navigate('/admin/finance');
        } else {
          navigate('/menu');
        }
      } else {
        showToast(res.message, 'error');
      }
    } catch (err) {
      showToast('An error occurred during sign-in.', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Helper for 1-click viva demonstration
  const handleQuickDemoFill = (email, pass) => {
    setIdentifier(email);
    setPassword(pass);
  };

  return (
    <div className="min-h-[calc(100vh-80px)] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-slate-50">
      <div className="max-w-md w-full space-y-6">
        {/* Card */}
        <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-xl space-y-6">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-brand-500 text-white flex items-center justify-center mx-auto shadow-lg shadow-brand-500/25">
              <LogIn className="w-6 h-6" />
            </div>
            <h2 className="text-2xl font-black text-slate-900 tracking-tight">
              Sign In to SmartMeal
            </h2>
            <p className="text-xs text-slate-500">
              Access your personal orders or staff fulfillment dashboard
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Email Address or Mobile Number
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="e.g. customer@lankabite.lk"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-2xl bg-brand-500 text-white font-extrabold text-sm hover:bg-brand-600 shadow-lg shadow-brand-500/25 transition-all flex items-center justify-center gap-2"
            >
              {loading ? 'Authenticating...' : 'Sign In to Account'}
            </button>
          </form>

          {/* Academic Viva Demo Quick Fillers */}
          <div className="pt-4 border-t border-slate-100">
            <p className="text-[11px] font-extrabold text-slate-400 uppercase tracking-wider mb-2 text-center flex items-center justify-center gap-1">
              <Sparkles className="w-3 h-3 text-amber-500" />
              <span>One-Click Academic Demo Logins</span>
            </p>
            <div className="grid grid-cols-2 gap-2 text-[11px]">
              <button
                type="button"
                onClick={() => handleQuickDemoFill('customer@lankabite.lk', 'password123')}
                className="p-2 rounded-xl bg-slate-50 hover:bg-emerald-50 text-slate-700 hover:text-emerald-700 font-bold border border-slate-200 hover:border-emerald-200 transition-colors flex items-center gap-1.5"
              >
                <User className="w-3.5 h-3.5 text-emerald-500" />
                <span>Customer</span>
              </button>

              <button
                type="button"
                onClick={() => handleQuickDemoFill('admin@lankabite.lk', 'admin123')}
                className="p-2 rounded-xl bg-slate-50 hover:bg-purple-50 text-slate-700 hover:text-purple-700 font-bold border border-slate-200 hover:border-purple-200 transition-colors flex items-center gap-1.5"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-purple-500" />
                <span>Admin</span>
              </button>

              <button
                type="button"
                onClick={() => handleQuickDemoFill('kitchen@lankabite.lk', 'kitchen123')}
                className="p-2 rounded-xl bg-slate-50 hover:bg-amber-50 text-slate-700 hover:text-amber-700 font-bold border border-slate-200 hover:border-amber-200 transition-colors flex items-center gap-1.5"
              >
                <ChefHat className="w-3.5 h-3.5 text-amber-500" />
                <span>Kitchen Head</span>
              </button>

              <button
                type="button"
                onClick={() => handleQuickDemoFill('delivery@lankabite.lk', 'delivery123')}
                className="p-2 rounded-xl bg-slate-50 hover:bg-indigo-50 text-slate-700 hover:text-indigo-700 font-bold border border-slate-200 hover:border-indigo-200 transition-colors flex items-center gap-1.5"
              >
                <Truck className="w-3.5 h-3.5 text-indigo-500" />
                <span>Delivery Driver</span>
              </button>
            </div>
          </div>

          <div className="text-center text-xs text-slate-500 pt-2">
            Don't have an account?{' '}
            <Link to="/register" className="font-bold text-brand-600 hover:underline">
              Create an Account
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
