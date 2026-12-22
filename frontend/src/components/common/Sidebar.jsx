import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  UtensilsCrossed,
  ShoppingBag,
  Truck,
  CreditCard,
  FileText,
  ArrowLeft,
  ShieldCheck
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const Sidebar = () => {
  const { user } = useAuth();

  const links = [
    { to: '/admin', label: 'Executive Overview', icon: LayoutDashboard, end: true },
    { to: '/admin/menu', label: 'Menu Catalog (CRUD)', icon: UtensilsCrossed },
    { to: '/admin/orders', label: 'Order Pipeline', icon: ShoppingBag },
    { to: '/admin/deliveries', label: 'Delivery Dispatch', icon: Truck },
    { to: '/admin/finance', label: 'Payments & Refunds', icon: CreditCard },
    { to: '/admin/audit-logs', label: 'Audit Trail Logs', icon: FileText },
  ];

  return (
    <aside className="w-64 bg-slate-900 text-slate-300 min-h-[calc(100vh-80px)] flex flex-col justify-between p-4 border-r border-slate-800">
      <div>
        <div className="px-3 py-3 mb-6 bg-slate-800/60 rounded-2xl border border-slate-750 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-purple-500/20 text-purple-400 flex items-center justify-center font-bold">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-bold text-white uppercase tracking-wider">Restaurant Ops</p>
            <p className="text-[11px] text-slate-400 capitalize">{user?.role} Portal</p>
          </div>
        </div>

        <nav className="space-y-1.5">
          {links.map((link) => {
            const Icon = link.icon;
            return (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                    isActive
                      ? 'bg-brand-500 text-white shadow-md shadow-brand-500/20 font-bold'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                  }`
                }
              >
                <Icon className="w-5 h-5 flex-shrink-0" />
                <span>{link.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="pt-4 border-t border-slate-800">
        <NavLink
          to="/menu"
          className="flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Customer Storefront</span>
        </NavLink>
      </div>
    </aside>
  );
};

export default Sidebar;
