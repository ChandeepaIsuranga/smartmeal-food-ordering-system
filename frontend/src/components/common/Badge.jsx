import React from 'react';

const Badge = ({ status, type = 'order' }) => {
  const getBadgeStyle = () => {
    switch (status) {
      // Order Statuses
      case 'Order Received':
        return 'bg-blue-50 text-blue-700 border-blue-200 ring-1 ring-blue-600/10';
      case 'Preparing':
        return 'bg-amber-50 text-amber-700 border-amber-200 ring-1 ring-amber-600/10 animate-pulse';
      case 'Ready for Pickup':
      case 'Ready for Delivery':
        return 'bg-purple-50 text-purple-700 border-purple-200 ring-1 ring-purple-600/10';
      case 'Out for Delivery':
      case 'On The Way':
      case 'Picked Up':
        return 'bg-indigo-50 text-indigo-700 border-indigo-200 ring-1 ring-indigo-600/10';
      case 'Delivered':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200 ring-1 ring-emerald-600/10';
      case 'Cancelled':
      case 'Delivery Failed':
        return 'bg-rose-50 text-rose-700 border-rose-200 ring-1 ring-rose-600/10';

      // Payment Statuses
      case 'Successful':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200 ring-1 ring-emerald-600/10';
      case 'Pending':
        return 'bg-amber-50 text-amber-700 border-amber-200 ring-1 ring-amber-600/10';
      case 'Refunded':
        return 'bg-cyan-50 text-cyan-700 border-cyan-200 ring-1 ring-cyan-600/10';
      case 'Failed':
        return 'bg-rose-50 text-rose-700 border-rose-200 ring-1 ring-rose-600/10';

      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${getBadgeStyle()}`}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-current mr-1.5 opacity-70"></span>
      {status}
    </span>
  );
};

export default Badge;
