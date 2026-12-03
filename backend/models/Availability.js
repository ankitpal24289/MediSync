import mongoose from 'mongoose';

const shiftSchema = new mongoose.Schema(
  {
    startTime: {
      type: String, // HH:mm format e.g. "09:00"
      required: true,
      default: '09:00',
    },
    endTime: {
      type: String, // HH:mm format e.g. "17:00"
      required: true,
      default: '17:00',
    },
  },
  { _id: false }
);

const breakSchema = new mongoose.Schema(
  {
    startTime: {
      type: String,
      required: true,
      default: '13:00',
    },
    endTime: {
      type: String,
      required: true,
      default: '14:00',
    },
    label: {
      type: String,
      default: 'Lunch Break',
    },
  },
  { _id: false }
);

const dayScheduleSchema = new mongoose.Schema(
  {
    day: {
      type: String,
      enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
      required: true,
    },
    isWorking: {
      type: Boolean,
      default: true,
    },
    shifts: {
      type: [shiftSchema],
      default: [{ startTime: '09:00', endTime: '17:00' }],
    },
    breaks: {
      type: [breakSchema],
      default: [{ startTime: '13:00', endTime: '14:00', label: 'Lunch Break' }],
    },
  },
  { _id: false }
);

const defaultWeeklySchedule = [
  { day: 'Monday', isWorking: true, shifts: [{ startTime: '09:00', endTime: '17:00' }], breaks: [{ startTime: '13:00', endTime: '14:00', label: 'Lunch' }] },
  { day: 'Tuesday', isWorking: true, shifts: [{ startTime: '09:00', endTime: '17:00' }], breaks: [{ startTime: '13:00', endTime: '14:00', label: 'Lunch' }] },
  { day: 'Wednesday', isWorking: true, shifts: [{ startTime: '09:00', endTime: '17:00' }], breaks: [{ startTime: '13:00', endTime: '14:00', label: 'Lunch' }] },
  { day: 'Thursday', isWorking: true, shifts: [{ startTime: '09:00', endTime: '17:00' }], breaks: [{ startTime: '13:00', endTime: '14:00', label: 'Lunch' }] },
  { day: 'Friday', isWorking: true, shifts: [{ startTime: '09:00', endTime: '17:00' }], breaks: [{ startTime: '13:00', endTime: '14:00', label: 'Lunch' }] },
  { day: 'Saturday', isWorking: true, shifts: [{ startTime: '09:00', endTime: '13:00' }], breaks: [] },
  { day: 'Sunday', isWorking: false, shifts: [], breaks: [] },
];

const availabilitySchema = new mongoose.Schema(
  {
    doctor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Doctor',
      required: true,
      unique: true,
    },
    weeklySchedule: {
      type: [dayScheduleSchema],
      default: defaultWeeklySchedule,
    },
    slotDurationMinutes: {
      type: Number,
      default: 30,
      enum: [15, 20, 30, 45, 60],
    },
    consultationTypes: {
      type: [String],
      enum: ['online', 'offline'],
      default: ['online', 'offline'],
    },
    blockedDates: [{
      type: String, // YYYY-MM-DD
    }],
    bufferMinutes: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

export const Availability = mongoose.model('Availability', availabilitySchema);
export default Availability;
