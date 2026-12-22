const express = require('express');
const router = express.Router();
const { getPayments, processRefund } = require('../controllers/paymentController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/', protect, authorize('admin', 'finance'), getPayments);
router.post('/:id/refund', protect, authorize('admin', 'finance'), processRefund);

module.exports = router;
