import Availability from '../models/Availability.js';
import Doctor from '../models/Doctor.js';
import { generateSlotsForDoctor } from '../services/slotService.js';

/**
 * @desc    Get logged in doctor's availability schedule
 * @route   GET /api/availability/me
 * @access  Private (Doctor only)
 */
export const getMyAvailability = async (req, res, next) => {
  try {
    const doctor = await Doctor.findOne({ user: req.user._id });
    if (!doctor) {
      return res.status(404).json({ success: false, message: 'Doctor profile not found' });
    }

    let availability = await Availability.findOne({ doctor: doctor._id });
    if (!availability) {
      availability = await Availability.create({
        doctor: doctor._id,
        slotDurationMinutes: doctor.appointmentDurationMinutes || 30,
      });
    }

    res.status(200).json({
      success: true,
      availability,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update logged in doctor's weekly schedule & slot duration
 * @route   PUT /api/availability/me
 * @access  Private (Doctor only)
 */
export const updateMyAvailability = async (req, res, next) => {
  try {
    const doctor = await Doctor.findOne({ user: req.user._id });
    if (!doctor) {
      return res.status(404).json({ success: false, message: 'Doctor profile not found' });
    }

    const {
      weeklySchedule,
      slotDurationMinutes,
      consultationTypes,
      bufferMinutes,
    } = req.body;

    let availability = await Availability.findOne({ doctor: doctor._id });
    if (!availability) {
      availability = new Availability({ doctor: doctor._id });
    }

    if (weeklySchedule) availability.weeklySchedule = weeklySchedule;
    if (slotDurationMinutes) {
      availability.slotDurationMinutes = Number(slotDurationMinutes);
      // Keep Doctor appointmentDurationMinutes synced
      doctor.appointmentDurationMinutes = Number(slotDurationMinutes);
      await doctor.save();
    }
    if (consultationTypes) availability.consultationTypes = consultationTypes;
    if (bufferMinutes !== undefined) availability.bufferMinutes = Number(bufferMinutes);

    await availability.save();

    res.status(200).json({
      success: true,
      message: 'Weekly schedule and slot configuration saved successfully',
      availability,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get doctor's general availability configuration
 * @route   GET /api/availability/doctor/:doctorId
 * @access  Public
 */
export const getDoctorAvailability = async (req, res, next) => {
  try {
    const { doctorId } = req.params;
    let availability = await Availability.findOne({ doctor: doctorId });

    if (!availability) {
      const doctor = await Doctor.findById(doctorId);
      if (!doctor) {
        return res.status(404).json({ success: false, message: 'Doctor not found' });
      }
      availability = await Availability.create({
        doctor: doctorId,
        slotDurationMinutes: doctor.appointmentDurationMinutes || 30,
      });
    }

    res.status(200).json({
      success: true,
      availability,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get dynamically computed bookable time slots for doctor on a specific date
 * @route   GET /api/availability/doctor/:doctorId/slots
 * @access  Public
 */
export const getDoctorSlots = async (req, res, next) => {
  try {
    const { doctorId } = req.params;
    const { date, type = 'online' } = req.query;

    if (!date) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a date in YYYY-MM-DD format',
      });
    }

    const slotsData = await generateSlotsForDoctor(doctorId, date, type);

    res.status(200).json({
      success: true,
      ...slotsData,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Doctor block a specific date (leave/vacation)
 * @route   POST /api/availability/block-date
 * @access  Private (Doctor only)
 */
export const blockDoctorDate = async (req, res, next) => {
  try {
    const { date } = req.body;
    if (!date) {
      return res.status(400).json({ success: false, message: 'Please provide date to block' });
    }

    const doctor = await Doctor.findOne({ user: req.user._id });
    let availability = await Availability.findOne({ doctor: doctor._id });
    if (!availability) {
      availability = await Availability.create({ doctor: doctor._id });
    }

    if (!availability.blockedDates.includes(date)) {
      availability.blockedDates.push(date);
      await availability.save();
    }

    res.status(200).json({
      success: true,
      message: `Date ${date} marked as blocked/leave`,
      blockedDates: availability.blockedDates,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Doctor unblock a specific date
 * @route   DELETE /api/availability/unblock-date
 * @access  Private (Doctor only)
 */
export const unblockDoctorDate = async (req, res, next) => {
  try {
    const { date } = req.body;
    if (!date) {
      return res.status(400).json({ success: false, message: 'Please provide date to unblock' });
    }

    const doctor = await Doctor.findOne({ user: req.user._id });
    const availability = await Availability.findOne({ doctor: doctor._id });

    if (availability) {
      availability.blockedDates = availability.blockedDates.filter((d) => d !== date);
      await availability.save();
    }

    res.status(200).json({
      success: true,
      message: `Date ${date} unblocked`,
      blockedDates: availability ? availability.blockedDates : [],
    });
  } catch (error) {
    next(error);
  }
};
