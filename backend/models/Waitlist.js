import mongoose from 'mongoose';

const waitlistSchema = new mongoose.Schema(
  {
    doctor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Doctor',
      required: true,
    },
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Patient',
      required: true,
    },
    date: {
      type: String, // YYYY-MM-DD
      required: true,
    },
    preferredTime: {
      type: String,
      enum: ['morning', 'afternoon', 'evening', 'any'],
      default: 'any',
    },
    consultationType: {
      type: String,
      enum: ['online', 'offline'],
      required: true,
      default: 'online',
    },
    status: {
      type: String,
      enum: ['waiting', 'notified', 'booked', 'expired', 'cancelled'],
      default: 'waiting',
    },
    queuePosition: {
      type: Number,
      default: 1,
    },
    notifiedAt: {
      type: Date,
      default: null,
    },
    notes: {
      type: String,
      trim: true,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

// Prevent duplicate active waitlist entries for same patient, doctor, and date
waitlistSchema.index(
  { doctor: 1, patient: 1, date: 1, status: 1 },
  { unique: false }
);

export const Waitlist = mongoose.model('Waitlist', waitlistSchema);
export default Waitlist;
