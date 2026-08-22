const User = require('../models/User');

const onlineUsers = new Map(); // userId -> socketId

const initChatSocket = (io) => {
  io.on('connection', (socket) => {
    console.log(`Socket connected: ${socket.id}`);

    // User connected & authenticated
    socket.on('setup_user', async (userId) => {
      if (!userId) return;
      socket.userId = userId;
      onlineUsers.set(userId, socket.id);
      socket.join(userId);

      try {
        await User.findByIdAndUpdate(userId, { isOnline: true });
        io.emit('user_status_change', { userId, isOnline: true });
      } catch (err) {
        console.error('Error updating online status:', err.message);
      }
    });

    // Join room for 1-to-1 conversation
    socket.on('join_chat', (room) => {
      socket.join(room);
      console.log(`User ${socket.userId} joined room: ${room}`);
    });

    // Handle typing indicator
    socket.on('typing', ({ room, senderName }) => {
      socket.to(room).emit('typing', { senderName });
    });

    socket.on('stop_typing', ({ room }) => {
      socket.to(room).emit('stop_typing');
    });

    // Handle real-time message sending
    socket.on('send_message', (messageData) => {
      const { receiverId, room } = messageData;
      
      // Emit to room
      if (room) {
        socket.to(room).emit('receive_message', messageData);
      }

      // Emit notification to receiver's personal socket room if online
      if (receiverId) {
        io.to(receiverId).emit('new_notification', {
          type: 'new_message',
          message: `New message from ${messageData.sender?.name || 'a user'}`
        });
      }
    });

    // Handle Disconnect
    socket.on('disconnect', async () => {
      console.log(`Socket disconnected: ${socket.id}`);
      if (socket.userId) {
        onlineUsers.delete(socket.userId);
        try {
          await User.findByIdAndUpdate(socket.userId, { isOnline: false });
          io.emit('user_status_change', { userId: socket.userId, isOnline: false });
        } catch (err) {
          console.error('Error updating offline status:', err.message);
        }
      }
    });
  });
};

module.exports = initChatSocket;
