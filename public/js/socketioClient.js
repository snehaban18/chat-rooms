class SocketIOChatClient {
    constructor() {
        this.socket = io();
        this.chatContainer = document.getElementById('chat-container');
        this.messageForm = document.getElementById('message-form');
        this.messageInput = document.getElementById('message-input');
        this.usernameInput = document.getElementById('username');
        this.joined = false;
        this.roomInput = null;
        this.switchBtn = null;

        this.setupEventListeners();
    }

    setupEventListeners() {
        // Socket events
        this.socket.on('connect', () => this.handleConnect());
        this.socket.on('welcome', this.handleWelcome.bind(this));
        this.socket.on('message', this.handleMessage.bind(this));
        this.socket.on('userJoined', this.handleUserJoined.bind(this));
        this.socket.on('userLeft', this.handleUserLeft.bind(this));
        this.socket.on('activeUsers', this.handleActiveUsers.bind(this));
        this.socket.on('disconnect', this.handleDisconnect.bind(this));
        this.socket.on('connect_error', this.handleError.bind(this));

        // Form submission
        this.messageForm.onsubmit = this.handleSubmit.bind(this);

    // Switch room button (may not exist in all UIs)
    this.roomInput = document.getElementById('room');
    this.switchBtn = document.getElementById('switch-room');
    if (this.switchBtn) this.switchBtn.addEventListener('click', this.handleSwitchRoom.bind(this));

        // Username input handling
        this.usernameInput.onchange = this.handleUsernameChange.bind(this);
    }

    handleConnect() {
        this.addSystemMessage('Connected to server');
    }

    handleWelcome(data) {
        this.addSystemMessage(data.message);
    }

    handleMessage(data) {
        const messageDiv = document.createElement('div');

        // Render info/system messages differently from user messages
        if (data && data.type === 'info') {
            messageDiv.className = 'message info';
            messageDiv.textContent = data.message || '';
        } else {
            const sender = (data && data.sender) ? data.sender : 'Anonymous';
            messageDiv.className = 'message user-message';
            messageDiv.textContent = `${sender}: ${data && data.message ? data.message : ''}`;
        }

        this.chatContainer.appendChild(messageDiv);
        this.scrollToBottom();
    }

    handleUserJoined(data) {
        this.addSystemMessage(data.message);
    }

    handleUserLeft(data) {
        this.addSystemMessage(data.message);
    }

    handleActiveUsers(users) {
        this.addSystemMessage(`Active users: ${users.join(', ')}`);
    }

    handleDisconnect() {
        this.addSystemMessage('Disconnected from server');
    }

    handleError(error) {
        console.error('Connection error:', error);
        this.addSystemMessage('Error connecting to server');
    }

    handleSubmit(e) {
        e.preventDefault();
        const message = this.messageInput.value.trim();
        const username = this.usernameInput.value.trim();
        const roomInput = document.getElementById('room');
        const room = roomInput && roomInput.value.trim() ? roomInput.value.trim() : 'lobby';
        if (!message) return;

        // If user hasn't officially 'joined' on the server yet, emit join first (include room)
        if (!this.joined && username) {
            this.socket.emit('join', { username, room });
            this.joined = true;
        }

        // Include sender as a fallback so server always has a name
        const payload = { message };
        if (username) payload.sender = username;
        if (room) payload.room = room;

        this.socket.emit('message', payload);
        this.messageInput.value = '';
    }

    handleUsernameChange(e) {
        const username = e.target.value.trim();
        const roomInput = document.getElementById('room');
        const room = roomInput && roomInput.value.trim() ? roomInput.value.trim() : 'lobby';
        if (username) {
            this.socket.emit('join', { username, room });
            this.joined = true;
        }
    }

    handleSwitchRoom(e) {
        // Switch to a different room without sending a message
        const username = this.usernameInput.value.trim();
        const room = this.roomInput && this.roomInput.value.trim() ? this.roomInput.value.trim() : 'lobby';
        if (!username) {
            this.addSystemMessage('Please enter a username before switching rooms');
            return;
        }

        // Emit join with room to server; server will remove socket from previous rooms
        this.socket.emit('join', { username, room });
        this.joined = true;

        // Clear chat and notify user
        this.chatContainer.innerHTML = '';
        this.addSystemMessage(`Switched to room: ${room}`);
    }

    addSystemMessage(message) {
        const messageDiv = document.createElement('div');
        messageDiv.className = 'message info';
        messageDiv.textContent = message;
        this.chatContainer.appendChild(messageDiv);
        this.scrollToBottom();
    }

    scrollToBottom() {
        this.chatContainer.scrollTop = this.chatContainer.scrollHeight;
    }
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    new SocketIOChatClient();
});