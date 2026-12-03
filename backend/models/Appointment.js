import mongoose from 'mongoose';

const appointmentSchema = new mongoose.Schema(
  {
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Patient',
      required: true,
    },
    doctor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Doctor',
      required: true,
    },
    date: {
      type: String, // YYYY-MM-DD
      required: true,
    },
    timeSlot: {
      startTime: {
        type: String, // "09:30"
        required: true,
      },
      endTime: {
        type: String, // "10:00"
        required: true,
      },
      durationMinutes: {
        type: Number,
        default: 30,
      },
    },
    consultationType: {
      type: String,
      enum: ['online', 'offline'],
      required: true,
    },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'in_progress', 'completed', 'cancelled', 'rescheduled', 'no_show'],
      default: 'confirmed',
    },
    // Digital Token number for Offline Outpatient clinic visits
    tokenNumber: {
      type: Number,
      default: null,
    },
    // Meeting room link for Online consultation
    meetingLink: {
      type: String,
      default: null,
    },
    paymentStatus: {
      type: String,
      enum: ['pending', 'successful', 'failed', 'refunded'],
      default: 'pending',
    },
    paymentMethod: {
      type: String,
      enum: ['online', 'cash_at_clinic', 'upi', 'card', 'netbanking'],
      default: 'online',
    },
    consultationFee: {
      type: Number,
      required: true,
    },
    patientNotes: {
      type: String,
      default: '',
    },
    cancellationReason: {
      type: String,
      default: '',
    },
    prescriptionNotes: {
      type: String,
      default: '',
    },
    consultationNotes: {
      type: String,
      default: '',
    },
    hasFeedback: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// Composite index to safeguard against double-booking at database level
appointmentSchema.index(
  { doctor: 1, date: 1, 'timeSlot.startTime': 1, status: 1 }
);

export const Appointment = mongoose.model('Appointment', appointmentSchema);
export default Appointment;
