import mongoose from 'mongoose';

const doctorSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    specialization: {
      type: String,
      required: [true, 'Please specify doctor specialization'],
      trim: true,
      default: 'General Physician',
    },
    qualifications: {
      type: [String],
      default: ['MBBS'],
    },
    experienceYears: {
      type: Number,
      default: 0,
      min: [0, 'Experience cannot be negative'],
    },
    licenseNumber: {
      type: String,
      trim: true,
      default: '',
    },
    bio: {
      type: String,
      default: '',
      maxlength: [1000, 'Bio cannot exceed 1000 characters'],
    },
    clinicName: {
      type: String,
      default: 'MediSync Partner Clinic',
    },
    clinicAddress: {
      street: { type: String, default: '' },
      city: { type: String, default: 'Central City' },
      state: { type: String, default: '' },
      pincode: { type: String, default: '' },
    },
    consultationFeeOnline: {
      type: Number,
      required: true,
      default: 500,
      min: [0, 'Fee cannot be negative'],
    },
    consultationFeeOffline: {
      type: Number,
      required: true,
      default: 600,
      min: [0, 'Fee cannot be negative'],
    },
    appointmentDurationMinutes: {
      type: Number,
      default: 30,
      enum: [15, 20, 30, 45, 60],
    },
    isApproved: {
      type: Boolean,
      default: false, // Requires Admin approval
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
    },
    ratingAvg: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    totalReviews: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

export const Doctor = mongoose.model('Doctor', doctorSchema);
export default Doctor;
