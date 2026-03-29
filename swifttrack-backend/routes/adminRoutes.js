const express = require('express');
const router = express.Router();
const { createHub, assignAgent } = require('../controllers/adminController');
const { auth, authorizeRoles } = require('../middleware/auth');

router.post('/hubs', auth, authorizeRoles('admin'), createHub);

router.put('/shipments/:id/assign', auth, authorizeRoles('admin'), assignAgent);

module.exports = router;