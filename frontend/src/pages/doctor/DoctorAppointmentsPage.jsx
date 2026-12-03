import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  Clock,
  Video,
  Building2,
  CheckCircle2,
  XCircle,
  UserX,
  AlertCircle,
  Loader2,
  Search,
  Filter,
  ExternalLink,
  Ticket,
  HeartPulse,
  AlertTriangle,
  Phone,
  Mail,
  User,
  Check,
  RotateCcw
} from 'lucide-react';
import api from '../../services/api';
import CancelAppointmentModal from '../../components/appointments/CancelAppointmentModal';

export const DoctorAppointmentsPage = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filters
  const [dateFilter, setDateFilter] = useState('all'); // 'today', 'tomorrow', 'all', or 'custom'
  const [customDate, setCustomDate] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Actions state
  const [selectedAppointmentForCancel, setSelectedAppointmentForCancel] = useState(null);
  const [actionLoadingId, setActionLoadingId] = useState(null);

  const todayStr = new Date().toISOString().split('T')[0];
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowStr = tomorrow.toISOString().split('T')[0];

  const fetchAppointments = async () => {
    setLoading(true);
    setError('');
    try {
      let queryDate = '';
      if (dateFilter === 'today') queryDate = todayStr;
      else if (dateFilter === 'tomorrow') queryDate = tomorrowStr;
      else if (dateFilter === 'custom' && customDate) queryDate = customDate;

      const params = new URLSearchParams();
      if (queryDate) params.append('date', queryDate);
      if (statusFilter !== 'all') params.append('status', statusFilter);
      if (typeFilter !== 'all') params.append('consultationType', typeFilter);

      const res = await api.get(`/appointments/doctor-appointments?${params.toString()}`);
      setAppointments(res.data.appointments || []);
    } catch (err) {
      setError(err.message || 'Failed to load doctor appointments.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, [dateFilter, customDate, statusFilter, typeFilter]);

  const handleUpdateStatus = async (appointmentId, newStatus) => {
    setActionLoadingId(appointmentId);
    try {
      const res = await api.put(`/appointments/${appointmentId}/status`, {
        status: newStatus,
      });

      setAppointments((prev) =>
        prev.map((apt) =>
          apt._id === appointmentId ? { ...apt, status: newStatus } : apt
        )
      );
    } catch (err) {
      alert(err.message || 'Failed to update appointment status.');
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleCancelled = (updated) => {
    setAppointments((prev) =>
      prev.map((apt) => (apt._id === updated._id ? updated : apt))
    );
  };

  // Filter appointments locally by patient name or phone
  const displayedAppointments = appointments.filter((apt) => {
    if (!searchQuery.trim()) return true;
    const patName = apt.patient?.user?.name?.toLowerCase() || '';
    const patEmail = apt.patient?.user?.email?.toLowerCase() || '';
    const patPhone = apt.patient?.user?.phone?.toLowerCase() || '';
    const q = searchQuery.toLowerCase();

    return patName.includes(q) || patEmail.includes(q) || patPhone.includes(q);
  });

  // Calculate Metrics
  const todayCount = appointments.filter((a) => a.date === todayStr).length;
  const completedCount = appointments.filter((a) => a.status === 'completed').length;
  const activeCount = appointments.filter((a) => ['confirmed', 'rescheduled'].includes(a.status)).length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Appointment Management
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Review patient consultations, manage OPD clinic tokens, and update session statuses.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          {appointments[0]?.doctor?._id && (
            <Link
              to={`/queue/doctor/${appointments[0].doctor._id}/${todayStr}`}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-amber-500 hover:bg-amber-600 text-white text-xs sm:text-sm font-semibold transition shadow-xs"
            >
              <Ticket className="w-4 h-4" />
              <span>Live OPD Queue Console</span>
            </Link>
          )}

          <Link
            to="/doctor/availability"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl border border-slate-200 hover:border-cyan-500 bg-white hover:bg-cyan-50/40 text-slate-700 text-xs sm:text-sm font-semibold transition"
          >
            <Calendar className="w-4 h-4 text-cyan-600" />
            <span>Configure Availability</span>
          </Link>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-3xl border border-slate-200/90 p-5 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-cyan-50 text-cyan-700 flex items-center justify-center font-bold">
            <Calendar className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Today&apos;s Appointments
            </span>
            <h3 className="text-2xl font-extrabold text-slate-900">{todayCount}</h3>
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-slate-200/90 p-5 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center font-bold">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Pending / Confirmed
            </span>
            <h3 className="text-2xl font-extrabold text-slate-900">{activeCount}</h3>
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-slate-200/90 p-5 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center font-bold">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Completed Sessions
            </span>
            <h3 className="text-2xl font-extrabold text-slate-900">{completedCount}</h3>
          </div>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="bg-white rounded-3xl border border-slate-200/90 p-6 space-y-4 shadow-xs">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Date Filter */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
              Date
            </label>
            <div className="flex rounded-xl bg-slate-100 p-1 border border-slate-200">
              {['all', 'today', 'tomorrow'].map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDateFilter(d)}
                  className={`flex-1 py-1.5 rounded-lg text-xs font-bold capitalize transition cursor-pointer ${
                    dateFilter === d
                      ? 'bg-white text-cyan-800 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>

          {/* Status Filter */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
              Status
            </label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500"
            >
              <option value="all">All Statuses</option>
              <option value="confirmed">Confirmed</option>
              <option value="rescheduled">Rescheduled</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
              <option value="no_show">No Show</option>
            </select>
          </div>

          {/* Consultation Type */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
              Consultation Mode
            </label>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500"
            >
              <option value="all">Online & In-Clinic</option>
              <option value="online">Online Telehealth</option>
              <option value="offline">In-Clinic OPD</option>
            </select>
          </div>

          {/* Search Box */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
              Search Patient
            </label>
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Name, email, phone..."
                className="w-full pl-9 pr-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Appointments List */}
      {loading ? (
        <div className="min-h-[40vh] flex flex-col items-center justify-center gap-3">
          <Loader2 className="w-8 h-8 text-cyan-600 animate-spin" />
          <p className="text-xs font-medium text-slate-500">Retrieving patient appointments...</p>
        </div>
      ) : error ? (
        <div className="p-6 rounded-3xl bg-rose-50 border border-rose-200 text-rose-700 text-center space-y-3">
          <AlertCircle className="w-8 h-8 text-rose-500 mx-auto" />
          <p className="text-sm font-semibold">{error}</p>
          <button
            onClick={fetchAppointments}
            className="px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700 transition"
          >
            Retry Loading
          </button>
        </div>
      ) : displayedAppointments.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-cyan-50 text-cyan-600 flex items-center justify-center mx-auto">
            <Calendar className="w-7 h-7" />
          </div>
          <h3 className="text-lg font-bold text-slate-800">No appointments scheduled</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            There are currently no patient bookings matching your active filters.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {displayedAppointments.map((apt) => {
            const isActionBusy = actionLoadingId === apt._id;
            const canManageStatus = ['confirmed', 'rescheduled'].includes(apt.status);

            return (
              <div
                key={apt._id}
                className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-xs hover:border-cyan-300 transition-all space-y-5"
              >
                {/* Header: Patient Info + Token/Video Badge */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-3.5">
                    <div className="w-12 h-12 rounded-2xl bg-cyan-100/60 text-cyan-800 font-bold flex items-center justify-center text-base">
                      {apt.patient?.user?.name ? apt.patient.user.name.charAt(0).toUpperCase() : 'P'}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-base font-bold text-slate-900">
                          {apt.patient?.user?.name || 'Registered Patient'}
                        </h3>
                        {apt.patient?.gender && (
                          <span className="text-xs text-slate-400 capitalize">
                            ({apt.patient.gender})
                          </span>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 mt-0.5">
                        {apt.patient?.user?.phone && (
                          <span className="flex items-center gap-1">
                            <Phone className="w-3 h-3 text-slate-400" />
                            <span>{apt.patient.user.phone}</span>
                          </span>
                        )}
                        {apt.patient?.user?.email && (
                          <span className="flex items-center gap-1">
                            <Mail className="w-3 h-3 text-slate-400" />
                            <span>{apt.patient.user.email}</span>
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Mode & Queue Badge */}
                  <div className="flex flex-wrap items-center gap-2">
                    {apt.consultationType === 'offline' ? (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 text-amber-900 border border-amber-200 font-extrabold text-xs">
                        <Ticket className="w-3.5 h-3.5 text-amber-600" />
                        <span>Token #{apt.tokenNumber || 'Queue'}</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-50 text-cyan-800 border border-cyan-200 font-semibold text-xs">
                        <Video className="w-3.5 h-3.5 text-cyan-600" />
                        <span>Online Consultation</span>
                      </span>
                    )}

                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold capitalize ${
                        apt.status === 'completed'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : apt.status === 'cancelled'
                          ? 'bg-rose-50 text-rose-700 border border-rose-200'
                          : apt.status === 'no_show'
                          ? 'bg-amber-50 text-amber-700 border border-amber-200'
                          : 'bg-cyan-50 text-cyan-800 border border-cyan-200'
                      }`}
                    >
                      {apt.status}
                    </span>
                  </div>
                </div>

                {/* Details Grid: Slot Info + Clinical Profile + Payment */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                  {/* Time & Date */}
                  <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                      Scheduled Session
                    </span>
                    <div className="font-bold text-slate-900 flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-slate-500" />
                      <span>{apt.date}</span>
                    </div>
                    <div className="text-slate-600 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      <span>
                        {apt.timeSlot?.startTime} - {apt.timeSlot?.endTime} ({apt.timeSlot?.durationMinutes}m)
                      </span>
                    </div>
                  </div>

                  {/* Medical / Clinical Information */}
                  <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                      Clinical Vitals
                    </span>
                    <div className="flex items-center gap-2">
                      <HeartPulse className="w-3.5 h-3.5 text-rose-500" />
                      <span className="text-slate-700">
                        Blood Group: <strong className="text-slate-900">{apt.patient?.bloodGroup || 'Not specified'}</strong>
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-600">
                      Allergies:{' '}
                      {apt.patient?.allergies?.length > 0 ? (
                        <span className="text-rose-600 font-semibold">
                          {apt.patient.allergies.join(', ')}
                        </span>
                      ) : (
                        <span>None recorded</span>
                      )}
                    </div>
                  </div>

                  {/* Payment and Billing */}
                  <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                      Billing & Mode
                    </span>
                    <div className="font-bold text-slate-900">
                      ₹{apt.consultationFee} •{' '}
                      <span className="text-emerald-700 capitalize font-semibold">
                        {apt.paymentStatus}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500">
                      Method: {apt.paymentMethod === 'cash_at_clinic' ? 'Pay at Desk' : 'Online Paid'}
                    </div>
                  </div>
                </div>

                {/* Patient Notes */}
                {apt.patientNotes && (
                  <div className="p-3 rounded-2xl bg-cyan-50/50 border border-cyan-100 text-xs text-slate-700">
                    <strong className="text-cyan-900 font-semibold">Patient Note: </strong>
                    <span>{apt.patientNotes}</span>
                  </div>
                )}

                {/* Cancel note */}
                {apt.cancellationReason && (
                  <div className="p-3 rounded-2xl bg-rose-50 border border-rose-100 text-xs text-rose-700">
                    <strong className="font-semibold">Cancellation Reason: </strong>
                    <span>{apt.cancellationReason}</span>
                  </div>
                )}

                {/* Doctor Action Controls */}
                <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100">
                  <div className="text-[11px] text-slate-400 font-mono">
                    Ref #{apt._id.slice(-8).toUpperCase()}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {/* Launch Online Telehealth Consultation Room */}
                    {apt.consultationType === 'online' && apt.status !== 'cancelled' && (
                      <Link
                        to={`/consultation/${apt._id}`}
                        className="px-3.5 py-1.5 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white text-xs font-semibold flex items-center gap-1.5 shadow-xs transition"
                      >
                        <Video className="w-3.5 h-3.5" />
                        <span>Start Consultation</span>
                      </Link>
                    )}

                    {/* Launch Offline Clinic Queue */}
                    {apt.consultationType === 'offline' && (
                      <Link
                        to={`/queue/${apt._id}`}
                        className="px-3.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-semibold flex items-center gap-1.5 shadow-xs transition"
                      >
                        <Ticket className="w-3.5 h-3.5" />
                        <span>Track Queue</span>
                      </Link>
                    )}

                    {/* Manage Status Buttons */}
                    {canManageStatus && (
                      <>
                        <button
                          type="button"
                          disabled={isActionBusy}
                          onClick={() => handleUpdateStatus(apt._id, 'completed')}
                          className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-1.5 transition shadow-xs cursor-pointer disabled:opacity-50"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Mark Completed</span>
                        </button>

                        <button
                          type="button"
                          disabled={isActionBusy}
                          onClick={() => handleUpdateStatus(apt._id, 'no_show')}
                          className="px-3.5 py-1.5 rounded-xl border border-slate-200 hover:border-amber-400 hover:bg-amber-50/50 text-slate-700 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer disabled:opacity-50"
                        >
                          <UserX className="w-3.5 h-3.5 text-amber-600" />
                          <span>Mark No-Show</span>
                        </button>

                        <button
                          type="button"
                          disabled={isActionBusy}
                          onClick={() => setSelectedAppointmentForCancel(apt)}
                          className="px-3.5 py-1.5 rounded-xl border border-slate-200 hover:border-rose-400 hover:bg-rose-50/50 text-slate-700 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer disabled:opacity-50"
                        >
                          <XCircle className="w-3.5 h-3.5 text-rose-500" />
                          <span>Cancel</span>
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Cancel Modal */}
      {selectedAppointmentForCancel && (
        <CancelAppointmentModal
          isOpen={Boolean(selectedAppointmentForCancel)}
          onClose={() => setSelectedAppointmentForCancel(null)}
          appointment={selectedAppointmentForCancel}
          onCancelled={handleCancelled}
        />
      )}
    </div>
  );
};

export default DoctorAppointmentsPage;
