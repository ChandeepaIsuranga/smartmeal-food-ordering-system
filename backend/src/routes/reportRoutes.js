const express = require('express');
const router = express.Router();
const { getDashboardMetrics, getAuditLogs } = require('../controllers/reportController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/dashboard-metrics', protect, authorize('admin', 'finance'), getDashboardMetrics);
router.get('/audit-logs', protect, authorize('admin'), getAuditLogs);

module.exports = router;
