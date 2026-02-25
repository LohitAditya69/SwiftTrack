const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  order_id: { 
    type: String, 
    required: true, 
    unique: true 
  },
  customer: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User',
    required: true
  },
  shipments: [{ 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Shipment'
  }],
  total_cost: { 
    type: Number, 
    required: true 
  },
  payment_status: { 
    type: String, 
    enum: ['Pending', 'Paid', 'Refunded'],
    default: 'Pending' 
  }
}, { timestamps: true });

module.exports = mongoose.model('Order', orderSchema);