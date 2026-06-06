const express = require('express');
const {
  createSale,
  getSales,
  getMySales,
  getSale,
  voidSale,
  refundSale,
  holdSale,
  getHeldSales,
  deleteHeldSale,
} = require('../controllers/saleController');
const protect = require('../middleware/authMiddleware');
const adminOnly = require('../middleware/adminMiddleware');
const managerOrAdmin = require('../middleware/managerMiddleware');

const router = express.Router();

router.post('/', protect, createSale);
router.post('/hold', protect, holdSale);
router.get('/held', protect, getHeldSales);
router.delete('/held/:id', protect, deleteHeldSale);
router.get('/my-sales', protect, getMySales);
router.get('/', protect, managerOrAdmin, getSales);
router.get('/:id', protect, getSale);
router.put('/:id/void', protect, adminOnly, voidSale);
router.put('/:id/refund', protect, adminOnly, refundSale);

module.exports = router;
