import express from 'express';
import {
  getSpecialtyRecommendations,
  getSmartSlotRecommendations,
} from '../controllers/recommendationController.js';

const router = express.Router();

// Symptom to medical specialization recommendations
router.post('/specialties', getSpecialtyRecommendations);

// Smart optimal appointment slot recommendations
router.get('/smart-slots', getSmartSlotRecommendations);

export default router;
