import Queue from '../models/Queue.js';
import Appointment from '../models/Appointment.js';
import Doctor from '../models/Doctor.js';
import Patient from '../models/Patient.js';
import { sendNotification } from '../services/notificationService.js';

/**
 * @desc    Get real-time outpatient queue status for a doctor on a specific date
 * @route   GET /api/queue/:doctorId/:date
 * @access  Public / Private (Enriched for authenticated patients and doctors)
 */
export const getQueueStatus = async (req, res, next) => {
  try {
    const { doctorId, date } = req.params;

    if (!doctorId || !date) {
      return res.status(400).json({
        success: false,
        message: 'Doctor ID and Date are required.',
      });
    }

    // 1. Fetch Doctor
    const doctor = await Doctor.findById(doctorId).populate('user', 'name email phone avatar');
    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'Doctor not found.',
      });
    }

    // 2. Find or initialize Queue document for this session
    let queue = await Queue.findOne({ doctor: doctorId, date }).populate({
      path: 'servingAppointment',
      populate: { path: 'patient', populate: { path: 'user', select: 'name phone' } },
    });

    if (!queue) {
      queue = await Queue.create({
        doctor: doctorId,
        date,
        currentServingToken: 0,
        status: 'not_started',
        avgConsultationMinutes: doctor.appointmentDurationMinutes || 20,
      });
    }

    // 3. Query all offline appointments for this doctor and date
    const appointments = await Appointment.find({
      doctor: doctorId,
      date,
      consultationType: 'offline',
      status: { $nin: ['cancelled'] },
    })
      .populate({
        path: 'patient',
        populate: { path: 'user', select: 'name phone email avatar' },
      })
      .sort({ tokenNumber: 1 });

    // 4. Compute Queue Metrics
    const totalTokens = appointments.length;
    const completedCount = appointments.filter((a) => a.status === 'completed').length;
    const noShowCount = appointments.filter((a) => a.status === 'no_show').length;
    const inProgressCount = appointments.filter((a) => a.status === 'in_progress').length;
    const waitingCount = appointments.filter((a) =>
      ['confirmed', 'rescheduled'].includes(a.status) && a.tokenNumber > queue.currentServingToken
    ).length;

    // 5. Patient-specific context if authenticated
    let patientQueueInfo = null;

    if (req.user && req.user.role === 'patient') {
      const patientProfile = await Patient.findOne({ user: req.user._id });
      if (patientProfile) {
        // Prioritize active (upcoming/in-progress) appointment over completed ones
        const patientAppointment =
          appointments.find(
            (a) =>
              a.patient?._id?.toString() === patientProfile._id.toString() &&
              ['confirmed', 'rescheduled', 'in_progress'].includes(a.status)
          ) ||
          appointments.find(
            (a) => a.patient?._id?.toString() === patientProfile._id.toString()
          );

        if (patientAppointment) {
          const myToken = patientAppointment.tokenNumber;
          const isServing = myToken === queue.currentServingToken;
          const isPast = myToken < queue.currentServingToken;
          const isCompleted = patientAppointment.status === 'completed';

          // Patients physically ahead in waiting status
          const patientsAhead = appointments.filter(
            (a) =>
              a.tokenNumber > queue.currentServingToken &&
              a.tokenNumber < myToken &&
              ['confirmed', 'rescheduled', 'in_progress'].includes(a.status)
          ).length;

          const estimatedWaitMinutes = isServing
            ? 0
            : isPast
            ? 0
            : (patientsAhead + 1) * (queue.avgConsultationMinutes || 20);

          patientQueueInfo = {
            hasAppointment: true,
            appointmentId: patientAppointment._id,
            myToken,
            status: patientAppointment.status,
            timeSlot: patientAppointment.timeSlot,
            isServing,
            isPast,
            isCompleted,
            patientsAhead,
            estimatedWaitMinutes,
          };
        }
      }
    }

    // 6. Sanitized Queue List (Hide full patient details if not doctor/admin)
    const isAuthorizedClinician =
      req.user &&
      (req.user.role === 'admin' ||
        (req.user.role === 'doctor' && doctor.user?._id?.toString() === req.user._id.toString()));

    const sanitizedAppointments = appointments.map((a) => ({
      _id: a._id,
      tokenNumber: a.tokenNumber,
      timeSlot: a.timeSlot,
      status: a.status,
      patientName: isAuthorizedClinician
        ? a.patient?.user?.name || 'Patient'
        : a.patient?.user?._id?.toString() === req.user?._id?.toString()
        ? a.patient?.user?.name
        : `Patient #${a.tokenNumber}`,
      patientPhone: isAuthorizedClinician ? a.patient?.user?.phone : null,
      patientNotes: isAuthorizedClinician ? a.patientNotes : null,
    }));

    res.status(200).json({
      success: true,
      queue: {
        _id: queue._id,
        currentServingToken: queue.currentServingToken,
        status: queue.status,
        avgConsultationMinutes: queue.avgConsultationMinutes,
        lastCalledAt: queue.lastCalledAt,
        servingAppointment: queue.servingAppointment,
      },
      doctor: {
        _id: doctor._id,
        name: doctor.user?.name,
        specialization: doctor.specialization,
        clinicName: doctor.clinicName,
        clinicAddress: doctor.clinicAddress,
      },
      date,
      summary: {
        totalTokens,
        completedCount,
        noShowCount,
        inProgressCount,
        waitingCount,
      },
      patientQueueInfo,
      appointments: sanitizedAppointments,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Call the next patient in the outpatient queue
 * @route   POST /api/queue/call-next
 * @access  Private (Doctor or Admin)
 */
export const callNextPatient = async (req, res, next) => {
  try {
    const { doctorId, date } = req.body;

    if (!doctorId || !date) {
      return res.status(400).json({
        success: false,
        message: 'Doctor ID and Date are required.',
      });
    }

    // Verify Doctor exists
    const doctor = await Doctor.findById(doctorId).populate('user', 'name email');
    if (!doctor) {
      return res.status(404).json({ success: false, message: 'Doctor not found.' });
    }

    // Authorization check
    if (req.user.role !== 'admin' && doctor.user?._id?.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: You can only manage your own outpatient clinic queue.',
      });
    }

    // Find or create Queue
    let queue = await Queue.findOne({ doctor: doctorId, date });
    if (!queue) {
      queue = await Queue.create({
        doctor: doctorId,
        date,
        currentServingToken: 0,
        status: 'not_started',
      });
    }

    // Find next confirmed or rescheduled appointment with tokenNumber > currentServingToken
    const nextAppointment = await Appointment.findOne({
      doctor: doctorId,
      date,
      consultationType: 'offline',
      status: { $in: ['confirmed', 'rescheduled', 'in_progress'] },
      tokenNumber: { $gt: queue.currentServingToken },
    })
      .sort({ tokenNumber: 1 })
      .populate({
        path: 'patient',
        populate: { path: 'user', select: 'name phone email avatar' },
      });

    if (!nextAppointment) {
      queue.status = 'completed';
      await queue.save();

      // Emit live socket event
      const io = req.app.get('io');
      if (io) {
        io.to(`queue:${doctorId}:${date}`).emit('queue:updated', {
          currentServingToken: queue.currentServingToken,
          status: 'completed',
          message: 'All patients in the queue have been attended to.',
        });
      }

      return res.status(200).json({
        success: true,
        message: 'All registered patients for this clinic session have already been called.',
        queue,
        allCompleted: true,
      });
    }

    // Advance queue
    nextAppointment.status = 'in_progress';
    await nextAppointment.save();

    queue.currentServingToken = nextAppointment.tokenNumber;
    queue.servingAppointment = nextAppointment._id;
    queue.status = 'in_progress';
    queue.lastCalledAt = new Date();
    queue.calledHistory.push({
      tokenNumber: nextAppointment.tokenNumber,
      appointment: nextAppointment._id,
      calledAt: new Date(),
      status: 'called',
    });

    await queue.save();

    // Emit live Socket.IO update
    const io = req.app.get('io');
    if (io) {
      io.to(`queue:${doctorId}:${date}`).emit('queue:updated', {
        currentServingToken: queue.currentServingToken,
        status: queue.status,
        lastCalledAt: queue.lastCalledAt,
        servingAppointment: {
          _id: nextAppointment._id,
          tokenNumber: nextAppointment.tokenNumber,
          patientName: nextAppointment.patient?.user?.name,
          timeSlot: nextAppointment.timeSlot,
        },
      });
    }

    // In-app alert to patient that their token is called
    if (nextAppointment.patient?.user?._id) {
      await sendNotification({
        recipient: nextAppointment.patient.user._id,
        type: 'queue_update',
        title: `Your Turn! Token #${nextAppointment.tokenNumber} Called`,
        message: `Dr. ${req.user.name} is ready for you now. Please head over to the consultation desk.`,
        link: `/queue/${nextAppointment._id}`,
        metadata: { appointmentId: nextAppointment._id, tokenNumber: nextAppointment.tokenNumber },
        io,
      });
    }

    res.status(200).json({
      success: true,
      message: `Token #${nextAppointment.tokenNumber} (${nextAppointment.patient?.user?.name}) called.`,
      queue,
      currentAppointment: nextAppointment,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Call or recall a specific token number
 * @route   POST /api/queue/call-token
 * @access  Private (Doctor or Admin)
 */
export const callSpecificToken = async (req, res, next) => {
  try {
    const { doctorId, date, tokenNumber } = req.body;

    if (!doctorId || !date || typeof tokenNumber !== 'number') {
      return res.status(400).json({
        success: false,
        message: 'Doctor ID, Date, and valid Token Number are required.',
      });
    }

    const appointment = await Appointment.findOne({
      doctor: doctorId,
      date,
      consultationType: 'offline',
      tokenNumber,
      status: { $nin: ['cancelled'] },
    }).populate({
      path: 'patient',
      populate: { path: 'user', select: 'name phone email' },
    });

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: `Token #${tokenNumber} not found for this date.`,
      });
    }

    appointment.status = 'in_progress';
    await appointment.save();

    let queue = await Queue.findOne({ doctor: doctorId, date });
    if (!queue) {
      queue = await Queue.create({ doctor: doctorId, date });
    }

    queue.currentServingToken = tokenNumber;
    queue.servingAppointment = appointment._id;
    queue.status = 'in_progress';
    queue.lastCalledAt = new Date();
    queue.calledHistory.push({
      tokenNumber,
      appointment: appointment._id,
      calledAt: new Date(),
      status: 'recalled',
    });

    await queue.save();

    // Emit live socket event
    const io = req.app.get('io');
    if (io) {
      io.to(`queue:${doctorId}:${date}`).emit('queue:updated', {
        currentServingToken: tokenNumber,
        status: queue.status,
        lastCalledAt: queue.lastCalledAt,
        servingAppointment: {
          _id: appointment._id,
          tokenNumber: appointment.tokenNumber,
          patientName: appointment.patient?.user?.name,
          timeSlot: appointment.timeSlot,
        },
      });
    }

    res.status(200).json({
      success: true,
      message: `Token #${tokenNumber} called.`,
      queue,
      currentAppointment: appointment,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update Queue status (pause, resume, complete)
 * @route   PUT /api/queue/status
 * @access  Private (Doctor or Admin)
 */
export const updateQueueStatus = async (req, res, next) => {
  try {
    const { doctorId, date, status, avgConsultationMinutes } = req.body;

    if (!doctorId || !date || !status) {
      return res.status(400).json({
        success: false,
        message: 'Doctor ID, Date, and Status are required.',
      });
    }

    const queue = await Queue.findOne({ doctor: doctorId, date });
    if (!queue) {
      return res.status(404).json({
        success: false,
        message: 'Queue session not found.',
      });
    }

    queue.status = status;
    if (avgConsultationMinutes) {
      queue.avgConsultationMinutes = Number(avgConsultationMinutes);
    }
    await queue.save();

    const io = req.app.get('io');
    if (io) {
      io.to(`queue:${doctorId}:${date}`).emit('queue:updated', {
        currentServingToken: queue.currentServingToken,
        status: queue.status,
        avgConsultationMinutes: queue.avgConsultationMinutes,
      });
    }

    res.status(200).json({
      success: true,
      message: `Queue status updated to ${status}.`,
      queue,
    });
  } catch (error) {
    next(error);
  }
};
