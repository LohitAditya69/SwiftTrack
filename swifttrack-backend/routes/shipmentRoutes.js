const express = require('express');
const router = express.Router();
const { createShipment, trackShipment, updateStatus } = require('../controllers/shipmentController');
const { auth, authorizeRoles } = require('../middleware/auth');

router.post('/', auth, authorizeRoles('customer'), createShipment);

router.get('/track/:tracking_id', trackShipment);

router.put('/:id/status', auth, authorizeRoles('agent'), updateStatus);

module.exports = router;