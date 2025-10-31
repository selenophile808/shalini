const socket = io();
usernameInput.disabled = true;
joinBtn.disabled = true;
});


socket.on('joined', (data) => {
addMessage({ username: 'System', message: `You joined as ${data.username}`, timestamp: new Date().toISOString() });
});


socket.on('user-joined', ({ username }) => {
addMessage({ username: 'System', message: `${username} joined the chat.`, timestamp: new Date().toISOString() });
});


socket.on('user-left', ({ username }) => {
addMessage({ username: 'System', message: `${username} left the chat.`, timestamp: new Date().toISOString() });
});


socket.on('user-list', (arr) => {
usersList.innerHTML = '';
arr.forEach((u) => {
const li = document.createElement('li');
li.textContent = u;
usersList.appendChild(li);
});
});


socket.on('chat-message', (payload) => {
const self = payload.username === myName;
addMessage(payload, self);
});


socket.on('typing', ({ username, isTyping }) => {
typingDiv.textContent = isTyping ? `${username} is typing...` : '';
});


messageForm.addEventListener('submit', (e) => {
e.preventDefault();
const text = messageInput.value.trim();
if (!text) return;
if (!joined) {
alert('Please join the chat first.');
return;
}
socket.emit('chat-message', text);
// locally add message as well
addMessage({ username: myName, message: text, timestamp: new Date().toISOString() }, true);
messageInput.value = '';
socket.emit('typing', false);
});


messageInput.addEventListener('input', () => {
if (!joined) return;
socket.emit('typing', true);
if (typingTimeout) clearTimeout(typingTimeout);
typingTimeout = setTimeout(() => {
socket.emit('typing', false);
}, 800);
});