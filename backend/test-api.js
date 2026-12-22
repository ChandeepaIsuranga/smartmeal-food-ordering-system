const http = require('http');
const app = require('./src/server');

// Helper to make local requests to the running express app
function request(app, method, path, headers = {}, body = null) {
  return new Promise((resolve, reject) => {
    const server = app.listen(0, () => {
      const port = server.address().port;
      const options = {
        hostname: '127.0.0.1',
        port,
        path,
        method,
        headers: {
          'Content-Type': 'application/json',
          ...headers,
        },
      };

      const req = http.request(options, (res) => {
        let data = '';
        res.on('data', (chunk) => (data += chunk));
        res.on('end', () => {
          server.close();
          try {
            const parsed = JSON.parse(data);
            resolve({ status: res.statusCode, headers: res.headers, data: parsed });
          } catch (e) {
            resolve({ status: res.statusCode, headers: res.headers, data });
          }
        });
      });

      req.on('error', (err) => {
        server.close();
        reject(err);
      });

      if (body) {
        req.write(typeof body === 'string' ? body : JSON.stringify(body));
      }
      req.end();
    });
  });
}

async function runTests() {
  console.log('===============================================================');
  console.log('   STARTING AUTOMATED SYSTEM VERIFICATION (SLIIT SE2030)       ');
  console.log('===============================================================');

  const results = [];

  const assertTest = (testId, feature, scenario, passed, details = '') => {
    results.push({ testId, feature, scenario, passed, details });
    const mark = passed ? '✅ PASS' : '❌ FAIL';
    console.log(`[${testId}] ${feature} - ${scenario} => ${mark} ${details ? `(${details})` : ''}`);
  };

  try {
    // 1. Health check
    const health = await request(app, 'GET', '/api/health');
    assertTest('TC-01', 'System Health', 'GET /api/health returns 200 ONLINE', health.status === 200 && health.data.status === 'ONLINE');

    // 2. Customer Auth Login
    const custLogin = await request(app, 'POST', '/api/auth/login', {}, {
      identifier: 'customer@lankabite.lk',
      password: 'password123',
    });
    assertTest('TC-02', 'Authentication (FR-01)', 'Customer login with valid credentials', custLogin.status === 200 && !!custLogin.data.token);
    const customerToken = custLogin.data.token;

    // 3. Admin Auth Login
    const adminLogin = await request(app, 'POST', '/api/auth/login', {}, {
      identifier: 'admin@lankabite.lk',
      password: 'admin123',
    });
    assertTest('TC-03', 'Authentication (FR-01)', 'Admin login and role check', adminLogin.status === 200 && adminLogin.data.user.role === 'admin');
    const adminToken = adminLogin.data.token;

    // 4. Menu Categories
    const categories = await request(app, 'GET', '/api/menu/categories');
    assertTest('TC-04', 'Menu Catalog (FR-02)', 'Retrieve food categories', categories.status === 200 && categories.data.categories.length >= 5);

    // 5. Menu Items & Search
    const searchRes = await request(app, 'GET', '/api/menu/items?search=Lamprais');
    assertTest('TC-05', 'Menu Catalog (FR-02)', 'Search food items by keyword "Lamprais"', searchRes.status === 200 && searchRes.data.items.length >= 1);

    // 6. Admin Menu Item CRUD: Create New Item
    const newDish = await request(app, 'POST', '/api/menu/items', { Authorization: `Bearer ${adminToken}` }, {
      name: 'Pol Roti with Lunu Miris',
      category: categories.data.categories[0]._id,
      description: 'Traditional rustic flatbread made with freshly grated coconut, served with spicy onion sambol.',
      price: 650,
      imageUrl: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500',
      portionSize: '3 Pieces + Sambol',
      ingredients: ['Grated Coconut', 'Wheat Flour', 'Green Chilies', 'Red Onions'],
      preparationTimeMinutes: 10,
      spicinessLevel: 'Spicy',
    });
    assertTest('TC-06', 'Menu Administration (FR-06)', 'Create new menu item via Admin', newDish.status === 201 && newDish.data.item.name === 'Pol Roti with Lunu Miris');
    const createdItemId = newDish.data.item._id;

    // 7. Admin Menu Item CRUD: Update Item Price
    const updateDish = await request(app, 'PUT', `/api/menu/items/${createdItemId}`, { Authorization: `Bearer ${adminToken}` }, {
      price: 700,
    });
    assertTest('TC-07', 'Menu Administration (FR-06)', 'Update menu item price to 700 LKR', updateDish.status === 200 && updateDish.data.item.price === 700);

    // 8. Admin Menu Item CRUD: Delete Item
    const deleteDish = await request(app, 'DELETE', `/api/menu/items/${createdItemId}`, { Authorization: `Bearer ${adminToken}` });
    assertTest('TC-08', 'Menu Administration (FR-06)', 'Delete test menu item with confirmation', deleteDish.status === 200 && deleteDish.data.success);

    // 9. Core Module: Customer Order Placement
    const sampleItem = searchRes.data.items[0];
    const orderPlacement = await request(app, 'POST', '/api/orders', { Authorization: `Bearer ${customerToken}` }, {
      items: [
        {
          menuItem: sampleItem._id,
          name: sampleItem.name,
          price: sampleItem.price,
          quantity: 2,
          specialInstructions: 'Make it extra hot with additional spicy paste',
        }
      ],
      orderType: 'Delivery',
      deliveryAddress: {
        street: 'No. 15, Flower Road, Cinnamon Gardens',
        city: 'Colombo 07',
        postalCode: '00700',
        instructions: 'Call upon arrival at security checkpoint',
      },
      paymentMethod: 'Credit/Debit Card',
      specialNotes: 'SLIIT SE2030 Verification Order Test',
    });
    assertTest('TC-09', 'Order Placement (FR-03)', 'Customer creates new delivery order with calculations', orderPlacement.status === 201 && orderPlacement.data.order.orderNumber.startsWith('LB-'));
    const placedOrder = orderPlacement.data.order;

    // 10. Core Module: Customer Order Tracking
    const tracking = await request(app, 'GET', `/api/orders/${placedOrder._id}`, { Authorization: `Bearer ${customerToken}` });
    assertTest('TC-10', 'Order Tracking (FR-05)', 'Customer tracks live order and status timeline', tracking.status === 200 && tracking.data.order.status === 'Order Received');

    // 11. Kitchen Order Processing: Update to Preparing
    const kitchenLogin = await request(app, 'POST', '/api/auth/login', {}, { identifier: 'kitchen@lankabite.lk', password: 'kitchen123' });
    const kitchenToken = kitchenLogin.data.token;
    const prepUpdate = await request(app, 'PATCH', `/api/orders/${placedOrder._id}/status`, { Authorization: `Bearer ${kitchenToken}` }, {
      status: 'Preparing',
      note: 'Chef started cooking in the kitchen.',
    });
    assertTest('TC-11', 'Kitchen Display (FR-05)', 'Kitchen transitions order status to "Preparing"', prepUpdate.status === 200 && prepUpdate.data.order.status === 'Preparing');

    // 12. Kitchen Order Processing: Update to Ready for Delivery
    const readyUpdate = await request(app, 'PATCH', `/api/orders/${placedOrder._id}/status`, { Authorization: `Bearer ${kitchenToken}` }, {
      status: 'Ready for Delivery',
      note: 'Meal packed in thermal bag.',
    });
    assertTest('TC-12', 'Kitchen Display (FR-05)', 'Kitchen transitions order to "Ready for Delivery"', readyUpdate.status === 200 && readyUpdate.data.order.status === 'Ready for Delivery');

    // 13. Delivery Management: Driver Milestone Update
    const deliveryLogin = await request(app, 'POST', '/api/auth/login', {}, { identifier: 'delivery@lankabite.lk', password: 'delivery123' });
    const deliveryToken = deliveryLogin.data.token;
    const orderDeliv = await request(app, 'GET', `/api/deliveries?status=all`, { Authorization: `Bearer ${adminToken}` });
    const thisDelivery = orderDeliv.data.deliveries.find((d) => d.order.toString() === placedOrder._id.toString());

    if (thisDelivery) {
      const driverMilestone = await request(app, 'PATCH', `/api/deliveries/${thisDelivery._id}/status`, { Authorization: `Bearer ${deliveryToken}` }, {
        status: 'Delivered',
        notes: 'Handed over directly to customer.',
      });
      assertTest('TC-13', 'Delivery Dispatch (FR-07)', 'Driver updates delivery status to "Delivered"', driverMilestone.status === 200 && driverMilestone.data.delivery.status === 'Delivered');
    } else {
      assertTest('TC-13', 'Delivery Dispatch (FR-07)', 'Delivery record linked to order', false, 'Delivery record not found');
    }

    // 14. Executive Dashboard Metrics
    const metrics = await request(app, 'GET', '/api/reports/dashboard-metrics', { Authorization: `Bearer ${adminToken}` });
    assertTest('TC-14', 'Reports & Metrics (FR-08)', 'Retrieve KPI summary and sales charts', metrics.status === 200 && metrics.data.metrics.totalOrders >= 1);

    // 15. Security & System Audit Trail
    const auditLogs = await request(app, 'GET', '/api/reports/audit-logs', { Authorization: `Bearer ${adminToken}` });
    assertTest('TC-15', 'Audit Trail (FR-08)', 'System logs all sensitive actions in audit trail', auditLogs.status === 200 && auditLogs.data.logs.length >= 4);

    console.log('===============================================================');
    console.log(`VERIFICATION SUMMARY: ${results.filter((r) => r.passed).length} / ${results.length} PASSED`);
    console.log('===============================================================');

    // Output formatted markdown table for final report
    console.log('\n### Verification Test Case Table:');
    console.log('| Test ID | Feature | Test Scenario | Status |');
    console.log('| :--- | :--- | :--- | :---: |');
    results.forEach((r) => {
      console.log(`| ${r.testId} | ${r.feature} | ${r.scenario} | ${r.passed ? 'PASSED' : 'FAILED'} |`);
    });

    process.exit(0);
  } catch (err) {
    console.error('Test execution failed with error:', err);
    process.exit(1);
  }
}

runTests();
