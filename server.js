const express = require('express');
const http = require('http');
const path = require('path');
const { Server } = require('socket.io');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"]
    }
});

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, '.')));

// Socket.IO Connection
io.on('connection', (socket) => {
    console.log('A user connected:', socket.id);

    // Monitor active users (simplified)
    const activeUsers = io.engine.clientsCount;
    io.emit('stats:update', { activeUsers });

    socket.on('disconnect', () => {
        console.log('User disconnected:', socket.id);
        io.emit('stats:update', { activeUsers: io.engine.clientsCount });
    });
});

// API Routes
app.post('/api/ai/chat', (req, res) => {
    const { message } = req.body;

    // Simulate AI delay and response
    setTimeout(() => {
        const responses = [
            "Bu juda qiziq savol! Psixologiya nuqtai nazaridan yondashadigan bo'lsak...",
            "Tushunarli. Sizning holatingizda quyidagi tavsiyalarni berishim mumkin...",
            "Kechirasiz, men hali o'rganish jarayonidaman, lekin bu haqda ma'lumot izlab ko'raman.",
            "Sizning fikringizga qo'shilaman. Bu mavzu bo'yicha yana nimalarni bilishni istaysiz?",
            "Rahmat! Yana qanday yordam bera olaman?"
        ];
        const randomResponse = responses[Math.floor(Math.random() * responses.length)];

        res.json({
            content: randomResponse,
            timestamp: new Date().toISOString()
        });
    }, 1500);
});

// Serve index.html for root
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Handle 404
app.use((req, res) => {
    res.status(404).send('Sahifa topilmadi');
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    console.log(`Open http://localhost:${PORT} in your browser`);
});
