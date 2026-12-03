import express from 'express';
import {
  getPatientProfile,
  updatePatientProfile,
  getAllPatients,
  getPatientById,
} from '../controllers/patientController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

// Patient self-profile routes
router.get('/profile', protect, authorize('patient'), getPatientProfile);
router.put('/profile', protect, authorize('patient'), updatePatientProfile);

// Admin-only patient list
router.get('/', protect, authorize('admin'), getAllPatients);

// Patient details (Admin or Doctor)
router.get('/:id', protect, authorize('admin', 'doctor'), getPatientById);

export default router;
