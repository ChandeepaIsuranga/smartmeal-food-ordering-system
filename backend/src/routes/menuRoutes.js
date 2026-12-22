const express = require('express');
const router = express.Router();
const {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  getMenuItems,
  getMenuItemById,
  createMenuItem,
  updateMenuItem,
  toggleAvailability,
  deleteMenuItem,
} = require('../controllers/menuController');
const { protect, authorize } = require('../middleware/authMiddleware');

// Public menu browsing
router.get('/categories', getCategories);
router.get('/items', getMenuItems);
router.get('/items/:id', getMenuItemById);

// Protected administrative CRUD
router.post('/categories', protect, authorize('admin'), createCategory);
router.put('/categories/:id', protect, authorize('admin'), updateCategory);
router.delete('/categories/:id', protect, authorize('admin'), deleteCategory);

router.post('/items', protect, authorize('admin'), createMenuItem);
router.put('/items/:id', protect, authorize('admin'), updateMenuItem);
router.patch('/items/:id/toggle-availability', protect, authorize('admin', 'kitchen'), toggleAvailability);
router.delete('/items/:id', protect, authorize('admin'), deleteMenuItem);

module.exports = router;
