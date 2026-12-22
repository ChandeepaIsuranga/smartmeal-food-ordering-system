const express = require('express');
const router = express.Router();
const {
  createOrder,
  getMyOrders,
  getOrderById,
  getAllOrders,
  updateOrderStatus,
  cancelOrder,
} = require('../controllers/orderController');
const { protect, authorize } = require('../middleware/authMiddleware');

// Customer endpoints
router.post('/', protect, createOrder);
router.get('/my-orders', protect, getMyOrders);
router.get('/:id', protect, getOrderById);
router.post('/:id/cancel', protect, cancelOrder);

// Staff / Admin endpoints
router.get('/', protect, authorize('admin', 'kitchen', 'delivery', 'finance'), getAllOrders);
router.patch('/:id/status', protect, authorize('admin', 'kitchen', 'delivery'), updateOrderStatus);

module.exports = router;
