const dotenv = require('dotenv');
const path = require('path');
dotenv.config({ path: path.join(__dirname, '.env') });

const mongoose = require('mongoose');
const connectDB = require('./src/config/db');
const DataStore = require('./src/utils/dataStore');
const User = require('./src/models/User');
const Category = require('./src/models/Category');
const MenuItem = require('./src/models/MenuItem');
const Order = require('./src/models/Order');
const Delivery = require('./src/models/Delivery');
const Payment = require('./src/models/Payment');
const AuditLog = require('./src/models/AuditLog');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

async function runVerification() {
  console.log('================================================================');
  console.log('    REAL-WORLD DATABASE VERIFICATION & LIVE DATA POPULATION     ');
  console.log('================================================================');
  console.log('Target MongoDB URI:', process.env.MONGODB_URI);

  try {
    const conn = await connectDB();
    if (!conn) {
      console.error('FAILED TO CONNECT TO MONGODB ATLAS!');
      process.exit(1);
    }

    console.log('\n[1/7] Seeding initial core collections to MongoDB Atlas...');
    await DataStore.seedDatabase(true); // Seed cleanly to ensure all collections exist

    // Verify collection counts
    const userCount = await User.countDocuments();
    const catCount = await Category.countDocuments();
    const menuCount = await MenuItem.countDocuments();
    const orderCount = await Order.countDocuments();
    const deliveryCount = await Delivery.countDocuments();
    const paymentCount = await Payment.countDocuments();
    const auditCount = await AuditLog.countDocuments();

    console.log(`- Users in Atlas: ${userCount}`);
    console.log(`- Categories in Atlas: ${catCount}`);
    console.log(`- Menu Items in Atlas: ${menuCount}`);
    console.log(`- Orders in Atlas: ${orderCount}`);
    console.log(`- Deliveries in Atlas: ${deliveryCount}`);
    console.log(`- Payments in Atlas: ${paymentCount}`);
    console.log(`- Audit Logs in Atlas: ${auditCount}`);

    console.log('\n[2/7] Verifying User Authentication & Password Hashing...');
    // Test login for demo customer
    const demoCustomer = await User.findOne({ email: 'customer@lankabite.lk' });
    if (!demoCustomer) throw new Error('Customer user not found in Atlas!');
    const isPwMatch = bcrypt.compareSync('password123', demoCustomer.password);
    console.log(`- Password comparison for customer@lankabite.lk: ${isPwMatch ? 'SUCCESS (Bcrypt Match)' : 'FAILED'}`);
    if (!isPwMatch) throw new Error('Password mismatch for customer!');

    // Test creating a new live user
    const testEmail = `realuser_${Date.now()}@lankabite.lk`;
    const salt = bcrypt.genSaltSync(10);
    const hashed = bcrypt.hashSync('RealPass2026!', salt);
    const createdUser = await User.create({
      name: 'Nimal Jayawardena (Verified Customer)',
      email: testEmail,
      password: hashed,
      phone: '+94 77 999 8888',
      role: 'customer',
      savedAddresses: [
        {
          label: 'Home',
          street: '15/A, Flower Road',
          city: 'Colombo 07',
          postalCode: '00700',
          instructions: 'Call on arrival',
          isDefault: true,
        }
      ],
      isActive: true,
    });
    console.log(`- Successfully registered new real user: ${createdUser.name} (${createdUser.email}) ID: ${createdUser._id}`);

    // Verify JWT generation for new user
    const token = jwt.sign({ id: createdUser._id, role: createdUser.role }, process.env.JWT_SECRET || 'secret', { expiresIn: '7d' });
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');
    console.log(`- JWT Token generation & verification: SUCCESS (User ID: ${decoded.id}, Role: ${decoded.role})`);

    console.log('\n[3/7] Verifying Menu & Category Retrieval...');
    const categories = await Category.find().sort({ displayOrder: 1 });
    console.log(`- Retrieved ${categories.length} categories (Top: "${categories[0].name}")`);
    const menuItems = await MenuItem.find({ isAvailable: true }).populate('category');
    console.log(`- Retrieved ${menuItems.length} available dishes with populated category details`);
    const sampleDish = menuItems[0];
    console.log(`  Sample: "${sampleDish.name}" - LKR ${sampleDish.price} (Category: ${sampleDish.category?.name})`);

    console.log('\n[4/7] Verifying Real Order Placement in MongoDB...');
    const orderNumber = `LB-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Math.floor(1000 + Math.random() * 9000)}`;
    const lineTotal = sampleDish.price * 2;
    const deliveryFee = 350;
    const tax = Math.round(lineTotal * 0.02);
    const totalAmount = lineTotal + deliveryFee + tax;

    const newOrder = await Order.create({
      orderNumber,
      customer: createdUser._id,
      customerDetails: {
        name: createdUser.name,
        email: createdUser.email,
        phone: createdUser.phone,
      },
      orderType: 'Delivery',
      deliveryAddress: {
        street: '15/A, Flower Road',
        city: 'Colombo 07',
        postalCode: '00700',
        instructions: 'Call on arrival',
      },
      items: [
        {
          menuItem: sampleDish._id,
          name: sampleDish.name,
          price: sampleDish.price,
          quantity: 2,
          itemTotal: lineTotal,
          specialInstructions: 'Extra spicy, cutlery required',
        }
      ],
      pricing: {
        subtotal: lineTotal,
        deliveryFee,
        tax,
        totalAmount,
      },
      status: 'Order Received',
      paymentMethod: 'Credit / Debit Card',
      paymentStatus: 'Successful',
      specialNotes: 'Freshly prepared for evening dinner',
      estimatedPrepTimeMinutes: 25,
      statusHistory: [
        {
          status: 'Order Received',
          changedAt: new Date(),
          changedBy: createdUser.name,
          note: 'Online order placed via SmartMeal Portal.',
        }
      ],
    });
    console.log(`- Successfully placed order ${newOrder.orderNumber} in MongoDB Atlas (Total: LKR ${newOrder.pricing.totalAmount})`);

    console.log('\n[5/7] Verifying Delivery & Payment linked records in MongoDB...');
    const payment = await Payment.create({
      order: newOrder._id,
      orderNumber: newOrder.orderNumber,
      transactionReference: `TXN-CARD-${Date.now().toString().slice(-6)}`,
      amount: totalAmount,
      paymentMethod: 'Credit / Debit Card',
      status: 'Successful',
      paymentDate: new Date(),
    });
    console.log(`- Payment record created: ${payment.transactionReference} (Status: ${payment.status}, LKR ${payment.amount})`);

    const delivery = await Delivery.create({
      order: newOrder._id,
      orderNumber: newOrder.orderNumber,
      assignedDriver: null,
      driverName: 'Unassigned',
      driverPhone: '',
      customerName: createdUser.name,
      customerPhone: createdUser.phone,
      deliveryAddress: newOrder.deliveryAddress,
      status: 'Unassigned',
      estimatedDeliveryMinutes: 35,
      deliveryNotes: newOrder.specialNotes,
    });
    console.log(`- Delivery dispatch record created: ID ${delivery._id} (Status: ${delivery.status})`);

    console.log('\n[6/7] Verifying Order Lifecycle & Status Updates in MongoDB...');
    // Kitchen updates to Preparing
    newOrder.status = 'Preparing';
    newOrder.statusHistory.push({
      status: 'Preparing',
      changedAt: new Date(),
      changedBy: 'Executive Chef Bandara',
      note: 'Kitchen accepted order, cooking underway.',
    });
    await newOrder.save();
    console.log(`- Order status updated: Preparing (History entries: ${newOrder.statusHistory.length})`);

    // Kitchen marks Ready for Delivery & Delivery Driver Assigned
    newOrder.status = 'Ready for Delivery';
    newOrder.statusHistory.push({
      status: 'Ready for Delivery',
      changedAt: new Date(),
      changedBy: 'Executive Chef Bandara',
      note: 'Food packed in temperature-controlled boxes.',
    });
    await newOrder.save();

    delivery.status = 'Assigned';
    delivery.driverName = 'Kamal Silva (Delivery Rider #04)';
    delivery.driverPhone = '+94 77 334 5566';
    await delivery.save();
    console.log(`- Delivery assigned to driver: ${delivery.driverName} (${delivery.driverPhone})`);

    // Out for Delivery
    newOrder.status = 'Out for Delivery';
    newOrder.statusHistory.push({
      status: 'Out for Delivery',
      changedAt: new Date(),
      changedBy: delivery.driverName,
      note: 'Driver picked up parcel, en route to Colombo 07.',
    });
    await newOrder.save();
    console.log(`- Order status updated: Out for Delivery`);

    console.log('\n[7/7] Verifying Audit Trail Logging in MongoDB...');
    await AuditLog.create({
      action: 'ORDER_DISPATCHED',
      entityType: 'Order',
      entityId: newOrder.orderNumber,
      performedBy: createdUser._id,
      performedByName: delivery.driverName,
      performedByRole: 'delivery',
      details: `Order ${newOrder.orderNumber} out for delivery with ${delivery.driverName}.`,
    });
    const latestAudit = await AuditLog.findOne({ entityId: newOrder.orderNumber });
    console.log(`- Audit Log confirmed: Action "${latestAudit.action}" performed by "${latestAudit.performedByName}"`);

    console.log('\n================================================================');
    console.log('   ALL 7 DATABASE VERIFICATION SUITES PASSED SUCCESSFULLY!      ');
    console.log('   MongoDB Atlas is 100% active, populated, and operational!    ');
    console.log('================================================================\n');

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('\n❌ DATABASE VERIFICATION FAILED:', error.message);
    console.error(error.stack);
    if (mongoose.connection.readyState === 1) {
      await mongoose.connection.close();
    }
    process.exit(1);
  }
}

runVerification();
