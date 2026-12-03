import express from 'express';
import {
  joinWaitlist,
  getMyWaitlist,
  leaveWaitlist,
  getDoctorWaitlist,
} from '../controllers/waitlistController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.post('/join', authorize('patient'), joinWaitlist);
router.get('/my-waitlist', authorize('patient'), getMyWaitlist);
router.delete('/:id', authorize('patient'), leaveWaitlist);
router.get('/doctor', authorize('doctor', 'admin'), getDoctorWaitlist);

export default router;
