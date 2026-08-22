const express = require('express');
const router = express.Router();
const {
  getUsers,
  getUserById,
  updateUserProfile,
  updateUserSkills,
  getMatches
} = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');

router.get('/', getUsers);
router.get('/matches', protect, getMatches);
router.put('/profile', protect, updateUserProfile);
router.put('/skills', protect, updateUserSkills);
router.get('/:id', getUserById);

module.exports = router;
