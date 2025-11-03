import express from 'express';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
// import chatServer from './src/websocketServer.js';
import chatServer from './src/socketioServer.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
console.log(__filename, __dirname);

const app = express();
const port = process.env.PORT || 3000;

// Serve static files from the public directory
app.use(express.static(join(__dirname, 'public')));

// Explicitly serving static files from /public
// app.get('/', (req, res) => {
//     res.sendFile(join(__dirname, 'public', 'index.html'));
// });


// Create HTTP server
const server = app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
});

chatServer.initialize(server);

