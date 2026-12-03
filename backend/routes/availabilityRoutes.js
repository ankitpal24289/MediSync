import express from 'express';
import {
  getMyAvailability,
  updateMyAvailability,
  getDoctorAvailability,
  getDoctorSlots,
  blockDoctorDate,
  unblockDoctorDate,
} from '../controllers/availabilityController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

// Doctor self-availability routes
router.get('/me', protect, authorize('doctor'), getMyAvailability);
router.put('/me', protect, authorize('doctor'), updateMyAvailability);
router.post('/block-date', protect, authorize('doctor'), blockDoctorDate);
router.delete('/unblock-date', protect, authorize('doctor'), unblockDoctorDate);

// Public doctor slot query routes
router.get('/doctor/:doctorId', getDoctorAvailability);
router.get('/doctor/:doctorId/slots', getDoctorSlots);

export default router;
