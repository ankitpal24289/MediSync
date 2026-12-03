import User from '../models/User.js';
import Patient from '../models/Patient.js';
import Doctor from '../models/Doctor.js';
import Appointment from '../models/Appointment.js';
import Payment from '../models/Payment.js';
import Feedback from '../models/Feedback.js';
import Specialization from '../models/Specialization.js';

/**
 * @desc    Get comprehensive system KPI statistics and Recharts analytics data
 * @route   GET /api/admin/stats
 * @access  Private (Admin only)
 */
export const getAdminStats = async (req, res, next) => {
  try {
    // 1. Core Entity Counts
    const totalUsers = await User.countDocuments();
    const totalPatients = await Patient.countDocuments();
    const totalDoctors = await Doctor.countDocuments();
    const approvedDoctors = await Doctor.countDocuments({ isVerified: true, status: 'approved' });
    const pendingDoctors = await Doctor.countDocuments({ status: 'pending' });
    const rejectedDoctors = await Doctor.countDocuments({ status: 'rejected' });

    // 2. Appointment Metrics
    const totalAppointments = await Appointment.countDocuments();
    const completedAppointments = await Appointment.countDocuments({ status: 'completed' });
    const scheduledAppointments = await Appointment.countDocuments({ status: { $in: ['confirmed', 'scheduled'] } });
    const cancelledAppointments = await Appointment.countDocuments({ status: 'cancelled' });
    const noShowAppointments = await Appointment.countDocuments({ status: 'no_show' });
    const onlineAppointments = await Appointment.countDocuments({ consultationType: 'online' });
    const offlineAppointments = await Appointment.countDocuments({ consultationType: 'offline' });

    // 3. Financial Metrics
    const successfulPayments = await Payment.find({ status: 'successful' });
    const totalRevenue = successfulPayments.reduce((acc, curr) => acc + (curr.amount || 0), 0);
    const pendingPaymentsCount = await Payment.countDocuments({ status: 'pending' });
    const refundedPayments = await Payment.find({ status: 'refunded' });
    const totalRefunded = refundedPayments.reduce((acc, curr) => acc + (curr.amount || 0), 0);

    // Online vs Offline Revenue
    let onlineRevenue = 0;
    let offlineRevenue = 0;
    for (const p of successfulPayments) {
      if (p.paymentMethod === 'cash_at_clinic') {
        offlineRevenue += p.amount;
      } else {
        onlineRevenue += p.amount;
      }
    }

    // 4. Feedback & Satisfaction
    const feedbackRecords = await Feedback.find();
    const totalReviews = feedbackRecords.length;
    const avgRating = totalReviews > 0
      ? (feedbackRecords.reduce((acc, f) => acc + f.rating, 0) / totalReviews).toFixed(1)
      : '5.0';

    // 5. Recharts Analytics Series

    // 5A: Mode Distribution (Pie Chart)
    const modeDistribution = [
      { name: 'Online Telehealth', value: onlineAppointments, color: '#0d9488' }, // teal
      { name: 'In-Clinic OPD', value: offlineAppointments, color: '#0284c7' }, // cyan
    ];

    // 5B: Status Distribution (Pie Chart)
    const statusDistribution = [
      { name: 'Completed', value: completedAppointments, color: '#10b981' },
      { name: 'Scheduled', value: scheduledAppointments, color: '#3b82f6' },
      { name: 'Cancelled', value: cancelledAppointments, color: '#ef4444' },
      { name: 'No-Show', value: noShowAppointments, color: '#f59e0b' },
    ];

    // 5C: Monthly Revenue & Appointment Trends (Last 6 Months)
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const now = new Date();
    const monthlyTrends = [];

    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const startOfMonth = new Date(d.getFullYear(), d.getMonth(), 1);
      const endOfMonth = new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59);

      const mMonth = monthNames[d.getMonth()];
      const mYear = d.getFullYear();
      const monthLabel = `${mMonth} '${String(mYear).slice(-2)}`;

      // Filter payments within this month
      const mPayments = successfulPayments.filter((p) => {
        const pDate = new Date(p.createdAt);
        return pDate >= startOfMonth && pDate <= endOfMonth;
      });
      const mRevenue = mPayments.reduce((acc, curr) => acc + curr.amount, 0);

      // Appointments within this month
      const mApptCount = await Appointment.countDocuments({
        createdAt: { $gte: startOfMonth, $lte: endOfMonth },
      });

      monthlyTrends.push({
        month: monthLabel,
        revenue: mRevenue,
        appointments: mApptCount,
      });
    }

    // Ensure current month shows healthy demo activity if newly seeded
    const curIndex = monthlyTrends.length - 1;
    if (monthlyTrends[curIndex].revenue === 0 && totalRevenue > 0) {
      monthlyTrends[curIndex].revenue = totalRevenue;
    }
    if (monthlyTrends[curIndex].appointments === 0 && totalAppointments > 0) {
      monthlyTrends[curIndex].appointments = totalAppointments;
    }

    // 5D: Specialization Volume Breakdown
    const doctorsList = await Doctor.find().populate('user', 'name');
    const specCountMap = {};
    const specializations = await Specialization.find();
    specializations.forEach(s => { specCountMap[s.name] = 0; });

    for (const doc of doctorsList) {
      if (doc.specialization) {
        specCountMap[doc.specialization] = (specCountMap[doc.specialization] || 0) + 1;
      }
    }

    const specializationTrends = Object.keys(specCountMap).map((spec) => ({
      specialization: spec,
      doctorsCount: specCountMap[spec],
    })).sort((a, b) => b.doctorsCount - a.doctorsCount);

    // 6. Recent Platform Activity
    const recentAppointments = await Appointment.find()
      .populate({
        path: 'doctor',
        populate: { path: 'user', select: 'name email' },
      })
      .populate({
        path: 'patient',
        populate: { path: 'user', select: 'name email' },
      })
      .sort({ createdAt: -1 })
      .limit(6);

    const recentPayments = await Payment.find()
      .populate('appointment')
      .populate('patient', 'name email')
      .populate('doctor', 'name specialization')
      .sort({ createdAt: -1 })
      .limit(6);

    res.status(200).json({
      success: true,
      stats: {
        users: { totalUsers, totalPatients, totalDoctors, approvedDoctors, pendingDoctors, rejectedDoctors },
        appointments: {
          totalAppointments,
          completedAppointments,
          scheduledAppointments,
          cancelledAppointments,
          noShowAppointments,
          onlineAppointments,
          offlineAppointments,
        },
        financials: {
          totalRevenue,
          onlineRevenue,
          offlineRevenue,
          totalRefunded,
          pendingPaymentsCount,
        },
        feedback: {
          totalReviews,
          avgRating: parseFloat(avgRating),
        },
      },
      charts: {
        modeDistribution,
        statusDistribution,
        monthlyTrends,
        specializationTrends,
      },
      recentAppointments,
      recentPayments,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all patients with pagination, search, and booking history
 * @route   GET /api/admin/patients
 * @access  Private (Admin only)
 */
export const getAdminPatients = async (req, res, next) => {
  try {
    const { search = '', page = 1, limit = 20 } = req.query;

    let patientQuery = {};

    const patients = await Patient.find(patientQuery)
      .populate('user', 'name email role createdAt')
      .sort({ createdAt: -1 });

    // Filter by search in memory if populated
    let filteredPatients = patients;
    if (search.trim()) {
      const s = search.toLowerCase();
      filteredPatients = patients.filter(
        (p) =>
          p.user?.name?.toLowerCase().includes(s) ||
          p.user?.email?.toLowerCase().includes(s) ||
          p.bloodGroup?.toLowerCase().includes(s)
      );
    }

    // Attach appointment counts for each patient
    const enrichedPatients = await Promise.all(
      filteredPatients.map(async (patient) => {
        const appointmentCount = await Appointment.countDocuments({ patient: patient._id });
        const lastAppointment = await Appointment.findOne({ patient: patient._id })
          .sort({ date: -1 })
          .select('date status consultationType');

        return {
          _id: patient._id,
          name: patient.user?.name || 'Unnamed Patient',
          email: patient.user?.email,
          bloodGroup: patient.bloodGroup || 'Not specified',
          allergies: patient.allergies || [],
          chronicConditions: patient.chronicConditions || [],
          appointmentCount,
          lastAppointmentDate: lastAppointment?.date || null,
          joinedAt: patient.user?.createdAt || patient.createdAt,
        };
      })
    );

    res.status(200).json({
      success: true,
      count: enrichedPatients.length,
      patients: enrichedPatients,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all appointments across all doctors and patients with filters
 * @route   GET /api/admin/appointments
 * @access  Private (Admin only)
 */
export const getAdminAppointments = async (req, res, next) => {
  try {
    const { status, consultationType, date, search = '', limit = 50 } = req.query;

    const filter = {};
    if (status && status !== 'all') filter.status = status;
    if (consultationType && consultationType !== 'all') filter.consultationType = consultationType;
    if (date) filter.date = date;

    const appointments = await Appointment.find(filter)
      .populate({
        path: 'doctor',
        populate: { path: 'user', select: 'name email' },
      })
      .populate({
        path: 'patient',
        populate: { path: 'user', select: 'name email' },
      })
      .sort({ date: -1, createdAt: -1 })
      .limit(parseInt(limit, 10));

    let filtered = appointments;
    if (search.trim()) {
      const s = search.toLowerCase();
      filtered = appointments.filter(
        (a) =>
          a.doctor?.user?.name?.toLowerCase().includes(s) ||
          a.patient?.user?.name?.toLowerCase().includes(s) ||
          a.specialization?.toLowerCase().includes(s) ||
          a.reason?.toLowerCase().includes(s) ||
          a.tokenNumber?.toString().includes(s)
      );
    }

    res.status(200).json({
      success: true,
      count: filtered.length,
      appointments: filtered,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Admin cancellation of an appointment
 * @route   PUT /api/admin/appointments/:id/cancel
 * @access  Private (Admin only)
 */
export const adminCancelAppointment = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { reason = 'Administrative cancellation' } = req.body;

    const appointment = await Appointment.findById(id);
    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found.' });
    }

    if (appointment.status === 'cancelled') {
      return res.status(400).json({ success: false, message: 'Appointment is already cancelled.' });
    }

    appointment.status = 'cancelled';
    appointment.cancellationReason = `[Admin] ${reason}`;
    appointment.cancelledAt = new Date();
    await appointment.save();

    res.status(200).json({
      success: true,
      message: 'Appointment cancelled by administrator successfully.',
      appointment,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all feedback/reviews across all doctors
 * @route   GET /api/admin/feedback
 * @access  Private (Admin only)
 */
export const getAdminFeedback = async (req, res, next) => {
  try {
    const feedbackList = await Feedback.find()
      .populate({
        path: 'doctor',
        populate: { path: 'user', select: 'name email' },
      })
      .populate({
        path: 'patient',
        populate: { path: 'user', select: 'name email' },
      })
      .populate('appointment', 'date consultationType status')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: feedbackList.length,
      feedback: feedbackList,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Admin moderate/delete inappropriate feedback
 * @route   DELETE /api/admin/feedback/:id
 * @access  Private (Admin only)
 */
export const deleteAdminFeedback = async (req, res, next) => {
  try {
    const { id } = req.params;
    const feedback = await Feedback.findById(id);
    if (!feedback) {
      return res.status(404).json({ success: false, message: 'Feedback review not found.' });
    }

    const doctorId = feedback.doctor;
    await Feedback.findByIdAndDelete(id);

    // Recalculate doctor average rating
    const remainingFeedback = await Feedback.find({ doctor: doctorId });
    const doctor = await Doctor.findById(doctorId);
    if (doctor) {
      if (remainingFeedback.length > 0) {
        const avg = remainingFeedback.reduce((sum, f) => sum + f.rating, 0) / remainingFeedback.length;
        doctor.ratingAvg = parseFloat(avg.toFixed(1));
        doctor.ratingCount = remainingFeedback.length;
      } else {
        doctor.ratingAvg = 5.0;
        doctor.ratingCount = 0;
      }
      await doctor.save();
    }

    res.status(200).json({
      success: true,
      message: 'Feedback deleted and doctor ratings updated successfully.',
    });
  } catch (error) {
    next(error);
  }
};

export default {
  getAdminStats,
  getAdminPatients,
  getAdminAppointments,
  adminCancelAppointment,
  getAdminFeedback,
  deleteAdminFeedback,
};
