import express from 'express';
import {
  getQueueStatus,
  callNextPatient,
  callSpecificToken,
  updateQueueStatus,
} from '../controllers/queueController.js';
import { protect, authorize, protectOptional } from '../middleware/authMiddleware.js';

const router = express.Router();

// Public/Personalized queue status
router.get('/:doctorId/:date', protectOptional, getQueueStatus);

// Doctor & Admin queue operations
router.post('/call-next', protect, authorize('doctor', 'admin'), callNextPatient);
router.post('/call-token', protect, authorize('doctor', 'admin'), callSpecificToken);
router.put('/status', protect, authorize('doctor', 'admin'), updateQueueStatus);

export default router;
