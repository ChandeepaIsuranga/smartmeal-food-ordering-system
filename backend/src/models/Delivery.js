const mongoose = require('mongoose');

const deliverySchema = new mongoose.Schema({
  order: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Order',
    required: true,
    unique: true,
  },
  orderNumber: {
    type: String,
    required: true,
  },
  assignedDriver: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null,
  },
  driverName: {
    type: String,
    default: 'Unassigned',
  },
  driverPhone: {
    type: String,
    default: '',
  },
  customerName: {
    type: String,
    required: true,
  },
  customerPhone: {
    type: String,
    required: true,
  },
  deliveryAddress: {
    street: { type: String, required: true },
    city: { type: String, required: true },
    postalCode: { type: String, default: '' },
    instructions: { type: String, default: '' },
  },
  status: {
    type: String,
    enum: ['Unassigned', 'Assigned', 'Picked Up', 'On The Way', 'Delivered', 'Delivery Failed'],
    default: 'Unassigned',
  },
  estimatedDeliveryMinutes: {
    type: Number,
    default: 30,
  },
  deliveryNotes: {
    type: String,
    default: '',
  },
  assignedAt: {
    type: Date,
    default: null,
  },
  pickedUpAt: {
    type: Date,
    default: null,
  },
  deliveredAt: {
    type: Date,
    default: null,
  }
}, {
  timestamps: true,
});

module.exports = mongoose.model('Delivery', deliverySchema);
