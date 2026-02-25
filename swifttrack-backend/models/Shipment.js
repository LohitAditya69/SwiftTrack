const mongoose = require('mongoose');

const statusHistorySchema = new mongoose.Schema({
  status: { 
    type: String, 
    enum: ['Order Placed', 'Picked Up', 'In Transit', 'Out for Delivery', 'Delivered', 'Failed'],
    required: true 
  },
  location: { 
    type: String, 
    required: true 
  },
  updatedBy: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User'
  },
  timestamp: { 
    type: Date, 
    default: Date.now 
  },
  remark: { 
    type: String 
  }
});

const shipmentSchema = new mongoose.Schema({
  tracking_id: { 
    type: String, 
    required: true, 
    unique: true 
  },
  sender: {
    name: { type: String, required: true },
    phone: { type: String, required: true },
    address: { type: String, required: true }
  },
  receiver: {
    name: { type: String, required: true },
    phone: { type: String, required: true },
    address: { type: String, required: true }
  },
  package: {
    weight: { type: Number, required: true },
    dimensions: { type: String },
    description: { type: String }
  },
  current_status: { 
    type: String, 
    enum: ['Order Placed', 'Picked Up', 'In Transit', 'Out for Delivery', 'Delivered', 'Failed'],
    default: 'Order Placed' 
  },
  shipping_cost: { 
    type: Number, 
    required: true 
  },
  statusHistory: [statusHistorySchema],
  assignedAgent: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User',
    default: null
  },
  currentHub: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'LogisticCenter',
    default: null
  },
  order_id: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Order',
    default: null
  }
}, { timestamps: true });

module.exports = mongoose.model('Shipment', shipmentSchema);