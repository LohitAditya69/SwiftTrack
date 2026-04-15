const express = require('express');
const router = express.Router();
const { createShipment, trackShipment, updateStatus, getMyShipments } = require('../controllers/shipmentController');
const { auth, authorizeRoles } = require('../middleware/auth');

// POST /api/shipments — create a shipment (customers only)
router.post('/', auth, authorizeRoles('customer'), createShipment);

// GET /api/shipments/my — get agent's assigned shipments
router.get('/my', auth, authorizeRoles('agent'), getMyShipments);

// GET /api/shipments/track/:tracking_id — track a shipment (public)
router.get('/track/:tracking_id', trackShipment);

// PUT /api/shipments/:id/status — update status (agents only)
router.put('/:id/status', auth, authorizeRoles('agent'), updateStatus);

module.exports = router;