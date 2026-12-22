import React, { useState, useEffect } from 'react';
import { CreditCard, DollarSign, RefreshCw, CheckCircle, Search, AlertCircle, FileText } from 'lucide-react';
import api from '../../services/api';
import Sidebar from '../../components/common/Sidebar';
import StatCard from '../../components/common/StatCard';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import { useNotification } from '../../context/NotificationContext';

const FinanceRefundsPage = () => {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [refundModalOpen, setRefundModalOpen] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [refundReason, setRefundReason] = useState('Customer cancellation approved');
  const [processing, setProcessing] = useState(false);
  const { showToast } = useNotification();

  const fetchPayments = async () => {
    try {
      setLoading(true);
      const res = await api.get('/payments');
      if (res.data.success) {
        setPayments(res.data.payments);
      }
    } catch (err) {
      console.error('Failed to load payments:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, []);

  const handleOpenRefundModal = (payment) => {
    setSelectedPayment(payment);
    setRefundReason('Order cancelled - full refund issued');
    setRefundModalOpen(true);
  };

  const handleProcessRefund = async (e) => {
    e.preventDefault();
    if (!selectedPayment) return;

    try {
      setProcessing(true);
      const res = await api.post(`/payments/${selectedPayment._id}/refund`, {
        reason: refundReason,
        amount: selectedPayment.amount,
      });

      if (res.data.success) {
        showToast(res.data.message || 'Refund successfully processed.', 'success');
        setRefundModalOpen(false);
        fetchPayments();
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to process refund.', 'error');
    } finally {
      setProcessing(false);
    }
  };

  const totalCollected = payments
    .filter((p) => p.status === 'Successful')
    .reduce((sum, p) => sum + p.amount, 0);

  const totalRefunded = payments
    .filter((p) => p.status === 'Refunded')
    .reduce((sum, p) => sum + (p.refundDetails?.amount || p.amount), 0);

  const filteredPayments = payments.filter((p) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      p.orderNumber.toLowerCase().includes(q) ||
      p.transactionReference.toLowerCase().includes(q) ||
      p.paymentMethod.toLowerCase().includes(q)
    );
  });

  return (
    <div className="flex flex-col md:flex-row min-h-[calc(100vh-80px)] bg-slate-50">
      <Sidebar />

      <main className="flex-1 p-6 sm:p-8 space-y-6 overflow-y-auto">
        <div className="border-b border-slate-200 pb-5">
          <span className="text-xs font-extrabold text-brand-600 uppercase tracking-widest">
            Treasury & Reconciliation (FR-08)
          </span>
          <h1 className="text-3xl font-black text-slate-900 mt-1">
            Payment Transactions & Refund Ledger
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Audit payment gateway records, verify card/wallet transactions, and process cancellation refunds.
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <StatCard
            title="Gross Revenue Received"
            value={`LKR ${totalCollected.toLocaleString()}`}
            subtitle="Successful customer payments"
            icon={DollarSign}
            color="emerald"
          />
          <StatCard
            title="Total Refunds Issued"
            value={`LKR ${totalRefunded.toLocaleString()}`}
            subtitle="Processed back to customers"
            icon={RefreshCw}
            color="rose"
          />
          <StatCard
            title="Total Recorded Transactions"
            value={payments.length}
            subtitle="All payment records"
            icon={CreditCard}
            color="blue"
          />
        </div>

        {/* Search */}
        <div className="flex items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by Transaction ID or Order..."
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>
        </div>

        {/* Ledger Table */}
        <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-[11px] font-extrabold text-slate-500 uppercase tracking-wider border-b border-slate-100">
                  <th className="py-3 px-6">Transaction Ref</th>
                  <th className="py-3 px-6">Order ID</th>
                  <th className="py-3 px-6">Amount (LKR)</th>
                  <th className="py-3 px-6">Payment Method</th>
                  <th className="py-3 px-6">Status</th>
                  <th className="py-3 px-6">Date & Time</th>
                  <th className="py-3 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
                {loading ? (
                  <tr>
                    <td colSpan="7" className="py-12 text-center text-slate-400">
                      Querying financial transaction ledger...
                    </td>
                  </tr>
                ) : filteredPayments.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="py-12 text-center text-slate-400">
                      No payment records found.
                    </td>
                  </tr>
                ) : (
                  filteredPayments.map((p) => {
                    const canRefund = p.status === 'Successful';

                    return (
                      <tr key={p._id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="py-3.5 px-6 font-mono font-bold text-slate-900">
                          {p.transactionReference}
                        </td>
                        <td className="py-3.5 px-6 font-bold text-slate-800">
                          {p.orderNumber}
                        </td>
                        <td className="py-3.5 px-6 font-extrabold text-slate-900">
                          LKR {p.amount.toLocaleString()}
                        </td>
                        <td className="py-3.5 px-6 font-medium text-slate-700">
                          {p.paymentMethod}
                        </td>
                        <td className="py-3.5 px-6">
                          <Badge status={p.status} type="payment" />
                        </td>
                        <td className="py-3.5 px-6 text-slate-500 text-[11px]">
                          {new Date(p.paymentDate || p.createdAt).toLocaleString()}
                        </td>
                        <td className="py-3.5 px-6 text-right">
                          {canRefund ? (
                            <button
                              onClick={() => handleOpenRefundModal(p)}
                              className="px-3 py-1.5 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 font-bold text-[11px] transition-colors"
                            >
                              Issue Refund
                            </button>
                          ) : p.status === 'Refunded' ? (
                            <span className="text-[11px] text-cyan-700 font-bold bg-cyan-50 px-2 py-0.5 rounded">
                              Refund Complete
                            </span>
                          ) : (
                            <span className="text-slate-400 text-xs">—</span>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {/* Process Refund Modal */}
      <Modal
        isOpen={refundModalOpen}
        onClose={() => setRefundModalOpen(false)}
        title={`Process Refund: Order ${selectedPayment?.orderNumber}`}
      >
        <form onSubmit={handleProcessRefund} className="space-y-4">
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 text-xs space-y-1">
            <p><strong>Transaction Ref:</strong> {selectedPayment?.transactionReference}</p>
            <p><strong>Payment Method:</strong> {selectedPayment?.paymentMethod}</p>
            <p><strong>Refund Amount:</strong> <span className="font-extrabold text-slate-900">LKR {selectedPayment?.amount.toLocaleString()}</span></p>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Refund Reason / Reconciliation Note
            </label>
            <input
              type="text"
              required
              value={refundReason}
              onChange={(e) => setRefundReason(e.target.value)}
              className="w-full text-xs rounded-xl border border-slate-200 p-2.5 focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>

          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={() => setRefundModalOpen(false)}
              className="flex-1 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={processing}
              className="flex-1 py-2.5 rounded-xl bg-rose-600 text-white text-xs font-bold hover:bg-rose-700 transition-colors shadow-md"
            >
              {processing ? 'Processing...' : 'Authorize Refund'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default FinanceRefundsPage;
