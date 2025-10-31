const express = require('express');
const http = require('http');
const path = require('path');
const { Server } = require('socket.io');


const app = express();
const server = http.createServer(app);
const io = new Server(server);


const PORT = process.env.PORT || 3000;


// Serve static frontend from /public
app.use(express.static(path.join(__dirname, 'public')));


// In-memory user list: socketId -> username
const users = new Map();


io.on('connection', (socket) => {
console.log(`Socket connected: ${socket.id}`);


// set username
socket.on('join', (username) => {
if (!username) username = 'Anonymous';
users.set(socket.id, username);


// notify this socket
socket.emit('joined', { id: socket.id, username });


// broadcast user-joined to others
socket.broadcast.emit('user-joined', { id: socket.id, username });


// update user list for everyone
io.emit('user-list', Array.from(users.values()));
});


socket.on('chat-message', (msg) => {
const username = users.get(socket.id) || 'Anonymous';
const payload = {
id: socket.id,
username,
message: msg,
timestamp: new Date().toISOString(),
};
// broadcast to all sockets
io.emit('chat-message', payload);
});


socket.on('typing', (isTyping) => {
const username = users.get(socket.id) || 'Anonymous';
// broadcast typing status to others only
socket.broadcast.emit('typing', { username, isTyping });
});


socket.on('disconnect', () => {
const username = users.get(socket.id);
users.delete(socket.id);
console.log(`Socket disconnected: ${socket.id} (${username})`);
if (username) {
socket.broadcast.emit('user-left', { id: socket.id, username });
}
io.emit('user-list', Array.from(users.values()));
});
});


server.listen(PORT, () => {
console.log(`Server listening on http://localhost:${PORT}`);
});