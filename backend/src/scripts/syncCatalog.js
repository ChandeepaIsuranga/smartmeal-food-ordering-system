const path = require('path');
const fs = require('fs');
require('dotenv').config({ path: path.join(__dirname, '../../.env') });
const mongoose = require('mongoose');

const Category = require('../models/Category');
const MenuItem = require('../models/MenuItem');
const Order = require('../models/Order');

const {
  initialCategories,
  initialMenuItems,
  initialOrders,
} = require('../utils/seedData');

const syncData = async () => {
  console.log('--- SYNCING MENU ITEMS AND CATEGORIES ---');
  
  // 1. Update local JSON files
  const dataDir = path.join(__dirname, '../../data');
  fs.writeFileSync(path.join(dataDir, 'categories.json'), JSON.stringify(initialCategories, null, 2), 'utf8');
  fs.writeFileSync(path.join(dataDir, 'menu_items.json'), JSON.stringify(initialMenuItems, null, 2), 'utf8');
  fs.writeFileSync(path.join(dataDir, 'orders.json'), JSON.stringify(initialOrders, null, 2), 'utf8');
  console.log('[JSON] categories.json, menu_items.json, orders.json updated successfully.');

  // 2. Update MongoDB Atlas if connection configured
  if (process.env.MONGODB_URI) {
    console.log('[MongoDB] Connecting to:', process.env.MONGODB_URI.split('@')[1] || 'Cluster');
    try {
      await mongoose.connect(process.env.MONGODB_URI);
      console.log('[MongoDB] Connected.');

      // Upsert Categories
      for (const cat of initialCategories) {
        await Category.findByIdAndUpdate(cat._id, cat, { upsert: true, new: true, setDefaultsOnInsert: true });
      }
      console.log(`[MongoDB] Upserted ${initialCategories.length} categories.`);

      // Upsert Menu Items
      for (const item of initialMenuItems) {
        await MenuItem.findByIdAndUpdate(item._id, item, { upsert: true, new: true, setDefaultsOnInsert: true });
      }
      console.log(`[MongoDB] Upserted ${initialMenuItems.length} menu items.`);

      // Upsert Orders
      for (const order of initialOrders) {
        await Order.findByIdAndUpdate(order._id, order, { upsert: true, new: true, setDefaultsOnInsert: true });
      }
      console.log(`[MongoDB] Upserted ${initialOrders.length} orders.`);

      await mongoose.disconnect();
      console.log('[MongoDB] Disconnected.');
    } catch (err) {
      console.error('[MongoDB Error] Sync to Atlas failed:', err.message);
    }
  }

  console.log('--- SYNC COMPLETE ---');
};

syncData();
