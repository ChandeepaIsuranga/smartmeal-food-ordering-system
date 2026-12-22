import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  DollarSign,
  ShoppingBag,
  Clock,
  CheckCircle,
  XCircle,
  TrendingUp,
  Plus,
  ArrowRight,
  ShieldCheck,
  UtensilsCrossed
} from 'lucide-react';
import api from '../../services/api';
import Sidebar from '../../components/common/Sidebar';
import StatCard from '../../components/common/StatCard';
import Badge from '../../components/common/Badge';

const AdminDashboard = () => {
  const [metrics, setMetrics] = useState(null);
  const [charts, setCharts] = useState(null);
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const [metricRes, ordersRes] = await Promise.all([
          api.get('/reports/dashboard-metrics'),
          api.get('/orders'),
        ]);

        if (metricRes.data.success) {
          setMetrics(metricRes.data.metrics);
          setCharts(metricRes.data.charts);
        }
        if (ordersRes.data.success) {
          setRecentOrders(ordersRes.data.orders.slice(0, 5));
        }
      } catch (err) {
        console.error('Failed to load dashboard:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  return (
    <div className="flex flex-col md:flex-row min-h-[calc(100vh-80px)] bg-slate-50">
      <Sidebar />

      <main className="flex-1 p-6 sm:p-8 space-y-8 overflow-y-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
          <div>
            <span className="text-xs font-extrabold text-brand-600 uppercase tracking-widest">
              Executive Administration
            </span>
            <h1 className="text-3xl font-black text-slate-900 mt-1">
              LankaBite Operations Dashboard
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Real-time sales performance, active kitchen load, and order lifecycle tracking.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to="/admin/menu"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-brand-500 hover:bg-brand-600 text-white text-xs font-bold transition-all shadow-md shadow-brand-500/20"
            >
              <Plus className="w-4 h-4" />
              <span>Manage Menu Items</span>
            </Link>
          </div>
        </div>

        {/* Metrics Overview Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <StatCard
            title="Total Revenue"
            value={`LKR ${(metrics?.totalRevenue || 0).toLocaleString()}`}
            subtitle="from completed transactions"
            icon={DollarSign}
            color="emerald"
            trend={14.8}
          />
          <StatCard
            title="Total Orders"
            value={metrics?.totalOrders || 0}
            subtitle="orders recorded in database"
            icon={ShoppingBag}
            color="brand"
            trend={8.2}
          />
          <StatCard
            title="Active In Kitchen"
            value={metrics?.activeOrders || 0}
            subtitle="preparing or out for delivery"
            icon={Clock}
            color="amber"
          />
          <StatCard
            title="Completed Deliveries"
            value={metrics?.completedOrders || 0}
            subtitle="successful customer handoffs"
            icon={CheckCircle}
            color="blue"
          />
        </div>

        {/* Sales & Orders Visual Chart */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 className="font-extrabold text-slate-900 text-base">Weekly Sales Trend</h3>
              <p className="text-xs text-slate-400">Daily gross revenue distribution (LKR)</p>
            </div>
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>+18.4% this week</span>
            </div>
          </div>

          {/* Responsive SVG Bar Chart */}
          <div className="h-48 flex items-end justify-between gap-2 pt-6 px-2">
            {(charts?.dailyData || []).map((bar, i) => {
              const maxRev = 100000;
              const heightPercent = Math.min(100, Math.max(15, (bar.revenue / maxRev) * 100));
              return (
                <div key={i} className="flex-1 flex flex-col items-center gap-2 h-full justify-end group">
                  <span className="text-[10px] font-bold text-slate-500 opacity-0 group-hover:opacity-100 transition-opacity">
                    {(bar.revenue / 1000).toFixed(0)}k
                  </span>
                  <div
                    className="w-full max-w-[44px] bg-gradient-to-t from-brand-500 to-amber-400 rounded-xl group-hover:brightness-110 transition-all shadow-xs"
                    style={{ height: `${heightPercent}%` }}
                  />
                  <span className="text-xs font-bold text-slate-600">{bar.day}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Recent Orders Table */}
        <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs">
          <div className="p-6 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h3 className="font-extrabold text-slate-900 text-base">Recent Customer Orders</h3>
              <p className="text-xs text-slate-400">Latest activity from the order placement module</p>
            </div>
            <Link
              to="/admin/orders"
              className="text-xs font-bold text-brand-600 hover:text-brand-700 flex items-center gap-1"
            >
              <span>View All Orders</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-[11px] font-extrabold text-slate-500 uppercase tracking-wider border-b border-slate-100">
                  <th className="py-3 px-6">Order ID</th>
                  <th className="py-3 px-6">Customer</th>
                  <th className="py-3 px-6">Type</th>
                  <th className="py-3 px-6">Total Amount</th>
                  <th className="py-3 px-6">Payment</th>
                  <th className="py-3 px-6">Fulfillment Status</th>
                  <th className="py-3 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
                {recentOrders.map((order) => (
                  <tr key={order._id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3.5 px-6 font-mono font-bold text-slate-900">
                      {order.orderNumber}
                    </td>
                    <td className="py-3.5 px-6">
                      <p className="font-bold text-slate-800">{order.customerDetails?.name}</p>
                      <p className="text-[11px] text-slate-400">{order.customerDetails?.phone}</p>
                    </td>
                    <td className="py-3.5 px-6 font-medium text-slate-600">
                      {order.orderType}
                    </td>
                    <td className="py-3.5 px-6 font-extrabold text-slate-900">
                      LKR {order.pricing?.totalAmount?.toLocaleString()}
                    </td>
                    <td className="py-3.5 px-6">
                      <Badge status={order.paymentStatus} type="payment" />
                    </td>
                    <td className="py-3.5 px-6">
                      <Badge status={order.status} />
                    </td>
                    <td className="py-3.5 px-6 text-right">
                      <Link
                        to={`/orders/${order._id || order.orderNumber}`}
                        className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-[11px] transition-colors"
                      >
                        Inspect
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;
