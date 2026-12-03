import Feedback from '../models/Feedback.js';
import Appointment from '../models/Appointment.js';
import Doctor from '../models/Doctor.js';
import Patient from '../models/Patient.js';
import { sendNotification } from '../services/notificationService.js';

/**
 * @desc    Submit feedback/rating for a completed appointment
 * @route   POST /api/feedback
 * @access  Private (Patient only)
 */
export const submitFeedback = async (req, res, next) => {
  try {
    const {
      appointmentId,
      rating,
      communicationRating = 5,
      professionalismRating = 5,
      review = '',
    } = req.body;

    if (!appointmentId || !rating) {
      return res.status(400).json({
        success: false,
        message: 'Appointment ID and an overall rating (1-5 stars) are required.',
      });
    }

    const numRating = Number(rating);
    if (isNaN(numRating) || numRating < 1 || numRating > 5) {
      return res.status(400).json({
        success: false,
        message: 'Rating must be an integer between 1 and 5.',
      });
    }

    const patient = await Patient.findOne({ user: req.user._id });
    if (!patient) {
      return res.status(404).json({ success: false, message: 'Patient profile not found.' });
    }

    const appointment = await Appointment.findById(appointmentId)
      .populate({ path: 'doctor', populate: { path: 'user', select: 'name email _id' } });

    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found.' });
    }

    // Authorization check
    if (appointment.patient.toString() !== patient._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized: You can only submit feedback for your own appointments.',
      });
    }

    // Eligibility check: appointment must be marked 'completed'
    if (appointment.status !== 'completed') {
      return res.status(400).json({
        success: false,
        message: `Feedback can only be submitted after consultation completion. Current status is '${appointment.status}'.`,
      });
    }

    // Duplicate check: unique per appointment
    const existingFeedback = await Feedback.findOne({ appointment: appointmentId });
    if (existingFeedback) {
      return res.status(400).json({
        success: false,
        message: 'Feedback has already been submitted for this appointment.',
      });
    }

    // Create feedback
    const feedback = await Feedback.create({
      appointment: appointmentId,
      patient: patient._id,
      doctor: appointment.doctor._id,
      rating: numRating,
      communicationRating: Math.min(5, Math.max(1, Number(communicationRating) || 5)),
      professionalismRating: Math.min(5, Math.max(1, Number(professionalismRating) || 5)),
      review: review ? review.trim() : '',
    });

    // Mark appointment hasFeedback
    appointment.hasFeedback = true;
    await appointment.save();

    // Recalculate Doctor's aggregate rating and total reviews
    const stats = await Feedback.aggregate([
      { $match: { doctor: appointment.doctor._id } },
      {
        $group: {
          _id: '$doctor',
          avgRating: { $avg: '$rating' },
          totalReviews: { $sum: 1 },
        },
      },
    ]);

    if (stats.length > 0) {
      const avg = Math.round(stats[0].avgRating * 10) / 10;
      await Doctor.findByIdAndUpdate(appointment.doctor._id, {
        ratingAvg: avg,
        totalReviews: stats[0].totalReviews,
      });
    }

    // In-app alert to Doctor
    if (appointment.doctor?.user?._id) {
      const io = req.app.get('io');
      await sendNotification({
        recipient: appointment.doctor.user._id,
        sender: req.user._id,
        type: 'feedback_received',
        title: 'New Patient Review Received',
        message: `${req.user.name} rated your session ${numRating} stars: "${review ? (review.length > 60 ? review.substring(0, 57) + '...' : review) : 'No comment'}"`,
        link: '/doctor/feedback',
        metadata: { feedbackId: feedback._id, rating: numRating },
        io,
      });
    }

    const populatedFeedback = await Feedback.findById(feedback._id)
      .populate({ path: 'patient', populate: { path: 'user', select: 'name avatar' } })
      .populate({ path: 'doctor', populate: { path: 'user', select: 'name' } });

    res.status(201).json({
      success: true,
      message: 'Thank you! Your feedback and rating have been recorded.',
      feedback: populatedFeedback,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Doctor responds to patient review
 * @route   POST /api/feedback/:id/response
 * @access  Private (Doctor only)
 */
export const respondToFeedback = async (req, res, next) => {
  try {
    const { response } = req.body;
    if (!response || !response.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Response text is required.',
      });
    }

    const doctor = await Doctor.findOne({ user: req.user._id });
    if (!doctor) {
      return res.status(404).json({ success: false, message: 'Doctor profile not found.' });
    }

    const feedback = await Feedback.findById(req.params.id)
      .populate({ path: 'patient', populate: { path: 'user', select: 'name _id' } });

    if (!feedback) {
      return res.status(404).json({ success: false, message: 'Review not found.' });
    }

    if (feedback.doctor.toString() !== doctor._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized: You can only respond to reviews left for your practice.',
      });
    }

    feedback.doctorResponse = {
      response: response.trim(),
      respondedAt: new Date(),
    };
    await feedback.save();

    // Notify Patient
    if (feedback.patient?.user?._id) {
      const io = req.app.get('io');
      await sendNotification({
        recipient: feedback.patient.user._id,
        sender: req.user._id,
        type: 'feedback_received',
        title: `Dr. ${req.user.name} responded to your review`,
        message: `"${response.trim().length > 70 ? response.trim().substring(0, 67) + '...' : response.trim()}"`,
        link: '/my-appointments',
        metadata: { feedbackId: feedback._id },
        io,
      });
    }

    res.status(200).json({
      success: true,
      message: 'Response posted successfully.',
      feedback,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get public reviews and star breakdown for a doctor
 * @route   GET /api/feedback/doctor/:doctorId
 * @access  Public
 */
export const getDoctorReviews = async (req, res, next) => {
  try {
    const { doctorId } = req.params;

    const reviews = await Feedback.find({ doctor: doctorId, isApproved: true })
      .populate({ path: 'patient', populate: { path: 'user', select: 'name avatar' } })
      .populate('appointment', 'date consultationType')
      .sort({ createdAt: -1 });

    const totalCount = reviews.length;
    let avgOverall = 0;
    let avgCommunication = 0;
    let avgProfessionalism = 0;
    const distribution = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };

    if (totalCount > 0) {
      let sumRating = 0;
      let sumComm = 0;
      let sumProf = 0;

      reviews.forEach((r) => {
        sumRating += r.rating;
        sumComm += r.communicationRating || r.rating;
        sumProf += r.professionalismRating || r.rating;
        if (distribution[r.rating] !== undefined) {
          distribution[r.rating]++;
        }
      });

      avgOverall = Math.round((sumRating / totalCount) * 10) / 10;
      avgCommunication = Math.round((sumComm / totalCount) * 10) / 10;
      avgProfessionalism = Math.round((sumProf / totalCount) * 10) / 10;
    }

    res.status(200).json({
      success: true,
      count: totalCount,
      metrics: {
        avgOverall,
        avgCommunication,
        avgProfessionalism,
        distribution,
      },
      reviews,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get reviews received by logged-in doctor for doctor console
 * @route   GET /api/feedback/doctor-console
 * @access  Private (Doctor only)
 */
export const getDoctorFeedbackDashboard = async (req, res, next) => {
  try {
    const doctor = await Doctor.findOne({ user: req.user._id });
    if (!doctor) {
      return res.status(404).json({ success: false, message: 'Doctor profile not found.' });
    }

    const reviews = await Feedback.find({ doctor: doctor._id })
      .populate({ path: 'patient', populate: { path: 'user', select: 'name avatar phone' } })
      .populate('appointment', 'date timeSlot consultationType status')
      .sort({ createdAt: -1 });

    const pendingResponseCount = reviews.filter((r) => !r.doctorResponse?.response).length;

    res.status(200).json({
      success: true,
      count: reviews.length,
      doctor: {
        ratingAvg: doctor.ratingAvg,
        totalReviews: doctor.totalReviews,
      },
      pendingResponseCount,
      reviews,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all feedback across system (Admin moderation)
 * @route   GET /api/feedback/admin/all
 * @access  Private (Admin only)
 */
export const getAllFeedbackAdmin = async (req, res, next) => {
  try {
    const reviews = await Feedback.find()
      .populate({ path: 'patient', populate: { path: 'user', select: 'name email' } })
      .populate({ path: 'doctor', populate: { path: 'user', select: 'name email' } })
      .populate('appointment', 'date consultationType')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: reviews.length,
      reviews,
    });
  } catch (error) {
    next(error);
  }
};

export default {
  submitFeedback,
  respondToFeedback,
  getDoctorReviews,
  getDoctorFeedbackDashboard,
  getAllFeedbackAdmin,
};
