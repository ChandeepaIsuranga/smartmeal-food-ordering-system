const DataStore = require('../utils/dataStore');

// Helper to generate professional order numbers: LB-YYYYMMDD-XXXX
const generateOrderNumber = () => {
  const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const randomSuffix = Math.floor(1000 + Math.random() * 9000);
  return `LB-${dateStr}-${randomSuffix}`;
};

// @desc Create a new order (Customer checkout)
// @route POST /api/orders
const createOrder = async (req, res, next) => {
  try {
    const {
      items,
      orderType,
      deliveryAddress,
      paymentMethod,
      specialNotes,
    } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Your cart is empty. Please add food items before checking out.',
      });
    }

    if (!paymentMethod) {
      return res.status(400).json({
        success: false,
        message: 'Please choose a valid payment method.',
      });
    }

    const type = orderType === 'Pickup' ? 'Pickup' : 'Delivery';

    if (type === 'Delivery' && (!deliveryAddress || !deliveryAddress.street || !deliveryAddress.city)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid delivery address with street and city.',
      });
    }

    // Verify and calculate item prices from database to ensure price integrity
    let calculatedSubtotal = 0;
    const verifiedOrderItems = [];

    for (const cartItem of items) {
      const dbItem = await DataStore.menuItems.findById(cartItem.menuItem || cartItem._id);
      if (!dbItem) {
        return res.status(400).json({
          success: false,
          message: `Food item "${cartItem.name || 'Unknown'}" is no longer available in the menu.`,
        });
      }
      if (!dbItem.isAvailable) {
        return res.status(400).json({
          success: false,
          message: `We apologize, "${dbItem.name}" is currently out of stock.`,
        });
      }

      const qty = Math.max(1, Number(cartItem.quantity) || 1);
      const lineTotal = dbItem.price * qty;
      calculatedSubtotal += lineTotal;

      verifiedOrderItems.push({
        menuItem: dbItem._id,
        name: dbItem.name,
        price: dbItem.price,
        quantity: qty,
        itemTotal: lineTotal,
        specialInstructions: cartItem.specialInstructions || '',
      });
    }

    const deliveryFee = type === 'Delivery' ? (Number(process.env.DELIVERY_FEE) || 350) : 0;
    const taxRate = Number(process.env.TAX_RATE) || 0.02; // 2% local service charge / tax
    const calculatedTax = Math.round(calculatedSubtotal * taxRate);
    const totalAmount = calculatedSubtotal + deliveryFee + calculatedTax;

    const orderNumber = generateOrderNumber();
    const paymentStatus = paymentMethod === 'Cash on Delivery' ? 'Pending' : 'Successful';

    const newOrder = await DataStore.orders.create({
      orderNumber,
      customer: req.user._id,
      customerDetails: {
        name: req.user.name,
        email: req.user.email,
        phone: req.user.phone,
      },
      orderType: type,
      deliveryAddress: type === 'Delivery' ? deliveryAddress : { street: 'Counter Collection', city: 'Colombo Flagship' },
      items: verifiedOrderItems,
      pricing: {
        subtotal: calculatedSubtotal,
        deliveryFee,
        tax: calculatedTax,
        totalAmount,
      },
      status: 'Order Received',
      paymentMethod,
      paymentStatus,
      specialNotes: specialNotes || '',
      estimatedPrepTimeMinutes: 25,
      statusHistory: [
        {
          status: 'Order Received',
          changedAt: new Date(),
          changedBy: req.user.name,
          note: `Order successfully placed via SmartMeal Portal (${paymentMethod}).`,
        }
      ],
      refundStatus: 'Not Applicable',
      refundAmount: 0,
    });

    // Create payment transaction record
    const paymentRef = `TXN-${paymentMethod.replace(/[^A-Za-z]/g, '').slice(0, 4).toUpperCase()}-${Math.floor(100000 + Math.random() * 900000)}`;
    await DataStore.payments.create({
      order: newOrder._id,
      orderNumber,
      transactionReference: paymentRef,
      amount: totalAmount,
      paymentMethod,
      status: paymentStatus,
      paymentDate: new Date(),
    });

    // If delivery order, create dispatch queue record
    if (type === 'Delivery') {
      const newDelivery = await DataStore.deliveries.create({
        order: newOrder._id,
        orderNumber,
        assignedDriver: null,
        driverName: 'Unassigned',
        driverPhone: '',
        customerName: req.user.name,
        customerPhone: req.user.phone,
        deliveryAddress: deliveryAddress,
        status: 'Unassigned',
        estimatedDeliveryMinutes: 30,
        deliveryNotes: specialNotes || '',
      });

      await DataStore.orders.findByIdAndUpdate(newOrder._id, { assignedDelivery: newDelivery._id });
    }

    // Record system audit log
    await DataStore.auditLogs.create({
      action: 'ORDER_PLACED',
      entityType: 'Order',
      entityId: orderNumber,
      performedBy: req.user._id,
      performedByName: req.user.name,
      performedByRole: req.user.role,
      details: `New order ${orderNumber} placed for LKR ${totalAmount.toFixed(2)} (${paymentMethod}).`,
    });

    res.status(201).json({
      success: true,
      message: 'Your order has been received and sent to the kitchen!',
      order: newOrder,
    });
  } catch (error) {
    next(error);
  }
};

// @desc Get customer's own orders (Order History)
// @route GET /api/orders/my-orders
const getMyOrders = async (req, res, next) => {
  try {
    const orders = await DataStore.orders.find({ customer: req.user._id });
    res.json({ success: true, count: orders.length, orders });
  } catch (error) {
    next(error);
  }
};

// @desc Get single order by ID or orderNumber (Order Tracking)
// @route GET /api/orders/:id
const getOrderById = async (req, res, next) => {
  try {
    const order = await DataStore.orders.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found.' });
    }

    // Non-staff can only view their own order
    if (req.user.role === 'customer' && order.customer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Unauthorized to view this order.' });
    }

    // Attach delivery information if available
    let deliveryInfo = null;
    if (order.orderType === 'Delivery') {
      deliveryInfo = await DataStore.deliveries.findById(order._id);
      if (!deliveryInfo && order.assignedDelivery) {
        deliveryInfo = await DataStore.deliveries.findById(order.assignedDelivery);
      }
    }

    res.json({ success: true, order, delivery: deliveryInfo });
  } catch (error) {
    next(error);
  }
};

// @desc Get all orders (Staff / Admin / Kitchen / Delivery)
// @route GET /api/orders
const getAllOrders = async (req, res, next) => {
  try {
    const { status, type, search } = req.query;
    let orders = await DataStore.orders.find();

    if (status && status !== 'all') {
      orders = orders.filter((o) => o.status.toLowerCase() === status.toLowerCase());
    }
    if (type && type !== 'all') {
      orders = orders.filter((o) => o.orderType.toLowerCase() === type.toLowerCase());
    }
    if (search && search.trim()) {
      const q = search.trim().toLowerCase();
      orders = orders.filter(
        (o) =>
          o.orderNumber.toLowerCase().includes(q) ||
          o.customerDetails?.name?.toLowerCase().includes(q) ||
          o.customerDetails?.phone?.includes(q)
      );
    }

    res.json({ success: true, count: orders.length, orders });
  } catch (error) {
    next(error);
  }
};

// @desc Update order status (Kitchen / Admin / Delivery)
// @route PATCH /api/orders/:id/status
const updateOrderStatus = async (req, res, next) => {
  try {
    const { status, note } = req.body;
    const validStatuses = [
      'Order Received',
      'Preparing',
      'Ready for Pickup',
      'Ready for Delivery',
      'Out for Delivery',
      'Delivered',
      'Cancelled',
    ];

    if (!status || !validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Must be one of: ${validStatuses.join(', ')}`,
      });
    }

    const order = await DataStore.orders.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found.' });
    }

    // Status history entry
    const history = order.statusHistory || [];
    history.push({
      status,
      changedAt: new Date(),
      changedBy: `${req.user.name} (${req.user.role})`,
      note: note || `Status updated to ${status}.`,
    });

    const updateData = { status, statusHistory: history };

    // If completed and cash on delivery, mark payment successful
    if (status === 'Delivered' && order.paymentMethod === 'Cash on Delivery') {
      updateData.paymentStatus = 'Successful';
      const payment = await DataStore.payments.findById(order._id);
      if (payment) {
        await DataStore.payments.findByIdAndUpdate(payment._id, { status: 'Successful' });
      }
    }

    const updated = await DataStore.orders.findByIdAndUpdate(order._id, updateData);

    // Sync delivery record if applicable
    if (order.orderType === 'Delivery') {
      let delivery = await DataStore.deliveries.findById(order._id);
      if (!delivery && order.assignedDelivery) {
        delivery = await DataStore.deliveries.findById(order.assignedDelivery);
      }

      if (!delivery) {
        // Ensure a delivery task is created if it was missing
        delivery = await DataStore.deliveries.create({
          order: order._id,
          orderNumber: order.orderNumber,
          assignedDriver: null,
          driverName: 'Unassigned',
          driverPhone: '',
          customerName: order.customerDetails?.name || 'Customer',
          customerPhone: order.customerDetails?.phone || '',
          deliveryAddress: order.deliveryAddress || {},
          status: 'Unassigned',
          estimatedDeliveryMinutes: 30,
          deliveryNotes: order.specialNotes || 'Dispatched by kitchen, ready for driver pickup.',
        });
        await DataStore.orders.findByIdAndUpdate(order._id, { assignedDelivery: delivery._id });
      }

      if (delivery) {
        if (status === 'Ready for Delivery') {
          const kitchenNote = note || 'Dispatched by kitchen, ready for driver pickup.';
          await DataStore.deliveries.findByIdAndUpdate(delivery._id, {
            status: !delivery.assignedDriver ? 'Unassigned' : delivery.status,
            deliveryNotes: delivery.deliveryNotes
              ? `${delivery.deliveryNotes} | ${kitchenNote}`
              : kitchenNote,
          });
        } else if (status === 'Out for Delivery') {
          await DataStore.deliveries.findByIdAndUpdate(delivery._id, { status: 'On The Way', pickedUpAt: new Date() });
        } else if (status === 'Delivered') {
          await DataStore.deliveries.findByIdAndUpdate(delivery._id, { status: 'Delivered', deliveredAt: new Date() });
        }
      }
    }

    // Audit log
    await DataStore.auditLogs.create({
      action: 'ORDER_STATUS_CHANGED',
      entityType: 'Order',
      entityId: order.orderNumber,
      performedBy: req.user._id,
      performedByName: req.user.name,
      performedByRole: req.user.role,
      details: `Updated order ${order.orderNumber} status from "${order.status}" to "${status}".`,
    });

    res.json({
      success: true,
      message: `Order status changed to ${status}.`,
      order: updated,
    });
  } catch (error) {
    next(error);
  }
};

// @desc Cancel an order (Customer can cancel before preparation; Staff/Admin can cancel if stock unavailable)
// @route POST /api/orders/:id/cancel
const cancelOrder = async (req, res, next) => {
  try {
    const { reason } = req.body;
    const order = await DataStore.orders.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found.' });
    }

    // Role verification
    const isCustomer = req.user.role === 'customer';
    if (isCustomer && order.customer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Unauthorized to cancel this order.' });
    }

    // Business rule: Customers can only cancel when status is 'Order Received'
    if (isCustomer && order.status !== 'Order Received') {
      return res.status(400).json({
        success: false,
        message: 'Order cancellation is only permitted before the kitchen starts preparation. Please contact customer support.',
      });
    }

    if (order.status === 'Delivered' || order.status === 'Cancelled') {
      return res.status(400).json({
        success: false,
        message: `Cannot cancel an order that is already ${order.status.toLowerCase()}.`,
      });
    }

    const cancelReason = reason || (isCustomer ? 'Cancelled by customer' : 'Item unavailable / Operational cancellation');

    // Refund logic for prepaid orders
    const isPrepaid = order.paymentStatus === 'Successful';
    const refundStatus = isPrepaid ? 'Pending' : 'Not Applicable';
    const refundAmount = isPrepaid ? order.pricing.totalAmount : 0;

    const history = order.statusHistory || [];
    history.push({
      status: 'Cancelled',
      changedAt: new Date(),
      changedBy: `${req.user.name} (${req.user.role})`,
      note: `Cancelled. Reason: ${cancelReason}. Refund: ${refundStatus} (LKR ${refundAmount.toFixed(2)}).`,
    });

    const updated = await DataStore.orders.findByIdAndUpdate(order._id, {
      status: 'Cancelled',
      cancellationReason: cancelReason,
      cancelledAt: new Date(),
      refundStatus,
      refundAmount,
      statusHistory: history,
    });

    // Update payment record if refund initiated
    if (isPrepaid) {
      const payment = await DataStore.payments.findById(order._id);
      if (payment) {
        await DataStore.payments.findByIdAndUpdate(payment._id, {
          status: 'Refunded',
          refundDetails: {
            refundTransactionId: `REF-${Math.floor(100000 + Math.random() * 900000)}`,
            amount: refundAmount,
            reason: cancelReason,
            processedAt: new Date(),
            processedBy: req.user.name,
            status: 'Completed',
          }
        });
      }
    }

    // Cancel delivery if assigned
    if (order.orderType === 'Delivery') {
      let delivery = await DataStore.deliveries.findById(order._id);
      if (!delivery && order.assignedDelivery) {
        delivery = await DataStore.deliveries.findById(order.assignedDelivery);
      }
      if (delivery) {
        await DataStore.deliveries.findByIdAndUpdate(delivery._id, {
          status: 'Delivery Failed',
          deliveryNotes: `Order cancelled (${cancelReason}).`,
        });
      }
    }

    // Audit log
    await DataStore.auditLogs.create({
      action: 'ORDER_CANCELLED',
      entityType: 'Order',
      entityId: order.orderNumber,
      performedBy: req.user._id,
      performedByName: req.user.name,
      performedByRole: req.user.role,
      details: `Order ${order.orderNumber} cancelled by ${req.user.name}. Reason: "${cancelReason}". Refund: ${refundStatus}.`,
    });

    res.json({
      success: true,
      message: `Order ${order.orderNumber} has been cancelled successfully.`,
      order: updated,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createOrder,
  getMyOrders,
  getOrderById,
  getAllOrders,
  updateOrderStatus,
  cancelOrder,
};
