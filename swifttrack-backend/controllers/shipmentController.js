const Shipment = require('../models/Shipment');
const Order = require('../models/Order');

const generateTrackingId = () => {
  const year = new Date().getFullYear();
  const random = Math.floor(10000 + Math.random() * 90000);
  return `SWT-${year}-${random}`;
};

exports.createShipment = async (req, res) => {
  try {
    const { sender, receiver, package: pkg } = req.body;

    const shipping_cost = pkg.weight * 50;

    const tracking_id = generateTrackingId();

    const shipment = await Shipment.create({
      tracking_id,
      sender,
      receiver,
      package: pkg,
      shipping_cost,
      statusHistory: [
        {
          status: 'Order Placed',
          location: sender.address,
          updatedBy: req.user.userId,
          remark: 'Shipment booked successfully'
        }
      ]
    });

    const order = await Order.create({
      order_id: `ORD-${Date.now()}`,
      customer: req.user.userId,
      shipments: [shipment._id],
      total_cost: shipping_cost,
      payment_status: 'Pending'
    });

    res.status(201).json({
      message: 'Shipment created successfully',
      tracking_id: shipment.tracking_id,
      order_id: order.order_id,
      shipping_cost
    });

  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.trackShipment = async (req, res) => {
  try {
    const { tracking_id } = req.params;

    const shipment = await Shipment.findOne({ tracking_id })
      .populate('assignedAgent', 'name phone')
      .populate('currentHub', 'name city');

    if (!shipment) {
      return res.status(404).json({ message: 'Shipment not found. Check your tracking ID.' });
    }

    res.status(200).json({
      _id: shipment._id,
      tracking_id: shipment.tracking_id,
      current_status: shipment.current_status,
      sender: shipment.sender,
      receiver: shipment.receiver,
      package: shipment.package,
      shipping_cost: shipment.shipping_cost,
      assignedAgent: shipment.assignedAgent,
      currentHub: shipment.currentHub,
      statusHistory: shipment.statusHistory
    });

  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.updateStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, location, remark } = req.body;

    const shipment = await Shipment.findById(id);
    if (!shipment) {
      return res.status(404).json({ message: 'Shipment not found.' });
    }

    shipment.statusHistory.push({
      status,
      location,
      updatedBy: req.user.userId,
      remark
    });

    shipment.current_status = status;

    await shipment.save();

    res.status(200).json({
      message: 'Status updated successfully',
      current_status: shipment.current_status,
      statusHistory: shipment.statusHistory
    });

  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// ─── GET AGENT'S ASSIGNED SHIPMENTS ─────────────────────────
exports.getMyShipments = async (req, res) => {
  try {
    const shipments = await Shipment.find({ assignedAgent: req.user.userId })
      .populate('currentHub', 'name city')
      .sort({ createdAt: -1 });

    res.status(200).json({ shipments });

  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};