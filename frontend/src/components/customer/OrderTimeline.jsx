import React from 'react';
import { CheckCircle2, Clock, ChefHat, PackageCheck, Bike, PartyPopper, XCircle } from 'lucide-react';

const OrderTimeline = ({ order }) => {
  if (!order) return null;

  const isCancelled = order.status === 'Cancelled';

  const stages = [
    {
      key: 'Order Received',
      label: 'Order Placed',
      description: 'Confirmed by SmartMeal',
      icon: Clock,
    },
    {
      key: 'Preparing',
      label: 'Kitchen Preparing',
      description: 'Chef is cooking your meal',
      icon: ChefHat,
    },
    {
      key: order.orderType === 'Pickup' ? 'Ready for Pickup' : 'Ready for Delivery',
      label: 'Packed & Ready',
      description: 'Sealed for freshness',
      icon: PackageCheck,
    },
    ...(order.orderType === 'Delivery'
      ? [
          {
            key: 'Out for Delivery',
            label: 'On The Way',
            description: 'Driver en route with order',
            icon: Bike,
          },
        ]
      : []),
    {
      key: 'Delivered',
      label: order.orderType === 'Pickup' ? 'Collected' : 'Delivered',
      description: 'Bon Appetit!',
      icon: PartyPopper,
    },
  ];

  const getStageIndex = (status) => {
    switch (status) {
      case 'Order Received':
        return 0;
      case 'Preparing':
        return 1;
      case 'Ready for Pickup':
      case 'Ready for Delivery':
        return 2;
      case 'Out for Delivery':
        return 3;
      case 'Delivered':
        return order.orderType === 'Delivery' ? 4 : 3;
      default:
        return 0;
    }
  };

  const currentStageIndex = getStageIndex(order.status);

  if (isCancelled) {
    return (
      <div className="bg-rose-50 border border-rose-200 rounded-3xl p-6 text-center my-4">
        <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-3">
          <XCircle className="w-7 h-7" />
        </div>
        <h4 className="text-base font-bold text-rose-800">Order Cancelled</h4>
        <p className="text-xs text-rose-600 mt-1 max-w-md mx-auto">
          {order.cancellationReason || 'This order was cancelled.'}
        </p>
        {order.refundStatus && order.refundStatus !== 'Not Applicable' && (
          <div className="mt-3 inline-flex items-center gap-2 bg-white px-3 py-1.5 rounded-xl border border-rose-200 text-xs font-semibold text-rose-700">
            <span>Refund Status: <strong>{order.refundStatus}</strong></span>
            {order.refundAmount > 0 && <span>• LKR {order.refundAmount.toLocaleString()}</span>}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="bg-white rounded-3xl border border-slate-150 p-6 shadow-xs my-4">
      <div className="flex items-center justify-between mb-6">
        <div>
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
            Live Fulfillment Pipeline
          </span>
          <h3 className="text-lg font-extrabold text-slate-900 mt-0.5">
            Current Status: <span className="text-brand-600">{order.status}</span>
          </h3>
        </div>
        <div className="text-right">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
            Est. Time
          </span>
          <span className="text-sm font-extrabold text-slate-800">
            {order.status === 'Delivered' ? 'Completed' : `~${order.estimatedPrepTimeMinutes || 25} mins`}
          </span>
        </div>
      </div>

      {/* Stepper Progress Bar */}
      <div className="relative">
        {/* Background track line */}
        <div className="hidden sm:block absolute top-1/2 left-6 right-6 -translate-y-1/2 h-1 bg-slate-100 rounded-full z-0" />

        {/* Active progress fill */}
        <div
          className="hidden sm:block absolute top-1/2 left-6 -translate-y-1/2 h-1 bg-brand-500 rounded-full transition-all duration-700 z-0"
          style={{
            width: `${Math.min(100, (currentStageIndex / (stages.length - 1)) * 100)}%`,
          }}
        />

        <div className="grid grid-cols-1 sm:grid-cols-4 md:grid-cols-5 gap-4 relative z-10">
          {stages.map((stage, idx) => {
            const Icon = stage.icon;
            const isCompleted = currentStageIndex > idx;
            const isCurrent = currentStageIndex === idx;

            return (
              <div
                key={stage.key}
                className="flex sm:flex-col items-center sm:text-center gap-3 sm:gap-2"
              >
                <div
                  className={`w-11 h-11 rounded-2xl flex items-center justify-center transition-all ${
                    isCompleted
                      ? 'bg-emerald-500 text-white shadow-md shadow-emerald-500/20'
                      : isCurrent
                      ? 'bg-brand-500 text-white ring-4 ring-brand-100 shadow-md shadow-brand-500/20 animate-pulse'
                      : 'bg-slate-100 text-slate-400'
                  }`}
                >
                  {isCompleted ? <CheckCircle2 className="w-5 h-5" /> : <Icon className="w-5 h-5" />}
                </div>

                <div className="flex-1 sm:flex-none">
                  <p
                    className={`text-xs font-bold ${
                      isCurrent
                        ? 'text-brand-600'
                        : isCompleted
                        ? 'text-slate-800'
                        : 'text-slate-400'
                    }`}
                  >
                    {stage.label}
                  </p>
                  <p className="text-[10px] text-slate-400 hidden sm:block mt-0.5">
                    {stage.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Status History Stream */}
      {order.statusHistory && order.statusHistory.length > 0 && (
        <div className="mt-8 pt-5 border-t border-slate-100">
          <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-3">
            Activity & Milestones Log
          </h4>
          <div className="space-y-2">
            {order.statusHistory.slice().reverse().map((hist, i) => (
              <div key={i} className="flex items-start gap-2.5 text-xs">
                <span className="w-2 h-2 rounded-full bg-brand-500 mt-1.5 flex-shrink-0" />
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-800">{hist.status}</span>
                    <span className="text-[10px] text-slate-400">
                      {new Date(hist.changedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <p className="text-slate-500 text-[11px] mt-0.5">{hist.note}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default OrderTimeline;
