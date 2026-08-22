const mongoose = require('mongoose');

const connectionSchema = new mongoose.Schema({
  sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  receiver: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  message: { type: String, required: true },
  skillsOffered: [{ type: String }],
  skillsRequested: [{ type: String }],
  status: { 
    type: String, 
    enum: ['pending', 'accepted', 'rejected', 'cancelled'], 
    default: 'pending' 
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Connection', connectionSchema);
