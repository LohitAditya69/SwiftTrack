const mongoose = require('mongoose');

const logisticCenterSchema = new mongoose.Schema({
  hub_code: { 
    type: String, 
    required: true, 
    unique: true 
  },
  name: { 
    type: String, 
    required: true 
  },
  city: { 
    type: String, 
    required: true 
  },
  address: { 
    type: String, 
    required: true 
  },
  capacity: { 
    type: Number, 
    required: true 
  },
  currentLoad: { 
    type: Number, 
    default: 0 
  },
  contactPhone: { 
    type: String, 
    required: true 
  }
}, { timestamps: true });

module.exports = mongoose.model('LogisticCenter', logisticCenterSchema);