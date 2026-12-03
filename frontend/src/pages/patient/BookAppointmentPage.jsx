import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Calendar,
  Clock,
  Video,
  Building2,
  CreditCard,
  Banknote,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ChevronLeft,
  FileText,
  User,
  ShieldCheck,
  MapPin,
  ExternalLink,
  Copy,
  Ticket
} from 'lucide-react';
import api from '../../services/api';
import SlotPicker from '../../components/booking/SlotPicker';
import { useAuth } from '../../context/AuthContext';

export const BookAppointmentPage = () => {
  const { doctorId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [doctor, setDoctor] = useState(null);
  const [loadingDoctor, setLoadingDoctor] = useState(true);
  const [consultationType, setConsultationType] = useState('online');
  const [selectedSlotData, setSelectedSlotData] = useState(null);
  const [patientNotes, setPatientNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('online'); // 'online' or 'cash_at_clinic'

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [bookingSuccess, setBookingSuccess] = useState(null);
  const [copiedLink, setCopiedLink] = useState(false);

  // Fetch Doctor Profile
  useEffect(() => {
    const fetchDoctor = async () => {
      setLoadingDoctor(true);
      setError('');
      try {
        const res = await api.get(`/doctors/${doctorId}`);
        setDoctor(res.data.doctor);
      } catch (err) {
        setError(err.message || 'Unable to load doctor information.');
      } finally {
        setLoadingDoctor(false);
      }
    };

    if (doctorId) {
      fetchDoctor();
    }
  }, [doctorId]);

  const handleSlotSelect = (slotInfo) => {
    setSelectedSlotData(slotInfo);
    setError('');
  };

  const handleBookSubmit = async (e) => {
    e.preventDefault();

    if (!selectedSlotData) {
      setError('Please select an available appointment slot before proceeding.');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      const payload = {
        doctorId,
        date: selectedSlotData.date,
        timeSlot: {
          startTime: selectedSlotData.timeSlot.startTime,
          endTime: selectedSlotData.timeSlot.endTime,
          durationMinutes: selectedSlotData.timeSlot.durationMinutes || 30,
        },
        consultationType,
        patientNotes,
        paymentMethod: consultationType === 'offline' && paymentMethod === 'cash_at_clinic'
          ? 'cash_at_clinic'
          : 'online',
      };

      const res = await api.post('/appointments', payload);
      setBookingSuccess(res.data.appointment);
    } catch (err) {
      setError(
        err.message || 'Appointment could not be booked. Slot may have been taken.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyLink = () => {
    if (bookingSuccess?.meetingLink) {
      navigator.clipboard.writeText(bookingSuccess.meetingLink);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    }
  };

  if (loadingDoctor) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-10 h-10 text-cyan-600 animate-spin" />
        <p className="text-sm font-medium text-slate-500">Preparing scheduling workspace...</p>
      </div>
    );
  }

  if (!doctor) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-4">
        <AlertCircle className="w-12 h-12 text-rose-500 mx-auto" />
        <h2 className="text-2xl font-bold text-slate-900">Doctor Profile Not Found</h2>
        <p className="text-slate-600 text-sm">
          The requested doctor profile is currently unavailable or inactive.
        </p>
        <Link
          to="/doctors"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-cyan-600 text-white font-semibold text-sm hover:bg-cyan-700 transition"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Browse Available Doctors</span>
        </Link>
      </div>
    );
  }

  const fee = consultationType === 'online'
    ? doctor.consultationFeeOnline
    : doctor.consultationFeeOffline;

  // SUCCESS CONFIRMATION VIEW
  if (bookingSuccess) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-12 animate-in fade-in zoom-in-95 duration-200">
        <div className="bg-white rounded-3xl border border-emerald-200 shadow-xl overflow-hidden">
          {/* Header */}
          <div className="p-8 bg-gradient-to-r from-emerald-500 to-teal-600 text-white text-center space-y-2">
            <div className="w-16 h-16 rounded-full bg-white/20 backdrop-blur-xs flex items-center justify-center mx-auto mb-3">
              <CheckCircle2 className="w-10 h-10 text-white" />
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Appointment Confirmed!
            </h2>
            <p className="text-emerald-100 text-sm">
              Your appointment with Dr. {doctor.user?.name} has been successfully scheduled.
            </p>
            <div className="inline-block mt-2 px-3 py-1 rounded-full bg-black/20 text-xs font-mono tracking-wider">
              Booking Ref: #{bookingSuccess._id.slice(-8).toUpperCase()}
            </div>
          </div>

          <div className="p-6 sm:p-8 space-y-6">
            {/* Offline Token Banner */}
            {bookingSuccess.consultationType === 'offline' && (
              <div className="p-6 rounded-2xl bg-amber-50 border border-amber-200 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-4 text-center sm:text-left">
                  <div className="w-14 h-14 rounded-2xl bg-amber-500 text-white flex items-center justify-center font-black text-2xl shadow-md shadow-amber-500/20">
                    <Ticket className="w-7 h-7" />
                  </div>
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-amber-800">
                      Digital OPD Queue Token
                    </span>
                    <h3 className="text-3xl font-black text-amber-950">
                      Token #{bookingSuccess.tokenNumber}
                    </h3>
                    <p className="text-xs text-amber-800">
                      Doctor: Dr. {doctor.user?.name} • Session: {bookingSuccess.date}
                    </p>
                  </div>
                </div>

                <div className="text-center sm:text-right space-y-2">
                  <span className="text-xs font-semibold text-slate-500 block">Queue Status</span>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-bold">
                    <Clock className="w-3.5 h-3.5 text-amber-700" />
                    <span>Estimated: On Schedule</span>
                  </span>
                  <div>
                    <Link
                      to={`/queue/${bookingSuccess._id}`}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs shadow-xs transition"
                    >
                      <Ticket className="w-3.5 h-3.5" />
                      <span>Track Live Queue Tracker</span>
                    </Link>
                  </div>
                </div>
              </div>
            )}

            {/* Online Video Banner */}
            {bookingSuccess.consultationType === 'online' && (
              <div className="p-6 rounded-2xl bg-cyan-50 border border-cyan-200 space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-cyan-600 text-white flex items-center justify-center">
                    <Video className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">
                      Telehealth Video Room Ready
                    </h4>
                    <p className="text-xs text-slate-600">
                      Secure encrypted web consultation portal
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-2">
                  <input
                    type="text"
                    readOnly
                    value={bookingSuccess.meetingLink}
                    className="flex-1 px-3 py-2 rounded-xl bg-white border border-cyan-200 text-xs text-slate-700 font-mono truncate"
                  />
                  <button
                    onClick={handleCopyLink}
                    className="px-3 py-2 rounded-xl bg-white border border-cyan-200 hover:bg-cyan-50 text-slate-700 text-xs font-semibold flex items-center gap-1 transition"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>{copiedLink ? 'Copied!' : 'Copy'}</span>
                  </button>
                  <Link
                    to={`/consultation/${bookingSuccess._id}`}
                    className="px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white text-xs font-semibold flex items-center gap-1 transition shadow-xs"
                  >
                    <Video className="w-3.5 h-3.5" />
                    <span>Enter Consultation Room</span>
                  </Link>
                </div>
              </div>
            )}

            {/* Appointment Details Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
                <span className="text-slate-400 font-semibold uppercase tracking-wider block text-[10px]">
                  Scheduled Date & Time
                </span>
                <p className="text-sm font-bold text-slate-900">
                  {bookingSuccess.date}
                </p>
                <p className="text-slate-600">
                  {bookingSuccess.timeSlot?.startTime} - {bookingSuccess.timeSlot?.endTime} ({bookingSuccess.timeSlot?.durationMinutes} mins)
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
                <span className="text-slate-400 font-semibold uppercase tracking-wider block text-[10px]">
                  Consultation Mode
                </span>
                <p className="text-sm font-bold text-slate-900 capitalize">
                  {bookingSuccess.consultationType} Consultation
                </p>
                <p className="text-slate-600">
                  Payment: {bookingSuccess.paymentMethod === 'cash_at_clinic' ? 'Pay at Clinic' : 'Online Paid'} (₹{bookingSuccess.consultationFee})
                </p>
              </div>

              {bookingSuccess.consultationType === 'offline' && doctor.clinicAddress && (
                <div className="sm:col-span-2 p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
                  <span className="text-slate-400 font-semibold uppercase tracking-wider block text-[10px] flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-slate-500" />
                    <span>Clinic Address</span>
                  </span>
                  <p className="text-xs font-medium text-slate-800">
                    {doctor.clinicName && `${doctor.clinicName} — `}
                    {doctor.clinicAddress.street}, {doctor.clinicAddress.city}, {doctor.clinicAddress.state} - {doctor.clinicAddress.zipCode}
                  </p>
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="pt-4 flex flex-col sm:flex-row items-center gap-3">
              <Link
                to="/my-appointments"
                className="w-full sm:w-1/2 py-3 rounded-2xl bg-cyan-600 hover:bg-cyan-700 text-white text-center text-sm font-semibold shadow-md shadow-cyan-600/20 transition"
              >
                View in My Appointments
              </Link>
              <Link
                to="/doctors"
                className="w-full sm:w-1/2 py-3 rounded-2xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-center text-sm font-semibold transition"
              >
                Browse Other Doctors
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // BOOKING FORM VIEW
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Back button */}
      <div>
        <Link
          to={`/doctors/${doctor._id}`}
          className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-cyan-600 transition"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Back to Dr. {doctor.user?.name}&apos;s Profile</span>
        </Link>
      </div>

      {/* Main Grid: Left Slot Engine + Options, Right Checkout Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Left Column: Form & Slot Selection */}
        <div className="lg:col-span-2 space-y-8">
          {/* Header Banner */}
          <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 space-y-4 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-teal-700 bg-teal-50 px-2.5 py-1 rounded-full border border-teal-200">
                  {doctor.specialization} Specialist
                </span>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mt-2">
                  Book with Dr. {doctor.user?.name}
                </h1>
                <p className="text-xs text-slate-500 mt-1">
                  {doctor.experienceYears} Years Experience • {doctor.qualifications?.join(', ')}
                </p>
              </div>

              {/* Consultation Mode Picker */}
              <div className="flex rounded-2xl bg-slate-100 p-1 border border-slate-200 self-start sm:self-auto">
                <button
                  type="button"
                  onClick={() => {
                    setConsultationType('online');
                    setSelectedSlotData(null);
                  }}
                  className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition ${
                    consultationType === 'online'
                      ? 'bg-white text-cyan-800 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Video className="w-3.5 h-3.5 text-cyan-600" />
                  <span>Online Telehealth</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setConsultationType('offline');
                    setSelectedSlotData(null);
                  }}
                  className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition ${
                    consultationType === 'offline'
                      ? 'bg-white text-cyan-800 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Building2 className="w-3.5 h-3.5 text-cyan-600" />
                  <span>In-Clinic OPD</span>
                </button>
              </div>
            </div>
          </div>

          {/* Error Banner */}
          {error && (
            <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs sm:text-sm flex items-center gap-3">
              <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Slot Selection Engine */}
          <div className="space-y-2">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-cyan-600" />
              <span>Select Date & Time Slot</span>
            </h2>
            <SlotPicker
              doctor={doctor}
              initialConsultationType={consultationType}
              onSelectSlot={handleSlotSelect}
            />
          </div>

          {/* Clinical Symptoms & Notes */}
          <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 space-y-4 shadow-xs">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <FileText className="w-4 h-4 text-cyan-600" />
              <span>Chief Symptoms & Clinical Notes</span>
            </h3>
            <p className="text-xs text-slate-500">
              Provide any symptoms, medical history, or specific questions you want Dr. {doctor.user?.name} to review.
            </p>
            <textarea
              rows={3}
              value={patientNotes}
              onChange={(e) => setPatientNotes(e.target.value)}
              placeholder="e.g. Mild headache for 3 days, previous medication allergy, reports attached..."
              className="w-full px-4 py-3 rounded-2xl border border-slate-200 text-xs sm:text-sm focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 outline-none resize-none"
            />
          </div>

          {/* Payment Method Selection */}
          <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 space-y-4 shadow-xs">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-cyan-600" />
              <span>Payment Option</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label
                className={`p-4 rounded-2xl border-2 flex items-start gap-3 cursor-pointer transition ${
                  paymentMethod === 'online'
                    ? 'border-cyan-600 bg-cyan-50/40 text-cyan-950 ring-2 ring-cyan-500/20'
                    : 'border-slate-200 hover:border-slate-300 text-slate-700'
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value="online"
                  checked={paymentMethod === 'online'}
                  onChange={() => setPaymentMethod('online')}
                  className="mt-1 text-cyan-600 focus:ring-cyan-500"
                />
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 font-bold text-xs">
                    <CreditCard className="w-4 h-4 text-cyan-600" />
                    <span>Pay Online (Razorpay Sandbox)</span>
                  </div>
                  <p className="text-[11px] text-slate-500 leading-relaxed">
                    Instant confirmation via UPI, Credit/Debit card, or Net Banking test mode.
                  </p>
                </div>
              </label>

              {consultationType === 'offline' && (
                <label
                  className={`p-4 rounded-2xl border-2 flex items-start gap-3 cursor-pointer transition ${
                    paymentMethod === 'cash_at_clinic'
                      ? 'border-cyan-600 bg-cyan-50/40 text-cyan-950 ring-2 ring-cyan-500/20'
                      : 'border-slate-200 hover:border-slate-300 text-slate-700'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="cash_at_clinic"
                    checked={paymentMethod === 'cash_at_clinic'}
                    onChange={() => setPaymentMethod('cash_at_clinic')}
                    className="mt-1 text-cyan-600 focus:ring-cyan-500"
                  />
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5 font-bold text-xs">
                      <Banknote className="w-4 h-4 text-emerald-600" />
                      <span>Pay at Clinic Reception</span>
                    </div>
                    <p className="text-[11px] text-slate-500 leading-relaxed">
                      Settle your consultation fee in cash or card when you check in at the OPD desk.
                    </p>
                  </div>
                </label>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Appointment Checkout Summary */}
        <div className="lg:sticky lg:top-24 space-y-6">
          <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-7 space-y-6 shadow-sm">
            <h3 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3">
              Booking Summary
            </h3>

            {/* Doctor Card */}
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-cyan-50 border border-cyan-100 flex items-center justify-center text-cyan-700 font-bold text-base shrink-0">
                {doctor.user?.avatar ? (
                  <img
                    src={doctor.user.avatar}
                    alt={doctor.user?.name}
                    className="w-full h-full object-cover rounded-2xl"
                  />
                ) : (
                  <span>Dr</span>
                )}
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900 leading-snug">
                  Dr. {doctor.user?.name}
                </h4>
                <p className="text-xs text-teal-700 font-medium">
                  {doctor.specialization}
                </p>
              </div>
            </div>

            {/* Selection info */}
            <div className="space-y-3 pt-2 text-xs border-t border-slate-100">
              <div className="flex justify-between items-center text-slate-600">
                <span className="flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  <span>Date:</span>
                </span>
                <span className="font-bold text-slate-900">
                  {selectedSlotData ? selectedSlotData.date : 'Not selected yet'}
                </span>
              </div>

              <div className="flex justify-between items-center text-slate-600">
                <span className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  <span>Time:</span>
                </span>
                <span className="font-bold text-slate-900">
                  {selectedSlotData
                    ? `${selectedSlotData.timeSlot.startTime} - ${selectedSlotData.timeSlot.endTime}`
                    : 'Select a slot'}
                </span>
              </div>

              <div className="flex justify-between items-center text-slate-600">
                <span className="flex items-center gap-1.5">
                  {consultationType === 'online' ? (
                    <Video className="w-3.5 h-3.5 text-cyan-600" />
                  ) : (
                    <Building2 className="w-3.5 h-3.5 text-cyan-600" />
                  )}
                  <span>Mode:</span>
                </span>
                <span className="font-bold text-slate-900 capitalize">
                  {consultationType === 'online' ? 'Online Telehealth' : 'In-Clinic OPD'}
                </span>
              </div>

              {consultationType === 'offline' && doctor.clinicAddress && (
                <div className="pt-2 text-[11px] text-slate-500 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                  <span className="font-bold text-slate-700 block">Clinic Location:</span>
                  <span>
                    {doctor.clinicName && `${doctor.clinicName}, `}
                    {doctor.clinicAddress.street}, {doctor.clinicAddress.city}
                  </span>
                </div>
              )}
            </div>

            {/* Price Breakdown */}
            <div className="space-y-2 pt-3 border-t border-slate-100 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Consultation Fee</span>
                <span className="font-semibold text-slate-900">₹{fee}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Platform Booking Fee</span>
                <span className="font-semibold text-emerald-600">₹0 (Free)</span>
              </div>
              <div className="flex justify-between text-slate-900 font-extrabold text-sm pt-2 border-t border-slate-100">
                <span>Total Amount</span>
                <span className="text-cyan-700 text-base">₹{fee}</span>
              </div>
            </div>

            {/* Action CTA Button */}
            <button
              type="button"
              onClick={handleBookSubmit}
              disabled={submitting || !selectedSlotData}
              className="w-full py-3.5 rounded-2xl bg-cyan-600 hover:bg-cyan-700 text-white text-sm font-bold shadow-md shadow-cyan-600/20 transition flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Confirming Booking...</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4" />
                  <span>Confirm & Book Appointment</span>
                </>
              )}
            </button>

            <p className="text-[11px] text-slate-400 text-center">
              Guaranteed double-booking prevention with instant confirmation token.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookAppointmentPage;
