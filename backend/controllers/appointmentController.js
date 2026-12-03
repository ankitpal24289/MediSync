import Appointment from '../models/Appointment.js';
import Doctor from '../models/Doctor.js';
import Patient from '../models/Patient.js';
import Payment from '../models/Payment.js';
import Waitlist from '../models/Waitlist.js';
import { generateSlotsForDoctor } from '../services/slotService.js';
import { sendNotification } from '../services/notificationService.js';

/**
 * @desc    Book a new appointment (Online or Offline)
 * @route   POST /api/appointments
 * @access  Private (Patient only)
 */
export const bookAppointment = async (req, res, next) => {
  try {
    const {
      doctorId,
      date,
      timeSlot,
      consultationType,
      patientNotes,
      paymentMethod = 'online',
    } = req.body;

    // 1. Basic validation
    if (
      !doctorId ||
      !date ||
      !timeSlot ||
      !timeSlot.startTime ||
      !timeSlot.endTime ||
      !consultationType
    ) {
      return res.status(400).json({
        success: false,
        message:
          'Please provide doctorId, date, timeSlot (startTime and endTime), and consultationType',
      });
    }

    if (!['online', 'offline'].includes(consultationType)) {
      return res.status(400).json({
        success: false,
        message:
          'Consultation type must be either "online" or "offline"',
      });
    }

    // 2. Fetch patient profile
    const patient = await Patient.findOne({ user: req.user._id });

    if (!patient) {
      return res.status(404).json({
        success: false,
        message:
          'Patient profile not found. Please complete your profile first.',
      });
    }

    // 3. Fetch doctor profile
    const doctor = await Doctor.findById(doctorId).populate(
      'user',
      'name email isVerified'
    );

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'Doctor not found.',
      });
    }

    if (!doctor.isApproved) {
      return res.status(400).json({
        success: false,
        message:
          'This doctor is not currently accepting appointments pending administrative review.',
      });
    }

    // 4. Validate date is not in the past
    const todayStr = new Date().toISOString().split('T')[0];

    if (date < todayStr) {
      return res.status(400).json({
        success: false,
        message: 'Cannot book appointments for past dates.',
      });
    }

    // 5. Verify slot availability with Slot Generator
    const slotEngineResult = await generateSlotsForDoctor(
      doctorId,
      date,
      consultationType
    );

    if (slotEngineResult.isBlocked === true) {
      return res.status(400).json({
        success: false,
        message:
          slotEngineResult.message ||
          'Doctor is unavailable on this date.',
      });
    }

    if (slotEngineResult.isWorking === false) {
      return res.status(400).json({
        success: false,
        message:
          slotEngineResult.message ||
          'Doctor does not practice on this day.',
      });
    }

    const matchingSlot = slotEngineResult.slots.find(
      (s) => s.startTime === timeSlot.startTime
    );

    if (!matchingSlot) {
      return res.status(400).json({
        success: false,
        message: `The time slot ${timeSlot.startTime} is outside of Dr. ${doctor.user?.name}'s working hours.`,
      });
    }

    if (!matchingSlot.isAvailable) {
      return res.status(400).json({
        success: false,
        message: `This time slot is unavailable (${matchingSlot.reason}). Please select another slot.`,
      });
    }

    // 6. Double-booking prevention - Doctor
    const existingDoctorBooking = await Appointment.findOne({
      doctor: doctorId,
      date,
      'timeSlot.startTime': timeSlot.startTime,
      status: { $nin: ['cancelled'] },
    });

    if (existingDoctorBooking) {
      return res.status(400).json({
        success: false,
        message:
          'Slot conflict: Doctor already has an active appointment scheduled at this time.',
      });
    }

    // 7. Double-booking prevention - Patient
    const existingPatientBooking = await Appointment.findOne({
      patient: patient._id,
      date,
      'timeSlot.startTime': timeSlot.startTime,
      status: { $nin: ['cancelled'] },
    });

    if (existingPatientBooking) {
      return res.status(400).json({
        success: false,
        message:
          'Booking conflict: You already have another appointment booked at this exact time.',
      });
    }

    // 8. Calculate consultation fee
    const consultationFee =
      consultationType === 'online'
        ? doctor.consultationFeeOnline
        : doctor.consultationFeeOffline;

    // 9. Generate Token or Meeting Link
    let tokenNumber = null;
    let meetingLink = null;

    if (consultationType === 'offline') {
      const lastTokenApt = await Appointment.find({
        doctor: doctorId,
        date,
        consultationType: 'offline',
      })
        .sort({ tokenNumber: -1 })
        .limit(1);

      tokenNumber = (lastTokenApt[0]?.tokenNumber || 0) + 1;
    } else {
      const roomId = `${doctorId
        .toString()
        .slice(-6)}-${Date.now().toString(36)}`;

      meetingLink = `https://meet.medisync.health/room/${roomId}`;
    }

    // 10. Create Appointment
    const appointment = await Appointment.create({
      patient: patient._id,
      doctor: doctor._id,
      date,
      timeSlot: {
        startTime: timeSlot.startTime,
        endTime: timeSlot.endTime,
        durationMinutes:
          Number(timeSlot.durationMinutes) ||
          slotEngineResult.slotDuration ||
          30,
      },
      consultationType,
      status: 'confirmed',
      tokenNumber,
      meetingLink,
      paymentStatus: 'pending',
      paymentMethod,
      consultationFee,
      patientNotes: patientNotes || '',
    });

    // 11. Create billing / receipt record
    //
    // Current project uses the existing sandbox/mock payment flow.
    // Online bookings are recorded as successful.
    // Pay-at-clinic bookings remain pending.
    const isClinicPayment =
      paymentMethod === 'cash_at_clinic';

    const transactionId = isClinicPayment
      ? `desk_${Date.now().toString(36)}_${Math.random()
          .toString(36)
          .substring(2, 7)}`
      : `txn_rzp_mock_${Date.now().toString(36)}_${Math.random()
          .toString(36)
          .substring(2, 7)}`;

    const receiptNumber = `MS-${Date.now()
      .toString()
      .slice(-10)}`;

    const payment = await Payment.create({
      appointment: appointment._id,
      patient: patient._id,
      doctor: doctor._id,
      amount: consultationFee,
      currency: 'INR',

      paymentMethod: isClinicPayment
        ? 'cash_at_clinic'
        : 'upi',

      paymentGateway: isClinicPayment
        ? 'clinic_desk'
        : 'razorpay_sandbox',

      status: isClinicPayment
        ? 'pending'
        : 'successful',

      transactionId,

      orderId: null,

      receiptNumber,

      paidAt: isClinicPayment
        ? null
        : new Date(),

      billingDetails: {
        patientName: patient.user?.name,
        patientEmail: patient.user?.email,
        patientPhone: patient.user?.phone,
        doctorName: doctor.user?.name,
        clinicName:
          doctor.clinicName || 'MediSync Clinic',
      },
    });

    // Keep appointment payment status synchronized
    appointment.paymentStatus = isClinicPayment
      ? 'pending'
      : 'successful';

    await appointment.save();

    // Populate appointment
    const populatedApt = await Appointment.findById(
      appointment._id
    )
      .populate({
        path: 'doctor',
        populate: {
          path: 'user',
          select: 'name email phone avatar',
        },
      })
      .populate({
        path: 'patient',
        populate: {
          path: 'user',
          select: 'name email phone',
        },
      });

    // Send notifications
    const io = req.app.get('io');

    const doctorUserId =
      populatedApt.doctor?.user?._id;

    const patientUserId =
      populatedApt.patient?.user?._id;

    if (patientUserId) {
      await sendNotification({
        recipient: patientUserId,
        type: 'appointment_confirmed',
        title: 'Appointment Confirmed',
        message: `Your ${consultationType} consultation with Dr. ${populatedApt.doctor?.user?.name} on ${date} at ${timeSlot.startTime} is confirmed.`,
        link: '/my-appointments',
        metadata: {
          appointmentId: appointment._id,
        },
        io,
      });
    }

    if (doctorUserId) {
      await sendNotification({
        recipient: doctorUserId,
        sender: patientUserId,
        type: 'appointment_booked',
        title: 'New Appointment Booked',
        message: `${populatedApt.patient?.user?.name} booked a ${consultationType} consultation for ${date} at ${timeSlot.startTime}.`,
        link: '/doctor/appointments',
        metadata: {
          appointmentId: appointment._id,
        },
        io,
      });
    }

    res.status(201).json({
      success: true,

      message:
        consultationType === 'offline'
          ? `In-clinic appointment confirmed! Your clinic token is #${tokenNumber}.`
          : 'Online consultation confirmed! Your meeting room is ready.',

      appointment: populatedApt,

      payment,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get appointments for logged-in patient
 * @route   GET /api/appointments/my-appointments
 * @access  Private (Patient only)
 */
export const getMyPatientAppointments = async (
  req,
  res,
  next
) => {
  try {
    const patient = await Patient.findOne({
      user: req.user._id,
    });

    if (!patient) {
      return res.status(200).json({
        success: true,
        count: 0,
        appointments: [],
      });
    }

    const appointments =
      await Appointment.find({
        patient: patient._id,
      })
        .populate({
          path: 'doctor',
          populate: {
            path: 'user',
            select: 'name email phone avatar',
          },
        })
        .sort({
          date: -1,
          'timeSlot.startTime': -1,
        });

    res.status(200).json({
      success: true,
      count: appointments.length,
      appointments,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get appointments for logged-in doctor
 * @route   GET /api/appointments/doctor-appointments
 * @access  Private (Doctor only)
 */
export const getDoctorAppointments = async (
  req,
  res,
  next
) => {
  try {
    const doctor = await Doctor.findOne({
      user: req.user._id,
    });

    if (!doctor) {
      return res.status(200).json({
        success: true,
        count: 0,
        appointments: [],
      });
    }

    const {
      date,
      status,
      consultationType,
    } = req.query;

    const query = {
      doctor: doctor._id,
    };

    if (date) query.date = date;

    if (status && status !== 'all') {
      query.status = status;
    }

    if (
      consultationType &&
      consultationType !== 'all'
    ) {
      query.consultationType = consultationType;
    }

    const appointments =
      await Appointment.find(query)
        .populate({
          path: 'patient',
          populate: {
            path: 'user',
            select: 'name email phone',
          },
        })
        .sort({
          date: 1,
          'timeSlot.startTime': 1,
        });

    res.status(200).json({
      success: true,
      count: appointments.length,
      appointments,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single appointment details
 * @route   GET /api/appointments/:id
 * @access  Private
 */
export const getAppointmentById = async (
  req,
  res,
  next
) => {
  try {
    const appointment =
      await Appointment.findById(req.params.id)
        .populate({
          path: 'doctor',
          populate: {
            path: 'user',
            select: 'name email phone avatar',
          },
        })
        .populate({
          path: 'patient',
          populate: {
            path: 'user',
            select: 'name email phone',
          },
        });

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found.',
      });
    }

    const userId =
      req.user._id.toString();

    const isPatient =
      appointment.patient?.user?._id?.toString() ===
      userId;

    const isDoctor =
      appointment.doctor?.user?._id?.toString() ===
      userId;

    const isAdmin =
      req.user.role === 'admin';

    if (!isPatient && !isDoctor && !isAdmin) {
      return res.status(403).json({
        success: false,
        message:
          'Forbidden: You do not have access to view this appointment record.',
      });
    }

    res.status(200).json({
      success: true,
      appointment,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Reschedule appointment
 * @route   PUT /api/appointments/:id/reschedule
 * @access  Private
 */
export const rescheduleAppointment = async (
  req,
  res,
  next
) => {
  try {
    const {
      newDate,
      newTimeSlot,
    } = req.body;

    if (
      !newDate ||
      !newTimeSlot ||
      !newTimeSlot.startTime ||
      !newTimeSlot.endTime
    ) {
      return res.status(400).json({
        success: false,
        message:
          'Please provide newDate and newTimeSlot (startTime, endTime).',
      });
    }

    const appointment =
      await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found.',
      });
    }

    if (
      [
        'completed',
        'cancelled',
        'no_show',
      ].includes(appointment.status)
    ) {
      return res.status(400).json({
        success: false,
        message: `Cannot reschedule an appointment that is already ${appointment.status}.`,
      });
    }

    const slotEngineResult =
      await generateSlotsForDoctor(
        appointment.doctor,
        newDate,
        appointment.consultationType
      );

    const matchingSlot =
      slotEngineResult.slots.find(
        (s) =>
          s.startTime ===
          newTimeSlot.startTime
      );

    if (
      !matchingSlot ||
      !matchingSlot.isAvailable
    ) {
      return res.status(400).json({
        success: false,
        message: `Selected slot ${newTimeSlot.startTime} on ${newDate} is unavailable.`,
      });
    }

    const conflict =
      await Appointment.findOne({
        _id: {
          $ne: appointment._id,
        },
        doctor: appointment.doctor,
        date: newDate,
        'timeSlot.startTime':
          newTimeSlot.startTime,
        status: {
          $nin: ['cancelled'],
        },
      });

    if (conflict) {
      return res.status(400).json({
        success: false,
        message:
          'Slot conflict: Doctor already has an active appointment at that time.',
      });
    }

    appointment.date = newDate;

    appointment.timeSlot = {
      startTime: newTimeSlot.startTime,
      endTime: newTimeSlot.endTime,
      durationMinutes:
        newTimeSlot.durationMinutes ||
        appointment.timeSlot.durationMinutes ||
        30,
    };

    appointment.status = 'rescheduled';

    if (
      appointment.consultationType ===
      'offline'
    ) {
      const lastTokenApt =
        await Appointment.find({
          doctor: appointment.doctor,
          date: newDate,
          consultationType: 'offline',
        })
          .sort({
            tokenNumber: -1,
          })
          .limit(1);

      appointment.tokenNumber =
        (lastTokenApt[0]?.tokenNumber ||
          0) + 1;
    }

    await appointment.save();

    const populated =
      await Appointment.findById(
        appointment._id
      )
        .populate({
          path: 'doctor',
          populate: {
            path: 'user',
            select:
              'name email phone avatar',
          },
        })
        .populate({
          path: 'patient',
          populate: {
            path: 'user',
            select:
              'name email phone',
          },
        });

    res.status(200).json({
      success: true,
      message:
        'Appointment rescheduled successfully.',
      appointment: populated,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Cancel appointment
 * @route   PUT /api/appointments/:id/cancel
 * @access  Private
 */
export const cancelAppointment = async (
  req,
  res,
  next
) => {
  try {
    const {
      cancellationReason,
    } = req.body;

    const appointment =
      await Appointment.findById(
        req.params.id
      );

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message:
          'Appointment not found.',
      });
    }

    if (
      appointment.status ===
      'cancelled'
    ) {
      return res.status(400).json({
        success: false,
        message:
          'This appointment is already cancelled.',
      });
    }

    if (
      appointment.status ===
      'completed'
    ) {
      return res.status(400).json({
        success: false,
        message:
          'Cannot cancel an appointment that has already been completed.',
      });
    }

    appointment.status = 'cancelled';

    appointment.cancellationReason =
      cancellationReason ||
      'Cancelled by user request.';

    if (
      appointment.paymentStatus ===
      'successful'
    ) {
      appointment.paymentStatus =
        'refunded';
    }

    await appointment.save();

    const io = req.app.get('io');

    const nextWaitlisted =
      await Waitlist.findOne({
        doctor: appointment.doctor,
        date: appointment.date,
        consultationType:
          appointment.consultationType,
        status: 'waiting',
      })
        .sort({
          queuePosition: 1,
          createdAt: 1,
        })
        .populate({
          path: 'patient',
          populate: {
            path: 'user',
            select: 'name _id',
          },
        })
        .populate({
          path: 'doctor',
          populate: {
            path: 'user',
            select: 'name',
          },
        });

    if (nextWaitlisted) {
      nextWaitlisted.status =
        'notified';

      nextWaitlisted.notifiedAt =
        new Date();

      await nextWaitlisted.save();

      if (
        nextWaitlisted.patient?.user?._id
      ) {
        const docName =
          nextWaitlisted.doctor?.user
            ?.name ||
          'Practitioner';

        await sendNotification({
          recipient:
            nextWaitlisted.patient
              .user._id,

          type:
            'waitlist_available',

          title:
            'Waitlist Alert: Slot Available!',

          message: `A ${appointment.consultationType} slot opened up with Dr. ${docName} on ${appointment.date} at ${appointment.timeSlot?.startTime}! Book now before it's taken.`,

          link: `/book-appointment/${appointment.doctor}`,

          metadata: {
            doctorId:
              appointment.doctor,
            date:
              appointment.date,
          },

          io,
        });
      }
    }

    res.status(200).json({
      success: true,
      message:
        'Appointment cancelled successfully.',
      appointment,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update appointment status
 * @route   PUT /api/appointments/:id/status
 * @access  Private
 */
export const updateAppointmentStatus = async (
  req,
  res,
  next
) => {
  try {
    const {
      status,
      prescriptionNotes,
      consultationNotes,
    } = req.body;

    if (
      ![
        'completed',
        'no_show',
        'confirmed',
        'in_progress',
      ].includes(status)
    ) {
      return res.status(400).json({
        success: false,
        message:
          'Invalid status. Must be "completed", "no_show", "in_progress", or "confirmed".',
      });
    }

    const appointment =
      await Appointment.findById(
        req.params.id
      );

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message:
          'Appointment not found.',
      });
    }

    appointment.status = status;

    if (
      prescriptionNotes !==
      undefined
    ) {
      appointment.prescriptionNotes =
        prescriptionNotes;
    }

    if (
      consultationNotes !==
      undefined
    ) {
      appointment.consultationNotes =
        consultationNotes;
    }

    await appointment.save();

    const io = req.app.get('io');

    if (io) {
      io.to(
        `consultation:${appointment._id}`
      ).emit(
        'consultation:updated',
        {
          status:
            appointment.status,
          prescriptionNotes:
            appointment.prescriptionNotes,
          consultationNotes:
            appointment.consultationNotes,
        }
      );

      if (
        appointment.consultationType ===
        'offline'
      ) {
        io.to(
          `queue:${appointment.doctor}:${appointment.date}`
        ).emit(
          'queue:updated',
          {
            appointmentId:
              appointment._id,
            tokenNumber:
              appointment.tokenNumber,
            status:
              appointment.status,
          }
        );
      }
    }

    if (
      status === 'completed'
    ) {
      const populatedApt =
        await Appointment.findById(
          appointment._id
        )
          .populate({
            path: 'doctor',
            populate: {
              path: 'user',
              select: 'name',
            },
          })
          .populate({
            path: 'patient',
            populate: {
              path: 'user',
              select: 'name _id',
            },
          });

      if (
        populatedApt?.patient?.user?._id
      ) {
        await sendNotification({
          recipient:
            populatedApt.patient
              .user._id,

          type:
            'feedback_request',

          title:
            'Consultation Complete — Rate Your Visit',

          message: `Your visit with Dr. ${populatedApt.doctor?.user?.name || 'Practitioner'} has completed. Please take a minute to leave a review and feedback!`,

          link:
            '/my-appointments',

          metadata: {
            appointmentId:
              appointment._id,
            doctorId:
              appointment.doctor,
          },

          io,
        });
      }
    }

    res.status(200).json({
      success: true,
      message:
        `Appointment marked as ${status}.`,
      appointment,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all appointments
 * @route   GET /api/appointments
 * @access  Private (Admin)
 */
export const getAllAppointments = async (
  req,
  res,
  next
) => {
  try {
    const {
      status,
      consultationType,
      date,
    } = req.query;

    const query = {};

    if (
      status &&
      status !== 'all'
    ) {
      query.status = status;
    }

    if (
      consultationType &&
      consultationType !== 'all'
    ) {
      query.consultationType =
        consultationType;
    }

    if (date) {
      query.date = date;
    }

    const appointments =
      await Appointment.find(query)
        .populate({
          path: 'doctor',
          populate: {
            path: 'user',
            select:
              'name email phone avatar',
          },
        })
        .populate({
          path: 'patient',
          populate: {
            path: 'user',
            select:
              'name email phone',
          },
        })
        .sort({
          createdAt: -1,
        });

    res.status(200).json({
      success: true,
      count:
        appointments.length,
      appointments,
    });
  } catch (error) {
    next(error);
  }
};