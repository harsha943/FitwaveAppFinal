import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import apiRoutes from './routes/apiRoutes.js';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config();

const app = express();
const server = http.createServer(app);

// Configure CORS
app.use(cors());

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Serve uploaded profile photos
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Set up routes
app.use('/api', apiRoutes);

// Simple healthcheck
app.get('/', (req, res) => {
  res.send('Fitwave API Server is running');
});

// Configure Socket.io
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE']
  }
});

// Attach io instance to express app so routes can access it
app.set('socketio', io);

// Socket.io Connection Logic
io.on('connection', (socket) => {
  console.log(`Socket client connected: ${socket.id}`);

  // User joins a room representing their userId
  socket.on('join', (userId) => {
    if (userId) {
      socket.join(userId);
      console.log(`Socket ${socket.id} joined room (userId): ${userId}`);
    }
  });

  // Handle manual steps or state sync triggers directly via WebSocket if desired
  socket.on('liveStepSync', (data) => {
    const { userId, steps, caloriesBurned } = data;
    if (userId) {
      // Broadcast to other devices in the user's room
      socket.to(userId).emit('healthSync', { steps, caloriesBurned });
    }
  });

  socket.on('disconnect', () => {
    console.log(`Socket client disconnected: ${socket.id}`);
  });
});

// Connect to MongoDB
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/fitwave';
mongoose.connect(MONGODB_URI)
  .then(() => console.log('Connected to MongoDB successfully.'))
  .catch((err) => {
    console.error('MongoDB connection error. Make sure MongoDB is running locally! Running server in offline-mode.', err.message);
  });

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Fitwave Server is running on port ${PORT}`);
});
