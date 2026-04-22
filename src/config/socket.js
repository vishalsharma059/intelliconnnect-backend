const onlineUsers = new Map();

export const initSocket = (io) => {
  io.on("connection", (socket) => {
    console.log(`🔌 Socket connected: ${socket.id}`);

    socket.on("user:online", (userId) => {
      onlineUsers.set(userId, socket.id);
      io.emit("users:online", Array.from(onlineUsers.keys()));
      console.log(`👤 User ${userId} is online`);
    });

    socket.on("conversation:join", (conversationId) => {
      socket.join(`conversation_${conversationId}`);
    });

    socket.on("conversation:leave", (conversationId) => {
      socket.leave(`conversation_${conversationId}`);
    });

    socket.on("message:send", ({ conversationId, message }) => {
      socket
        .to(`conversation_${conversationId}`)
        .emit("message:receive", message);
    });

    socket.on("typing:start", ({ conversationId, userId }) => {
      socket
        .to(`conversation_${conversationId}`)
        .emit("typing:started", { userId });
    });

    socket.on("typing:stop", ({ conversationId, userId }) => {
      socket
        .to(`conversation_${conversationId}`)
        .emit("typing:stopped", { userId });
    });

    socket.on("disconnect", () => {
      for (const [userId, socketId] of onlineUsers.entries()) {
        if (socketId === socket.id) {
          onlineUsers.delete(userId);
          console.log(`👤 User ${userId} went offline`);
          break;
        }
      }
      io.emit("users:online", Array.from(onlineUsers.keys()));
      console.log(`❌ Socket disconnected: ${socket.id}`);
    });
  });
};

export const getSocketId = (userId) => onlineUsers.get(userId);
