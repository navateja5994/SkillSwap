const express = require('express');
const router = express.Router();
const {
  sendConnectionRequest,
  getReceivedRequests,
  getSentRequests,
  getMyConnections,
  acceptRequest,
  rejectRequest,
  cancelRequest
} = require('../controllers/connectionController');
const { protect } = require('../middleware/authMiddleware');

router.post('/', protect, sendConnectionRequest);
router.get('/received', protect, getReceivedRequests);
router.get('/sent', protect, getSentRequests);
router.get('/my-connections', protect, getMyConnections);
router.put('/:id/accept', protect, acceptRequest);
router.put('/:id/reject', protect, rejectRequest);
router.put('/:id/cancel', protect, cancelRequest);

module.exports = router;
