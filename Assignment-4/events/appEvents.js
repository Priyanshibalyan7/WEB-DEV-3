const EventEmitter = require('events');

class AppEmitter extends EventEmitter {}
const appEvents = new AppEmitter();

const log = (...args) => { if (process.env.LOG_EVENTS === 'true') console.log(...args); };

appEvents.on('user:registered', (user) => {
  log(`[event] user:registered -> ${user.username} <${user.email}>`);
});

appEvents.on('user:loggedIn', (user) => {
  log(`[event] user:loggedIn -> ${user.email} at ${new Date().toISOString()}`);
});

appEvents.on('note:created', (note) => {
  log(`[event] note:created -> "${note.title}" by owner ${note.owner}`);
});

appEvents.on('note:updated', (note) => {
  log(`[event] note:updated -> "${note.title}" (${note._id})`);
});

appEvents.on('note:deleted', (note) => {
  log(`[event] note:deleted -> "${note.title}" (${note._id})`);
});

appEvents.on('chat:message', ({ room, username, message }) => {
  log(`[event] chat:message -> ${username} posted in ${room} (${message.length} chars)`);
});

module.exports = appEvents;