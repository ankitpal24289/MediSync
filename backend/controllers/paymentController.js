import Payment from '../models/Payment.js';
import Appointment from '../models/Appointment.js';
import Doctor from '../models/Doctor.js';
import Patient from '../models/Patient.js';
import { sendNotification } from '../services/notificationService.js';

/**
 * @desc    Create a payment order (Razorpay Test Mode Order Simulation)
 * @route   POST /api/payments/create-order
 * @access  Private (Patient only)
 */
export const createPaymentOrder = async (req, res, next) => {
  try {
    const { appointmentId, paymentMethod = 'card' } = req.body;

    if (!appointmentId) {
      return res.status(400).json({
        success: false,
        message: 'Appointment ID is required to initiate payment.',
      });
    }

    const patient = await Patient.findOne({ user: req.user._id });
    if (!patient) {
      return res.status(404).json({ success: false, message: 'Patient profile not found.' });
    }

    const appointment = await Appointment.findById(appointmentId)
      .populate('doctor')
      .populate({ path: 'doctor', populate: { path: 'user', select: 'name' } });

    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found.' });
    }

    if (appointment.patient.toString() !== patient._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized: You do not own this appointment.',
      });
    }

    if (appointment.paymentStatus === 'successful') {
      return res.status(400).json({
        success: false,
        message: 'This appointment has already been paid for.',
      });
    }

    // Generate Razorpay Sandbox Order details
    const orderId = `order_rzp_mock_${Date.now().toString(36)}_${Math.random().toString(36).substring(2, 6)}`;
    const receiptNumber = `RCPT-${Date.now().toString().slice(-8)}`;

    res.status(200).json({
      success: true,
      order: {
        orderId,
        receiptNumber,
        amount: appointment.consultationFee,
        currency: 'INR',
        keyId: process.env.RAZORPAY_KEY_ID || 'rzp_test_medisync_sandbox_key',
        doctorName: appointment.doctor?.user?.name,
        specialization: appointment.doctor?.specialization,
        appointmentDate: appointment.date,
        timeSlot: appointment.timeSlot,
        consultationType: appointment.consultationType,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Verify payment and record transaction
 * @route   POST /api/payments/verify
 * @access  Private (Patient only)
 */
export const verifyPayment = async (req, res, next) => {
  try {
    const {
      appointmentId,
      orderId,
      paymentId,
      paymentMethod = 'card',
      billingDetails = {},
    } = req.body;

    if (!appointmentId) {
      return res.status(400).json({
        success: false,
        message: 'Appointment ID is required to verify payment.',
      });
    }

    const patient = await Patient.findOne({ user: req.user._id }).populate('user', 'name email phone');
    if (!patient) {
      return res.status(404).json({ success: false, message: 'Patient profile not found.' });
    }

    const appointment = await Appointment.findById(appointmentId).populate({
      path: 'doctor',
      populate: { path: 'user', select: 'name email phone' },
    });

    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found.' });
    }

    if (appointment.patient.toString() !== patient._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized: You do not own this appointment.',
      });
    }

    // Generate unique transaction ID
    const transactionId =
      paymentId || `pay_rzp_mock_${Date.now().toString(36)}_${Math.random().toString(36).substring(2, 7)}`;
    const receiptNumber = `RCPT-${Date.now().toString().slice(-8)}`;

    // Create or update Payment record
    const payment = await Payment.create({
      appointment: appointment._id,
      patient: patient._id,
      doctor: appointment.doctor._id,
      amount: appointment.consultationFee,
      currency: 'INR',
      paymentMethod,
      paymentGateway: 'razorpay_sandbox',
      status: 'successful',
      transactionId,
      orderId: orderId || `order_${Date.now().toString(36)}`,
      receiptNumber,
      paidAt: new Date(),
      billingDetails: {
        patientName: patient.user?.name || billingDetails.patientName,
        patientEmail: patient.user?.email || billingDetails.patientEmail,
        patientPhone: patient.user?.phone || billingDetails.patientPhone,
        doctorName: appointment.doctor?.user?.name,
        clinicName: appointment.doctor?.clinicName || 'MediSync Care Center',
      },
    });

    // Update Appointment Payment Status
    appointment.paymentStatus = 'successful';
    appointment.paymentMethod = 'online';
    await appointment.save();

    // Emit live Socket.IO update
    const io = req.app.get('io');
    if (io) {
      io.to(`consultation:${appointment._id}`).emit('payment:verified', {
        appointmentId: appointment._id,
        paymentStatus: 'successful',
        transactionId,
      });
    }

    // In-app alert to patient
    await sendNotification({
      recipient: req.user._id,
      type: 'payment_successful',
      title: 'Payment Successful',
      message: `Your payment of ₹${payment.amount} for Dr. ${appointment.doctor?.user?.name || 'Practitioner'} was successful (Receipt #${receiptNumber}).`,
      link: '/patient/payments',
      metadata: { paymentId: payment._id, receiptNumber },
      io,
    });

    res.status(200).json({
      success: true,
      message: 'Payment verified and processed successfully.',
      payment,
      appointment,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Process Pay at Clinic reception choice
 * @route   POST /api/payments/pay-at-clinic
 * @access  Private (Patient only)
 */
export const processPayAtClinic = async (req, res, next) => {
  try {
    const { appointmentId } = req.body;

    if (!appointmentId) {
      return res.status(400).json({
        success: false,
        message: 'Appointment ID is required.',
      });
    }

    const patient = await Patient.findOne({ user: req.user._id }).populate('user', 'name email phone');
    if (!patient) {
      return res.status(404).json({ success: false, message: 'Patient profile not found.' });
    }

    const appointment = await Appointment.findById(appointmentId).populate({
      path: 'doctor',
      populate: { path: 'user', select: 'name' },
    });

    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found.' });
    }

    const transactionId = `desk_${Date.now().toString(36)}_${Math.random().toString(36).substring(2, 6)}`;
    const receiptNumber = `DESK-${Date.now().toString().slice(-8)}`;

    const payment = await Payment.create({
      appointment: appointment._id,
      patient: patient._id,
      doctor: appointment.doctor._id,
      amount: appointment.consultationFee,
      currency: 'INR',
      paymentMethod: 'cash_at_clinic',
      paymentGateway: 'clinic_desk',
      status: 'pending',
      transactionId,
      receiptNumber,
      billingDetails: {
        patientName: patient.user?.name,
        patientEmail: patient.user?.email,
        patientPhone: patient.user?.phone,
        doctorName: appointment.doctor?.user?.name,
        clinicName: appointment.doctor?.clinicName || 'Clinic Reception',
      },
    });

    appointment.paymentStatus = 'pending';
    appointment.paymentMethod = 'cash_at_clinic';
    await appointment.save();

    res.status(200).json({
      success: true,
      message: 'Pay-at-clinic record registered. Please settle fee at the OPD desk.',
      payment,
      appointment,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Doctor / Receptionist settles cash-at-desk payment
 * @route   PUT /api/payments/:id/settle
 * @access  Private (Doctor or Admin)
 */
export const settleClinicPayment = async (req, res, next) => {
  try {
    const { paymentMethod = 'cash_at_clinic' } = req.body;

    const payment = await Payment.findById(req.params.id);
    if (!payment) {
      return res.status(404).json({ success: false, message: 'Payment record not found.' });
    }

    payment.status = 'successful';
    payment.paidAt = new Date();
    payment.paymentMethod = paymentMethod;
    await payment.save();

    const appointment = await Appointment.findById(payment.appointment);
    if (appointment) {
      appointment.paymentStatus = 'successful';
      await appointment.save();
    }

    res.status(200).json({
      success: true,
      message: 'Clinic counter payment successfully settled.',
      payment,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get patient payment & invoice history
 * @route   GET /api/payments/patient-history
 * @access  Private (Patient only)
 */
export const getPatientPaymentHistory = async (req, res, next) => {
  try {
    const patient = await Patient.findOne({ user: req.user._id });
    if (!patient) {
      return res.status(404).json({ success: false, message: 'Patient profile not found.' });
    }

    const payments = await Payment.find({ patient: patient._id })
      .populate({
        path: 'doctor',
        populate: { path: 'user', select: 'name email avatar' },
      })
      .populate('appointment', 'date timeSlot consultationType status tokenNumber')
      .sort({ createdAt: -1 });

    const totalPaid = payments
      .filter((p) => p.status === 'successful')
      .reduce((sum, p) => sum + p.amount, 0);

    const pendingCount = payments.filter((p) => p.status === 'pending').length;
    const refundedTotal = payments
      .filter((p) => p.status === 'refunded')
      .reduce((sum, p) => sum + p.amount, 0);

    const metrics = {
      totalPaid,
      totalSpent: totalPaid,
      pendingCount,
      refundedTotal,
    };

    res.status(200).json({
      success: true,
      count: payments.length,
      summary: metrics,
      metrics,
      payments,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get Doctor earnings and revenue dashboard metrics
 * @route   GET /api/payments/doctor-earnings
 * @access  Private (Doctor only)
 */
export const getDoctorEarnings = async (req, res, next) => {
  try {
    const doctor = await Doctor.findOne({ user: req.user._id });
    if (!doctor) {
      return res.status(404).json({ success: false, message: 'Doctor profile not found.' });
    }

    const payments = await Payment.find({ doctor: doctor._id })
      .populate({
        path: 'patient',
        populate: { path: 'user', select: 'name email phone avatar' },
      })
      .populate('appointment', 'date timeSlot consultationType status tokenNumber')
      .sort({ createdAt: -1 });

    const todayStr = new Date().toISOString().split('T')[0];
    const currentYearMonth = todayStr.substring(0, 7); // YYYY-MM

    let totalEarnings = 0;
    let todayEarnings = 0;
    let thisMonthEarnings = 0;
    let onlineRevenue = 0;
    let offlineRevenue = 0;
    let pendingDeskAmount = 0;

    // Daily breakdown for analytics charts
    const dailyMap = {};

    payments.forEach((p) => {
      const pDateStr = p.paidAt ? p.paidAt.toISOString().split('T')[0] : p.createdAt.toISOString().split('T')[0];

      if (p.status === 'successful') {
        totalEarnings += p.amount;

        if (pDateStr === todayStr) {
          todayEarnings += p.amount;
        }

        if (pDateStr.startsWith(currentYearMonth)) {
          thisMonthEarnings += p.amount;
        }

        if (p.paymentGateway === 'razorpay_sandbox' || p.paymentMethod !== 'cash_at_clinic') {
          onlineRevenue += p.amount;
        } else {
          offlineRevenue += p.amount;
        }

        dailyMap[pDateStr] = (dailyMap[pDateStr] || 0) + p.amount;
      } else if (p.status === 'pending') {
        pendingDeskAmount += p.amount;
      }
    });

    const dailyEarnings = Object.keys(dailyMap)
      .sort()
      .map((date) => ({ date, amount: dailyMap[date] }));

    res.status(200).json({
      success: true,
      doctor: {
        _id: doctor._id,
        name: req.user.name,
        specialization: doctor.specialization,
      },
      metrics: {
        totalEarnings,
        todayEarnings,
        thisMonthEarnings,
        onlineRevenue,
        offlineRevenue,
        pendingDeskAmount,
        totalTransactions: payments.length,
      },
      dailyEarnings,
      chartData: dailyEarnings,
      payments,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all payments across platform (Admin)
 * @route   GET /api/payments/admin-all
 * @access  Private (Admin only)
 */
export const getAllPaymentsAdmin = async (req, res, next) => {
  try {
    const { status, paymentMethod, startDate, endDate } = req.query;
    const query = {};

    if (status && status !== 'all') query.status = status;
    if (paymentMethod && paymentMethod !== 'all') query.paymentMethod = paymentMethod;
    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate);
    }

    const payments = await Payment.find(query)
      .populate({
        path: 'doctor',
        populate: { path: 'user', select: 'name email' },
      })
      .populate({
        path: 'patient',
        populate: { path: 'user', select: 'name email' },
      })
      .populate('appointment', 'date timeSlot consultationType status')
      .sort({ createdAt: -1 });

    const totalRevenue = payments
      .filter((p) => p.status === 'successful')
      .reduce((sum, p) => sum + p.amount, 0);

    const onlineRevenue = payments
      .filter((p) => p.status === 'successful' && p.paymentGateway === 'razorpay_sandbox')
      .reduce((sum, p) => sum + p.amount, 0);

    const clinicRevenue = payments
      .filter((p) => p.status === 'successful' && p.paymentGateway === 'clinic_desk')
      .reduce((sum, p) => sum + p.amount, 0);

    const totalRefunded = payments
      .filter((p) => p.status === 'refunded')
      .reduce((sum, p) => sum + p.amount, 0);

    const metrics = {
      totalRevenue,
      onlineRevenue,
      clinicRevenue,
      totalRefunded,
      totalTransactions: payments.length,
      pendingCount: payments.filter((p) => p.status === 'pending').length,
    };

    res.status(200).json({
      success: true,
      count: payments.length,
      totalRevenue,
      metrics,
      payments,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Refund payment
 * @route   POST /api/payments/:id/refund
 * @access  Private (Doctor or Admin)
 */
export const refundPayment = async (req, res, next) => {
  try {
    const { reason = 'Consultation cancelled or rescheduled by user' } = req.body;

    const payment = await Payment.findById(req.params.id);
    if (!payment) {
      return res.status(404).json({ success: false, message: 'Payment not found.' });
    }

    if (payment.status !== 'successful') {
      return res.status(400).json({
        success: false,
        message: `Cannot refund a payment with status: ${payment.status}`,
      });
    }

    payment.status = 'refunded';
    payment.refundedAt = new Date();
    payment.refundReason = reason;
    await payment.save();

    const appointment = await Appointment.findById(payment.appointment);
    if (appointment) {
      appointment.paymentStatus = 'refunded';
      await appointment.save();
    }

    res.status(200).json({
      success: true,
      message: 'Payment refunded successfully.',
      payment,
    });
  } catch (error) {
    next(error);
  }
};
