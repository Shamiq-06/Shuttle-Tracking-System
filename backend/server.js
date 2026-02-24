const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const http = require('http');
const socketIO = require('socket.io');
require('dotenv').config();

const app = express();
const server = http.createServer(app);
const io = socketIO(server, {
  cors: {
    origin: [process.env.CLIENT_URL, process.env.MOBILE_APP_URL],
    methods: ['GET', 'POST'],
    credentials: true
  }
});

// Middleware
app.use(helmet());
app.use(cors());
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// MongoDB Connection
mongoose.connect(process.env.MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(() => console.log('✅ MongoDB Connected Successfully'))
.catch(err => {
  console.error('❌ MongoDB Connection Error:', err);
  process.exit(1);
});

// Make io accessible to routes
app.set('io', io);

// Import Routes
const routeRoutes = require('./routes/routeRoutes');
const stopRoutes = require('./routes/stopRoutes');
const shuttleRoutes = require('./routes/shuttleRoutes');
const driverRoutes = require('./routes/driverRoutes');
const tripRoutes = require('./routes/tripRoutes');
const trackingRoutes = require('./routes/trackingRoutes');
const authRoutes = require('./routes/authRoutes');

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/routes', routeRoutes);
app.use('/api/stops', stopRoutes);
app.use('/api/shuttles', shuttleRoutes);
app.use('/api/drivers', driverRoutes);
app.use('/api/trips', tripRoutes);
app.use('/api/tracking', trackingRoutes);

// Health Check
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'Shuttle Tracking API is running',
    timestamp: new Date().toISOString()
  });
});

// Socket.IO for Real-time Tracking
io.on('connection', (socket) => {
  console.log('🔌 New client connected:', socket.id);

  // Join shuttle tracking room
  socket.on('track_shuttle', (shuttleId) => {
    socket.join(`shuttle_${shuttleId}`);
    console.log(`📍 Client tracking shuttle: ${shuttleId}`);
  });

  // Stop tracking shuttle
  socket.on('stop_tracking', (shuttleId) => {
    socket.leave(`shuttle_${shuttleId}`);
    console.log(`🛑 Client stopped tracking shuttle: ${shuttleId}`);
  });

  // Receive location updates from shuttle/driver
  socket.on('update_location', async (data) => {
    const { shuttleId, latitude, longitude, heading, speed } = data;
    
    // Broadcast to all clients tracking this shuttle
    io.to(`shuttle_${shuttleId}`).emit('location_update', {
      shuttleId,
      latitude,
      longitude,
      heading,
      speed,
      timestamp: new Date().toISOString()
    });
  });

  socket.on('disconnect', () => {
    console.log('🔌 Client disconnected:', socket.id);
  });
});

// 404 Handler
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

// Error Handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({ 
    message: err.message || 'Internal Server Error',
    error: process.env.NODE_ENV === 'development' ? err : {}
  });
});

// Start Server
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`🌍 Environment: ${process.env.NODE_ENV}`);
});
