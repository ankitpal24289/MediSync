import Availability from '../models/Availability.js';
import Appointment from '../models/Appointment.js';
import Doctor from '../models/Doctor.js';

/**
 * Convert "HH:mm" time string to total minutes from midnight
 * @param {string} timeStr - e.g. "09:30"
 * @returns {number} minutes - e.g. 570
 */
export const timeToMinutes = (timeStr) => {
  const [hours, minutes] = timeStr.split(':').map(Number);
  return hours * 60 + minutes;
};

/**
 * Convert minutes from midnight to "HH:mm" time string
 * @param {number} totalMinutes - e.g. 570
 * @returns {string} timeStr - e.g. "09:30"
 */
export const minutesToTime = (totalMinutes) => {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
};

/**
 * Format "HH:mm" 24-hr time to user-friendly "hh:mm AM/PM"
 * @param {string} timeStr - e.g. "14:30"
 * @returns {string} formatted - e.g. "02:30 PM"
 */
export const formatTime12Hour = (timeStr) => {
  const [hourStr, minuteStr] = timeStr.split(':');
  let hour = parseInt(hourStr, 10);
  const ampm = hour >= 12 ? 'PM' : 'AM';
  hour = hour % 12 || 12;
  return `${String(hour).padStart(2, '0')}:${minuteStr} ${ampm}`;
};

/**
 * Determine time period category (Morning, Afternoon, Evening)
 */
export const getTimePeriod = (timeStr) => {
  const hour = parseInt(timeStr.split(':')[0], 10);
  if (hour < 12) return 'morning';
  if (hour < 17) return 'afternoon';
  return 'evening';
};

/**
 * Algorithmic Slot Generation Engine
 * Computes non-overlapping bookable slots, filters breaks/leaves/past slots, and flags booked slots.
 *
 * @param {string} doctorId - Doctor Mongo ID
 * @param {string} dateStr - Date string in YYYY-MM-DD format
 * @param {string} [consultationType] - 'online' | 'offline'
 * @returns {Promise<object>} Generated slots payload
 */
export const generateSlotsForDoctor = async (doctorId, dateStr, consultationType = 'online') => {
  // 1. Fetch Doctor
  const doctor = await Doctor.findById(doctorId).populate('user', 'name email phone avatar');
  if (!doctor) {
    throw new Error('Doctor profile not found');
  }

  // 2. Validate requested date
  const requestedDate = new Date(`${dateStr}T00:00:00`);
  if (isNaN(requestedDate.getTime())) {
    throw new Error('Invalid date format. Expected YYYY-MM-DD');
  }

  // Get current date string in local timezone (YYYY-MM-DD)
  const now = new Date();
  const todayStr = now.toISOString().split('T')[0];
  const isPastDate = dateStr < todayStr;

  if (isPastDate) {
    return {
      date: dateStr,
      isPast: true,
      message: 'Cannot schedule appointments for past dates.',
      slots: [],
    };
  }

  const isToday = dateStr === todayStr;
  const currentMinutesNow = now.getHours() * 60 + now.getMinutes();

  // 3. Determine Day of Week
  const daysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const dayName = daysOfWeek[requestedDate.getDay()];

  // 4. Fetch or build Availability
  let availability = await Availability.findOne({ doctor: doctorId });
  if (!availability) {
    // Create standard default availability for this doctor
    availability = await Availability.create({
      doctor: doctorId,
      slotDurationMinutes: doctor.appointmentDurationMinutes || 30,
    });
  }

  // 5. Check if Doctor has blocked this date (leave / vacation)
  if (availability.blockedDates && availability.blockedDates.includes(dateStr)) {
    return {
      date: dateStr,
      day: dayName,
      isBlocked: true,
      message: `Dr. ${doctor.user?.name} is on leave or unavailable on this date.`,
      slots: [],
    };
  }

  // 6. Find Day Configuration
  const dayConfig = availability.weeklySchedule.find((s) => s.day === dayName);

  if (!dayConfig || !dayConfig.isWorking || !dayConfig.shifts || dayConfig.shifts.length === 0) {
    return {
      date: dateStr,
      day: dayName,
      isWorking: false,
      message: `Dr. ${doctor.user?.name} does not have clinic hours scheduled on ${dayName}s.`,
      slots: [],
    };
  }

  // 7. Query Existing Appointments for this Doctor on this Date
  const existingAppointments = await Appointment.find({
    doctor: doctorId,
    date: dateStr,
    status: { $nin: ['cancelled'] }, // Ignore cancelled appointments
  }).select('timeSlot status consultationType');

  // Build a lookup set of booked start times
  const bookedSlotsMap = new Map();
  existingAppointments.forEach((apt) => {
    bookedSlotsMap.set(apt.timeSlot.startTime, apt);
  });

  const slotDuration = availability.slotDurationMinutes || 30;
  const generatedSlots = [];

  // 8. Generate Slots across shifts
  for (const shift of dayConfig.shifts) {
    const shiftStart = timeToMinutes(shift.startTime);
    const shiftEnd = timeToMinutes(shift.endTime);

    let currentSlotStart = shiftStart;

    while (currentSlotStart + slotDuration <= shiftEnd) {
      const currentSlotEnd = currentSlotStart + slotDuration;
      const startTimeStr = minutesToTime(currentSlotStart);
      const endTimeStr = minutesToTime(currentSlotEnd);

      // Check if slot overlaps with any break period
      const overlapsWithBreak = dayConfig.breaks.some((brk) => {
        const breakStart = timeToMinutes(brk.startTime);
        const breakEnd = timeToMinutes(brk.endTime);
        // Overlap condition: slot begins before break ends AND slot ends after break begins
        return currentSlotStart < breakEnd && currentSlotEnd > breakStart;
      });

      if (!overlapsWithBreak) {
        // Check if slot has already elapsed today
        const isPastToday = isToday && currentSlotStart <= currentMinutesNow + 15; // 15 min buffer

        // Check if slot is already booked
        const isBooked = bookedSlotsMap.has(startTimeStr);

        const isAvailable = !isPastToday && !isBooked;

        generatedSlots.push({
          time: formatTime12Hour(startTimeStr),
          startTime: startTimeStr,
          endTime: endTimeStr,
          period: getTimePeriod(startTimeStr),
          isAvailable,
          isBooked,
          isPast: isPastToday,
          reason: isBooked
            ? 'Already Booked'
            : isPastToday
            ? 'Time Elapsed'
            : 'Available',
        });
      }

      currentSlotStart += slotDuration;
    }
  }

  const availableCount = generatedSlots.filter((s) => s.isAvailable).length;

  return {
    date: dateStr,
    day: dayName,
    isWorking: true,
    isBlocked: false,
    doctor: {
      _id: doctor._id,
      name: doctor.user?.name,
      specialization: doctor.specialization,
      consultationFeeOnline: doctor.consultationFeeOnline,
      consultationFeeOffline: doctor.consultationFeeOffline,
      clinicName: doctor.clinicName,
    },
    slotDuration,
    consultationType,
    totalSlots: generatedSlots.length,
    availableSlotsCount: availableCount,
    hasAvailableSlots: availableCount > 0,
    slots: generatedSlots,
  };
};
