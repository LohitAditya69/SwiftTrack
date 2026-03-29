const express = require('express');
const router = express.Router();
const { getMyOrders, updatePaymentStatus } = require('../controllers/orderController');
const { auth, authorizeRoles } = require('../middleware/auth');

router.get('/my', auth, authorizeRoles('customer'), getMyOrders);

router.patch('/:id/payment', auth, authorizeRoles('customer'), updatePaymentStatus);

module.exports = router;