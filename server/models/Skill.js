const mongoose = require('mongoose');

const skillSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true, trim: true },
  category: { 
    type: String, 
    enum: ['Programming', 'Design', 'Data & AI', 'Marketing', 'Languages', 'Music & Media', 'Business', 'Other'],
    default: 'Programming'
  },
  description: { type: String, default: 'Popular skill for swapping on SkillSwap' },
  icon: { type: String, default: 'Code' }
}, {
  timestamps: true
});

module.exports = mongoose.model('Skill', skillSchema);
