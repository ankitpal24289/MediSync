import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { 
  Stethoscope, 
  Star, 
  MapPin, 
  Video, 
  Building2, 
  CheckCircle2, 
  ArrowLeft, 
  Clock, 
  Award, 
  Calendar, 
  DollarSign, 
  ShieldCheck, 
  Loader2 
} from 'lucide-react';
import api from '../services/api';
import SlotPicker from '../components/booking/SlotPicker';
import DoctorReviews from '../components/feedback/DoctorReviews';

export const DoctorDetailPage = () => {
  const { id } = useParams();
  const [doctor, setDoctor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDoctor = async () => {
      try {
        setLoading(true);
        const res = await api.get(`/doctors/${id}`);
        setDoctor(res.data.doctor);
      } catch (err) {
        setError(err.message || 'Could not load doctor details.');
      } finally {
        setLoading(false);
      }
    };

    fetchDoctor();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center space-y-3">
        <Loader2 className="w-8 h-8 text-cyan-600 animate-spin" />
        <p className="text-xs text-slate-500 font-medium">Loading doctor credentials...</p>
      </div>
    );
  }

  if (error || !doctor) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
          <Stethoscope className="w-6 h-6" />
        </div>
        <h2 className="text-2xl font-bold text-slate-900">Doctor Profile Not Found</h2>
        <p className="text-xs text-slate-500">{error || 'This doctor may have been relocated or is currently inactive.'}</p>
        <Link
          to="/doctors"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-cyan-600 text-white text-xs font-semibold hover:bg-cyan-700 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to All Doctors</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Back button */}
      <div>
        <Link
          to="/doctors"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-cyan-600 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Doctors Directory</span>
        </Link>
      </div>

      {/* Main Profile Header Card */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 pb-6 border-b border-slate-100">
          <div className="flex items-start gap-5">
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-cyan-600 to-teal-500 text-white flex items-center justify-center font-bold text-3xl shadow-lg shadow-cyan-600/15 shrink-0">
              {doctor.user?.name?.replace(/^Dr\.\s*/i, '').charAt(0) || 'D'}
            </div>

            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                  {doctor.user?.name}
                </h1>
                {doctor.isApproved && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-semibold">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Verified</span>
                  </span>
                )}
              </div>

              <p className="text-sm font-semibold text-teal-700">
                {doctor.specialization} Specialist
              </p>

              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 pt-1">
                <span>{doctor.experienceYears} Years Clinical Experience</span>
                <span className="flex items-center gap-1 font-semibold text-amber-600">
                  <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                  <span>{doctor.ratingAvg > 0 ? doctor.ratingAvg.toFixed(1) : 'New Doctor'}</span>
                  {doctor.totalReviews > 0 && (
                    <span className="text-slate-400 font-normal">({doctor.totalReviews} verified reviews)</span>
                  )}
                </span>
                <span className="flex items-center gap-1 text-slate-500">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  <span>{doctor.appointmentDurationMinutes} mins / slot</span>
                </span>
              </div>
            </div>
          </div>

          <div className="self-stretch sm:self-auto flex flex-col gap-2">
            <Link
              to={`/book-appointment/${doctor._id}`}
              className="px-6 py-3 rounded-2xl bg-cyan-600 hover:bg-cyan-700 text-white text-sm font-semibold shadow-md shadow-cyan-600/20 text-center transition flex items-center justify-center gap-2"
            >
              <Calendar className="w-4 h-4" />
              <span>Book Appointment</span>
            </Link>
          </div>
        </div>

        {/* Qualifications Badges */}
        <div className="pt-4 flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider mr-1">Degrees:</span>
          {(doctor.qualifications || []).map((q, idx) => (
            <span
              key={idx}
              className="px-2.5 py-1 rounded-lg bg-teal-50 border border-teal-200 text-teal-800 text-xs font-semibold"
            >
              {q}
            </span>
          ))}
          {doctor.licenseNumber && (
            <span className="px-2.5 py-1 rounded-lg bg-slate-100 border border-slate-200 text-slate-600 text-xs font-mono">
              Lic: {doctor.licenseNumber}
            </span>
          )}
        </div>
      </div>

      {/* Interactive Scheduling & Live Slot Selection */}
      <section id="slots">
        <SlotPicker doctor={doctor} />
      </section>

      {/* Two Column Layout: About Doctor & Pricing Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left Column: About & Clinic Details */}
        <div className="md:col-span-2 space-y-6">
          <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 space-y-4 shadow-xs">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Award className="w-4 h-4 text-cyan-600" />
              <span>About Dr. {doctor.user?.name?.replace(/^Dr\.\s*/i, '')}</span>
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              {doctor.bio || 'Experienced practitioner dedicated to comprehensive diagnostic accuracy and personalized patient care plans.'}
            </p>
          </div>

          <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 space-y-4 shadow-xs">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Building2 className="w-4 h-4 text-teal-600" />
              <span>Clinic Practice Location</span>
            </h2>
            <div className="space-y-1 text-sm text-slate-700">
              <p className="font-semibold text-slate-900">{doctor.clinicName}</p>
              <p className="text-slate-500 text-xs flex items-center gap-1.5 pt-1">
                <MapPin className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                <span>
                  {doctor.clinicAddress?.street}, {doctor.clinicAddress?.city}, {doctor.clinicAddress?.state} {doctor.clinicAddress?.pincode}
                </span>
              </p>
            </div>
          </div>
        </div>

        {/* Right Column: Consultation Modalities & Rates */}
        <div className="space-y-6">
          <div className="bg-white rounded-3xl border border-slate-200/90 p-6 space-y-5 shadow-xs">
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider text-slate-500">
              Consultation Rates
            </h3>

            {/* Online Video Visit */}
            <div className="p-4 rounded-2xl bg-teal-50/50 border border-teal-200/80 space-y-2">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-800">
                  <Video className="w-4 h-4 text-teal-600" />
                  <span>Online Telehealth</span>
                </span>
                <span className="text-base font-extrabold text-teal-800">
                  ₹{doctor.consultationFeeOnline}
                </span>
              </div>
              <p className="text-[11px] text-teal-700 leading-snug">
                Encrypted virtual consultation via secure digital meeting room.
              </p>
            </div>

            {/* Offline Clinic Visit */}
            <div className="p-4 rounded-2xl bg-cyan-50/50 border border-cyan-200/80 space-y-2">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-800">
                  <Building2 className="w-4 h-4 text-cyan-600" />
                  <span>In-Person Clinic</span>
                </span>
                <span className="text-base font-extrabold text-cyan-800">
                  ₹{doctor.consultationFeeOffline}
                </span>
              </div>
              <p className="text-[11px] text-cyan-700 leading-snug">
                Outpatient clinic consultation with digital sequential queue token.
              </p>
            </div>

            <div className="pt-2">
              <Link
                to={`/book-appointment/${doctor._id}`}
                className="w-full py-3 px-4 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white font-semibold text-xs sm:text-sm text-center shadow-sm block transition"
              >
                Select Consultation Slot
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Patient Reviews & Ratings */}
      <DoctorReviews doctorId={doctor._id} doctorName={doctor.user?.name} />
    </div>
  );
};

export default DoctorDetailPage;
