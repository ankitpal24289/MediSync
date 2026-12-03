import express from 'express';
import {
  bookAppointment,
  getMyPatientAppointments,
  getDoctorAppointments,
  getAppointmentById,
  rescheduleAppointment,
  cancelAppointment,
  updateAppointmentStatus,
  getAllAppointments,
} from '../controllers/appointmentController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

// Patient appointment endpoints
router.post('/', protect, authorize('patient'), bookAppointment);
router.get('/my-appointments', protect, authorize('patient'), getMyPatientAppointments);

// Doctor appointment endpoints
router.get('/doctor-appointments', protect, authorize('doctor'), getDoctorAppointments);

// Admin appointments view
router.get('/', protect, authorize('admin'), getAllAppointments);

// Shared protected appointment endpoints
router.get('/:id', protect, getAppointmentById);
router.put('/:id/reschedule', protect, rescheduleAppointment);
router.put('/:id/cancel', protect, cancelAppointment);
router.put('/:id/status', protect, authorize('doctor', 'admin'), updateAppointmentStatus);

export default router;
