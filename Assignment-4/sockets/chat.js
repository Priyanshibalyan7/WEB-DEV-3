const jwt = require('jsonwebtoken');
const appEvents = require('../events/appEvents');

const DEFAULT_ROOM = 'general';

function readCookieToken(cookieHeader = '') {
  const match = cookieHeader.split(';').map((c) => c.trim()).find((c) => c.startsWith('token='));
  return match ? decodeURIComponent(match.slice('token='.length)) : null;
}

module.exports = function registerChat(io) {
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token || readCookieToken(socket.handshake.headers.cookie);
    if (!token) return next(new Error('No token provided'));
    try {
      socket.user = jwt.verify(token, process.env.JWT_SECRET);
      next();
    } catch (err) {
      next(new Error('Invalid or expired token'));
    }
  });

  io.on('connection', (socket) => {
    console.log(`User connected: ${socket.id}`);

    const join = (room) => {
      socket.join(room);
      console.log(`${socket.id} joined room ${room}`);
      socket.emit('joined', room);
      socket.to(room).emit('system', `${socket.user.username} joined ${room}`);
    };

    join(DEFAULT_ROOM);

    socket.on('joinRoom', (room) => {
      if (typeof room === 'string' && room.trim()) join(room.trim());
    });

    socket.on('chatMessage', ({ room = DEFAULT_ROOM, message } = {}) => {
      if (!message || !String(message).trim() || !socket.rooms.has(room)) return;

      const payload = {
        room,
        username: socket.user.username,
        message: String(message).trim(),
        time: new Date().toISOString(),
      };
      console.log(`[${room}] ${payload.username}: ${payload.message}`);
      io.to(room).emit('message', payload);
      appEvents.emit('chat:message', payload);
    });

    socket.on('disconnect', () => {
      console.log(`User disconnected: ${socket.id}`);
    });
  });
};
