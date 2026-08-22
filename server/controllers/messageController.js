const Message = require('../models/Message');
const Notification = require('../models/Notification');
const User = require('../models/User');

// @desc    Get messages between logged-in user and target userId
// @route   GET /api/messages/:userId
// @access  Private
const getMessages = async (req, res) => {
  try {
    const { userId } = req.params;

    const messages = await Message.find({
      $or: [
        { sender: req.user._id, receiver: userId },
        { sender: userId, receiver: req.user._id }
      ]
    }).sort({ createdAt: 1 });

    // Mark unread messages as read
    await Message.updateMany(
      { sender: userId, receiver: req.user._id, read: false },
      { $set: { read: true } }
    );

    res.json(messages);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Send a new chat message
// @route   POST /api/messages
// @access  Private
const sendMessage = async (req, res) => {
  try {
    const { receiverId, message, connectionId } = req.body;

    if (!receiverId || !message) {
      return res.status(400).json({ message: 'Receiver and message content are required' });
    }

    const newMessage = await Message.create({
      sender: req.user._id,
      receiver: receiverId,
      connection: connectionId,
      message,
      read: false
    });

    const populatedMsg = await Message.findById(newMessage._id)
      .populate('sender', 'name username profileImage')
      .populate('receiver', 'name username profileImage');

    // Create Notification
    const senderUser = await User.findById(req.user._id);
    await Notification.create({
      recipient: receiverId,
      sender: req.user._id,
      type: 'new_message',
      message: `${senderUser.name} sent you a message: "${message.substring(0, 30)}${message.length > 30 ? '...' : ''}"`,
      link: '/messages'
    });

    res.status(201).json(populatedMsg);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Mark conversation messages as read
// @route   PUT /api/messages/read/:userId
// @access  Private
const markAsRead = async (req, res) => {
  try {
    const { userId } = req.params;
    await Message.updateMany(
      { sender: userId, receiver: req.user._id, read: false },
      { $set: { read: true } }
    );
    res.json({ message: 'Messages marked as read' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getMessages, sendMessage, markAsRead };
