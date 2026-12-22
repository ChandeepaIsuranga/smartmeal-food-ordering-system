import React, { useState, useEffect } from 'react';
import { Truck, MapPin, Phone, CheckCircle, Navigation, Clock, RefreshCw, AlertCircle, PackageCheck } from 'lucide-react';
import api from '../../services/api';
import Badge from '../../components/common/Badge';
import { useNotification } from '../../context/NotificationContext';

const DeliveryPortal = () => {
  const [deliveries, setDeliveries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const { showToast } = useNotification();

  const fetchDeliveries = async (isManual = false) => {
    try {
      if (isManual) setRefreshing(true);
      const res = await api.get('/deliveries');
      if (res.data.success) {
        setDeliveries(res.data.deliveries);
        if (isManual) showToast('Delivery dispatch list updated.', 'info');
      }
    } catch (err) {
      console.error('Failed to load deliveries:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchDeliveries();
    // Live poll every 8s so dispatched orders from kitchen immediately display
    const interval = setInterval(() => {
      fetchDeliveries();
    }, 8000);
    return () => clearInterval(interval);
  }, []);

  const handleClaimDelivery = async (del) => {
    try {
      const res = await api.post(`/deliveries/${del._id}/assign`, {});
      if (res.data.success) {
        showToast(`Claimed order ${del.orderNumber}!`, 'success');
        fetchDeliveries();
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to claim delivery task.', 'error');
    }
  };

  const handleUpdateMilestone = async (delivery, newStatus) => {
    try {
      const res = await api.patch(`/deliveries/${delivery._id}/status`, {
        status: newStatus,
        notes: `Milestone updated to ${newStatus} by delivery partner.`,
      });

      if (res.data.success) {
        showToast(`Milestone updated: ${newStatus}`, 'success');
        fetchDeliveries();
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update delivery milestone.', 'error');
    }
  };

  // Dispatched & available to claim
  const availableDeliveries = deliveries.filter(
    (d) => (!d.assignedDriver || d.status === 'Unassigned') && d.status !== 'Delivered' && d.status !== 'Delivery Failed'
  );

  // Active deliveries claimed by / assigned to this driver
  const activeDeliveries = deliveries.filter(
    (d) => d.assignedDriver && d.status !== 'Unassigned' && d.status !== 'Delivered' && d.status !== 'Delivery Failed'
  );

  // Completed or failed deliveries
  const pastDeliveries = deliveries.filter(
    (d) => d.status === 'Delivered' || d.status === 'Delivery Failed'
  );

  return (
    <div className="w-full max-w-[1500px] 3xl:max-w-[1800px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 py-8 pb-28 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-indigo-900 text-white p-6 rounded-3xl shadow-xl">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-indigo-500/30 text-indigo-300 flex items-center justify-center">
            <Truck className="w-7 h-7" />
          </div>
          <div>
            <h1 className="text-2xl font-black">Delivery Partner Dispatch Portal</h1>
            <p className="text-xs text-indigo-200">
              Kitchen dispatch queue, route milestones, customer drop-offs, and cash collection
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs font-bold bg-indigo-800 text-indigo-200 px-3 py-1.5 rounded-xl border border-indigo-700">
            Available to Claim: <strong className="text-amber-400 text-sm">{availableDeliveries.length}</strong>
          </span>
          <button
            onClick={() => fetchDeliveries(true)}
            className="p-2.5 rounded-xl bg-indigo-800 text-indigo-200 hover:text-white transition-colors"
            title="Refresh Route"
          >
            <RefreshCw className={`w-5 h-5 ${refreshing ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-44 rounded-3xl bg-slate-100 animate-pulse" />
          ))}
        </div>
      ) : (
        <>
          {/* Section 1: Dispatched Orders Ready for Pickup (Unassigned) */}
          {availableDeliveries.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-extrabold text-slate-800 flex items-center gap-2">
                  <span>Dispatched Orders Ready for Pickup</span>
                  <span className="text-xs font-bold bg-amber-100 text-amber-800 border border-amber-300 px-2.5 py-0.5 rounded-full flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                    {availableDeliveries.length} ready to claim
                  </span>
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {availableDeliveries.map((del) => (
                  <div
                    key={del._id}
                    className="bg-white rounded-3xl border-2 border-amber-300 p-6 shadow-md hover:shadow-lg transition-all space-y-4 flex flex-col justify-between"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-black text-base text-slate-900">
                              {del.orderNumber}
                            </span>
                            <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                              Kitchen Dispatched
                            </span>
                          </div>
                          <p className="text-xs font-bold text-slate-700 mt-0.5">
                            Customer: {del.customerName}
                          </p>
                        </div>
                        <Badge status="Unassigned" />
                      </div>

                      {/* Address & Instructions */}
                      <div className="space-y-1.5 text-xs text-slate-600">
                        <div className="flex items-start gap-2">
                          <MapPin className="w-4 h-4 text-brand-500 flex-shrink-0 mt-0.5" />
                          <div>
                            <span className="font-bold text-slate-800">Delivery Address: </span>
                            <span className="text-slate-700">
                              {del.deliveryAddress?.street}, {del.deliveryAddress?.city}
                            </span>
                          </div>
                        </div>

                        {del.deliveryAddress?.instructions && (
                          <p className="pl-6 text-amber-700 italic text-[11px]">
                            "{del.deliveryAddress.instructions}"
                          </p>
                        )}

                        {del.deliveryNotes && (
                          <p className="pl-6 text-indigo-700 font-semibold text-[11px]">
                            ℹ️ {del.deliveryNotes}
                          </p>
                        )}
                      </div>

                      {/* Payment info if available */}
                      <div className="flex items-center justify-between text-xs pt-1">
                        <span className="font-semibold text-slate-500">
                          Payment: <strong className="text-slate-800">{del.paymentMethod || 'Order Dispatch'}</strong>
                        </span>
                        {del.totalAmount > 0 && (
                          <span className={`font-bold px-2.5 py-1 rounded-xl ${
                            del.paymentMethod === 'Cash on Delivery'
                              ? 'bg-amber-100 text-amber-900'
                              : 'bg-emerald-100 text-emerald-900'
                          }`}>
                            {del.paymentMethod === 'Cash on Delivery' ? 'Collect COD: ' : 'Total: '}
                            LKR {del.totalAmount?.toFixed(2)}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Bottom Actions */}
                    <div className="pt-3 border-t border-slate-100 flex items-center gap-3">
                      <a
                        href={`tel:${del.customerPhone}`}
                        className="px-3.5 py-3 rounded-2xl bg-slate-100 text-slate-700 font-bold hover:bg-slate-200 transition-colors flex items-center gap-1.5 text-xs"
                        title="Call Customer"
                      >
                        <Phone className="w-4 h-4" />
                        <span>Call</span>
                      </a>
                      <button
                        onClick={() => handleClaimDelivery(del)}
                        className="flex-1 py-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs shadow-md shadow-indigo-600/20 transition-all flex items-center justify-center gap-2"
                      >
                        <Truck className="w-4 h-4" />
                        <span>Accept & Claim Delivery Task</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Section 2: Active Assigned Orders (On Route) */}
          <div className="space-y-4">
            <h2 className="text-base font-extrabold text-slate-800 flex items-center gap-2">
              <span>My Active Route</span>
              <span className="text-xs font-bold bg-indigo-100 text-indigo-700 px-2.5 py-0.5 rounded-full">
                {activeDeliveries.length} in progress
              </span>
            </h2>

            {activeDeliveries.length === 0 ? (
              <div className="bg-white rounded-3xl border border-slate-200 p-10 text-center text-slate-400">
                <CheckCircle className="w-12 h-12 text-emerald-500 mx-auto mb-2" />
                <h3 className="text-base font-bold text-slate-800">
                  {availableDeliveries.length > 0
                    ? 'No route in progress — claim a dispatched order above!'
                    : 'No pending deliveries'}
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  {availableDeliveries.length > 0
                    ? 'Check the dispatched orders section above to accept a delivery task.'
                    : 'You are all caught up on your assigned route. Dispatched kitchen tickets will appear here automatically.'}
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {activeDeliveries.map((del) => {
                  const isAssigned = del.status === 'Assigned';
                  const isPickedUp = del.status === 'Picked Up';
                  const isOnTheWay = del.status === 'On The Way';

                  return (
                    <div
                      key={del._id}
                      className="bg-white rounded-3xl border border-indigo-100 p-6 shadow-sm hover:shadow-md transition-shadow space-y-4"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-black text-base text-slate-900">
                              {del.orderNumber}
                            </span>
                            {del.orderStatus && (
                              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                                Order: {del.orderStatus}
                              </span>
                            )}
                          </div>
                          <p className="text-xs font-bold text-slate-700 mt-0.5">
                            Customer: {del.customerName}
                          </p>
                        </div>
                        <Badge status={del.status} />
                      </div>

                      {/* Coordinates & Phone */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-slate-600">
                        <div className="space-y-1">
                          <p className="font-bold text-slate-800 flex items-center gap-1.5">
                            <MapPin className="w-4 h-4 text-brand-500" />
                            <span>Delivery Address:</span>
                          </p>
                          <p className="pl-5.5 text-slate-700 font-medium">
                            {del.deliveryAddress?.street}, {del.deliveryAddress?.city}
                          </p>
                          {del.deliveryAddress?.instructions && (
                            <p className="pl-5.5 text-amber-700 italic">
                              "{del.deliveryAddress.instructions}"
                            </p>
                          )}
                          {del.deliveryNotes && (
                            <p className="pl-5.5 text-indigo-700 font-semibold text-[11px]">
                              ℹ️ {del.deliveryNotes}
                            </p>
                          )}
                        </div>

                        <div className="flex flex-col sm:items-end justify-center gap-2">
                          {del.totalAmount > 0 && (
                            <div className="text-xs font-bold">
                              <span className="text-slate-500 mr-1.5">
                                {del.paymentMethod === 'Cash on Delivery' ? 'Cash Collection:' : 'Payment:'}
                              </span>
                              <span className={del.paymentMethod === 'Cash on Delivery' ? 'text-amber-800 bg-amber-100 px-2 py-0.5 rounded-lg' : 'text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-lg'}>
                                LKR {del.totalAmount?.toFixed(2)} ({del.paymentMethod})
                              </span>
                            </div>
                          )}

                          <a
                            href={`tel:${del.customerPhone}`}
                            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-50 text-indigo-700 font-bold hover:bg-indigo-100 transition-colors border border-indigo-200"
                          >
                            <Phone className="w-4 h-4" />
                            <span>Call Customer ({del.customerPhone})</span>
                          </a>
                        </div>
                      </div>

                      {/* Milestone Action Flow */}
                      <div className="pt-3 border-t border-slate-100 flex flex-wrap gap-2">
                        {isAssigned && (
                          <button
                            onClick={() => handleUpdateMilestone(del, 'Picked Up')}
                            className="flex-1 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs shadow-md transition-all flex items-center justify-center gap-2"
                          >
                            <PackageCheck className="w-4 h-4" />
                            <span>Mark Order Picked Up from Kitchen</span>
                          </button>
                        )}

                        {isPickedUp && (
                          <button
                            onClick={() => handleUpdateMilestone(del, 'On The Way')}
                            className="flex-1 py-3 rounded-2xl bg-amber-500 hover:bg-amber-600 text-white font-extrabold text-xs shadow-md transition-all flex items-center justify-center gap-2"
                          >
                            <Navigation className="w-4 h-4" />
                            <span>En Route (On The Way to Customer)</span>
                          </button>
                        )}

                        {isOnTheWay && (
                          <button
                            onClick={() => handleUpdateMilestone(del, 'Delivered')}
                            className="flex-1 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs shadow-md transition-all flex items-center justify-center gap-2"
                          >
                            <CheckCircle className="w-4 h-4" />
                            <span>Confirm Successful Customer Delivery</span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Section 3: Completed History Section */}
          {pastDeliveries.length > 0 && (
            <div className="pt-6 border-t border-slate-200">
              <h2 className="text-sm font-extrabold text-slate-700 uppercase tracking-wider mb-3">
                Completed Trips ({pastDeliveries.length})
              </h2>
              <div className="space-y-2">
                {pastDeliveries.map((p) => (
                  <div
                    key={p._id}
                    className="bg-white p-4 rounded-2xl border border-slate-150 flex items-center justify-between text-xs text-slate-600"
                  >
                    <div>
                      <span className="font-mono font-bold text-slate-800">{p.orderNumber}</span>
                      <p className="text-[11px] text-slate-400">Delivered to {p.customerName}</p>
                    </div>
                    <Badge status={p.status} />
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default DeliveryPortal;
