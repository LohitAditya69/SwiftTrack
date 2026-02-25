const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { 
    type: String, 
    required: true 
  },
  email: { 
    type: String, 
    required: true, 
    unique: true 
  },
  password: { 
    type: String, 
    required: true 
  },
  phone: { 
    type: String, 
    required: true 
  },
  role: { 
    type: String, 
    enum: ['customer', 'agent', 'admin'], 
    default: 'customer' 
  },
  address: { 
    type: String 
  },
  agentDetails: {
    assignedZone: { type: String },
    currentDelivery: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: 'Shipment',
      default: null
    },
    rating: { 
      type: Number, 
      default: 0 
    },
    totalRatings: { 
      type: Number, 
      default: 0 
    }
  }
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);