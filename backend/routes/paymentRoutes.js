import express from 'express';
import {
  createPaymentOrder,
  verifyPayment,
  processPayAtClinic,
  settleClinicPayment,
  getPatientPaymentHistory,
  getDoctorEarnings,
  getAllPaymentsAdmin,
  refundPayment,
} from '../controllers/paymentController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

// Patient payment actions
router.post('/create-order', protect, authorize('patient'), createPaymentOrder);
router.post('/verify', protect, authorize('patient'), verifyPayment);
router.post('/pay-at-clinic', protect, authorize('patient'), processPayAtClinic);
router.get('/patient-history', protect, authorize('patient'), getPatientPaymentHistory);

// Doctor earnings & desk settlement
router.get('/doctor-earnings', protect, authorize('doctor'), getDoctorEarnings);
router.put('/:id/settle', protect, authorize('doctor', 'admin'), settleClinicPayment);

// Admin platform-wide payments
router.get('/admin-all', protect, authorize('admin'), getAllPaymentsAdmin);
router.get('/admin/all-payments', protect, authorize('admin'), getAllPaymentsAdmin);

// Refunds
router.post('/:id/refund', protect, authorize('doctor', 'admin'), refundPayment);

export default router;
