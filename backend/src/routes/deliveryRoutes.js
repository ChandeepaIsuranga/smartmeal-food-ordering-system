const express = require('express');
const router = express.Router();
const {
  getDeliveries,
  assignDriver,
  updateDeliveryStatus,
} = require('../controllers/deliveryController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/', protect, authorize('admin', 'delivery'), getDeliveries);
router.post('/:id/assign', protect, authorize('admin', 'delivery'), assignDriver);
router.patch('/:id/status', protect, authorize('admin', 'delivery'), updateDeliveryStatus);

module.exports = router;
