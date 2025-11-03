import { Server } from 'socket.io';

class SocketIOServer {
    constructor() {
        this.activeUsers = new Map();
    }

    initialize(server) {
        this.io = new Server(server);
        this.setupEventHandlers();
        console.log('Socket.IO server initialized');
    }

    setupEventHandlers() {
        this.io.on('connection', (socket) => {
            console.log('New client connected');
            // Send welcome message
            socket.emit('message', {
                type: 'info',
                message: 'Welcome to the chat room!'
            });

            // Handle user join (store username and optional room)
            // payload can be a string (username) or an object { username, room }
            socket.on('join', (payload) => {
                let name = null;
                let room = 'lobby';
                if (typeof payload === 'string') {
                    name = payload.trim();
                } else if (payload && typeof payload === 'object') {
                    if (typeof payload.username === 'string') name = payload.username.trim();
                    if (typeof payload.room === 'string' && payload.room.trim()) room = payload.room.trim();
                }

                if (name) {
                    // Track username
                    this.activeUsers.set(socket.id, name);

                    // Leave any previous rooms (except the socket's own room)
                    const previousRooms = Array.from(socket.rooms).filter(r => r !== socket.id && r !== room);
                    previousRooms.forEach(oldRoom => {
                        socket.leave(oldRoom);
                        // Notify users remaining in the old room that this user left
                        socket.to(oldRoom).emit('message', {
                            type: 'info',
                            message: `${name} has left the chat (${oldRoom})`
                        });
                    });

                    // Join the new room
                    socket.join(room);

                    // Notify others in the room
                    socket.to(room).emit('message', {
                        type: 'info',
                        message: `${name} has joined the chat (${room})`
                    });

                    // Send current active users in the room to the new user
                    const usersInRoom = Array.from(this.activeUsers.entries())
                        .filter(([id]) => {
                            const s = this.io.sockets.sockets.get(id);
                            return s && s.rooms && s.rooms.has(room);
                        })
                        .map(([, uname]) => uname);

                    socket.emit('activeUsers', usersInRoom);
                }
            });

            // Handle messages
            socket.on('message', (data) => {
                const sender = this.activeUsers.get(socket.id) || (data && data.sender) || 'Anonymous';
                const message = data && data.message ? data.message : '';

                // Determine rooms socket is in (exclude its own id room)
                const rooms = Array.from(socket.rooms).filter(r => r !== socket.id);
                if (rooms.length > 0) {
                    // Emit to all rooms the socket is currently in
                    rooms.forEach(room => {
                        this.io.to(room).emit('message', {
                            type: 'message',
                            message,
                            sender
                        });
                    });
                } else {
                    // No room => broadcast to all
                    this.io.emit('message', {
                        type: 'message',
                        message,
                        sender
                    });
                }
            });

            // Handle disconnection
            socket.on('disconnect', () => {
                const username = this.activeUsers.get(socket.id);
                if (username) {
                    this.activeUsers.delete(socket.id);
                    this.io.emit('message', {
                        type: 'info',
                        message: `${username} has left the chat`
                    });
                } else {
                    // generic disconnect
                    this.io.emit('message', {
                        type: 'info',
                        message: 'A user has left the chat'
                    });
                }
                console.log('Client disconnected');
            });
        });
    }
}

export default new SocketIOServer();