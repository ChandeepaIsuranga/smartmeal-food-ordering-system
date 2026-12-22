const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
  menuItem: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'MenuItem',
    required: true,
  },
  name: { type: String, required: true },
  price: { type: Number, required: true },
  quantity: { type: Number, required: true, min: 1 },
  itemTotal: { type: Number, required: true },
  specialInstructions: { type: String, default: '' },
});

const statusHistorySchema = new mongoose.Schema({
  status: { type: String, required: true },
  changedAt: { type: Date, default: Date.now },
  changedBy: { type: String, default: 'System' },
  note: { type: String, default: '' },
});

const orderSchema = new mongoose.Schema({
  orderNumber: {
    type: String,
    required: true,
    unique: true,
    index: true,
  },
  customer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  customerDetails: {
    name: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, required: true },
  },
  orderType: {
    type: String,
    enum: ['Delivery', 'Pickup'],
    default: 'Delivery',
  },
  deliveryAddress: {
    street: { type: String, default: '' },
    city: { type: String, default: '' },
    postalCode: { type: String, default: '' },
    instructions: { type: String, default: '' },
  },
  items: [orderItemSchema],
  pricing: {
    subtotal: { type: Number, required: true },
    deliveryFee: { type: Number, default: 0 },
    tax: { type: Number, default: 0 },
    totalAmount: { type: Number, required: true },
  },
  status: {
    type: String,
    enum: [
      'Order Received',
      'Preparing',
      'Ready for Pickup',
      'Ready for Delivery',
      'Out for Delivery',
      'Delivered',
      'Cancelled',
    ],
    default: 'Order Received',
    index: true,
  },
  paymentMethod: {
    type: String,
    enum: ['Cash on Delivery', 'Credit/Debit Card', 'Credit / Debit Card', 'Online Banking', 'Digital Wallet'],
    required: true,
  },
  paymentStatus: {
    type: String,
    enum: ['Pending', 'Successful', 'Failed', 'Refunded'],
    default: 'Pending',
    index: true,
  },
  specialNotes: {
    type: String,
    default: '',
  },
  estimatedPrepTimeMinutes: {
    type: Number,
    default: 25,
  },
  assignedDelivery: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Delivery',
    default: null,
  },
  statusHistory: [statusHistorySchema],
  cancellationReason: {
    type: String,
    default: null,
  },
  cancelledAt: {
    type: Date,
    default: null,
  },
  refundStatus: {
    type: String,
    enum: ['Not Applicable', 'Pending', 'Processed', 'Rejected'],
    default: 'Not Applicable',
  },
  refundAmount: {
    type: Number,
    default: 0,
  }
}, {
  timestamps: true,
});

module.exports = mongoose.model('Order', orderSchema);
