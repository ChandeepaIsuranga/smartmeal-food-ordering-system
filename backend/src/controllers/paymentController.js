const DataStore = require('../utils/dataStore');

// @desc Get all payments & transaction logs (Finance / Admin)
// @route GET /api/payments
const getPayments = async (req, res, next) => {
  try {
    const { status, search } = req.query;
    let payments = await DataStore.payments.find();

    if (status && status !== 'all') {
      payments = payments.filter((p) => p.status.toLowerCase() === status.toLowerCase());
    }
    if (search && search.trim()) {
      const q = search.trim().toLowerCase();
      payments = payments.filter(
        (p) =>
          p.orderNumber.toLowerCase().includes(q) ||
          p.transactionReference.toLowerCase().includes(q) ||
          p.paymentMethod.toLowerCase().includes(q)
      );
    }

    res.json({ success: true, count: payments.length, payments });
  } catch (error) {
    next(error);
  }
};

// @desc Process refund for a cancelled order (Finance / Admin)
// @route POST /api/payments/:id/refund
const processRefund = async (req, res, next) => {
  try {
    const { reason, amount } = req.body;
    const payment = await DataStore.payments.findById(req.params.id);

    if (!payment) {
      return res.status(404).json({ success: false, message: 'Payment record not found.' });
    }

    const refundAmt = Number(amount) || payment.amount;
    const refundTxnId = `REF-${Math.floor(100000 + Math.random() * 900000)}`;

    const updatedPayment = await DataStore.payments.findByIdAndUpdate(payment._id, {
      status: 'Refunded',
      refundDetails: {
        refundTransactionId: refundTxnId,
        amount: refundAmt,
        reason: reason || 'Customer cancellation / Refund requested',
        processedAt: new Date(),
        processedBy: req.user.name,
        status: 'Completed',
      }
    });

    // Also update order refund status
    const order = await DataStore.orders.findById(payment.order);
    if (order) {
      await DataStore.orders.findByIdAndUpdate(order._id, {
        refundStatus: 'Processed',
        refundAmount: refundAmt,
      });
    }

    await DataStore.auditLogs.create({
      action: 'REFUND_PROCESSED',
      entityType: 'Payment',
      entityId: payment.transactionReference,
      performedBy: req.user._id,
      performedByName: req.user.name,
      performedByRole: req.user.role,
      details: `Refund of LKR ${refundAmt.toFixed(2)} processed for order ${payment.orderNumber} (Ref: ${refundTxnId}). Reason: ${reason || 'Approved'}.`,
    });

    res.json({
      success: true,
      message: `Refund of LKR ${refundAmt.toFixed(2)} processed successfully.`,
      payment: updatedPayment,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getPayments,
  processRefund,
};
