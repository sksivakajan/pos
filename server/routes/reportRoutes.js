const express = require('express');
const {
  getDashboard,
  getSalesReport,
  getProductReport,
  getStockReport,
  getCashierReport,
  getShiftReport,
  sendDailySummaryReport,
  getWhatsAppSandboxStatus,
  getSettings,
  updateSettings,
} = require('../controllers/reportController');
const protect = require('../middleware/authMiddleware');
const adminOnly = require('../middleware/adminMiddleware');
const managerOrAdmin = require('../middleware/managerMiddleware');

const router = express.Router();

router.get('/dashboard', protect, managerOrAdmin, getDashboard);
router.get('/sales', protect, managerOrAdmin, getSalesReport);
router.get('/products', protect, managerOrAdmin, getProductReport);
router.get('/stock', protect, managerOrAdmin, getStockReport);
router.get('/cashiers', protect, managerOrAdmin, getCashierReport);
router.get('/shift/:id', protect, managerOrAdmin, getShiftReport);
router.get('/daily-summary', protect, adminOnly, sendDailySummaryReport);
router.get('/whatsapp-sandbox', protect, adminOnly, getWhatsAppSandboxStatus);
router.get('/settings', protect, getSettings);
router.put('/settings', protect, adminOnly, updateSettings);

module.exports = router;
