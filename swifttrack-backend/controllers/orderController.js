const Order = require('../models/Order');

exports.getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ customer: req.user.userId })
      .populate({
        path: 'shipments',
        select: 'tracking_id current_status sender receiver package shipping_cost statusHistory'
      });

    if (orders.length === 0) {
      return res.status(404).json({ message: 'No orders found.' });
    }

    res.status(200).json({ orders });

  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.updatePaymentStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { payment_status } = req.body;

    const order = await Order.findById(id);

    if (!order) {
      return res.status(404).json({ message: 'Order not found.' });
    }

    if (order.customer.toString() !== req.user.userId) {
      return res.status(403).json({ message: 'Access denied. This is not your order.' });
    }

    order.payment_status = payment_status;
    await order.save();

    res.status(200).json({
      message: 'Payment status updated successfully',
      order_id: order.order_id,
      payment_status: order.payment_status
    });

  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};