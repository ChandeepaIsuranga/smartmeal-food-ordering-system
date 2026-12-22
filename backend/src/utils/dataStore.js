const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const {
  initialUsers,
  initialCategories,
  initialMenuItems,
  initialOrders,
  initialDeliveries,
  initialPayments,
  initialAuditLogs,
} = require('./seedData');

// Models
const User = require('../models/User');
const Category = require('../models/Category');
const MenuItem = require('../models/MenuItem');
const Order = require('../models/Order');
const Delivery = require('../models/Delivery');
const Payment = require('../models/Payment');
const AuditLog = require('../models/AuditLog');

const DATA_DIR = path.join(__dirname, '../../data');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

const getFilePath = (collectionName) => path.join(DATA_DIR, `${collectionName}.json`);

const readJson = (collectionName, defaults = []) => {
  const filePath = getFilePath(collectionName);
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, JSON.stringify(defaults, null, 2), 'utf-8');
    return JSON.parse(JSON.stringify(defaults));
  }
  try {
    const raw = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(raw);
  } catch (e) {
    return JSON.parse(JSON.stringify(defaults));
  }
};

const writeJson = (collectionName, data) => {
  const filePath = getFilePath(collectionName);
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
};

const isMongoConnected = () => mongoose.connection.readyState === 1;

// Seed both MongoDB and JSON data store
const seedDatabase = async (force = false) => {
  // Always ensure JSON files are seeded for offline fallback
  writeJson('users', initialUsers);
  writeJson('categories', initialCategories);
  writeJson('menu_items', initialMenuItems);
  writeJson('orders', initialOrders);
  writeJson('deliveries', initialDeliveries);
  writeJson('payments', initialPayments);
  writeJson('audit_logs', initialAuditLogs);

  if (isMongoConnected()) {
    try {
      const userCount = await User.countDocuments();
      if (userCount === 0 || force) {
        console.log('[Seed] Populating MongoDB with initial dataset...');
        await User.deleteMany({});
        await Category.deleteMany({});
        await MenuItem.deleteMany({});
        await Order.deleteMany({});
        await Delivery.deleteMany({});
        await Payment.deleteMany({});
        await AuditLog.deleteMany({});

        await User.insertMany(initialUsers);
        await Category.insertMany(initialCategories);
        await MenuItem.insertMany(initialMenuItems);
        await Order.insertMany(initialOrders);
        await Delivery.insertMany(initialDeliveries);
        await Payment.insertMany(initialPayments);
        await AuditLog.insertMany(initialAuditLogs);
        console.log('[Seed] MongoDB seeded successfully!');
      } else {
        console.log(`[Seed] MongoDB already contains ${userCount} users. Preserving existing live data.`);
      }
    } catch (err) {
      console.error('[Seed Error] Failed to seed MongoDB:', err.message);
    }
  } else {
    console.log('[Seed] Local JSON file-store initialized with LankaBite seed dataset.');
  }
};

// Generic Collections Interface
const DataStore = {
  isMongo: isMongoConnected,
  seedDatabase,

  // Users
  users: {
    find: async (query = {}) => {
      if (isMongoConnected()) return User.find(query);
      const all = readJson('users', initialUsers);
      return all.filter((u) => {
        if (query.email && u.email.toLowerCase() !== query.email.toLowerCase()) return false;
        if (query.role && u.role !== query.role) return false;
        if (query._id && u._id.toString() !== query._id.toString()) return false;
        return true;
      });
    },
    findById: async (id) => {
      if (isMongoConnected()) {
        if (!id || !mongoose.Types.ObjectId.isValid(id)) return null;
        return User.findById(id);
      }
      const all = readJson('users', initialUsers);
      return all.find((u) => u._id.toString() === id.toString()) || null;
    },
    findOne: async (query) => {
      if (isMongoConnected()) return User.findOne(query);
      const list = await DataStore.users.find(query);
      return list[0] || null;
    },
    create: async (doc) => {
      if (isMongoConnected()) return User.create(doc);
      const all = readJson('users', initialUsers);
      const newDoc = {
        _id: doc._id || new mongoose.Types.ObjectId().toString(),
        createdAt: new Date(),
        updatedAt: new Date(),
        isActive: true,
        savedAddresses: [],
        ...doc,
      };
      all.push(newDoc);
      writeJson('users', all);
      return newDoc;
    },
    findByIdAndUpdate: async (id, update) => {
      if (isMongoConnected()) {
        if (!id || !mongoose.Types.ObjectId.isValid(id)) return null;
        return User.findByIdAndUpdate(id, update, { new: true });
      }
      const all = readJson('users', initialUsers);
      const idx = all.findIndex((u) => u._id.toString() === id.toString());
      if (idx === -1) return null;
      all[idx] = { ...all[idx], ...update, updatedAt: new Date() };
      writeJson('users', all);
      return all[idx];
    }
  },

  // Categories
  categories: {
    find: async () => {
      if (isMongoConnected()) return Category.find().sort({ displayOrder: 1 });
      return readJson('categories', initialCategories).sort((a, b) => a.displayOrder - b.displayOrder);
    },
    findById: async (id) => {
      if (isMongoConnected()) {
        if (!id || !mongoose.Types.ObjectId.isValid(id)) return null;
        return Category.findById(id);
      }
      return readJson('categories', initialCategories).find((c) => c._id.toString() === id.toString()) || null;
    },
    create: async (doc) => {
      if (isMongoConnected()) return Category.create(doc);
      const all = readJson('categories', initialCategories);
      const newDoc = {
        _id: new mongoose.Types.ObjectId().toString(),
        slug: doc.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        createdAt: new Date(),
        ...doc,
      };
      all.push(newDoc);
      writeJson('categories', all);
      return newDoc;
    },
    findByIdAndUpdate: async (id, update) => {
      if (isMongoConnected()) {
        if (!id || !mongoose.Types.ObjectId.isValid(id)) return null;
        return Category.findByIdAndUpdate(id, update, { new: true });
      }
      const all = readJson('categories', initialCategories);
      const idx = all.findIndex((c) => c._id.toString() === id.toString());
      if (idx === -1) return null;
      all[idx] = { ...all[idx], ...update, updatedAt: new Date() };
      writeJson('categories', all);
      return all[idx];
    },
    findByIdAndDelete: async (id) => {
      if (isMongoConnected()) {
        if (!id || !mongoose.Types.ObjectId.isValid(id)) return null;
        return Category.findByIdAndDelete(id);
      }
      const all = readJson('categories', initialCategories);
      const filtered = all.filter((c) => c._id.toString() !== id.toString());
      writeJson('categories', filtered);
      return true;
    }
  },

  // Menu Items
  menuItems: {
    find: async (query = {}) => {
      if (isMongoConnected()) {
        return MenuItem.find(query).populate('category');
      }
      const all = readJson('menu_items', initialMenuItems);
      const categories = readJson('categories', initialCategories);
      let res = all.map((item) => ({
        ...item,
        category: categories.find((c) => c._id.toString() === (item.category?._id || item.category)?.toString()) || null,
      }));

      if (query.category) {
        res = res.filter((item) => item.category && item.category._id.toString() === query.category.toString());
      }
      if (query.isAvailable !== undefined) {
        res = res.filter((item) => item.isAvailable === query.isAvailable);
      }
      return res;
    },
    findById: async (id) => {
      if (isMongoConnected()) {
        if (!id || !mongoose.Types.ObjectId.isValid(id)) return null;
        return MenuItem.findById(id).populate('category');
      }
      const all = await DataStore.menuItems.find();
      return all.find((item) => item._id.toString() === id.toString()) || null;
    },
    create: async (doc) => {
      if (isMongoConnected()) return MenuItem.create(doc);
      const all = readJson('menu_items', initialMenuItems);
      const newDoc = {
        _id: new mongoose.Types.ObjectId().toString(),
        createdAt: new Date(),
        updatedAt: new Date(),
        ...doc,
      };
      all.push(newDoc);
      writeJson('menu_items', all);
      return newDoc;
    },
    findByIdAndUpdate: async (id, update) => {
      if (isMongoConnected()) {
        if (!id || !mongoose.Types.ObjectId.isValid(id)) return null;
        return MenuItem.findByIdAndUpdate(id, update, { new: true });
      }
      const all = readJson('menu_items', initialMenuItems);
      const idx = all.findIndex((m) => m._id.toString() === id.toString());
      if (idx === -1) return null;
      all[idx] = { ...all[idx], ...update, updatedAt: new Date() };
      writeJson('menu_items', all);
      return all[idx];
    },
    findByIdAndDelete: async (id) => {
      if (isMongoConnected()) {
        if (!id || !mongoose.Types.ObjectId.isValid(id)) return null;
        return MenuItem.findByIdAndDelete(id);
      }
      const all = readJson('menu_items', initialMenuItems);
      const filtered = all.filter((m) => m._id.toString() !== id.toString());
      writeJson('menu_items', filtered);
      return true;
    }
  },

  // Orders
  orders: {
    find: async (query = {}) => {
      if (isMongoConnected()) {
        return Order.find(query).sort({ createdAt: -1 });
      }
      let all = readJson('orders', initialOrders);
      if (query.customer) {
        all = all.filter((o) => (o.customer?._id || o.customer)?.toString() === query.customer.toString());
      }
      if (query.status) {
        all = all.filter((o) => o.status === query.status);
      }
      return all.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    },
    findById: async (id) => {
      if (isMongoConnected()) {
        if (!id) return null;
        if (mongoose.Types.ObjectId.isValid(id)) {
          const byId = await Order.findById(id);
          if (byId) return byId;
        }
        return await Order.findOne({ orderNumber: id });
      }
      const all = readJson('orders', initialOrders);
      return all.find((o) => o._id.toString() === id.toString() || o.orderNumber === id) || null;
    },
    create: async (doc) => {
      if (isMongoConnected()) return Order.create(doc);
      const all = readJson('orders', initialOrders);
      const newDoc = {
        _id: new mongoose.Types.ObjectId().toString(),
        createdAt: new Date(),
        updatedAt: new Date(),
        statusHistory: [
          {
            status: doc.status || 'Order Received',
            changedAt: new Date(),
            changedBy: doc.customerDetails?.name || 'Customer',
            note: 'Order placed by customer via web portal.'
          }
        ],
        ...doc,
      };
      all.unshift(newDoc);
      writeJson('orders', all);
      return newDoc;
    },
    findByIdAndUpdate: async (id, update) => {
      if (isMongoConnected()) {
        if (!id) return null;
        if (mongoose.Types.ObjectId.isValid(id)) {
          const res = await Order.findByIdAndUpdate(id, update, { new: true });
          if (res) return res;
        }
        return await Order.findOneAndUpdate({ orderNumber: id }, update, { new: true });
      }
      const all = readJson('orders', initialOrders);
      const idx = all.findIndex((o) => o._id.toString() === id.toString() || o.orderNumber === id);
      if (idx === -1) return null;
      all[idx] = { ...all[idx], ...update, updatedAt: new Date() };
      writeJson('orders', all);
      return all[idx];
    },
    findByIdAndDelete: async (id) => {
      if (isMongoConnected()) {
        if (!id) return null;
        if (mongoose.Types.ObjectId.isValid(id)) {
          const res = await Order.findByIdAndDelete(id);
          if (res) return res;
        }
        return await Order.findOneAndDelete({ orderNumber: id });
      }
      const all = readJson('orders', initialOrders);
      const filtered = all.filter((o) => o._id.toString() !== id.toString());
      writeJson('orders', filtered);
      return true;
    }
  },

  // Deliveries
  deliveries: {
    find: async (query = {}) => {
      if (isMongoConnected()) return Delivery.find(query).sort({ createdAt: -1 });
      let all = readJson('deliveries', initialDeliveries);

      const matchDoc = (doc, q) => {
        if (!q || Object.keys(q).length === 0) return true;
        for (const [key, val] of Object.entries(q)) {
          if (key === '$or' && Array.isArray(val)) {
            if (!val.some((subQ) => matchDoc(doc, subQ))) return false;
          } else if (key === '$and' && Array.isArray(val)) {
            if (!val.every((subQ) => matchDoc(doc, subQ))) return false;
          } else if (key === 'assignedDriver') {
            const driverId = doc.assignedDriver?._id || doc.assignedDriver;
            if (val === null) {
              if (driverId && driverId !== 'Unassigned') return false;
            } else {
              if (!driverId || driverId.toString() !== val.toString()) return false;
            }
          } else if (key === 'status') {
            if (val && val !== 'all' && doc.status !== val) return false;
          } else {
            if (doc[key] !== val) return false;
          }
        }
        return true;
      };

      all = all.filter((d) => matchDoc(d, query));
      return all.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    },
    findById: async (id) => {
      if (isMongoConnected()) {
        if (!id) return null;
        if (mongoose.Types.ObjectId.isValid(id)) {
          const byId = await Delivery.findById(id);
          if (byId) return byId;
          const byOrder = await Delivery.findOne({ order: id });
          if (byOrder) return byOrder;
        }
        return await Delivery.findOne({ orderNumber: id });
      }
      const all = readJson('deliveries', initialDeliveries);
      return all.find((d) => d._id.toString() === id.toString() || d.order?.toString() === id.toString() || d.orderNumber === id) || null;
    },
    create: async (doc) => {
      if (isMongoConnected()) return Delivery.create(doc);
      const all = readJson('deliveries', initialDeliveries);
      const newDoc = {
        _id: new mongoose.Types.ObjectId().toString(),
        createdAt: new Date(),
        updatedAt: new Date(),
        ...doc,
      };
      all.unshift(newDoc);
      writeJson('deliveries', all);
      return newDoc;
    },
    findByIdAndUpdate: async (id, update) => {
      if (isMongoConnected()) {
        if (!id) return null;
        if (mongoose.Types.ObjectId.isValid(id)) {
          const res = await Delivery.findByIdAndUpdate(id, update, { new: true });
          if (res) return res;
          const res2 = await Delivery.findOneAndUpdate({ order: id }, update, { new: true });
          if (res2) return res2;
        }
        return await Delivery.findOneAndUpdate({ orderNumber: id }, update, { new: true });
      }
      const all = readJson('deliveries', initialDeliveries);
      const idx = all.findIndex((d) => d._id.toString() === id.toString() || d.order?.toString() === id.toString());
      if (idx === -1) return null;
      all[idx] = { ...all[idx], ...update, updatedAt: new Date() };
      writeJson('deliveries', all);
      return all[idx];
    }
  },

  // Payments
  payments: {
    find: async (query = {}) => {
      if (isMongoConnected()) return Payment.find(query).sort({ createdAt: -1 });
      let all = readJson('payments', initialPayments);
      if (query.order) {
        all = all.filter((p) => (p.order?._id || p.order)?.toString() === query.order.toString());
      }
      if (query.status) {
        all = all.filter((p) => p.status === query.status);
      }
      return all.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    },
    findById: async (id) => {
      if (isMongoConnected()) {
        if (!id) return null;
        if (mongoose.Types.ObjectId.isValid(id)) {
          const byId = await Payment.findById(id);
          if (byId) return byId;
          const byOrder = await Payment.findOne({ order: id });
          if (byOrder) return byOrder;
        }
        return await Payment.findOne({ orderNumber: id });
      }
      const all = readJson('payments', initialPayments);
      return all.find((p) => p._id.toString() === id.toString() || p.order?.toString() === id.toString() || p.orderNumber === id) || null;
    },
    create: async (doc) => {
      if (isMongoConnected()) return Payment.create(doc);
      const all = readJson('payments', initialPayments);
      const newDoc = {
        _id: new mongoose.Types.ObjectId().toString(),
        createdAt: new Date(),
        updatedAt: new Date(),
        ...doc,
      };
      all.unshift(newDoc);
      writeJson('payments', all);
      return newDoc;
    },
    findByIdAndUpdate: async (id, update) => {
      if (isMongoConnected()) {
        if (!id) return null;
        if (mongoose.Types.ObjectId.isValid(id)) {
          const res = await Payment.findByIdAndUpdate(id, update, { new: true });
          if (res) return res;
          const res2 = await Payment.findOneAndUpdate({ order: id }, update, { new: true });
          if (res2) return res2;
        }
        return await Payment.findOneAndUpdate({ orderNumber: id }, update, { new: true });
      }
      const all = readJson('payments', initialPayments);
      const idx = all.findIndex((p) => p._id.toString() === id.toString());
      if (idx === -1) return null;
      all[idx] = { ...all[idx], ...update, updatedAt: new Date() };
      writeJson('payments', all);
      return all[idx];
    }
  },

  // Audit Logs
  auditLogs: {
    find: async () => {
      if (isMongoConnected()) return AuditLog.find().sort({ timestamp: -1 }).limit(100);
      return readJson('audit_logs', initialAuditLogs).sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    },
    create: async (doc) => {
      if (isMongoConnected()) return AuditLog.create(doc);
      const all = readJson('audit_logs', initialAuditLogs);
      const newDoc = {
        _id: new mongoose.Types.ObjectId().toString(),
        timestamp: new Date(),
        ...doc,
      };
      all.unshift(newDoc);
      writeJson('audit_logs', all.slice(0, 200));
      return newDoc;
    }
  }
};

module.exports = DataStore;
