const express = require('express');
const {
  initiatePayment,
  getGatewayStatus,
  startCheckout,
  payhereNotify,
  verifyPayment,
  confirmSandboxPayment,
} = require('../controllers/paymentController');
const protect = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/initiate', protect, initiatePayment);
router.get('/gateway-status', protect, getGatewayStatus);
router.post('/checkout/:orderId', protect, startCheckout);
router.post('/notify', payhereNotify);
router.get('/verify/:orderId', protect, verifyPayment);
router.post('/confirm/:orderId', protect, confirmSandboxPayment);

module.exports = router;
