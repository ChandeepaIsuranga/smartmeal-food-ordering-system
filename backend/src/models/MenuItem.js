const mongoose = require('mongoose');

const menuItemSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Food item name is required'],
    trim: true,
  },
  category: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    required: [true, 'Category is required'],
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
  },
  price: {
    type: Number,
    required: [true, 'Price is required'],
    min: [0, 'Price must be positive'],
  },
  imageUrl: {
    type: String,
    default: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&auto=format&fit=crop&q=60',
  },
  portionSize: {
    type: String,
    default: 'Regular (Serves 1)',
  },
  ingredients: [{
    type: String,
  }],
  preparationTimeMinutes: {
    type: Number,
    default: 20,
    min: 5,
  },
  isAvailable: {
    type: Boolean,
    default: true,
  },
  isPopular: {
    type: Boolean,
    default: false,
  },
  spicinessLevel: {
    type: String,
    enum: ['None', 'Mild', 'Medium', 'Spicy', 'Extra Spicy'],
    default: 'Medium',
  }
}, {
  timestamps: true,
});

menuItemSchema.index({ name: 'text', description: 'text' });

module.exports = mongoose.model('MenuItem', menuItemSchema);
