import express from 'express';
import {
  submitFeedback,
  respondToFeedback,
  getDoctorReviews,
  getDoctorFeedbackDashboard,
  getAllFeedbackAdmin,
} from '../controllers/feedbackController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

// Public doctor reviews lookup
router.get('/doctor/:doctorId', getDoctorReviews);

// Patient submit review
router.post('/', protect, authorize('patient'), submitFeedback);

// Doctor feedback console & response
router.get('/doctor-console', protect, authorize('doctor'), getDoctorFeedbackDashboard);
router.post('/:id/response', protect, authorize('doctor'), respondToFeedback);

// Admin moderation
router.get('/admin/all', protect, authorize('admin'), getAllFeedbackAdmin);

export default router;
