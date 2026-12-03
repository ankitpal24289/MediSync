import React from 'react';
import { Link } from 'react-router-dom';
import { 
  Calendar, 
  Clock, 
  Search, 
  FileText, 
  Heart, 
  Bell, 
  ArrowRight, 
  User, 
  CheckCircle2, 
  ShieldCheck,
  FileEdit,
  Star,
  Sparkles
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const PatientDashboard = () => {
  const { user } = useAuth();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-cyan-600 to-teal-600 rounded-3xl p-6 sm:p-8 text-white shadow-lg shadow-cyan-600/10">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 text-white text-xs font-semibold backdrop-blur-xs">
              <Heart className="w-3.5 h-3.5 text-rose-300" />
              <span>Patient Portal</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Welcome back, {user?.name || 'Patient'}!
            </h1>
            <p className="text-sm text-cyan-100 max-w-xl">
              Manage your doctor appointments, view sequential queue tokens, review payment receipts, and submit verified feedback.
            </p>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            <span className="px-3 py-1.5 rounded-xl bg-white/10 text-xs font-mono font-medium backdrop-blur-xs">
              {user?.email}
            </span>
          </div>
        </div>
      </div>

      {/* Patient Quick Action Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-5">
        <Link to="/doctors" className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs hover:border-cyan-500/50 hover:shadow-sm transition space-y-3 block group">
          <div className="w-10 h-10 rounded-xl bg-cyan-50 text-cyan-600 flex items-center justify-center group-hover:scale-105 transition-transform">
            <Search className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-slate-900 text-sm">Find Doctors</h3>
            <p className="text-xs text-slate-500 mt-1">Search by specialty, fee, & availability.</p>
          </div>
          <div className="text-xs font-semibold text-cyan-600 flex items-center gap-1">
            <span>Browse Directory</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </div>
        </Link>

        <Link to="/my-appointments" className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs hover:border-teal-500/50 hover:shadow-sm transition space-y-3 block group">
          <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center group-hover:scale-105 transition-transform">
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-slate-900 text-sm">My Appointments</h3>
            <p className="text-xs text-slate-500 mt-1">View scheduled visits, reschedule or cancel.</p>
          </div>
          <div className="text-xs font-semibold text-teal-600 flex items-center gap-1">
            <span>Manage Visits</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </div>
        </Link>

        <Link to="/my-appointments" className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs hover:border-indigo-500/50 hover:shadow-sm transition space-y-3 block group">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center group-hover:scale-105 transition-transform">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-slate-900 text-sm">Clinic Queue Token</h3>
            <p className="text-xs text-slate-500 mt-1">Live queue position & waiting time.</p>
          </div>
          <div className="text-xs font-semibold text-indigo-600 flex items-center gap-1">
            <span>Track Live Queue</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </div>
        </Link>

        <Link 
          to="/patient/payments"
          className="group p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs hover:border-amber-500/50 hover:shadow-md transition space-y-3"
        >
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-slate-900 text-sm">Payment History</h3>
            <p className="text-xs text-slate-500 mt-1">Invoices, Razorpay receipts & clinic dues.</p>
          </div>
          <div className="text-xs font-semibold text-amber-600 flex items-center gap-1">
            <span>View Invoices & Billing</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </div>
        </Link>

        <Link 
          to="/my-appointments" 
          className="group p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs hover:border-purple-500/50 hover:shadow-md transition space-y-3 block"
        >
          <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center group-hover:scale-105 transition-transform">
            <Sparkles className="w-5 h-5 text-purple-600" />
          </div>
          <div>
            <h3 className="font-bold text-slate-900 text-sm">Reviews & Standby</h3>
            <p className="text-xs text-slate-500 mt-1">Submit visit feedback and track slot waitlists.</p>
          </div>
          <div className="text-xs font-semibold text-purple-600 flex items-center gap-1">
            <span>Manage Reviews</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </div>
        </Link>
      </div>

      {/* Account Verification & Profile Summary Card */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Patient Medical Profile</h2>
            <p className="text-xs text-slate-500">Allergies, blood group, emergency contact & address</p>
          </div>
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-medium border border-emerald-200">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              <span>Verified Account</span>
            </span>
            <Link
              to="/patient/profile"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white text-xs font-semibold shadow-xs transition"
            >
              <FileEdit className="w-3.5 h-3.5" />
              <span>Update Profile</span>
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-sm">
          <div>
            <span className="text-xs text-slate-400 block font-medium">Full Name</span>
            <span className="font-semibold text-slate-800">{user?.name}</span>
          </div>
          <div>
            <span className="text-xs text-slate-400 block font-medium">Registered Email</span>
            <span className="font-semibold text-slate-800">{user?.email}</span>
          </div>
          <div>
            <span className="text-xs text-slate-400 block font-medium">Role Privilege</span>
            <span className="font-semibold text-cyan-700 uppercase text-xs tracking-wider font-mono">
              {user?.role}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PatientDashboard;
