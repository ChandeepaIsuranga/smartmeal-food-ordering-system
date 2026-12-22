import React, { useState, useEffect } from 'react';
import { ChefHat, Clock, AlertTriangle, CheckCircle, RefreshCw, Flame, ArrowRight } from 'lucide-react';
import api from '../../services/api';
import Badge from '../../components/common/Badge';
import { useNotification } from '../../context/NotificationContext';

const KitchenDashboard = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const { showToast } = useNotification();

  const fetchKitchenOrders = async (isManual = false) => {
    try {
      if (isManual) setRefreshing(true);
      const res = await api.get('/orders');
      if (res.data.success) {
        // Filter orders relevant to kitchen
        const active = res.data.orders.filter((o) =>
          ['Order Received', 'Preparing'].includes(o.status)
        );
        setOrders(active);
        if (isManual) showToast('Kitchen display updated.', 'info');
      }
    } catch (err) {
      console.error('Failed to load kitchen display:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchKitchenOrders();
    const interval = setInterval(() => {
      fetchKitchenOrders();
    }, 8000); // Live poll for kitchen screen
    return () => clearInterval(interval);
  }, []);

  const handleUpdateStatus = async (order, targetStatus) => {
    try {
      const res = await api.patch(`/orders/${order._id}/status`, {
        status: targetStatus,
        note: `Kitchen updated status to ${targetStatus}.`,
      });
      if (res.data.success) {
        showToast(`Order ${order.orderNumber} is now ${targetStatus}!`, 'success');
        fetchKitchenOrders();
      }
    } catch (err) {
      showToast('Failed to update kitchen status.', 'error');
    }
  };

  return (
    <div className="w-full max-w-[1720px] 3xl:max-w-[2100px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 py-8 pb-28 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900 text-white p-6 rounded-3xl shadow-xl">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center">
            <ChefHat className="w-7 h-7" />
          </div>
          <div>
            <h1 className="text-2xl font-black">Live Kitchen Display System (KDS)</h1>
            <p className="text-xs text-slate-400">
              Kitchen Head Station • Active preparation queue & custom cooking instructions
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs font-bold bg-slate-800 text-slate-300 px-3 py-1.5 rounded-xl border border-slate-700">
            Active Tickets: <strong className="text-amber-400 text-sm">{orders.length}</strong>
          </span>
          <button
            onClick={() => fetchKitchenOrders(true)}
            className="p-2 rounded-xl bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700 transition-colors"
            title="Refresh Queue"
          >
            <RefreshCw className={`w-5 h-5 ${refreshing ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Orders Kanban Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-72 rounded-3xl bg-slate-100 animate-pulse" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-3xl border border-slate-200 p-8 max-w-md mx-auto">
          <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-500 flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-black text-slate-900">All Kitchen Orders Cleared!</h3>
          <p className="text-xs text-slate-500 mt-1">
            No active tickets pending cooking. New orders will appear here automatically.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {orders.map((order) => {
            const isReceived = order.status === 'Order Received';
            const isPreparing = order.status === 'Preparing';

            return (
              <div
                key={order._id}
                className={`bg-white rounded-3xl border p-6 shadow-sm flex flex-col justify-between transition-all ${
                  isReceived
                    ? 'border-blue-200 ring-2 ring-blue-500/10'
                    : 'border-amber-200 ring-2 ring-amber-500/10'
                }`}
              >
                <div>
                  {/* Card Top */}
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
                    <div>
                      <span className="font-mono font-black text-base text-slate-900">
                        {order.orderNumber}
                      </span>
                      <span className="block text-[11px] font-semibold text-slate-400">
                        {order.orderType} • {order.customerDetails?.name}
                      </span>
                    </div>
                    <Badge status={order.status} />
                  </div>

                  {/* Items List */}
                  <div className="space-y-3 mb-4">
                    {order.items.map((item, idx) => (
                      <div key={idx} className="bg-slate-50 p-3 rounded-2xl border border-slate-100 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="font-black text-slate-900 text-sm">
                            {item.quantity}x {item.name}
                          </span>
                        </div>
                        {item.specialInstructions && (
                          <p className="mt-1.5 text-[11px] text-amber-800 bg-amber-100/60 p-1.5 rounded-lg font-bold flex items-center gap-1">
                            <Flame className="w-3.5 h-3.5 text-amber-600 flex-shrink-0" />
                            <span>Note: {item.specialInstructions}</span>
                          </p>
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Customer General Note */}
                  {order.specialNotes && (
                    <div className="text-[11px] bg-slate-100 p-2.5 rounded-xl text-slate-600 mb-4">
                      <strong>General Note:</strong> {order.specialNotes}
                    </div>
                  )}
                </div>

                {/* Bottom Action Trigger */}
                <div className="pt-3 border-t border-slate-100">
                  {isReceived ? (
                    <button
                      onClick={() => handleUpdateStatus(order, 'Preparing')}
                      className="w-full py-3 rounded-2xl bg-amber-500 hover:bg-amber-600 text-white font-extrabold text-xs shadow-md shadow-amber-500/20 transition-all flex items-center justify-center gap-2"
                    >
                      <ChefHat className="w-4 h-4" />
                      <span>Start Cooking Ticket</span>
                    </button>
                  ) : (
                    <button
                      onClick={() =>
                        handleUpdateStatus(
                          order,
                          order.orderType === 'Pickup' ? 'Ready for Pickup' : 'Ready for Delivery'
                        )
                      }
                      className="w-full py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs shadow-md shadow-emerald-600/20 transition-all flex items-center justify-center gap-2"
                    >
                      <CheckCircle className="w-4 h-4" />
                      <span>
                        Mark Ready ({order.orderType === 'Pickup' ? 'Pickup' : 'Dispatch'})
                      </span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default KitchenDashboard;
