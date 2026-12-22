const DataStore = require('../utils/dataStore');

// @desc Get all active categories
// @route GET /api/menu/categories
const getCategories = async (req, res, next) => {
  try {
    const categories = await DataStore.categories.find();
    res.json({ success: true, count: categories.length, categories });
  } catch (error) {
    next(error);
  }
};

// @desc Create a new category (Admin)
// @route POST /api/menu/categories
const createCategory = async (req, res, next) => {
  try {
    const { name, description, icon, displayOrder } = req.body;
    if (!name) {
      return res.status(400).json({ success: false, message: 'Category name is required.' });
    }

    const newCategory = await DataStore.categories.create({
      name: name.trim(),
      description: description || '',
      icon: icon || 'Utensils',
      displayOrder: displayOrder || 0,
      isActive: true,
    });

    await DataStore.auditLogs.create({
      action: 'CATEGORY_CREATED',
      entityType: 'Category',
      entityId: newCategory._id.toString(),
      performedBy: req.user._id,
      performedByName: req.user.name,
      performedByRole: req.user.role,
      details: `Created new food category: "${newCategory.name}".`,
    });

    res.status(201).json({ success: true, message: 'Category created.', category: newCategory });
  } catch (error) {
    next(error);
  }
};

// @desc Update category (Admin)
// @route PUT /api/menu/categories/:id
const updateCategory = async (req, res, next) => {
  try {
    const { name, description, icon, displayOrder, isActive } = req.body;
    const update = {};
    if (name) update.name = name.trim();
    if (description !== undefined) update.description = description;
    if (icon) update.icon = icon;
    if (displayOrder !== undefined) update.displayOrder = displayOrder;
    if (isActive !== undefined) update.isActive = isActive;

    const updated = await DataStore.categories.findByIdAndUpdate(req.params.id, update);
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Category not found.' });
    }

    await DataStore.auditLogs.create({
      action: 'CATEGORY_UPDATED',
      entityType: 'Category',
      entityId: req.params.id,
      performedBy: req.user._id,
      performedByName: req.user.name,
      performedByRole: req.user.role,
      details: `Updated category details for "${updated.name}".`,
    });

    res.json({ success: true, message: 'Category updated.', category: updated });
  } catch (error) {
    next(error);
  }
};

// @desc Delete category (Admin)
// @route DELETE /api/menu/categories/:id
const deleteCategory = async (req, res, next) => {
  try {
    const category = await DataStore.categories.findById(req.params.id);
    if (!category) {
      return res.status(404).json({ success: false, message: 'Category not found.' });
    }

    await DataStore.categories.findByIdAndDelete(req.params.id);

    await DataStore.auditLogs.create({
      action: 'CATEGORY_DELETED',
      entityType: 'Category',
      entityId: req.params.id,
      performedBy: req.user._id,
      performedByName: req.user.name,
      performedByRole: req.user.role,
      details: `Deleted category "${category.name}".`,
    });

    res.json({ success: true, message: 'Category removed successfully.' });
  } catch (error) {
    next(error);
  }
};

// @desc Get all menu items with search & category filter
// @route GET /api/menu/items
const getMenuItems = async (req, res, next) => {
  try {
    const { category, search, availableOnly } = req.query;
    const query = {};
    if (category && category !== 'all') {
      query.category = category;
    }
    if (availableOnly === 'true') {
      query.isAvailable = true;
    }

    let items = await DataStore.menuItems.find(query);

    if (search && search.trim()) {
      const q = search.trim().toLowerCase();
      items = items.filter(
        (i) =>
          i.name.toLowerCase().includes(q) ||
          i.description.toLowerCase().includes(q) ||
          (i.ingredients && i.ingredients.some((ing) => ing.toLowerCase().includes(q)))
      );
    }

    res.json({ success: true, count: items.length, items });
  } catch (error) {
    next(error);
  }
};

// @desc Get single menu item by ID
// @route GET /api/menu/items/:id
const getMenuItemById = async (req, res, next) => {
  try {
    const item = await DataStore.menuItems.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Menu item not found.' });
    }
    res.json({ success: true, item });
  } catch (error) {
    next(error);
  }
};

// @desc Create a new menu item (Admin)
// @route POST /api/menu/items
const createMenuItem = async (req, res, next) => {
  try {
    const {
      name,
      category,
      description,
      price,
      imageUrl,
      portionSize,
      ingredients,
      preparationTimeMinutes,
      isAvailable,
      isPopular,
      spicinessLevel,
    } = req.body;

    if (!name || !category || !price) {
      return res.status(400).json({
        success: false,
        message: 'Name, category and price are required fields.',
      });
    }

    const newItem = await DataStore.menuItems.create({
      name: name.trim(),
      category,
      description: description || '',
      price: Number(price),
      imageUrl:
        imageUrl ||
        'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&auto=format&fit=crop&q=60',
      portionSize: portionSize || 'Regular (Serves 1)',
      ingredients: Array.isArray(ingredients)
        ? ingredients
        : (ingredients || '').split(',').map((s) => s.trim()).filter(Boolean),
      preparationTimeMinutes: Number(preparationTimeMinutes) || 20,
      isAvailable: isAvailable !== undefined ? isAvailable : true,
      isPopular: isPopular || false,
      spicinessLevel: spicinessLevel || 'Medium',
    });

    await DataStore.auditLogs.create({
      action: 'MENU_ITEM_CREATED',
      entityType: 'MenuItem',
      entityId: newItem._id.toString(),
      performedBy: req.user._id,
      performedByName: req.user.name,
      performedByRole: req.user.role,
      details: `Created new menu item: "${newItem.name}" priced at LKR ${newItem.price.toFixed(2)}.`,
    });

    res.status(201).json({ success: true, message: 'Menu item created.', item: newItem });
  } catch (error) {
    next(error);
  }
};

// @desc Update menu item (Admin)
// @route PUT /api/menu/items/:id
const updateMenuItem = async (req, res, next) => {
  try {
    const {
      name,
      category,
      description,
      price,
      imageUrl,
      portionSize,
      ingredients,
      preparationTimeMinutes,
      isAvailable,
      isPopular,
      spicinessLevel,
    } = req.body;

    const existing = await DataStore.menuItems.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Menu item not found.' });
    }

    const update = {};
    if (name) update.name = name.trim();
    if (category) update.category = category;
    if (description !== undefined) update.description = description;
    if (price !== undefined) update.price = Number(price);
    if (imageUrl) update.imageUrl = imageUrl;
    if (portionSize) update.portionSize = portionSize;
    if (ingredients !== undefined) {
      update.ingredients = Array.isArray(ingredients)
        ? ingredients
        : (ingredients || '').split(',').map((s) => s.trim()).filter(Boolean);
    }
    if (preparationTimeMinutes !== undefined) update.preparationTimeMinutes = Number(preparationTimeMinutes);
    if (isAvailable !== undefined) update.isAvailable = isAvailable;
    if (isPopular !== undefined) update.isPopular = isPopular;
    if (spicinessLevel) update.spicinessLevel = spicinessLevel;

    const updated = await DataStore.menuItems.findByIdAndUpdate(req.params.id, update);

    await DataStore.auditLogs.create({
      action: 'MENU_ITEM_UPDATED',
      entityType: 'MenuItem',
      entityId: req.params.id,
      performedBy: req.user._id,
      performedByName: req.user.name,
      performedByRole: req.user.role,
      details: `Updated menu item "${updated.name}" (Price: LKR ${updated.price.toFixed(2)}, Available: ${updated.isAvailable}).`,
    });

    res.json({ success: true, message: 'Menu item updated.', item: updated });
  } catch (error) {
    next(error);
  }
};

// @desc Toggle item availability quickly (Admin / Kitchen)
// @route PATCH /api/menu/items/:id/toggle-availability
const toggleAvailability = async (req, res, next) => {
  try {
    const item = await DataStore.menuItems.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Item not found.' });
    }

    const newStatus = !item.isAvailable;
    const updated = await DataStore.menuItems.findByIdAndUpdate(req.params.id, { isAvailable: newStatus });

    await DataStore.auditLogs.create({
      action: 'MENU_AVAILABILITY_TOGGLED',
      entityType: 'MenuItem',
      entityId: req.params.id,
      performedBy: req.user._id,
      performedByName: req.user.name,
      performedByRole: req.user.role,
      details: `Marked "${updated.name}" as ${newStatus ? 'AVAILABLE' : 'UNAVAILABLE / OUT OF STOCK'}.`,
    });

    res.json({
      success: true,
      message: `Item marked as ${newStatus ? 'Available' : 'Unavailable'}.`,
      item: updated,
    });
  } catch (error) {
    next(error);
  }
};

// @desc Delete menu item (Admin)
// @route DELETE /api/menu/items/:id
const deleteMenuItem = async (req, res, next) => {
  try {
    const item = await DataStore.menuItems.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Item not found.' });
    }

    await DataStore.menuItems.findByIdAndDelete(req.params.id);

    await DataStore.auditLogs.create({
      action: 'MENU_ITEM_DELETED',
      entityType: 'MenuItem',
      entityId: req.params.id,
      performedBy: req.user._id,
      performedByName: req.user.name,
      performedByRole: req.user.role,
      details: `Deleted menu item "${item.name}".`,
    });

    res.json({ success: true, message: 'Item deleted successfully.' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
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
};
