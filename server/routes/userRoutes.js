const express = require('express');
const { getUsers, createUser, updateUser, toggleUser, deleteUser } = require('../controllers/userController');
const protect = require('../middleware/authMiddleware');
const adminOnly = require('../middleware/adminMiddleware');

const router = express.Router();

router.use(protect, adminOnly);
router.get('/', getUsers);
router.post('/', createUser);
router.put('/:id', updateUser);
router.put('/:id/toggle', toggleUser);
router.delete('/:id', deleteUser);

module.exports = router;
