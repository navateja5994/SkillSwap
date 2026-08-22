const Skill = require('../models/Skill');
const User = require('../models/User');

// @desc    Get all registered skills with metrics
// @route   GET /api/skills
// @access  Public
const getSkills = async (req, res) => {
  try {
    const skills = await Skill.find().sort({ name: 1 });
    
    // Calculate total teachers & learners per skill dynamically
    const users = await User.find().select('skillsToTeach skillsToLearn');
    const skillMetricsMap = {};

    users.forEach(u => {
      u.skillsToTeach.forEach(st => {
        const name = st.name;
        if (!skillMetricsMap[name]) skillMetricsMap[name] = { teachers: 0, learners: 0 };
        skillMetricsMap[name].teachers += 1;
      });
      u.skillsToLearn.forEach(sl => {
        const name = sl.name;
        if (!skillMetricsMap[name]) skillMetricsMap[name] = { teachers: 0, learners: 0 };
        skillMetricsMap[name].learners += 1;
      });
    });

    const enrichedSkills = skills.map(skill => {
      const metrics = skillMetricsMap[skill.name] || { teachers: 0, learners: 0 };
      return {
        ...skill.toObject(),
        teachersCount: metrics.teachers,
        learnersCount: metrics.learners
      };
    });

    res.json(enrichedSkills);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Add new skill
// @route   POST /api/skills
// @access  Private
const createSkill = async (req, res) => {
  try {
    const { name, category, description, icon } = req.body;

    const existing = await Skill.findOne({ name: { $regex: `^${name}$`, $options: 'i' } });
    if (existing) {
      return res.status(400).json({ message: 'Skill already exists' });
    }

    const skill = await Skill.create({
      name,
      category,
      description,
      icon
    });

    res.status(201).json(skill);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getSkills, createSkill };
