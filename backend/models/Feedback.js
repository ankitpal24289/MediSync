import mongoose from 'mongoose';

const feedbackSchema = new mongoose.Schema(
  {
    appointment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Appointment',
      required: true,
      unique: true, // Only one feedback per appointment
    },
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
    // Overall satisfaction rating: 1 to 5 stars
    rating: {
      type: Number,
      required: [true, 'Please provide an overall rating from 1 to 5 stars'],
      min: 1,
      max: 5,
    },
    // Sub-criteria ratings
    communicationRating: {
      type: Number,
      default: 5,
      min: 1,
      max: 5,
    },
    professionalismRating: {
      type: Number,
      default: 5,
      min: 1,
      max: 5,
    },
    // Written testimonial/feedback
    review: {
      type: String,
      trim: true,
      maxlength: [1000, 'Review cannot exceed 1000 characters'],
      default: '',
    },
    // Optional doctor response
    doctorResponse: {
      response: {
        type: String,
        trim: true,
        maxlength: [1000, 'Response cannot exceed 1000 characters'],
      },
      respondedAt: {
        type: Date,
      },
    },
    isApproved: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Index for rapid lookups of reviews per doctor
feedbackSchema.index({ doctor: 1, createdAt: -1 });

export const Feedback = mongoose.model('Feedback', feedbackSchema);
export default Feedback;
