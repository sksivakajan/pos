const express = require('express');
const {
  getCustomers,
  getCustomer,
  createCustomer,
  updateCustomer,
  updateLoyaltyPoints,
  addStoreCredit,
  deleteCustomer,
} = require('../controllers/customerController');
const protect = require('../middleware/authMiddleware');
const adminOnly = require('../middleware/adminMiddleware');

const router = express.Router();

router.get('/', protect, getCustomers);
router.get('/:id', protect, getCustomer);
router.post('/', protect, createCustomer);
router.put('/:id', protect, updateCustomer);
router.delete('/:id', protect, adminOnly, deleteCustomer);
router.post('/:id/loyalty', protect, updateLoyaltyPoints);
router.post('/:id/store-credit', protect, adminOnly, addStoreCredit);

module.exports = router;
