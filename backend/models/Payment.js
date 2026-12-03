import mongoose from 'mongoose';

const paymentSchema = new mongoose.Schema(
  {
    appointment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Appointment',
      required: true,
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
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    currency: {
      type: String,
      default: 'INR',
    },
    paymentMethod: {
      type: String,
      enum: ['upi', 'card', 'netbanking', 'cash_at_clinic'],
      default: 'card',
    },
    paymentGateway: {
      type: String,
      enum: ['razorpay_sandbox', 'clinic_desk'],
      default: 'razorpay_sandbox',
    },
    status: {
      type: String,
      enum: ['pending', 'successful', 'failed', 'refunded'],
      default: 'pending',
    },
    transactionId: {
      type: String,
      required: true,
      unique: true,
    },
    orderId: {
      type: String,
      default: null,
    },
    receiptNumber: {
      type: String,
      default: null,
    },
    paymentSignature: {
      type: String,
      default: null,
    },
    paidAt: {
      type: Date,
      default: null,
    },
    refundedAt: {
      type: Date,
      default: null,
    },
    refundReason: {
      type: String,
      default: null,
    },
    billingDetails: {
      patientName: String,
      patientEmail: String,
      patientPhone: String,
      doctorName: String,
      clinicName: String,
    },
  },
  {
    timestamps: true,
  }
);

paymentSchema.index({ patient: 1, createdAt: -1 });
paymentSchema.index({ doctor: 1, createdAt: -1 });
paymentSchema.index({ appointment: 1 });

export const Payment = mongoose.model('Payment', paymentSchema);
export default Payment;
