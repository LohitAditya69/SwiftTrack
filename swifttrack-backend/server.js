require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');

const app = express();

// Middleware
app.use(express.json());

// Import models
require('./models/User');
require('./models/Shipment');
require('./models/LogisticCenter');
require('./models/Order');

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('✅ Connected to MongoDB successfully');
  })
  .catch((error) => {
    console.log('❌ MongoDB connection failed:', error);
  });

// Test route
app.get('/', (req, res) => {
  res.json({ message: 'SwiftTrack API is running' });
});

// Start server
const PORT = process.env.PORT || 8000;
app.listen(PORT, () => {
  console.log(`🚀 Server is running on port ${PORT}`);
});