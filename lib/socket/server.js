const onlineUsers = new Set();
const userSocketMap = new Map();

function registerUserSocket(userId, socketId) {
  const key = String(userId);
  if (!userSocketMap.has(key)) {
    userSocketMap.set(key, new Set());
  }
  userSocketMap.get(key).add(socketId);
}

function unregisterUserSocket(userId, socketId) {
  const key = String(userId);
  const sockets = userSocketMap.get(key);
  if (!sockets) {
    return;
  }
  sockets.delete(socketId);
  if (!sockets.size) {
    userSocketMap.delete(key);
  }
}

function attachSocketHandlers(io) {
  io.on('connection', (socket) => {
    socket.on('presence:online', ({ userId }) => {
      if (!userId) {
        return;
      }

      socket.data.userId = userId;
      onlineUsers.add(String(userId));
      registerUserSocket(userId, socket.id);
      io.emit('presence:update', { users: Array.from(onlineUsers) });
    });

    socket.on('typing:start', ({ conversationId, userId }) => {
      socket.to(conversationId).emit('typing:update', { conversationId, userId, typing: true });
    });

    socket.on('typing:stop', ({ conversationId, userId }) => {
      socket.to(conversationId).emit('typing:update', { conversationId, userId, typing: false });
    });

    socket.on('room:join', ({ conversationId }) => {
      if (conversationId) {
        socket.join(conversationId);
      }
    });

    socket.on('message:new', ({ conversationId, message }) => {
      socket.to(conversationId).emit('message:new', message);
    });

    socket.on('xconnect:join-room', ({ sessionId, userId }) => {
      if (!sessionId) {
        return;
      }

      socket.join(String(sessionId));
      if (userId) {
        socket.data.userId = userId;
        onlineUsers.add(String(userId));
        registerUserSocket(userId, socket.id);
      }

      socket.to(String(sessionId)).emit('xconnect:participant-joined', { sessionId, userId });
    });

    socket.on('xconnect:webrtc-offer', ({ sessionId, offer, fromUserId }) => {
      if (!sessionId || !offer) {
        return;
      }
      socket.to(String(sessionId)).emit('xconnect:webrtc-offer', { offer, fromUserId });
    });

    socket.on('xconnect:webrtc-answer', ({ sessionId, answer, fromUserId }) => {
      if (!sessionId || !answer) {
        return;
      }
      socket.to(String(sessionId)).emit('xconnect:webrtc-answer', { answer, fromUserId });
    });

    socket.on('xconnect:ice-candidate', ({ sessionId, candidate, fromUserId }) => {
      if (!sessionId || !candidate) {
        return;
      }
      socket.to(String(sessionId)).emit('xconnect:ice-candidate', { candidate, fromUserId });
    });

    socket.on('xconnect:chat-message', ({ sessionId, text, fromUserId }) => {
      if (!sessionId || !text) {
        return;
      }

      io.to(String(sessionId)).emit('xconnect:chat-message', {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        sessionId,
        text,
        fromUserId,
        createdAt: new Date().toISOString(),
      });
    });

    socket.on('xconnect:typing', ({ sessionId, userId, typing }) => {
      if (!sessionId || !userId) {
        return;
      }
      socket.to(String(sessionId)).emit('xconnect:typing', { sessionId, userId, typing: Boolean(typing) });
    });

    socket.on('xconnect:quality', ({ sessionId, userId, rttMs, strength }) => {
      if (!sessionId || !userId) {
        return;
      }
      socket.to(String(sessionId)).emit('xconnect:quality', {
        sessionId,
        userId,
        rttMs: Number.isFinite(rttMs) ? rttMs : null,
        strength: strength || 'Unknown',
      });
    });

    socket.on('xconnect:session-request', ({ targetUserId, session }) => {
      if (!targetUserId || !session) {
        return;
      }

      const recipientSockets = userSocketMap.get(String(targetUserId));
      if (!recipientSockets) {
        return;
      }

      recipientSockets.forEach((socketId) => {
        io.to(socketId).emit('xconnect:session-request', session);
      });
    });

    socket.on('xconnect:session-status', ({ sessionId, status }) => {
      if (!sessionId || !status) {
        return;
      }
      io.to(String(sessionId)).emit('xconnect:session-status', { sessionId, status });
    });

    socket.on('xconnect:emergency-alert', ({ emergencyId, helperIds, payload }) => {
      if (!emergencyId || !Array.isArray(helperIds) || !helperIds.length) {
        return;
      }

      helperIds.forEach((helperId) => {
        const recipientSockets = userSocketMap.get(String(helperId));
        if (!recipientSockets) {
          return;
        }
        recipientSockets.forEach((socketId) => {
          io.to(socketId).emit('xconnect:emergency-notify', {
            emergencyId,
            ...payload,
          });
        });
      });
    });

    socket.on('disconnect', () => {
      const currentUserId = socket.data.userId;
      if (!currentUserId) {
        return;
      }

      unregisterUserSocket(currentUserId, socket.id);
      if (!userSocketMap.get(String(currentUserId))) {
        onlineUsers.delete(String(currentUserId));
      }
      io.emit('presence:update', { users: Array.from(onlineUsers) });
    });
  });
}

module.exports = {
  attachSocketHandlers,
  onlineUsers,
};
