const Review = require('../models/Review');
const Session = require('../models/Session');
const User = require('../models/User');
const Notification = require('../models/Notification');

// @desc    Submit a review after session completion
// @route   POST /api/reviews
// @access  Private
const createReview = async (req, res) => {
  try {
    const { reviewedUserId, sessionId, rating, comment } = req.body;

    if (!reviewedUserId || !sessionId || !rating || !comment) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    const session = await Session.findById(sessionId);
    if (!session) {
      return res.status(404).json({ message: 'Session not found' });
    }

    // Verify user was in the session
    const isParticipant =
      session.teacher.toString() === req.user._id.toString() ||
      session.learner.toString() === req.user._id.toString();

    if (!isParticipant) {
      return res.status(403).json({ message: 'You can only review sessions you participated in' });
    }

    // Check duplicate review
    const existing = await Review.findOne({
      reviewer: req.user._id,
      session: sessionId
    });

    if (existing) {
      return res.status(400).json({ message: 'You have already reviewed this session' });
    }

    const review = await Review.create({
      reviewer: req.user._id,
      reviewedUser: reviewedUserId,
      session: sessionId,
      rating: Number(rating),
      comment
    });

    // Recalculate average rating for reviewed user
    const userReviews = await Review.find({ reviewedUser: reviewedUserId });
    const totalRating = userReviews.reduce((acc, curr) => acc + curr.rating, 0);
    const newAverage = (totalRating / userReviews.length).toFixed(1);

    await User.findByIdAndUpdate(reviewedUserId, {
      rating: Number(newAverage),
      reviewCount: userReviews.length
    });

    // Send Notification
    await Notification.create({
      recipient: reviewedUserId,
      sender: req.user._id,
      type: 'review_received',
      message: `${req.user.name} gave you a ${rating}-star review!`,
      link: `/profile/${reviewedUserId}`
    });

    const populated = await Review.findById(review._id)
      .populate('reviewer', 'name username profileImage')
      .populate('reviewedUser', 'name username profileImage');

    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all reviews for a user
// @route   GET /api/reviews/user/:userId
// @access  Public
const getUserReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ reviewedUser: req.params.userId })
      .populate('reviewer', 'name username profileImage')
      .populate('session', 'skill date')
      .sort({ createdAt: -1 });

    res.json(reviews);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { createReview, getUserReviews };
