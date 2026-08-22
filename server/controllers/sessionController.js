const Session = require('../models/Session');
const Notification = require('../models/Notification');
const User = require('../models/User');

// @desc    Schedule a learning session
// @route   POST /api/sessions
// @access  Private
const createSession = async (req, res) => {
  try {
    const { teacherId, learnerId, skill, date, time, duration, meetingLink, notes } = req.body;

    if (!teacherId || !learnerId || !skill || !date || !time) {
      return res.status(400).json({ message: 'Teacher, learner, skill, date, and time are required' });
    }

    const session = await Session.create({
      teacher: teacherId,
      learner: learnerId,
      skill,
      date,
      time,
      duration: duration || 60,
      meetingLink: meetingLink || 'https://meet.jit.si/skillswap-' + Math.random().toString(36).substring(7),
      notes: notes || '',
      status: 'scheduled'
    });

    const populatedSession = await Session.findById(session._id)
      .populate('teacher', 'name username profileImage email')
      .populate('learner', 'name username profileImage email');

    // Send notifications to both participants
    const otherParticipantId = req.user._id.toString() === teacherId ? learnerId : teacherId;
    const creatorName = req.user.name;

    await Notification.create({
      recipient: otherParticipantId,
      sender: req.user._id,
      type: 'session_scheduled',
      message: `${creatorName} scheduled a ${skill} session with you for ${new Date(date).toLocaleDateString()} at ${time}!`,
      link: '/sessions'
    });

    res.status(201).json(populatedSession);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get user learning/teaching sessions
// @route   GET /api/sessions
// @access  Private
const getSessions = async (req, res) => {
  try {
    const sessions = await Session.find({
      $or: [{ teacher: req.user._id }, { learner: req.user._id }]
    })
      .populate('teacher', 'name username profileImage email rating')
      .populate('learner', 'name username profileImage email rating')
      .sort({ date: 1, time: 1 });

    res.json(sessions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update session status (completed / cancelled / reschedule)
// @route   PUT /api/sessions/:id
// @access  Private
const updateSessionStatus = async (req, res) => {
  try {
    const { status, meetingLink, notes } = req.body;
    const session = await Session.findById(req.params.id);

    if (!session) {
      return res.status(404).json({ message: 'Session not found' });
    }

    const isParticipant =
      session.teacher.toString() === req.user._id.toString() ||
      session.learner.toString() === req.user._id.toString();

    if (!isParticipant) {
      return res.status(403).json({ message: 'Not authorized to update this session' });
    }

    if (status) session.status = status;
    if (meetingLink) session.meetingLink = meetingLink;
    if (notes !== undefined) session.notes = notes;

    const updatedSession = await session.save();

    // Increment completed sessions count if completed
    if (status === 'completed') {
      await User.findByIdAndUpdate(session.teacher, { $inc: { completedSessionsCount: 1 } });
      await User.findByIdAndUpdate(session.learner, { $inc: { completedSessionsCount: 1 } });

      const otherParticipantId = req.user._id.toString() === session.teacher.toString() ? session.learner : session.teacher;
      await Notification.create({
        recipient: otherParticipantId,
        sender: req.user._id,
        type: 'session_completed',
        message: `Your ${session.skill} session has been marked as completed! Don't forget to leave a review.`,
        link: '/reviews'
      });
    }

    res.json(updatedSession);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete session
// @route   DELETE /api/sessions/:id
// @access  Private
const deleteSession = async (req, res) => {
  try {
    const session = await Session.findById(req.params.id);
    if (!session) {
      return res.status(404).json({ message: 'Session not found' });
    }

    if (
      session.teacher.toString() !== req.user._id.toString() &&
      session.learner.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ message: 'Not authorized to delete this session' });
    }

    await session.deleteOne();
    res.json({ message: 'Session deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createSession,
  getSessions,
  updateSessionStatus,
  deleteSession
};
