import express from 'express';
import {
  getDoctorProfile,
  updateDoctorProfile,
  getAllDoctors,
  getDoctorById,
  getSpecializations,
  updateDoctorStatus,
} from '../controllers/doctorController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

// Public doctor discovery routes
router.get('/', getAllDoctors);
router.get('/specializations', getSpecializations);

// Doctor self-profile routes
router.get('/profile', protect, authorize('doctor'), getDoctorProfile);
router.put('/profile', protect, authorize('doctor'), updateDoctorProfile);

// Admin doctor verification & status update
router.get('/admin/all', protect, authorize('admin'), (req, res, next) => {
  req.query.status = 'all';
  getAllDoctors(req, res, next);
});
router.put('/:id/status', protect, authorize('admin'), updateDoctorStatus);
router.put('/:id/verify', protect, authorize('admin'), updateDoctorStatus);

// Single doctor profile (public)
router.get('/:id', getDoctorById);

export default router;
