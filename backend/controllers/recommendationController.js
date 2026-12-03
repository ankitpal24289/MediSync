import {
  matchSymptomsToSpecialties,
  recommendSmartSlots,
  MEDICAL_DISCLAIMER,
} from '../services/recommendationService.js';

/**
 * @desc    Get rule-based medical specialization recommendations from natural language symptoms
 * @route   POST /api/recommendations/specialties
 * @access  Public
 */
export const getSpecialtyRecommendations = async (req, res, next) => {
  try {
    const { symptoms } = req.body;

    if (!symptoms || !symptoms.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a symptom description to get recommendations.',
        disclaimer: MEDICAL_DISCLAIMER,
      });
    }

    const result = await matchSymptomsToSpecialties(symptoms);

    res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get optimal smart slot recommendations based on availability and patient preferences
 * @route   GET /api/recommendations/smart-slots
 * @access  Public
 */
export const getSmartSlotRecommendations = async (req, res, next) => {
  try {
    const {
      doctorId,
      preferredTime = 'any',
      consultationType = 'online',
      date = null,
    } = req.query;

    if (!doctorId) {
      return res.status(400).json({
        success: false,
        message: 'Doctor ID is required for slot recommendations.',
      });
    }

    const result = await recommendSmartSlots({
      doctorId,
      preferredTime,
      consultationType,
      targetDate: date || null,
    });

    res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
};

export default {
  getSpecialtyRecommendations,
  getSmartSlotRecommendations,
};
