const User = require('../models/User');
const Skill = require('../models/Skill');
const Session = require('../models/Session');
const Connection = require('../models/Connection');
const Review = require('../models/Review');

// @desc    Get Admin Dashboard Stats
// @route   GET /api/admin/stats
// @access  Private/Admin
const getAdminStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalSkills = await Skill.countDocuments();
    const totalSessions = await Session.countDocuments();
    const completedSessions = await Session.countDocuments({ status: 'completed' });
    const totalConnections = await Connection.countDocuments({ status: 'accepted' });
    const totalReviews = await Review.countDocuments();

    res.json({
      totalUsers,
      totalSkills,
      totalSessions,
      completedSessions,
      totalConnections,
      totalReviews
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all users for Admin
// @route   GET /api/admin/users
// @access  Private/Admin
const getAllUsersAdmin = async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete user by Admin
// @route   DELETE /api/admin/users/:id
// @access  Private/Admin
const deleteUserAdmin = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (user.role === 'admin') {
      return res.status(400).json({ message: 'Cannot delete primary admin' });
    }

    await user.deleteOne();
    res.json({ message: 'User removed by administrator' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getAdminStats, getAllUsersAdmin, deleteUserAdmin };
