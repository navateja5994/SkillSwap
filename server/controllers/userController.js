const User = require('../models/User');

// @desc    Get all users with search, filter & pagination
// @route   GET /api/users
// @access  Public
const getUsers = async (req, res) => {
  try {
    const { skill, level, location, rating, search, page = 1, limit = 12 } = req.query;
    let query = {};

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { username: { $regex: search, $options: 'i' } },
        { bio: { $regex: search, $options: 'i' } },
        { 'skillsToTeach.name': { $regex: search, $options: 'i' } },
        { 'skillsToLearn.name': { $regex: search, $options: 'i' } }
      ];
    }

    if (skill) {
      query.$or = [
        { 'skillsToTeach.name': { $regex: skill, $options: 'i' } },
        { 'skillsToLearn.name': { $regex: skill, $options: 'i' } }
      ];
    }

    if (level) {
      query['skillsToTeach.level'] = level;
    }

    if (location) {
      query.location = { $regex: location, $options: 'i' };
    }

    if (rating) {
      query.rating = { $gte: Number(rating) };
    }

    const count = await User.countDocuments(query);
    const users = await User.find(query)
      .select('-password')
      .limit(Number(limit))
      .skip((Number(page) - 1) * Number(limit))
      .sort({ createdAt: -1 });

    res.json({
      users,
      page: Number(page),
      pages: Math.ceil(count / limit),
      total: count
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single user by ID
// @route   GET /api/users/:id
// @access  Public
const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update user profile details
// @route   PUT /api/users/profile
// @access  Private
const updateUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    user.name = req.body.name || user.name;
    user.bio = req.body.bio !== undefined ? req.body.bio : user.bio;
    user.location = req.body.location || user.location;
    user.education = req.body.education || user.education;
    user.profession = req.body.profession || user.profession;
    user.availability = req.body.availability || user.availability;
    if (req.body.profileImage) {
      user.profileImage = req.body.profileImage;
    }

    const updatedUser = await user.save();
    res.json({
      _id: updatedUser._id,
      name: updatedUser.name,
      username: updatedUser.username,
      email: updatedUser.email,
      role: updatedUser.role,
      profileImage: updatedUser.profileImage,
      bio: updatedUser.bio,
      location: updatedUser.location,
      education: updatedUser.education,
      profession: updatedUser.profession,
      availability: updatedUser.availability,
      skillsToTeach: updatedUser.skillsToTeach,
      skillsToLearn: updatedUser.skillsToLearn,
      rating: updatedUser.rating,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update skills to teach and skills to learn
// @route   PUT /api/users/skills
// @access  Private
const updateUserSkills = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (req.body.skillsToTeach) {
      user.skillsToTeach = req.body.skillsToTeach;
    }

    if (req.body.skillsToLearn) {
      user.skillsToLearn = req.body.skillsToLearn;
    }

    const updatedUser = await user.save();
    res.json(updatedUser);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Smart Skill Matching Algorithm
// @route   GET /api/users/matches
// @access  Private
const getMatches = async (req, res) => {
  try {
    const currentUser = await User.findById(req.user._id);
    if (!currentUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    const otherUsers = await User.find({ _id: { $ne: currentUser._id } }).select('-password');

    const currentUserTeach = currentUser.skillsToTeach.map(s => s.name.toLowerCase());
    const currentUserLearn = currentUser.skillsToLearn.map(s => s.name.toLowerCase());

    const matches = otherUsers.map(other => {
      const otherTeach = other.skillsToTeach.map(s => s.name.toLowerCase());
      const otherLearn = other.skillsToLearn.map(s => s.name.toLowerCase());

      // Reverse Overlap calculation:
      // What I want to learn that Other can teach:
      const learnMatches = currentUserLearn.filter(skill => otherTeach.includes(skill));
      // What I teach that Other wants to learn:
      const teachMatches = currentUserTeach.filter(skill => otherLearn.includes(skill));

      const totalMatchesCount = learnMatches.length + teachMatches.length;

      let score = 0;
      if (totalMatchesCount > 0) {
        // Base match score based on mutual overlap
        score += Math.min(60, totalMatchesCount * 30);
      }

      // Location similarity
      if (currentUser.location && other.location && currentUser.location.toLowerCase() === other.location.toLowerCase()) {
        score += 15;
      } else if (other.location.toLowerCase().includes('remote')) {
        score += 10;
      }

      // Availability compatibility
      if (currentUser.availability && other.availability && currentUser.availability === other.availability) {
        score += 15;
      } else {
        score += 10;
      }

      // Rating bonus
      if (other.rating >= 4.5) {
        score += 10;
      } else if (other.rating >= 4.0) {
        score += 5;
      }

      const matchScore = Math.min(98, Math.max(40, score));

      return {
        user: other,
        matchScore,
        skillsYouLearnFromThem: learnMatches,
        skillsTheyLearnFromYou: teachMatches,
        isMutualSwap: learnMatches.length > 0 && teachMatches.length > 0
      };
    });

    // Sort by highest match score
    matches.sort((a, b) => b.matchScore - a.matchScore);

    res.json(matches);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getUsers,
  getUserById,
  updateUserProfile,
  updateUserSkills,
  getMatches
};
