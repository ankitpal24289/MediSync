import express from 'express';
import {
  getAdminStats,
  getAdminPatients,
  getAdminAppointments,
  adminCancelAppointment,
  getAdminFeedback,
  deleteAdminFeedback,
} from '../controllers/adminController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

// All admin routes require valid JWT auth and role === 'admin'
router.use(protect);
router.use(authorize('admin'));

// System KPI & Recharts analytics
router.get('/stats', getAdminStats);

// Patients Management
router.get('/patients', getAdminPatients);

// Global Appointments Management
router.get('/appointments', getAdminAppointments);
router.put('/appointments/:id/cancel', adminCancelAppointment);

// Feedback Moderation
router.get('/feedback', getAdminFeedback);
router.delete('/feedback/:id', deleteAdminFeedback);

export default router;
