const DataStore = require('../utils/dataStore');

// @desc Get deliveries list
// @route GET /api/deliveries
const getDeliveries = async (req, res, next) => {
  try {
    const { status, myOnly } = req.query;
    let query = {};

    if (myOnly === 'true') {
      query.assignedDriver = req.user._id;
    } else if (req.user.role === 'delivery') {
      // Delivery drivers can view orders assigned to them, as well as unassigned orders ready for pickup/claim
      query.$or = [
        { assignedDriver: req.user._id },
        { assignedDriver: null },
      ];
    }
    if (status && status !== 'all') {
      if (query.$or) {
        query = {
          $and: [
            { $or: query.$or },
            { status },
          ],
        };
      } else {
        query.status = status;
      }
    }

    const rawDeliveries = await DataStore.deliveries.find(query);

    // Enrich delivery items with order details while keeping doc.order ID untouched
    const deliveries = await Promise.all(
      rawDeliveries.map(async (d) => {
        const doc = d.toObject ? d.toObject() : { ...d };
        try {
          const ord = await DataStore.orders.findById(doc.order);
          if (ord) {
            doc.orderStatus = ord.status;
            doc.orderType = ord.orderType;
            doc.paymentMethod = ord.paymentMethod;
            doc.totalAmount = ord.pricing?.totalAmount || 0;
            doc.itemsCount = ord.items?.length || 0;
          }
        } catch (e) {
          // Ignore lookup failures
        }
        return doc;
      })
    );

    res.json({ success: true, count: deliveries.length, deliveries });
  } catch (error) {
    next(error);
  }
};

// @desc Assign driver to delivery (Admin / Delivery self-claim)
// @route POST /api/deliveries/:id/assign
const assignDriver = async (req, res, next) => {
  try {
    let { driverId } = req.body;
    if (req.user.role === 'delivery' && !driverId) {
      driverId = req.user._id;
    }
    if (!driverId) {
      return res.status(400).json({ success: false, message: 'Driver ID is required.' });
    }

    const driver = await DataStore.users.findById(driverId);
    if (!driver || driver.role !== 'delivery') {
      return res.status(400).json({ success: false, message: 'Invalid delivery personnel.' });
    }

    const delivery = await DataStore.deliveries.findById(req.params.id);
    if (!delivery) {
      return res.status(404).json({ success: false, message: 'Delivery record not found.' });
    }

    const updated = await DataStore.deliveries.findByIdAndUpdate(delivery._id, {
      assignedDriver: driver._id,
      driverName: driver.name,
      driverPhone: driver.phone,
      status: 'Assigned',
      assignedAt: new Date(),
    });

    // Also link delivery to order and record status history
    const order = await DataStore.orders.findById(delivery.order);
    if (order) {
      const history = order.statusHistory || [];
      history.push({
        status: order.status,
        changedAt: new Date(),
        changedBy: `${driver.name} (Driver)`,
        note: `Driver ${driver.name} assigned / accepted delivery task.`,
      });
      await DataStore.orders.findByIdAndUpdate(order._id, {
        assignedDelivery: delivery._id,
        statusHistory: history,
      });
    }

    await DataStore.auditLogs.create({
      action: 'DELIVERY_ASSIGNED',
      entityType: 'Delivery',
      entityId: delivery.orderNumber,
      performedBy: req.user._id,
      performedByName: req.user.name,
      performedByRole: req.user.role,
      details: `Assigned delivery for order ${delivery.orderNumber} to driver ${driver.name}.`,
    });

    res.json({
      success: true,
      message: `Delivery assigned to ${driver.name}.`,
      delivery: updated,
    });
  } catch (error) {
    next(error);
  }
};

// @desc Update delivery milestone status (Delivery driver / Admin)
// @route PATCH /api/deliveries/:id/status
const updateDeliveryStatus = async (req, res, next) => {
  try {
    const { status, notes } = req.body;
    const valid = ['Assigned', 'Picked Up', 'On The Way', 'Delivered', 'Delivery Failed'];

    if (!status || !valid.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid delivery status. Must be one of: ${valid.join(', ')}`,
      });
    }

    const delivery = await DataStore.deliveries.findById(req.params.id);
    if (!delivery) {
      return res.status(404).json({ success: false, message: 'Delivery record not found.' });
    }

    const update = { status };
    if (notes) update.deliveryNotes = notes;
    if (status === 'Picked Up') update.pickedUpAt = new Date();
    if (status === 'Delivered') update.deliveredAt = new Date();

    const updatedDelivery = await DataStore.deliveries.findByIdAndUpdate(delivery._id, update);

    // Sync corresponding order status
    const order = await DataStore.orders.findById(delivery.order);
    if (order) {
      let matchingOrderStatus = order.status;
      if (status === 'On The Way' || status === 'Picked Up') {
        matchingOrderStatus = 'Out for Delivery';
      } else if (status === 'Delivered') {
        matchingOrderStatus = 'Delivered';
      }

      if (matchingOrderStatus !== order.status) {
        const history = order.statusHistory || [];
        history.push({
          status: matchingOrderStatus,
          changedAt: new Date(),
          changedBy: `${req.user.name} (Driver)`,
          note: notes || `Driver milestone: ${status}`,
        });

        const orderUpdate = { status: matchingOrderStatus, statusHistory: history };
        if (matchingOrderStatus === 'Delivered' && order.paymentMethod === 'Cash on Delivery') {
          orderUpdate.paymentStatus = 'Successful';
          const payment = await DataStore.payments.findById(order._id);
          if (payment) {
            await DataStore.payments.findByIdAndUpdate(payment._id, { status: 'Successful' });
          }
        }
        await DataStore.orders.findByIdAndUpdate(order._id, orderUpdate);
      }
    }

    await DataStore.auditLogs.create({
      action: 'DELIVERY_STATUS_UPDATED',
      entityType: 'Delivery',
      entityId: delivery.orderNumber,
      performedBy: req.user._id,
      performedByName: req.user.name,
      performedByRole: req.user.role,
      details: `Delivery status for ${delivery.orderNumber} updated to "${status}". Note: ${notes || 'None'}`,
    });

    res.json({
      success: true,
      message: `Delivery milestone updated to ${status}.`,
      delivery: updatedDelivery,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDeliveries,
  assignDriver,
  updateDeliveryStatus,
};
