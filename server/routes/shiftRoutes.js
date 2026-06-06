const express = require('express');
const {
  openShift,
  getCurrentShift,
  closeShift,
  cashIn,
  cashOut,
  getShifts,
  getShift,
} = require('../controllers/shiftController');
const protect = require('../middleware/authMiddleware');
const managerOrAdmin = require('../middleware/managerMiddleware');

const router = express.Router();

router.post('/open', protect, openShift);
router.get('/current', protect, getCurrentShift);
router.put('/close', protect, closeShift);
router.post('/cash-in', protect, cashIn);
router.post('/cash-out', protect, cashOut);
router.get('/', protect, managerOrAdmin, getShifts);
router.get('/:id', protect, managerOrAdmin, getShift);

module.exports = router;
