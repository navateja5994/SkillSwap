const Connection = require('../models/Connection');
const Notification = require('../models/Notification');
const User = require('../models/User');

// @desc    Send connection request
// @route   POST /api/connections
// @access  Private
const sendConnectionRequest = async (req, res) => {
  try {
    const { receiverId, message, skillsOffered, skillsRequested } = req.body;

    if (receiverId === req.user._id.toString()) {
      return res.status(400).json({ message: 'Cannot send connection request to yourself' });
    }

    const existing = await Connection.findOne({
      $or: [
        { sender: req.user._id, receiver: receiverId },
        { sender: receiverId, receiver: req.user._id }
      ],
      status: { $in: ['pending', 'accepted'] }
    });

    if (existing) {
      return res.status(400).json({ message: `Connection already ${existing.status}` });
    }

    const connection = await Connection.create({
      sender: req.user._id,
      receiver: receiverId,
      message,
      skillsOffered,
      skillsRequested,
      status: 'pending'
    });

    // Create Notification for Receiver
    const senderUser = await User.findById(req.user._id);
    await Notification.create({
      recipient: receiverId,
      sender: req.user._id,
      type: 'connection_request',
      message: `${senderUser.name} sent you a SkillSwap connection request!`,
      link: '/connections'
    });

    res.status(201).json(connection);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get received pending connection requests
// @route   GET /api/connections/received
// @access  Private
const getReceivedRequests = async (req, res) => {
  try {
    const requests = await Connection.find({
      receiver: req.user._id,
      status: 'pending'
    })
      .populate('sender', 'name username email profileImage bio location skillsToTeach skillsToLearn rating')
      .sort({ createdAt: -1 });

    res.json(requests);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get sent connection requests
// @route   GET /api/connections/sent
// @access  Private
const getSentRequests = async (req, res) => {
  try {
    const requests = await Connection.find({
      sender: req.user._id
    })
      .populate('receiver', 'name username email profileImage bio location skillsToTeach skillsToLearn rating')
      .sort({ createdAt: -1 });

    res.json(requests);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get accepted active connections
// @route   GET /api/connections/my-connections
// @access  Private
const getMyConnections = async (req, res) => {
  try {
    const connections = await Connection.find({
      $or: [
        { sender: req.user._id, status: 'accepted' },
        { receiver: req.user._id, status: 'accepted' }
      ]
    })
      .populate('sender', 'name username email profileImage bio location profession skillsToTeach skillsToLearn rating isOnline')
      .populate('receiver', 'name username email profileImage bio location profession skillsToTeach skillsToLearn rating isOnline')
      .sort({ updatedAt: -1 });

    // Format response so connected partner is easy to consume
    const formatted = connections.map(conn => {
      const isSender = conn.sender._id.toString() === req.user._id.toString();
      const partner = isSender ? conn.receiver : conn.sender;
      return {
        connectionId: conn._id,
        status: conn.status,
        createdAt: conn.createdAt,
        partner
      };
    });

    res.json(formatted);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Accept connection request
// @route   PUT /api/connections/:id/accept
// @access  Private
const acceptRequest = async (req, res) => {
  try {
    const connection = await Connection.findById(req.params.id);
    if (!connection) {
      return res.status(404).json({ message: 'Connection request not found' });
    }

    if (connection.receiver.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to accept this request' });
    }

    connection.status = 'accepted';
    await connection.save();

    // Create Notification for Sender
    const receiverUser = await User.findById(req.user._id);
    await Notification.create({
      recipient: connection.sender,
      sender: req.user._id,
      type: 'connection_accepted',
      message: `${receiverUser.name} accepted your SkillSwap connection request!`,
      link: '/messages'
    });

    res.json(connection);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Reject connection request
// @route   PUT /api/connections/:id/reject
// @access  Private
const rejectRequest = async (req, res) => {
  try {
    const connection = await Connection.findById(req.params.id);
    if (!connection) {
      return res.status(404).json({ message: 'Connection request not found' });
    }

    if (connection.receiver.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to reject this request' });
    }

    connection.status = 'rejected';
    await connection.save();

    res.json(connection);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Cancel sent request
// @route   PUT /api/connections/:id/cancel
// @access  Private
const cancelRequest = async (req, res) => {
  try {
    const connection = await Connection.findById(req.params.id);
    if (!connection) {
      return res.status(404).json({ message: 'Connection request not found' });
    }

    if (connection.sender.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to cancel this request' });
    }

    connection.status = 'cancelled';
    await connection.save();

    res.json(connection);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  sendConnectionRequest,
  getReceivedRequests,
  getSentRequests,
  getMyConnections,
  acceptRequest,
  rejectRequest,
  cancelRequest
};
