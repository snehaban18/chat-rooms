# Chat Rooms

A small example chat application built with Node.js and Express that demonstrates real-time communication using either:

- raw WebSocket (`ws`) server
- Socket.IO server

This repository contains both server implementations and two corresponding client implementations so you can switch between them for testing and comparison.

## Project structure

- `index.js` — Express HTTP server that serves files from `public/`. Import either `./src/websocketServer.js` or `./src/socketioServer.js` at the top to choose the server implementation.
- `public/` — Client-side files (HTML/CSS/JS):
	- `index.html` — Web UI (room input, username, messages)
	- `js/wsClient.js` — client implemented against a raw WebSocket server
	- `js/socketioClient.js` — client implemented against a Socket.IO server
	- `styles/main.css` — basic styles
- `src/websocketServer.js` — WebSocket (ws) server implementation
- `src/socketioServer.js` — Socket.IO server implementation (supports chat rooms)

## Features

- Real-time chat between connected clients
- Room support (Socket.IO implementation): clients can join named rooms and messages are scoped to the room
- Small, modular client implementations so you can compare raw WebSocket behavior vs Socket.IO

## Quick start

1. Install dependencies:

```bash
npm install
```

2. Choose the server implementation in `index.js` by importing the file you want:

```js
// WebSocket (ws)
import chatServer from './src/websocketServer.js';
// Socket.IO
import chatServer from './src/socketioServer.js';
```

3. Start the server:

```bash
npm start
```

4. Open a browser to http://localhost:3000 and open multiple windows/tabs to test messaging.

## Switching clients

- If you use the Socket.IO server, make sure `public/index.html` includes the Socket.IO client (`/socket.io/socket.io.js`) and loads `public/js/socketioClient.js`.
- If you use the WebSocket server, load `public/js/wsClient.js` instead and remove the Socket.IO client script.

## Rooms

- The Socket.IO server supports rooms. Enter a room name in the UI (or use the default `lobby`) and click the "Switch room" button to move between rooms.
- The `ws` (raw WebSocket) implementation does not include automatic room management by default. If you need room-like behavior with `ws`, you'll have to manage room sets on the server side (the repo currently contains only the Socket.IO room implementation).

