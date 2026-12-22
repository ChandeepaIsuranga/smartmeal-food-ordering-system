import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Truck,
  Store,
  CreditCard,
  Banknote,
  Smartphone,
  ShieldCheck,
  Check,
  AlertCircle,
  MapPin,
  Clock,
  ArrowLeft
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useNotification } from '../../context/NotificationContext';
import api from '../../services/api';

const CheckoutPage = () => {
  const { user } = useAuth();
  const {
    items,
    orderType,
    setOrderType,
    clearCart,
    subtotal,
    deliveryFee,
    tax,
    totalAmount,
  } = useCart();
  const { showToast } = useNotification();
  const navigate = useNavigate();

  // Form states
  const [street, setStreet] = useState(
    user?.savedAddresses?.[0]?.street || 'No. 42, Galle Road, Kollupitiya'
  );
  const [city, setCity] = useState(user?.savedAddresses?.[0]?.city || 'Colombo 03');
  const [postalCode, setPostalCode] = useState(user?.savedAddresses?.[0]?.postalCode || '00300');
  const [phone, setPhone] = useState(user?.phone || '+94 77 123 4567');
  const [instructions, setInstructions] = useState(
    user?.savedAddresses?.[0]?.instructions || 'Apartment 4B, ring doorbell'
  );
  const [specialNotes, setSpecialNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Credit/Debit Card');
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  if (items.length === 0) {
    return (
      <div className="max-w-lg mx-auto py-20 px-4 text-center">
        <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-4 text-slate-400">
          <Truck className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-black text-slate-900">Your Cart is Empty</h2>
        <p className="text-xs text-slate-500 mt-1">Please add items from the menu before proceeding to checkout.</p>
        <Link
          to="/menu"
          className="mt-6 inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-brand-500 text-white font-bold text-xs hover:bg-brand-600 transition-colors shadow-md"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Browse Food Menu</span>
        </Link>
      </div>
    );
  }

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (orderType === 'Delivery' && (!street.trim() || !city.trim())) {
      setErrorMessage('Please enter a valid street address and city for delivery.');
      return;
    }

    try {
      setSubmitting(true);

      const orderPayload = {
        items: items.map((i) => ({
          menuItem: i._id,
          name: i.name,
          price: i.price,
          quantity: i.quantity,
          specialInstructions: i.specialInstructions || '',
        })),
        orderType,
        deliveryAddress:
          orderType === 'Delivery'
            ? { street, city, postalCode, instructions }
            : { street: 'LankaBite Restaurant Counter', city: 'Colombo' },
        paymentMethod,
        specialNotes,
      };

      const res = await api.post('/orders', orderPayload);

      if (res.data.success) {
        showToast('Order confirmed and sent to kitchen!', 'success');
        clearCart();
        const createdOrder = res.data.order;
        navigate(`/orders/${createdOrder._id || createdOrder.orderNumber}`);
      }
    } catch (err) {
      console.error('Order creation error:', err);
      const msg = err.response?.data?.message || 'Failed to place order. Please try again.';
      setErrorMessage(msg);
      showToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-[1720px] 3xl:max-w-[2100px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 py-10 pb-28">
      {/* Page Title */}
      <div className="mb-8 border-b border-slate-200 pb-5">
        <Link
          to="/menu"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-brand-600 transition-colors mb-2"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Menu
        </Link>
        <h1 className="text-3xl font-black text-slate-900">Order Checkout & Confirmation</h1>
        <p className="text-xs text-slate-500 mt-1">
          Review your delicious selections, provide delivery coordinates, and complete payment.
        </p>
      </div>

      {errorMessage && (
        <div className="mb-6 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2">
          <AlertCircle className="w-5 h-5 flex-shrink-0 text-rose-500" />
          <span>{errorMessage}</span>
        </div>
      )}

      <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Form Details */}
        <div className="lg:col-span-7 space-y-6">
          {/* Order Type Toggle */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs">
            <h3 className="text-sm font-extrabold text-slate-800 uppercase tracking-wider mb-4 flex items-center gap-2">
              <span className="w-6 h-6 rounded-lg bg-brand-50 text-brand-600 flex items-center justify-center text-xs font-black">1</span>
              Fulfillment Method
            </h3>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setOrderType('Delivery')}
                className={`p-4 rounded-2xl border text-left flex items-start gap-3 transition-all ${
                  orderType === 'Delivery'
                    ? 'border-brand-500 bg-brand-50/40 ring-2 ring-brand-500/20'
                    : 'border-slate-200 hover:bg-slate-50'
                }`}
              >
                <div className={`p-2.5 rounded-xl ${orderType === 'Delivery' ? 'bg-brand-500 text-white' : 'bg-slate-100 text-slate-600'}`}>
                  <Truck className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-extrabold text-slate-800 text-sm">Delivery to Door</h4>
                  <p className="text-[11px] text-slate-500 mt-0.5">Dispatched to your address (+LKR 350)</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setOrderType('Pickup')}
                className={`p-4 rounded-2xl border text-left flex items-start gap-3 transition-all ${
                  orderType === 'Pickup'
                    ? 'border-brand-500 bg-brand-50/40 ring-2 ring-brand-500/20'
                    : 'border-slate-200 hover:bg-slate-50'
                }`}
              >
                <div className={`p-2.5 rounded-xl ${orderType === 'Pickup' ? 'bg-brand-500 text-white' : 'bg-slate-100 text-slate-600'}`}>
                  <Store className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-extrabold text-slate-800 text-sm">Direct Pickup</h4>
                  <p className="text-[11px] text-slate-500 mt-0.5">Collect at Flagship Store (FREE)</p>
                </div>
              </button>
            </div>
          </div>

          {/* Delivery Address Details */}
          {orderType === 'Delivery' && (
            <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4">
              <h3 className="text-sm font-extrabold text-slate-800 uppercase tracking-wider mb-2 flex items-center gap-2">
                <span className="w-6 h-6 rounded-lg bg-brand-50 text-brand-600 flex items-center justify-center text-xs font-black">2</span>
                Delivery Coordinates
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Street Address & Building / Floor *
                  </label>
                  <input
                    type="text"
                    required
                    value={street}
                    onChange={(e) => setStreet(e.target.value)}
                    placeholder="e.g. No. 42, Galle Road, Kollupitiya"
                    className="w-full text-xs rounded-xl border border-slate-200 p-3 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    City / Suburb *
                  </label>
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="e.g. Colombo 03"
                    className="w-full text-xs rounded-xl border border-slate-200 p-3 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Postal Code
                  </label>
                  <input
                    type="text"
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    placeholder="e.g. 00300"
                    className="w-full text-xs rounded-xl border border-slate-200 p-3 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Contact Phone Number *
                  </label>
                  <input
                    type="text"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+94 77 123 4567"
                    className="w-full text-xs rounded-xl border border-slate-200 p-3 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Delivery Landmark / Instructions
                  </label>
                  <input
                    type="text"
                    value={instructions}
                    onChange={(e) => setInstructions(e.target.value)}
                    placeholder="e.g. Blue gate, ring bell twice"
                    className="w-full text-xs rounded-xl border border-slate-200 p-3 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Payment Method Selection */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4">
            <h3 className="text-sm font-extrabold text-slate-800 uppercase tracking-wider mb-2 flex items-center gap-2">
              <span className="w-6 h-6 rounded-lg bg-brand-50 text-brand-600 flex items-center justify-center text-xs font-black">
                {orderType === 'Delivery' ? '3' : '2'}
              </span>
              Payment Method (FR-04 Compliance)
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { id: 'Credit/Debit Card', label: 'Credit / Debit Card', icon: CreditCard, desc: 'Visa, MasterCard, Amex' },
                { id: 'Cash on Delivery', label: 'Cash on Delivery / Counter', icon: Banknote, desc: 'Pay cash upon delivery' },
                { id: 'Online Banking', label: 'Online Bank Transfer', icon: ShieldCheck, desc: 'Sampath, Commercial, HNB' },
                { id: 'Digital Wallet', label: 'Digital Mobile Wallet', icon: Smartphone, desc: 'FriMi, Genie, eZ Cash' },
              ].map((m) => {
                const Icon = m.icon;
                const isSelected = paymentMethod === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setPaymentMethod(m.id)}
                    className={`p-4 rounded-2xl border text-left flex items-start gap-3 transition-all ${
                      isSelected
                        ? 'border-brand-500 bg-brand-50/40 ring-2 ring-brand-500/20'
                        : 'border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <div className={`p-2 rounded-xl ${isSelected ? 'bg-brand-500 text-white' : 'bg-slate-100 text-slate-600'}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="font-extrabold text-slate-800 text-xs">{m.label}</p>
                      <p className="text-[10px] text-slate-500 mt-0.5">{m.desc}</p>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Special Instructions */}
            <div className="pt-2">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Order Special Notes (Optional)
              </label>
              <textarea
                rows={2}
                value={specialNotes}
                onChange={(e) => setSpecialNotes(e.target.value)}
                placeholder="Allergy alerts, cutlery preferences, packaging requests..."
                className="w-full text-xs rounded-xl border border-slate-200 p-3 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
              />
            </div>
          </div>
        </div>

        {/* Right Column: Order Summary Card */}
        <div className="lg:col-span-5">
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs sticky top-28 space-y-6">
            <h3 className="font-extrabold text-slate-900 text-base border-b border-slate-100 pb-3">
              Order Review & Summary
            </h3>

            {/* Items Listing */}
            <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
              {items.map((item) => (
                <div key={item._id} className="flex items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      className="w-10 h-10 rounded-lg object-cover bg-slate-100 flex-shrink-0"
                    />
                    <div className="truncate">
                      <p className="font-bold text-slate-800 truncate">{item.name}</p>
                      <p className="text-[11px] text-slate-400">
                        {item.quantity} x LKR {item.price.toLocaleString()}
                      </p>
                    </div>
                  </div>
                  <span className="font-extrabold text-slate-800 whitespace-nowrap">
                    LKR {(item.price * item.quantity).toLocaleString()}
                  </span>
                </div>
              ))}
            </div>

            {/* Price Breakdown */}
            <div className="border-t border-slate-100 pt-4 space-y-2 text-xs text-slate-600">
              <div className="flex justify-between">
                <span>Food Subtotal</span>
                <span className="font-semibold text-slate-800">LKR {subtotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span>Fulfillment Fee ({orderType})</span>
                <span className="font-semibold text-slate-800">
                  {deliveryFee === 0 ? 'FREE' : `LKR ${deliveryFee}`}
                </span>
              </div>
              <div className="flex justify-between">
                <span>VAT & Service Charge (2%)</span>
                <span className="font-semibold text-slate-800">LKR {tax.toLocaleString()}</span>
              </div>
              <div className="border-t border-slate-200 pt-3 flex justify-between text-base font-black text-slate-900">
                <span>Total Amount</span>
                <span className="text-brand-600">LKR {totalAmount.toLocaleString()}</span>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-4 rounded-2xl bg-brand-500 text-white font-extrabold text-sm hover:bg-brand-600 shadow-xl shadow-brand-500/25 transition-all flex items-center justify-center gap-2 hover:scale-[1.01] active:scale-95 disabled:bg-slate-300"
            >
              {submitting ? (
                <span>Confirming Order...</span>
              ) : (
                <>
                  <Check className="w-5 h-5" />
                  <span>Confirm & Place Order (LKR {totalAmount.toLocaleString()})</span>
                </>
              )}
            </button>

            <div className="flex items-center justify-center gap-2 text-[11px] text-slate-400 font-medium pt-1">
              <ShieldCheck className="w-4 h-4 text-emerald-500" />
              <span>Safe & Secure 256-bit Encrypted Transaction</span>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};

export default CheckoutPage;
