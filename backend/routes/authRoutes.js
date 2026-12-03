import express from 'express';
import {
  register,
  login,
  getMe,
  updateProfile,
  changePassword,
} from '../controllers/authController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

// Public routes
router.post('/register', register);
router.post('/login', login);

// Protected routes (any authenticated user)
router.get('/me', protect, getMe);
router.put('/profile', protect, updateProfile);
router.put('/change-password', protect, changePassword);

// Role-based authorization test endpoints
router.get('/patient-only', protect, authorize('patient'), (req, res) => {
  res.json({ success: true, message: 'Access granted to Patient portal endpoint', user: req.user.name });
});

router.get('/doctor-only', protect, authorize('doctor'), (req, res) => {
  res.json({ success: true, message: 'Access granted to Doctor portal endpoint', user: req.user.name });
});

router.get('/admin-only', protect, authorize('admin'), (req, res) => {
  res.json({ success: true, message: 'Access granted to Admin dashboard endpoint', user: req.user.name });
});

export default router;
