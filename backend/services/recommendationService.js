import Specialization from '../models/Specialization.js';
import Doctor from '../models/Doctor.js';
import { generateSlotsForDoctor, formatTime12Hour, getTimePeriod } from './slotService.js';

/**
 * Standard Medical Disclaimer required for all smart recommendations
 */
export const MEDICAL_DISCLAIMER =
  'MediSync Smart Recommendation provides automated appointment scheduling navigation and is NOT a medical diagnosis, clinical evaluation, or treatment prescription. If you are experiencing acute pain, severe shortness of breath, chest pressure, or another medical emergency, please call local emergency services immediately.';

/**
 * Enhanced dictionary of medical symptom keywords and rules
 */
const SYMPTOM_RULES = [
  {
    specialty: 'Neurology',
    keywords: [
      'headache', 'headaches', 'migraine', 'migraines', 'dizziness', 'vertigo',
      'numbness', 'seizure', 'seizures', 'memory loss', 'forgetfulness',
      'nerve pain', 'tremor', 'tremors', 'fainting', 'blackout', 'tingling'
    ],
    explanation: 'Neurologists diagnose and treat conditions affecting the brain, nerves, and cranial pain pathways.',
  },
  {
    specialty: 'Cardiology',
    keywords: [
      'chest pain', 'chest tightness', 'heart', 'heart palpitations', 'palpitation',
      'shortness of breath', 'high blood pressure', 'hypertension', 'cholesterol',
      'irregular heartbeat', 'cardiac', 'swollen ankles'
    ],
    explanation: 'Cardiologists specialize in heart performance, blood circulation, and cardiovascular disease prevention.',
  },
  {
    specialty: 'Dermatology',
    keywords: [
      'skin', 'rash', 'rashes', 'acne', 'pimple', 'pimples', 'itching', 'itchy',
      'eczema', 'psoriasis', 'mole', 'moles', 'hair loss', 'scalp', 'dandruff',
      'hives', 'skin lesion', 'burn'
    ],
    explanation: 'Dermatologists diagnose and treat medical disorders of the skin, hair, and nails.',
  },
  {
    specialty: 'Orthopedics',
    keywords: [
      'joint', 'joints', 'bone', 'bones', 'knee pain', 'back pain', 'lower back',
      'fracture', 'arthritis', 'spine', 'shoulder pain', 'ligament', 'sprain',
      'stiff neck', 'swollen knee', 'walking pain'
    ],
    explanation: 'Orthopedic specialists treat injuries and disorders of bones, joints, ligaments, and tendons.',
  },
  {
    specialty: 'Pediatrics',
    keywords: [
      'child', 'baby', 'toddler', 'infant', 'kid', 'pediatric', 'vaccination',
      'child fever', 'growth milestones', 'crying infant', 'pediatric cough'
    ],
    explanation: 'Pediatricians specialize in preventive healthcare, physical growth, and illnesses in infants and children.',
  },
  {
    specialty: 'General Physician',
    keywords: [
      'fever', 'cold', 'flu', 'cough', 'coughing', 'sore throat', 'fatigue',
      'weakness', 'tiredness', 'body ache', 'chills', 'vomiting', 'nausea',
      'infection', 'general checkup', 'routine check', 'malaise'
    ],
    explanation: 'General Physicians evaluate broad symptoms, acute viral illnesses, and primary health wellness.',
  },
  {
    specialty: 'ENT',
    keywords: [
      'ear', 'ear pain', 'hearing', 'tinnitus', 'ear infection', 'nose',
      'runny nose', 'sinus', 'sinusitis', 'nasal blockage', 'throat',
      'tonsils', 'tonsillitis', 'hoarseness', 'swallowing pain'
    ],
    explanation: 'ENT specialists diagnose and manage ear infections, sinus pressure, and upper respiratory conditions.',
  },
  {
    specialty: 'Psychiatry',
    keywords: [
      'anxiety', 'stress', 'depression', 'depressed', 'panic attack', 'insomnia',
      'sleep problem', 'cannot sleep', 'mood swings', 'bipolar', 'mental health',
      'burnout', 'adhd', 'hallucination'
    ],
    explanation: 'Psychiatrists and mental health professionals evaluate psychological stress, mood balance, and sleep.',
  },
];

/**
 * Match patient natural language query to relevant specialties
 * @param {string} queryText - e.g. "I have severe migraines and frequent headaches"
 * @returns {Promise<object>} Ranked recommendations and matched doctors
 */
export const matchSymptomsToSpecialties = async (queryText) => {
  if (!queryText || typeof queryText !== 'string' || !queryText.trim()) {
    return {
      query: '',
      matches: [],
      recommendedDoctors: [],
      disclaimer: MEDICAL_DISCLAIMER,
    };
  }

  const cleanQuery = queryText.toLowerCase().replace(/[^\w\s]/g, ' ');
  const words = cleanQuery.split(/\s+/).filter(Boolean);

  // Fetch all registered specializations from MongoDB for dynamic coverage
  const dbSpecializations = await Specialization.find();
  const dbMap = {};
  dbSpecializations.forEach((s) => {
    dbMap[s.name.toLowerCase()] = s;
  });

  const scoredMatches = [];

  for (const rule of SYMPTOM_RULES) {
    let score = 0;
    const matchedKeywords = [];

    for (const kw of rule.keywords) {
      if (cleanQuery.includes(kw)) {
        // Phrase match weighted heavier
        const wordCount = kw.split(' ').length;
        score += wordCount * 15;
        matchedKeywords.push(kw);
      }
    }

    if (score > 0) {
      // Calculate confidence (capped at 98% to reflect heuristic nature)
      const confidence = Math.min(98, Math.max(35, Math.round((score / 30) * 85)));

      const dbRecord =
        dbMap[rule.specialty.toLowerCase()] ||
        dbSpecializations.find((s) => s.name.toLowerCase().includes(rule.specialty.toLowerCase()));

      scoredMatches.push({
        specialty: rule.specialty,
        displayName: dbRecord?.name || rule.specialty,
        iconName: dbRecord?.iconName || 'Stethoscope',
        confidence,
        score,
        matchedKeywords: Array.from(new Set(matchedKeywords)),
        explanation: rule.explanation,
        description: dbRecord?.description || rule.explanation,
      });
    }
  }

  // Sort by highest matching score
  scoredMatches.sort((a, b) => b.score - a.score);

  // If no specific match, default to General Physician
  if (scoredMatches.length === 0) {
    scoredMatches.push({
      specialty: 'General Physician',
      displayName: 'General Physician',
      iconName: 'Stethoscope',
      confidence: 50,
      score: 10,
      matchedKeywords: ['general inquiry'],
      explanation: 'For symptoms not explicitly matching a specific specialist, a General Physician consultation provides primary evaluation and referral.',
      description: 'Primary care physician for comprehensive health checkups.',
    });
  }

  // Find top verified doctors for the top matched specialties
  const topSpecialties = scoredMatches.slice(0, 2).map((m) => m.specialty);
  const recommendedDoctors = await Doctor.find({
    specialization: { $in: topSpecialties.map((s) => new RegExp(s, 'i')) },
    isApproved: true,
  })
    .populate('user', 'name email avatar phone')
    .sort({ ratingAvg: -1, experienceYears: -1 })
    .limit(4);

  return {
    query: queryText.trim(),
    matches: scoredMatches,
    recommendedDoctors,
    disclaimer: MEDICAL_DISCLAIMER,
  };
};

/**
 * Recommend optimal appointment slots using doctor availability,
 * preferred time of day, and slot distribution heuristics
 *
 * @param {object} params
 * @param {string} params.doctorId
 * @param {string} [params.preferredTime='any'] - 'morning' | 'afternoon' | 'evening' | 'any'
 * @param {string} [params.consultationType='online'] - 'online' | 'offline'
 * @param {string} [params.targetDate] - Optional specific date (YYYY-MM-DD)
 * @returns {Promise<object>} Ranked top recommendations
 */
export const recommendSmartSlots = async ({
  doctorId,
  preferredTime = 'any',
  consultationType = 'online',
  targetDate = null,
}) => {
  const doctor = await Doctor.findById(doctorId).populate('user', 'name');
  if (!doctor) {
    throw new Error('Doctor not found.');
  }

  const evaluatedSlots = [];
  const datesToScan = [];

  if (targetDate) {
    datesToScan.push(targetDate);
  } else {
    // Scan next 7 days starting tomorrow
    for (let i = 1; i <= 7; i++) {
      const d = new Date();
      d.setDate(d.getDate() + i);
      datesToScan.push(d.toISOString().split('T')[0]);
    }
  }

  for (let idx = 0; idx < datesToScan.length; idx++) {
    const curDate = datesToScan[idx];
    try {
      const generated = await generateSlotsForDoctor(doctorId, curDate, consultationType);

      if (generated.isWorking && Array.isArray(generated.slots)) {
        const availableSlots = generated.slots.filter((s) => s.isAvailable);

        for (const slot of availableSlots) {
          const slotPeriod = getTimePeriod(slot.startTime);
          const [hourStr, minStr] = slot.startTime.split(':');
          const hour = parseInt(hourStr, 10);
          const mins = parseInt(minStr, 10);

          let score = 50;

          // 1. Time Period Preference Match
          if (preferredTime !== 'any') {
            if (slotPeriod === preferredTime) {
              score += 40;
            } else {
              score -= 20;
            }
          }

          // 2. Prime Clinic Hours Bonus (Mid-morning 10:00 - 11:30 or Mid-afternoon 15:30 - 17:00)
          if ((hour >= 10 && hour <= 11) || (hour >= 15 && hour <= 16)) {
            score += 15;
          }

          // 3. Proximity Bonus (earlier dates are generally more convenient)
          score += Math.max(0, 14 - idx * 2);

          evaluatedSlots.push({
            date: curDate,
            day: generated.day,
            startTime: slot.startTime,
            endTime: slot.endTime,
            time12: formatTime12Hour(slot.startTime),
            durationMinutes: slot.durationMinutes || 30,
            period: slotPeriod,
            score,
            consultationType,
            consultationFee:
              consultationType === 'online'
                ? doctor.consultationFeeOnline
                : doctor.consultationFeeOffline,
          });
        }
      }
    } catch {
      // Continue scanning subsequent dates
    }
  }

  // Sort slots by score descending
  evaluatedSlots.sort((a, b) => b.score - a.score);

  // Pick top 3 distinct recommendations
  const topRecommendations = evaluatedSlots.slice(0, 3).map((slot, index) => {
    let label = 'Alternative Slot';
    let matchType = 'alternative';

    if (index === 0) {
      label = 'Best Match';
      matchType = 'best_match';
    } else if (index === 1) {
      label = preferredTime !== 'any' && slot.period === preferredTime ? 'Prime Match' : 'Alternative Time';
      matchType = 'prime';
    } else {
      label = 'Convenient Option';
      matchType = 'convenient';
    }

    const reason =
      index === 0
        ? `Top recommendation: Optimal ${slot.period} opening on ${slot.day}, ${slot.date}`
        : `Flexible ${slot.period} opening with Dr. ${doctor.user?.name}`;

    return {
      ...slot,
      label,
      matchType,
      reason,
    };
  });

  return {
    doctor: {
      _id: doctor._id,
      name: doctor.user?.name,
      specialization: doctor.specialization,
    },
    preferredTime,
    consultationType,
    totalAvailableEvaluated: evaluatedSlots.length,
    recommendations: topRecommendations,
  };
};

export default {
  matchSymptomsToSpecialties,
  recommendSmartSlots,
  MEDICAL_DISCLAIMER,
};
