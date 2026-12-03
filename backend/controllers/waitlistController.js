import Waitlist from '../models/Waitlist.js';
import Doctor from '../models/Doctor.js';
import Patient from '../models/Patient.js';
import { sendNotification } from '../services/notificationService.js';

/**
 * @desc    Patient joins doctor slot waitlist
 * @route   POST /api/waitlist/join
 * @access  Private (Patient only)
 */
export const joinWaitlist = async (req, res, next) => {
  try {
    const {
      doctorId,
      date,
      preferredTime = 'any',
      consultationType = 'online',
      notes = '',
    } = req.body;

    if (!doctorId || !date) {
      return res.status(400).json({
        success: false,
        message: 'Doctor ID and appointment date are required to join the waitlist.',
      });
    }

    const patient = await Patient.findOne({ user: req.user._id });
    if (!patient) {
      return res.status(404).json({ success: false, message: 'Patient profile not found.' });
    }

    const doctor = await Doctor.findById(doctorId)
      .populate({ path: 'user', select: 'name' });

    if (!doctor) {
      return res.status(404).json({ success: false, message: 'Doctor not found.' });
    }

    // Check if patient already on waitlist for this doctor and date
    const existing = await Waitlist.findOne({
      doctor: doctorId,
      patient: patient._id,
      date,
      status: { $in: ['waiting', 'notified'] },
    });

    if (existing) {
      return res.status(400).json({
        success: false,
        message: `You are already on the waitlist for Dr. ${doctor.user?.name} on ${date} (Position #${existing.queuePosition}).`,
      });
    }

    // Determine next queue position
    const currentCount = await Waitlist.countDocuments({
      doctor: doctorId,
      date,
      status: 'waiting',
    });
    const queuePosition = currentCount + 1;

    const waitlistEntry = await Waitlist.create({
      doctor: doctorId,
      patient: patient._id,
      date,
      preferredTime,
      consultationType,
      status: 'waiting',
      queuePosition,
      notes: notes.trim(),
    });

    // In-app alert to patient
    const io = req.app.get('io');
    await sendNotification({
      recipient: req.user._id,
      type: 'system_alert',
      title: 'Joined Standby Waitlist',
      message: `You are #${queuePosition} in line for Dr. ${doctor.user?.name} on ${date}. We will notify you instantly if a slot opens!`,
      link: '/my-appointments',
      metadata: { waitlistId: waitlistEntry._id, doctorId, date },
      io,
    });

    const populatedEntry = await Waitlist.findById(waitlistEntry._id)
      .populate({ path: 'doctor', populate: { path: 'user', select: 'name' } });

    res.status(201).json({
      success: true,
      message: `Successfully joined waitlist for Dr. ${doctor.user?.name}. Your queue position is #${queuePosition}.`,
      waitlist: populatedEntry,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get patient's active waitlist entries
 * @route   GET /api/waitlist/my-waitlist
 * @access  Private (Patient only)
 */
export const getMyWaitlist = async (req, res, next) => {
  try {
    const patient = await Patient.findOne({ user: req.user._id });
    if (!patient) {
      return res.status(404).json({ success: false, message: 'Patient profile not found.' });
    }

    const waitlist = await Waitlist.find({
      patient: patient._id,
      status: { $in: ['waiting', 'notified'] },
    })
      .populate({
        path: 'doctor',
        populate: { path: 'user', select: 'name email avatar' },
      })
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: waitlist.length,
      waitlist,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Patient leaves / cancels waitlist standby
 * @route   DELETE /api/waitlist/:id
 * @access  Private (Patient only)
 */
export const leaveWaitlist = async (req, res, next) => {
  try {
    const patient = await Patient.findOne({ user: req.user._id });
    if (!patient) {
      return res.status(404).json({ success: false, message: 'Patient profile not found.' });
    }

    const entry = await Waitlist.findOne({
      _id: req.params.id,
      patient: patient._id,
    });

    if (!entry) {
      return res.status(404).json({ success: false, message: 'Waitlist entry not found.' });
    }

    entry.status = 'cancelled';
    await entry.save();

    res.status(200).json({
      success: true,
      message: 'You have left the standby waitlist.',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Doctor/Admin views active waitlist for doctor
 * @route   GET /api/waitlist/doctor
 * @access  Private (Doctor or Admin)
 */
export const getDoctorWaitlist = async (req, res, next) => {
  try {
    let doctorId = req.query.doctorId;

    if (req.user.role === 'doctor') {
      const doc = await Doctor.findOne({ user: req.user._id });
      if (!doc) {
        return res.status(404).json({ success: false, message: 'Doctor profile not found.' });
      }
      doctorId = doc._id;
    }

    const query = { status: { $in: ['waiting', 'notified'] } };
    if (doctorId) query.doctor = doctorId;
    if (req.query.date) query.date = req.query.date;

    const waitlist = await Waitlist.find(query)
      .populate({
        path: 'patient',
        populate: { path: 'user', select: 'name email phone' },
      })
      .populate({
        path: 'doctor',
        populate: { path: 'user', select: 'name' },
      })
      .sort({ queuePosition: 1, createdAt: 1 });

    res.status(200).json({
      success: true,
      count: waitlist.length,
      waitlist,
    });
  } catch (error) {
    next(error);
  }
};

export default {
  joinWaitlist,
  getMyWaitlist,
  leaveWaitlist,
  getDoctorWaitlist,
};
