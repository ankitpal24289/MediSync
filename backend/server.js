import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import dotenv from 'dotenv';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';

import { connectDB } from './config/db.js';
import { notFound, errorHandler } from './middleware/errorMiddleware.js';
import healthRoutes from './routes/healthRoutes.js';
import authRoutes from './routes/authRoutes.js';
import patientRoutes from './routes/patientRoutes.js';
import doctorRoutes from './routes/doctorRoutes.js';
import availabilityRoutes from './routes/availabilityRoutes.js';
import appointmentRoutes from './routes/appointmentRoutes.js';
import queueRoutes from './routes/queueRoutes.js';
import paymentRoutes from './routes/paymentRoutes.js';
import feedbackRoutes from './routes/feedbackRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import waitlistRoutes from './routes/waitlistRoutes.js';
import recommendationRoutes from './routes/recommendationRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import { seedDemoUsers } from './utils/seedData.js';

// Load environment variables
dotenv.config();

// Connect to MongoDB and seed demo accounts
const initApp = async () => {
  await connectDB();
  await seedDemoUsers();
};

initApp();

// Initialize Express app
const app = express();
const server = http.createServer(app);

// Initialize Socket.IO
const io = new Server(server, {
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    methods: ['GET', 'POST'],
    credentials: true,
  },
});

// Trust the first proxy (Render, Railway, etc.) so rate limiting and
// client IPs use the real visitor address instead of the proxy's.
app.set('trust proxy', 1);

// Basic Rate Limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many requests from this IP, please try again after 15 minutes',
  },
});

// Middleware
app.use(limiter);

app.use(
  cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true,
  })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

if (process.env.NODE_ENV !== 'production') {
  app.use(morgan('dev'));
}

// ============================================================
// SOCKET.IO CONNECTION + REAL-TIME CONSULTATION
// ============================================================

io.on('connection', (socket) => {
  console.log(`[MediSync Socket] Client connected: ${socket.id}`);

  // ==========================================================
  // OUTPATIENT QUEUE
  // ==========================================================

  socket.on('join_queue', ({ doctorId, date }) => {
    if (doctorId && date) {
      const room = `queue:${doctorId}:${date}`;

      socket.join(room);

      console.log(
        `[MediSync Socket] Client ${socket.id} joined ${room}`
      );
    }
  });

  socket.on('leave_queue', ({ doctorId, date }) => {
    if (doctorId && date) {
      const room = `queue:${doctorId}:${date}`;

      socket.leave(room);

      console.log(
        `[MediSync Socket] Client ${socket.id} left ${room}`
      );
    }
  });

  // ==========================================================
  // LIVE TELEHEALTH CONSULTATION ROOM
  // ==========================================================

  socket.on('join_consultation', ({ appointmentId }) => {
    if (!appointmentId) return;

    const room = `consultation:${appointmentId}`;

    // Find users already inside this consultation room
    const roomMembers = io.sockets.adapter.rooms.get(room);

    const existingPeers = roomMembers
      ? [...roomMembers]
      : [];

    // Only doctor + patient are allowed
    if (existingPeers.length >= 2) {
      socket.emit('consultation:full');

      console.log(
        `[MediSync Socket] Consultation room full: ${room}`
      );

      return;
    }

    // Join room
    socket.join(room);

    console.log(
      `[MediSync Socket] Client ${socket.id} joined ${room}`
    );

    // Tell the newly joined client about existing participant
    socket.emit('consultation:peers', {
      peers: existingPeers.filter(
        (peerId) => peerId !== socket.id
      ),
    });

    // Tell existing participant that someone joined
    socket.to(room).emit('consultation:peer-joined', {
      peerId: socket.id,
    });
  });

  // ==========================================================
  // LEAVE CONSULTATION
  // ==========================================================

  socket.on('leave_consultation', ({ appointmentId }) => {
    if (!appointmentId) return;

    const room = `consultation:${appointmentId}`;

    socket.leave(room);

    socket.to(room).emit('consultation:peer-left', {
      peerId: socket.id,
    });

    console.log(
      `[MediSync Socket] Client ${socket.id} left ${room}`
    );
  });

  // ==========================================================
  // WEBRTC OFFER
  // ==========================================================

  socket.on(
    'webrtc:offer',
    ({ appointmentId, targetPeerId, offer }) => {
      if (
        !appointmentId ||
        !targetPeerId ||
        !offer
      ) {
        return;
      }

      const room = `consultation:${appointmentId}`;

      const members =
        io.sockets.adapter.rooms.get(room);

      // Make sure both peers are actually in the room
      if (
        !members ||
        !members.has(socket.id) ||
        !members.has(targetPeerId)
      ) {
        return;
      }

      io.to(targetPeerId).emit(
        'webrtc:offer',
        {
          appointmentId,
          fromPeerId: socket.id,
          offer,
        }
      );

      console.log(
        `[MediSync WebRTC] Offer ${socket.id} -> ${targetPeerId}`
      );
    }
  );

  // ==========================================================
  // WEBRTC ANSWER
  // ==========================================================

  socket.on(
    'webrtc:answer',
    ({ appointmentId, targetPeerId, answer }) => {
      if (
        !appointmentId ||
        !targetPeerId ||
        !answer
      ) {
        return;
      }

      const room = `consultation:${appointmentId}`;

      const members =
        io.sockets.adapter.rooms.get(room);

      if (
        !members ||
        !members.has(socket.id) ||
        !members.has(targetPeerId)
      ) {
        return;
      }

      io.to(targetPeerId).emit(
        'webrtc:answer',
        {
          appointmentId,
          fromPeerId: socket.id,
          answer,
        }
      );

      console.log(
        `[MediSync WebRTC] Answer ${socket.id} -> ${targetPeerId}`
      );
    }
  );

  // ==========================================================
  // WEBRTC ICE CANDIDATE
  // ==========================================================

  socket.on(
    'webrtc:ice-candidate',
    ({
      appointmentId,
      targetPeerId,
      candidate,
    }) => {
      if (
        !appointmentId ||
        !targetPeerId ||
        !candidate
      ) {
        return;
      }

      const room = `consultation:${appointmentId}`;

      const members =
        io.sockets.adapter.rooms.get(room);

      if (
        !members ||
        !members.has(socket.id) ||
        !members.has(targetPeerId)
      ) {
        return;
      }

      io.to(targetPeerId).emit(
        'webrtc:ice-candidate',
        {
          appointmentId,
          fromPeerId: socket.id,
          candidate,
        }
      );
    }
  );

  // ==========================================================
  // PRIVATE USER NOTIFICATION ROOM
  // ==========================================================

  socket.on('join_user', ({ userId }) => {
    if (userId) {
      const room = `user:${userId}`;

      socket.join(room);

      console.log(
        `[MediSync Socket] User ${userId} joined room ${room}`
      );
    }
  });

  socket.on('leave_user', ({ userId }) => {
    if (userId) {
      const room = `user:${userId}`;

      socket.leave(room);
    }
  });

  // ==========================================================
  // DISCONNECT
  // ==========================================================

  socket.on('disconnect', () => {
    console.log(
      `[MediSync Socket] Client disconnected: ${socket.id}`
    );
  });
});

// Make Socket.IO available to controllers
app.set('io', io);

// ============================================================
// API ROUTES
// ============================================================

app.use('/api/health', healthRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/patients', patientRoutes);
app.use('/api/doctors', doctorRoutes);
app.use('/api/availability', availabilityRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/queue', queueRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/feedback', feedbackRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/waitlist', waitlistRoutes);
app.use('/api/recommendations', recommendationRoutes);
app.use('/api/admin', adminRoutes);

// ============================================================
// ROOT ROUTE
// ============================================================

app.get('/', (req, res) => {
  res.json({
    message:
      'Welcome to MediSync Smart Healthcare Appointment & Scheduling API',
    status: 'Running',
    docs: '/api/health',
  });
});

// ============================================================
// ERROR HANDLING
// ============================================================

app.use(notFound);
app.use(errorHandler);

// ============================================================
// SERVER
// ============================================================

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(
    `[MediSync Server] Server running in ${
      process.env.NODE_ENV || 'development'
    } mode on port ${PORT}`
  );
});

// ============================================================
// GRACEFUL SHUTDOWN
// ============================================================

process.on('SIGINT', async () => {
  console.log(
    '\n[MediSync Server] Shutting down gracefully...'
  );

  server.close(() => {
    console.log(
      '[MediSync Server] HTTP server closed.'
    );

    process.exit(0);
  });
});