const express = require('express');
const router = express.Router();
const { getAdminStats, getAllUsersAdmin, deleteUserAdmin } = require('../controllers/adminController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

router.get('/stats', protect, adminOnly, getAdminStats);
router.get('/users', protect, adminOnly, getAllUsersAdmin);
router.delete('/users/:id', protect, adminOnly, deleteUserAdmin);

module.exports = router;
