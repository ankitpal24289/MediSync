import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  Clock,
  Video,
  Building2,
  AlertCircle,
  Loader2,
  Search,
  ExternalLink,
  RotateCcw,
  XCircle,
  CheckCircle2,
  Ticket,
  MapPin,
  ArrowRight,
  Filter,
  FileText,
  CreditCard,
  Star,
  Sparkles,
  Trash2
} from 'lucide-react';
import api from '../../services/api';
import RescheduleModal from '../../components/appointments/RescheduleModal';
import CancelAppointmentModal from '../../components/appointments/CancelAppointmentModal';
import FeedbackModal from '../../components/feedback/FeedbackModal';

export const MyAppointmentsPage = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('upcoming'); // 'all', 'upcoming', 'completed', 'cancelled'
  const [searchQuery, setSearchQuery] = useState('');

  // Modals state
  const [selectedAppointmentForReschedule, setSelectedAppointmentForReschedule] = useState(null);
  const [selectedAppointmentForCancel, setSelectedAppointmentForCancel] = useState(null);
  const [selectedAppointmentForFeedback, setSelectedAppointmentForFeedback] = useState(null);
  const [waitlistEntries, setWaitlistEntries] = useState([]);

  const fetchAppointments = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/appointments/my-appointments');
      setAppointments(res.data.appointments || []);
    } catch (err) {
      setError(err.message || 'Unable to retrieve your appointments.');
    } finally {
      setLoading(false);
    }
  };

  const fetchWaitlist = async () => {
    try {
      const res = await api.get('/waitlist/my-waitlist');
      setWaitlistEntries(res.data.waitlist || []);
    } catch (err) {
      console.error('Error fetching waitlist:', err);
    }
  };

  useEffect(() => {
    fetchAppointments();
    fetchWaitlist();
  }, []);

  const handleLeaveWaitlist = async (id) => {
    try {
      await api.delete(`/waitlist/${id}`);
      setWaitlistEntries((prev) => prev.filter((w) => w._id !== id));
    } catch (err) {
      console.error('Error leaving waitlist:', err);
    }
  };

  const handleRescheduled = (updated) => {
    setAppointments((prev) =>
      prev.map((apt) => (apt._id === updated._id ? updated : apt))
    );
  };

  const handleCancelled = (updated) => {
    setAppointments((prev) =>
      prev.map((apt) => (apt._id === updated._id ? updated : apt))
    );
  };

  // Filter appointments
  const todayStr = new Date().toISOString().split('T')[0];

  const filteredAppointments = appointments.filter((apt) => {
    // 1. Search Query
    const docName = apt.doctor?.user?.name?.toLowerCase() || '';
    const specialty = apt.doctor?.specialization?.toLowerCase() || '';
    const matchesSearch =
      docName.includes(searchQuery.toLowerCase()) ||
      specialty.includes(searchQuery.toLowerCase());

    if (!matchesSearch) return false;

    // 2. Tab Filter
    if (activeTab === 'all') return true;

    if (activeTab === 'upcoming') {
      return (
        ['confirmed', 'rescheduled', 'pending'].includes(apt.status) &&
        apt.date >= todayStr
      );
    }

    if (activeTab === 'completed') {
      return apt.status === 'completed';
    }

    if (activeTab === 'cancelled') {
      return ['cancelled', 'no_show'].includes(apt.status) || (
        ['confirmed', 'rescheduled', 'pending'].includes(apt.status) &&
        apt.date < todayStr
      );
    }

    return true;
  });

  const getStatusBadge = (status) => {
    switch (status) {
      case 'confirmed':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-semibold">
            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
            <span>Confirmed</span>
          </span>
        );
      case 'rescheduled':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-cyan-50 text-cyan-700 border border-cyan-200 text-xs font-semibold">
            <RotateCcw className="w-3 h-3 text-cyan-600" />
            <span>Rescheduled</span>
          </span>
        );
      case 'completed':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200 text-xs font-semibold">
            <span>Completed</span>
          </span>
        );
      case 'cancelled':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200 text-xs font-semibold">
            <XCircle className="w-3 h-3 text-rose-600" />
            <span>Cancelled</span>
          </span>
        );
      case 'no_show':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-xs font-semibold">
            <span>No Show</span>
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-xs font-semibold">
            {status}
          </span>
        );
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            My Appointments
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Manage your scheduled healthcare sessions, video links, clinic tokens, and history.
          </p>
        </div>

        <Link
          to="/doctors"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-cyan-600 hover:bg-cyan-700 text-white text-xs sm:text-sm font-semibold shadow-md shadow-cyan-600/20 transition self-start sm:self-auto"
        >
          <Calendar className="w-4 h-4" />
          <span>Book New Appointment</span>
        </Link>
      </div>

      {/* Tabs and Search Controls */}
      <div className="bg-white rounded-3xl border border-slate-200/90 p-4 sm:p-6 space-y-4 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          {/* Filter Tabs */}
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'upcoming', label: 'Upcoming Sessions' },
              { id: 'completed', label: 'Completed' },
              { id: 'cancelled', label: 'Past & Cancelled' },
              { id: 'all', label: 'All History' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                  activeTab === tab.id
                    ? 'bg-cyan-600 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Search bar */}
          <div className="relative min-w-[240px]">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search doctor or specialty..."
              className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500"
            />
          </div>
        </div>
      </div>

      {/* Active Standby Waitlists Card */}
      {waitlistEntries.length > 0 && (
        <div className="bg-purple-50/70 border border-purple-200/80 rounded-3xl p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-purple-950">Active Standby Waitlists</h3>
                <p className="text-[11px] text-purple-700">You are queued for automatic alert as soon as a slot opens up.</p>
              </div>
            </div>
            <span className="text-xs font-bold text-purple-900 bg-purple-100 px-3 py-1 rounded-full">
              {waitlistEntries.length} Queued
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {waitlistEntries.map((w) => (
              <div key={w._id} className="p-4 rounded-2xl bg-white border border-purple-100 shadow-2xs flex items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-900">Dr. {w.doctor?.user?.name}</span>
                    <span className="text-[10px] font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-full">
                      Position #{w.queuePosition}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    {w.date} • {w.consultationType === 'online' ? 'Telehealth' : 'In-Clinic'} ({w.preferredTime})
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <Link
                    to={`/book-appointment/${w.doctor?._id}`}
                    className="px-3 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-[11px] font-semibold transition"
                  >
                    Check
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleLeaveWaitlist(w._id)}
                    className="p-1.5 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                    title="Leave Waitlist"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Content Area */}
      {loading ? (
        <div className="min-h-[40vh] flex flex-col items-center justify-center gap-3">
          <Loader2 className="w-8 h-8 text-cyan-600 animate-spin" />
          <p className="text-xs font-medium text-slate-500">Loading your appointments...</p>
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
      ) : filteredAppointments.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-cyan-50 text-cyan-600 flex items-center justify-center mx-auto">
            <Calendar className="w-7 h-7" />
          </div>
          <h3 className="text-lg font-bold text-slate-800">
            No appointments found in this section
          </h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            {activeTab === 'upcoming'
              ? 'You do not have any upcoming appointments scheduled right now.'
              : 'No matching appointment records found.'}
          </p>
          <Link
            to="/doctors"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-cyan-600 text-white text-xs font-semibold hover:bg-cyan-700 transition"
          >
            <span>Book with a Specialist</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredAppointments.map((apt) => {
            const canRescheduleOrCancel =
              ['confirmed', 'rescheduled', 'pending'].includes(apt.status) &&
              apt.date >= todayStr;

            return (
              <div
                key={apt._id}
                className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-xs hover:border-cyan-300 transition-all space-y-4"
              >
                {/* Header row: Doctor + Status + Mode */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-cyan-50 border border-cyan-100 flex items-center justify-center text-cyan-700 font-bold text-base shrink-0">
                      {apt.doctor?.user?.avatar ? (
                        <img
                          src={apt.doctor.user.avatar}
                          alt={apt.doctor.user?.name}
                          className="w-full h-full object-cover rounded-2xl"
                        />
                      ) : (
                        <span>Dr</span>
                      )}
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-slate-900">
                        Dr. {apt.doctor?.user?.name || 'Practitioner'}
                      </h3>
                      <p className="text-xs text-teal-700 font-medium">
                        {apt.doctor?.specialization} Specialist
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {/* Status badge */}
                    {getStatusBadge(apt.status)}

                    {/* Consultation Mode */}
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-xs font-semibold">
                      {apt.consultationType === 'online' ? (
                        <>
                          <Video className="w-3 h-3 text-cyan-600" />
                          <span>Telehealth</span>
                        </>
                      ) : (
                        <>
                          <Building2 className="w-3 h-3 text-cyan-600" />
                          <span>In-Clinic OPD</span>
                        </>
                      )}
                    </span>
                  </div>
                </div>

                {/* Details Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                  {/* Date & Time */}
                  <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                      Date & Slot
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

                  {/* Mode Specific: OPD Token or Online Link */}
                  <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100 space-y-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                      {apt.consultationType === 'offline' ? 'Queue Info' : 'Telehealth Portal'}
                    </span>

                    {apt.consultationType === 'offline' ? (
                      <div className="space-y-1.5">
                        <div className="inline-flex items-center gap-1 text-amber-700 font-extrabold text-sm">
                          <Ticket className="w-4 h-4 text-amber-600" />
                          <span>Token #{apt.tokenNumber || 'Queue'}</span>
                        </div>
                        <div>
                          <Link
                            to={`/queue/${apt._id}`}
                            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-xs font-semibold shadow-xs transition"
                          >
                            <Ticket className="w-3 h-3" />
                            <span>Live OPD Queue</span>
                          </Link>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-1.5">
                        <span className="text-emerald-700 font-bold block text-xs">
                          Telehealth Video
                        </span>
                        <div>
                          <Link
                            to={`/consultation/${apt._id}`}
                            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-cyan-600 hover:bg-cyan-700 text-white text-xs font-semibold shadow-xs transition"
                          >
                            <Video className="w-3 h-3" />
                            <span>Join Video Room</span>
                          </Link>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Payment Details */}
                  <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                      Fee & Billing
                    </span>
                    <div className="font-bold text-slate-900">
                      ₹{apt.consultationFee}
                    </div>
                    <div className="text-[11px] text-slate-600">
                      Status:{' '}
                      <span className="font-semibold capitalize text-emerald-700">
                        {apt.paymentStatus}
                      </span>{' '}
                      ({apt.paymentMethod === 'cash_at_clinic' ? 'Pay at Desk' : 'Online Paid'})
                    </div>
                  </div>
                </div>

                {/* Patient notes or cancellation reason display */}
                {apt.patientNotes && (
                  <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100 text-xs text-slate-600 flex items-start gap-2">
                    <FileText className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-semibold text-slate-700">Your Notes: </span>
                      <span>{apt.patientNotes}</span>
                    </div>
                  </div>
                )}

                {apt.prescriptionNotes && (
                  <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 space-y-1">
                    <div className="flex items-center gap-1.5 font-bold text-emerald-800">
                      <FileText className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Doctor Prescription (Rx):</span>
                    </div>
                    <p className="font-mono text-emerald-950 whitespace-pre-line pl-5">
                      {apt.prescriptionNotes}
                    </p>
                  </div>
                )}

                {apt.cancellationReason && (
                  <div className="p-3 rounded-2xl bg-rose-50 border border-rose-100 text-xs text-rose-700 flex items-start gap-2">
                    <XCircle className="w-3.5 h-3.5 text-rose-500 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-semibold">Cancellation Note: </span>
                      <span>{apt.cancellationReason}</span>
                    </div>
                  </div>
                )}

                {/* Bottom Actions */}
                <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100">
                  <div className="text-[11px] text-slate-400 font-mono">
                    ID: #{apt._id.slice(-8).toUpperCase()}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {canRescheduleOrCancel && (
                      <>
                        <button
                          type="button"
                          onClick={() => setSelectedAppointmentForReschedule(apt)}
                          className="px-3.5 py-1.5 rounded-xl border border-slate-200 hover:border-cyan-500 hover:bg-cyan-50/50 text-slate-700 hover:text-cyan-800 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5 text-cyan-600" />
                          <span>Reschedule</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setSelectedAppointmentForCancel(apt)}
                          className="px-3.5 py-1.5 rounded-xl border border-slate-200 hover:border-rose-400 hover:bg-rose-50/50 text-slate-700 hover:text-rose-700 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
                        >
                          <XCircle className="w-3.5 h-3.5 text-rose-500" />
                          <span>Cancel</span>
                        </button>
                      </>
                    )}

                    {apt.status === 'completed' && (
                      apt.hasFeedback ? (
                        <span className="px-3.5 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 text-xs font-semibold flex items-center gap-1.5 border border-emerald-200">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          <span>Review Submitted</span>
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setSelectedAppointmentForFeedback(apt)}
                          className="px-3.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-semibold flex items-center gap-1.5 shadow-xs transition cursor-pointer"
                        >
                          <Star className="w-3.5 h-3.5 fill-white" />
                          <span>Rate & Review</span>
                        </button>
                      )
                    )}

                    <Link
                      to="/patient/payments"
                      className="px-3.5 py-1.5 rounded-xl border border-slate-200 hover:border-slate-300 bg-white text-slate-700 text-xs font-semibold flex items-center gap-1.5 transition"
                    >
                      <CreditCard className="w-3.5 h-3.5 text-cyan-600" />
                      <span>{apt.paymentStatus === 'successful' ? 'Receipt' : 'Billing'}</span>
                    </Link>

                    <Link
                      to={`/book-appointment/${apt.doctor?._id}`}
                      className="px-3.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold transition"
                    >
                      Book Again
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Reschedule Modal */}
      {selectedAppointmentForReschedule && (
        <RescheduleModal
          isOpen={Boolean(selectedAppointmentForReschedule)}
          onClose={() => setSelectedAppointmentForReschedule(null)}
          appointment={selectedAppointmentForReschedule}
          onRescheduled={handleRescheduled}
        />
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

      {/* Feedback & Review Modal */}
      {selectedAppointmentForFeedback && (
        <FeedbackModal
          isOpen={Boolean(selectedAppointmentForFeedback)}
          onClose={() => setSelectedAppointmentForFeedback(null)}
          appointment={selectedAppointmentForFeedback}
          onSuccess={(fb) => {
            setAppointments((prev) =>
              prev.map((a) => (a._id === fb.appointment ? { ...a, hasFeedback: true } : a))
            );
          }}
        />
      )}
    </div>
  );
};

export default MyAppointmentsPage;
