const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const teachSkillSchema = new mongoose.Schema({
  name: { type: String, required: true },
  level: { 
    type: String, 
    enum: ['Beginner', 'Intermediate', 'Advanced', 'Expert'], 
    default: 'Intermediate' 
  },
  yearsExperience: { type: Number, default: 1 }
});

const learnSkillSchema = new mongoose.Schema({
  name: { type: String, required: true },
  desiredLevel: { 
    type: String, 
    enum: ['Beginner', 'Intermediate', 'Advanced', 'Expert'], 
    default: 'Beginner' 
  }
});

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  username: { type: String, required: true, unique: true, lowercase: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, minlength: 6 },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
  profileImage: { type: String, default: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400' },
  bio: { type: String, default: 'Passionate about sharing knowledge and discovering new skills!' },
  location: { type: String, default: 'Remote / Online' },
  education: { type: String, default: 'Self-Taught / University' },
  profession: { type: String, default: 'Knowledge Enthusiast' },
  availability: { type: String, default: 'Evenings & Weekends' },
  skillsToTeach: [teachSkillSchema],
  skillsToLearn: [learnSkillSchema],
  rating: { type: Number, default: 5.0 },
  reviewCount: { type: Number, default: 0 },
  completedSessionsCount: { type: Number, default: 0 },
  isOnline: { type: Boolean, default: false }
}, {
  timestamps: true
});

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
