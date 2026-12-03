import express from 'express';
import mongoose from 'mongoose';

const router = express.Router();

/**
 * @route   GET /api/health
 * @desc    System health check and database connectivity verification
 * @access  Public
 */
router.get('/', (req, res) => {
  const dbStatusMap = {
    0: 'Disconnected',
    1: 'Connected',
    2: 'Connecting',
    3: 'Disconnecting',
  };

  const dbState = mongoose.connection.readyState;
  const isDbConnected = dbState === 1;

  res.status(isDbConnected ? 200 : 503).json({
    success: true,
    service: 'MediSync Healthcare API',
    version: '1.0.0',
    status: isDbConnected ? 'Healthy' : 'Degraded',
    timestamp: new Date().toISOString(),
    uptimeSeconds: Math.floor(process.uptime()),
    database: {
      status: dbStatusMap[dbState] || 'Unknown',
      readyState: dbState,
      name: mongoose.connection.name || 'medisync',
      host: mongoose.connection.host || 'unknown',
    },
  });
});

export default router;
