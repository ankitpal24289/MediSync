import mongoose from 'mongoose';

const queueSchema = new mongoose.Schema(
  {
    doctor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Doctor',
      required: true,
    },
    date: {
      type: String, // YYYY-MM-DD
      required: true,
    },
    currentServingToken: {
      type: Number,
      default: 0,
    },
    servingAppointment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Appointment',
      default: null,
    },
    status: {
      type: String,
      enum: ['not_started', 'in_progress', 'paused', 'completed'],
      default: 'not_started',
    },
    avgConsultationMinutes: {
      type: Number,
      default: 20,
    },
    lastCalledAt: {
      type: Date,
      default: null,
    },
    calledHistory: [
      {
        tokenNumber: Number,
        appointment: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Appointment',
        },
        calledAt: {
          type: Date,
          default: Date.now,
        },
        status: {
          type: String,
          default: 'called',
        },
      },
    ],
  },
  {
    timestamps: true,
  }
);

// Guarantee only one active queue document per doctor per date
queueSchema.index({ doctor: 1, date: 1 }, { unique: true });

export const Queue = mongoose.model('Queue', queueSchema);
export default Queue;
