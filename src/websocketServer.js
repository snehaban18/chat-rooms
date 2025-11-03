import { WebSocketServer, WebSocket } from 'ws';

class WSServer {
    constructor() {
        this.clients = new Set();
    }

    initialize(server) {
        this.wss = new WebSocketServer({ server });
        this.setupEventHandlers();
        console.log('WebSocket server initialized');
    }

    setupEventHandlers() {
        this.wss.on('connection', (ws) => this.handleConnection(ws));
        this.wss.on('close', () => {
            console.log("Websocket server closed.");
            this.clients = null;
        })
    }

    handleConnection(ws) {
        // Add new client to the set
        this.clients.add(ws);
        console.log('New client connected');

        // Send welcome message to the new client
        this.sendToClient(ws, {
            type: 'info',
            message: 'Welcome to the chat room!'
        });

        // Broadcast new user joined message
        this.broadcastMessage({
            type: 'info',
            message: 'A new user has joined the chat'
        }, ws);

        // Setup message handler
        ws.on('message', (data) => this.handleMessage(data));

        // Setup disconnection handler
        ws.on('close', () => this.handleDisconnection(ws));

        // Setup error handler
        ws.on('error', (error) => this.handleError(ws, error));
    }

    handleMessage(data) {
        try {
            const message = JSON.parse(data);
            this.broadcastMessage({
                type: 'message',
                message: message.message,
                sender: message.sender
            }, null);
        } catch (error) {
            console.error('Error parsing message:', error);
        }
    }

    handleDisconnection(ws) {
        this.clients.delete(ws);
        console.log('Client disconnected');
        this.broadcastMessage({
            type: 'info',
            message: 'A user has left the chat'
        }, null);
    }

    handleError(ws, error) {
        console.error('WebSocket error:', error);
        this.clients.delete(ws);
    }

    sendToClient(client, message) {
        if (client.readyState === WebSocket.OPEN) {
            client.send(JSON.stringify(message));
        }
    }

    broadcastMessage(message, exclude) {
        this.clients.forEach((client) => {
            if (client !== exclude) {
                this.sendToClient(client, message);
            }
        });
    }
}

export default new WSServer();

/*
const wss = new WebSocketServer({server});
wss.on("connection", (ws) => {

    // welcome curr user, add to list of clients
    // broadcast to all others that new user has joined

    ws.on("message", (data) => {
        
    });

    ws.on("error", (data) => {
        // log error, drop client
    });

    ws.on("close", (data) => {
        // delete from clients
        // broadcast to all clients that user has left
    });
})
 */