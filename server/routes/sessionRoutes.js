const express = require('express');
const router = express.Router();
const {
  createSession,
  getSessions,
  updateSessionStatus,
  deleteSession
} = require('../controllers/sessionController');
const { protect } = require('../middleware/authMiddleware');

router.post('/', protect, createSession);
router.get('/', protect, getSessions);
router.put('/:id', protect, updateSessionStatus);
router.delete('/:id', protect, deleteSession);

module.exports = router;
