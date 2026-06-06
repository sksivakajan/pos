const express = require('express');
const {
  getPurchaseOrders,
  createPurchaseOrder,
  receivePurchaseOrder,
} = require('../controllers/stockController');
const protect = require('../middleware/authMiddleware');
const managerOrAdmin = require('../middleware/managerMiddleware');

const router = express.Router();

router.get('/', protect, managerOrAdmin, getPurchaseOrders);
router.post('/', protect, managerOrAdmin, createPurchaseOrder);
router.put('/:id/receive', protect, managerOrAdmin, receivePurchaseOrder);

module.exports = router;
