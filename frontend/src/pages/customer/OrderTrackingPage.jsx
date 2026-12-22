import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  RefreshCw,
  Phone,
  User,
  Truck,
  CheckCircle,
  MapPin,
  Receipt,
  FileText,
  AlertTriangle
} from 'lucide-react';
import api from '../../services/api';
import Badge from '../../components/common/Badge';
import OrderTimeline from '../../components/customer/OrderTimeline';
import { useNotification } from '../../context/NotificationContext';

const OrderTrackingPage = () => {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [delivery, setDelivery] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const { showToast } = useNotification();

  const fetchOrderDetails = async (isManualRefresh = false) => {
    try {
      if (isManualRefresh) setRefreshing(true);
      const res = await api.get(`/orders/${id}`);
      if (res.data.success) {
        setOrder(res.data.order);
        setDelivery(res.data.delivery);
        if (isManualRefresh) {
          showToast('Live tracking status synchronized!', 'info');
        }
      }
    } catch (err) {
      console.error('Failed to fetch order tracking:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchOrderDetails();
    const interval = setInterval(() => {
      fetchOrderDetails();
    }, 10000); // Poll status every 10s for real-time demonstration
    return () => clearInterval(interval);
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto py-20 px-4 text-center">
        <div className="w-12 h-12 rounded-full border-4 border-brand-500 border-t-transparent animate-spin mx-auto mb-4" />
        <p className="text-sm font-bold text-slate-700">Connecting to Live Kitchen Display...</p>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="max-w-md mx-auto py-20 px-4 text-center">
        <AlertTriangle className="w-12 h-12 text-amber-500 mx-auto mb-3" />
        <h2 className="text-xl font-black text-slate-800">Order Not Found</h2>
        <p className="text-xs text-slate-500 mt-1">We couldn't locate order reference #{id}.</p>
        <div className="mt-6 flex items-center justify-center gap-3">
          <Link
            to="/orders"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>My Orders</span>
          </Link>
          <Link
            to="/menu"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-500 text-white text-xs font-bold hover:bg-brand-600 transition-colors"
          >
            <span>Browse Menu</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-[1500px] 3xl:max-w-[1800px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 py-10 pb-28 space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <div className="flex items-center gap-4 mb-2 text-xs font-bold text-slate-500">
            <Link
              to="/orders"
              className="inline-flex items-center gap-1.5 hover:text-brand-600 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" /> Back to My Orders
            </Link>
            <span>•</span>
            <Link
              to="/menu"
              className="hover:text-brand-600 transition-colors"
            >
              Order More Food
            </Link>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900">
              Order {order.orderNumber}
            </h1>
            <Badge status={order.status} />
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Confirmed on {new Date(order.createdAt).toLocaleDateString()} at{' '}
            {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </p>
        </div>

        {/* Sync Button */}
        <button
          onClick={() => fetchOrderDetails(true)}
          disabled={refreshing}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-white border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-50 transition-all shadow-xs"
          title="Refresh Live Status"
        >
          <RefreshCw className={`w-3.5 h-3.5 text-brand-600 ${refreshing ? 'animate-spin' : ''}`} />
          <span>{refreshing ? 'Syncing...' : 'Live Sync'}</span>
        </button>
      </div>

      {/* Visual Timeline Stepper */}
      <OrderTimeline order={order} />

      {/* Details Grid */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Left Column: Delivery & Customer Info */}
        <div className="md:col-span-6 space-y-6">
          {/* Driver & Dispatch Card */}
          {order.orderType === 'Delivery' && (
            <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs">
              <h3 className="text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-4 flex items-center gap-2">
                <Truck className="w-4 h-4 text-brand-500" />
                Delivery Dispatch Status
              </h3>

              {delivery?.assignedDriver ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-3.5 rounded-2xl bg-indigo-50/60 border border-indigo-100">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold">
                        <User className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-800">{delivery.driverName}</p>
                        <p className="text-[11px] text-slate-500">Dedicated Courier Partner</p>
                      </div>
                    </div>
                    {delivery.driverPhone && (
                      <a
                        href={`tel:${delivery.driverPhone}`}
                        className="p-2.5 rounded-xl bg-white text-indigo-600 border border-indigo-200 hover:bg-indigo-50 transition-colors shadow-xs"
                        title="Call Driver"
                      >
                        <Phone className="w-4 h-4" />
                      </a>
                    )}
                  </div>

                  <div className="text-xs space-y-1.5 text-slate-600">
                    <p className="flex justify-between">
                      <span>Dispatch Status:</span>
                      <strong className="text-slate-800">{delivery.status}</strong>
                    </p>
                    {delivery.deliveryNotes && (
                      <p className="text-[11px] bg-slate-50 p-2 rounded-xl border border-slate-100 text-slate-600">
                        <strong>Driver Note:</strong> {delivery.deliveryNotes}
                      </p>
                    )}
                  </div>
                </div>
              ) : (
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 text-center text-xs text-slate-500">
                  <p>Order is in the kitchen queue. A delivery partner will be assigned once ready.</p>
                </div>
              )}
            </div>
          )}

          {/* Delivery Coordinates Card */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs">
            <h3 className="text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-4 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-brand-500" />
              {order.orderType === 'Delivery' ? 'Delivery Address' : 'Pickup Location'}
            </h3>

            <div className="text-xs space-y-1.5 text-slate-600">
              <p className="font-bold text-slate-800">{order.customerDetails?.name}</p>
              <p>{order.deliveryAddress?.street}</p>
              <p>
                {order.deliveryAddress?.city}{' '}
                {order.deliveryAddress?.postalCode && `(${order.deliveryAddress.postalCode})`}
              </p>
              <p className="text-slate-500 flex items-center gap-1.5 pt-1">
                <Phone className="w-3.5 h-3.5" />
                <span>{order.customerDetails?.phone}</span>
              </p>
              {order.deliveryAddress?.instructions && (
                <p className="text-[11px] bg-amber-50 text-amber-800 p-2 rounded-xl mt-2 border border-amber-200/60">
                  <strong>Special Instructions:</strong> {order.deliveryAddress.instructions}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Order Items & Financial Invoice */}
        <div className="md:col-span-6 space-y-6">
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-xs font-extrabold text-slate-700 uppercase tracking-wider flex items-center gap-2">
                <Receipt className="w-4 h-4 text-brand-500" />
                Itemized Receipt
              </h3>
              <span className="text-xs font-bold text-slate-500">
                {order.items.length} items
              </span>
            </div>

            <div className="space-y-3">
              {order.items.map((item, idx) => (
                <div key={idx} className="flex justify-between items-start text-xs pb-2 border-b border-slate-50 last:border-none">
                  <div>
                    <p className="font-bold text-slate-800">
                      {item.quantity}x {item.name}
                    </p>
                    <p className="text-[11px] text-slate-400">
                      LKR {item.price.toLocaleString()} each
                    </p>
                    {item.specialInstructions && (
                      <p className="text-[10px] text-amber-600 italic">
                        "{item.specialInstructions}"
                      </p>
                    )}
                  </div>
                  <span className="font-bold text-slate-800">
                    LKR {(item.price * item.quantity).toLocaleString()}
                  </span>
                </div>
              ))}
            </div>

            {/* Calculations Breakdown */}
            <div className="border-t border-slate-100 pt-3 space-y-1.5 text-xs text-slate-600">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>LKR {order.pricing?.subtotal?.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span>Fulfillment Fee ({order.orderType})</span>
                <span>
                  {order.pricing?.deliveryFee === 0
                    ? 'FREE'
                    : `LKR ${order.pricing?.deliveryFee?.toLocaleString()}`}
                </span>
              </div>
              <div className="flex justify-between">
                <span>VAT & Service Charge (2%)</span>
                <span>LKR {order.pricing?.tax?.toLocaleString()}</span>
              </div>
              <div className="border-t border-slate-200 pt-2 flex justify-between text-sm font-black text-slate-900">
                <span>Total Amount Paid</span>
                <span className="text-brand-600">
                  LKR {order.pricing?.totalAmount?.toLocaleString()}
                </span>
              </div>
            </div>

            {/* Payment Details */}
            <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-100 text-xs space-y-1 text-slate-600">
              <div className="flex justify-between">
                <span>Payment Mode:</span>
                <strong className="text-slate-800">{order.paymentMethod}</strong>
              </div>
              <div className="flex justify-between items-center">
                <span>Payment Status:</span>
                <Badge status={order.paymentStatus} type="payment" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderTrackingPage;
