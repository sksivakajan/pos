const express = require('express');
const multer = require('multer');
const {
  getProducts,
  getProductByBarcode,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  getLowStockProducts,
  getExpiringProducts,
} = require('../controllers/productController');
const protect = require('../middleware/authMiddleware');
const adminOnly = require('../middleware/adminMiddleware');
const managerOrAdmin = require('../middleware/managerMiddleware');

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

router.get('/low-stock', protect, managerOrAdmin, getLowStockProducts);
router.get('/expiring', protect, managerOrAdmin, getExpiringProducts);
router.get('/barcode/:barcode', protect, getProductByBarcode);
router.get('/', protect, getProducts);
router.get('/:id', protect, getProduct);
router.post('/', protect, managerOrAdmin, upload.array('images', 5), createProduct);
router.put('/:id', protect, managerOrAdmin, upload.array('images', 5), updateProduct);
router.delete('/:id', protect, adminOnly, deleteProduct);

module.exports = router;
