class WsChatClient {
    constructor() {
        this.ws = new WebSocket(`ws://${window.location.host}`);
        this.chatContainer = document.getElementById('chat-container');
        this.messageForm = document.getElementById('message-form');
        this.messageInput = document.getElementById('message-input');
        this.usernameInput = document.getElementById('username');

        this.setupEventListeners();
    }

    setupEventListeners() {
        this.ws.addEventListener('open', () => this.handleOpen());
        this.ws.addEventListener('message', (evt) => this.handleMessage(evt));
        this.ws.addEventListener('close', () => this.handleClose());
        this.ws.addEventListener('error', (err) => this.handleError(err));

        this.messageForm.onsubmit = this.handleSubmit.bind(this);
        this.usernameInput.onchange = this.handleUsernameChange.bind(this);
    }

    handleOpen() {
        this.addSystemMessage('Connected to server');
    }

    handleMessage(evt) {
        let data;
        try {
            data = JSON.parse(evt.data);
        } catch (e) {
            console.error('Invalid message received', e);
            return;
        }

        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${data.type}`;

        if (data.type === 'message') {
            messageDiv.textContent = `${data.sender}: ${data.message}`;
            messageDiv.classList.add('user-message');
        } else {
            messageDiv.textContent = data.message;
        }

        this.chatContainer.appendChild(messageDiv);
        this.scrollToBottom();
    }

    handleSubmit(e) {
        e.preventDefault();
        const message = this.messageInput.value.trim();
        const username = this.usernameInput.value.trim();

        if (message && username && this.ws.readyState === WebSocket.OPEN) {
            const payload = {
                type: 'message',
                message,
                sender: username
            };
            this.ws.send(JSON.stringify(payload));
            this.messageInput.value = '';
        }
    }

    handleUsernameChange(e) {
        const username = e.target.value.trim();
        if (username && this.ws.readyState === WebSocket.OPEN) {
            // Optionally notify server about username (not required for raw ws example)
            // this.ws.send(JSON.stringify({ type: 'set-username', username }));
        }
    }

    handleClose() {
        this.addSystemMessage('Disconnected from server');
    }

    handleError(err) {
        console.error('WebSocket error:', err);
        this.addSystemMessage('WebSocket error');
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
    new WsChatClient();
});