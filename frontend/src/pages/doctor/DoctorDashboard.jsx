import React from 'react';
import { Link } from 'react-router-dom';
import { 
  Stethoscope, 
  Calendar, 
  Clock, 
  Users, 
  Award, 
  AlertTriangle, 
  CheckCircle2, 
  ArrowRight, 
  DollarSign, 
  SlidersHorizontal,
  FileEdit,
  Star
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const DoctorDashboard = () => {
  const { user } = useAuth();
  const isApproved = user?.isVerified || user?.profile?.isApproved;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-teal-700 to-cyan-700 rounded-3xl p-6 sm:p-8 text-white shadow-lg shadow-teal-700/10">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 text-white text-xs font-semibold backdrop-blur-xs">
              <Stethoscope className="w-3.5 h-3.5 text-teal-200" />
              <span>Doctor Portal</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Dr. {user?.name?.replace(/^Dr\.\s*/i, '') || 'Doctor'}
            </h1>
            <p className="text-sm text-teal-100 max-w-xl">
              Specialization: <span className="font-semibold text-white">{user?.profile?.specialization || 'General Physician'}</span> • Manage clinical schedules, live queue progression, and consultations.
            </p>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            {isApproved ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-400/20 text-emerald-100 border border-emerald-400/30 text-xs font-semibold backdrop-blur-xs">
                <CheckCircle2 className="w-4 h-4 text-emerald-300" />
                <span>Verified Practicing Doctor</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-400/20 text-amber-100 border border-amber-400/30 text-xs font-semibold backdrop-blur-xs">
                <AlertTriangle className="w-4 h-4 text-amber-300" />
                <span>Pending Admin Verification</span>
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Verification Notice if Pending */}
      {!isApproved && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 flex items-start gap-3 text-amber-800 text-xs sm:text-sm">
          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-semibold">Profile Verification in Progress</p>
            <p className="text-xs text-amber-700">
              Your medical registration is awaiting review by the MediSync Administrator. Once approved, your clinic slots will automatically become visible to prospective patients.
            </p>
          </div>
        </div>
      )}

      {/* Doctor Action Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-5">
        <Link to="/doctor/availability" className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs hover:border-teal-500/50 hover:shadow-sm transition space-y-3 block group">
          <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center group-hover:scale-105 transition-transform">
            <SlidersHorizontal className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-slate-900 text-sm">Working Hours & Slots</h3>
            <p className="text-xs text-slate-500 mt-1">Configure consultation duration, days & break times.</p>
          </div>
          <div className="text-xs font-semibold text-teal-600 flex items-center gap-1">
            <span>Configure Availability</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </div>
        </Link>

        <Link to="/doctor/appointments" className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs hover:border-cyan-500/50 hover:shadow-sm transition space-y-3 block group">
          <div className="w-10 h-10 rounded-xl bg-cyan-50 text-cyan-600 flex items-center justify-center group-hover:scale-105 transition-transform">
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-slate-900 text-sm">Manage Appointments</h3>
            <p className="text-xs text-slate-500 mt-1">Review sessions, mark completed or no-show.</p>
          </div>
          <div className="text-xs font-semibold text-cyan-600 flex items-center gap-1">
            <span>Manage Schedule</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </div>
        </Link>

        <Link to="/doctor/appointments" className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs hover:border-indigo-500/50 hover:shadow-sm transition space-y-3 block group">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center group-hover:scale-105 transition-transform">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-slate-900 text-sm">Clinic Queue Control</h3>
            <p className="text-xs text-slate-500 mt-1">Call next patient token, mark served / no-show.</p>
          </div>
          <div className="text-xs font-semibold text-indigo-600 flex items-center gap-1">
            <span>Manage OPD Queue</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </div>
        </Link>

        <Link 
          to="/doctor/earnings" 
          className="group p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs hover:border-emerald-500/50 hover:shadow-md transition space-y-3 block"
        >
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center group-hover:scale-105 transition-transform">
            <DollarSign className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-slate-900 text-sm">Earnings & Revenue</h3>
            <p className="text-xs text-slate-500 mt-1">Track online payouts and clinic cash collections.</p>
          </div>
          <div className="text-xs font-semibold text-emerald-600 flex items-center gap-1">
            <span>View Financials & Payouts</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </div>
        </Link>

        <Link 
          to="/doctor/feedback" 
          className="group p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs hover:border-amber-500/50 hover:shadow-md transition space-y-3 block"
        >
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center group-hover:scale-105 transition-transform">
            <Star className="w-5 h-5 fill-amber-400 text-amber-500" />
          </div>
          <div>
            <h3 className="font-bold text-slate-900 text-sm">Patient Reviews</h3>
            <p className="text-xs text-slate-500 mt-1">Read feedback & publish verified replies.</p>
          </div>
          <div className="text-xs font-semibold text-amber-600 flex items-center gap-1">
            <span>View Reviews & Ratings</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </div>
        </Link>
      </div>

      {/* Doctor Professional Details */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Professional Practice Profile</h2>
            <p className="text-xs text-slate-500">Configured credentials, clinic address & rates</p>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs font-mono font-medium text-slate-500">
              Role: {user?.role?.toUpperCase()}
            </span>
            <Link
              to="/doctor/profile"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold shadow-xs transition"
            >
              <FileEdit className="w-3.5 h-3.5" />
              <span>Edit Practice & Fees</span>
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-6 text-sm">
          <div>
            <span className="text-xs text-slate-400 block font-medium">Specialty</span>
            <span className="font-semibold text-slate-800">{user?.profile?.specialization || 'General Physician'}</span>
          </div>
          <div>
            <span className="text-xs text-slate-400 block font-medium">Experience</span>
            <span className="font-semibold text-slate-800">{user?.profile?.experienceYears || 0} Years</span>
          </div>
          <div>
            <span className="text-xs text-slate-400 block font-medium">Online Fee</span>
            <span className="font-semibold text-teal-700">₹{user?.profile?.consultationFeeOnline || 500}</span>
          </div>
          <div>
            <span className="text-xs text-slate-400 block font-medium">Offline Clinic Fee</span>
            <span className="font-semibold text-cyan-700">₹{user?.profile?.consultationFeeOffline || 600}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DoctorDashboard;
