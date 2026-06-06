const express = require('express');
const {
  getMovements,
  receiveStock,
  adjustStock,
  getPurchaseOrders,
  createPurchaseOrder,
  receivePurchaseOrder,
} = require('../controllers/stockController');
const protect = require('../middleware/authMiddleware');
const adminOnly = require('../middleware/adminMiddleware');
const managerOrAdmin = require('../middleware/managerMiddleware');

const router = express.Router();

router.get('/movements', protect, managerOrAdmin, getMovements);
router.post('/receive', protect, managerOrAdmin, receiveStock);
router.post('/adjust', protect, adminOnly, adjustStock);

module.exports = router;
