const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
  order: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Order',
    required: true,
  },
  orderNumber: {
    type: String,
    required: true,
  },
  transactionReference: {
    type: String,
    required: true,
    unique: true,
  },
  amount: {
    type: Number,
    required: true,
  },
  paymentMethod: {
    type: String,
    enum: ['Cash on Delivery', 'Credit/Debit Card', 'Credit / Debit Card', 'Online Banking', 'Digital Wallet'],
    required: true,
  },
  status: {
    type: String,
    enum: ['Pending', 'Successful', 'Failed', 'Refunded'],
    default: 'Pending',
  },
  refundDetails: {
    refundTransactionId: { type: String, default: null },
    amount: { type: Number, default: 0 },
    reason: { type: String, default: '' },
    processedAt: { type: Date, default: null },
    processedBy: { type: String, default: '' },
    status: { type: String, enum: ['None', 'Pending', 'Completed', 'Rejected'], default: 'None' },
  },
  paymentDate: {
    type: Date,
    default: Date.now,
  }
}, {
  timestamps: true,
});

module.exports = mongoose.model('Payment', paymentSchema);
