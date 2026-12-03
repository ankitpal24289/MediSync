import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  Search,
  Filter,
  Video,
  Building2,
  CheckCircle2,
  XCircle,
  Clock,
  AlertTriangle,
  ChevronLeft,
  Loader2,
  Ban
} from 'lucide-react';
import api from '../../services/api';

export const AdminAppointmentsPage = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [cancellingId, setCancellingId] = useState(null);
  const [cancelReason, setCancelReason] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const fetchAppointments = async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (statusFilter !== 'all') params.append('status', statusFilter);
      if (typeFilter !== 'all') params.append('consultationType', typeFilter);
      if (search.trim()) params.append('search', search.trim());

      const res = await api.get(`/admin/appointments?${params.toString()}`);
      setAppointments(res.data.appointments || []);
    } catch (err) {
      console.error('Failed to load appointments:', err);
      setError(err.message || 'Failed to load global appointments.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchAppointments();
    }, 300);
    return () => clearTimeout(timer);
  }, [statusFilter, typeFilter, search]);

  const handleAdminCancel = async (id) => {
    if (!cancelReason.trim()) {
      alert('Please enter a cancellation reason.');
      return;
    }
    setActionLoading(true);
    try {
      await api.put(`/admin/appointments/${id}/cancel`, {
        reason: cancelReason.trim(),
      });
      setSuccessMsg('Appointment cancelled successfully.');
      setCancellingId(null);
      setCancelReason('');
      fetchAppointments();
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      alert(err.message || 'Failed to cancel appointment.');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header and Back Link */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <Link
            to="/admin/dashboard"
            className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-800 transition mb-1"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Back to Admin Dashboard</span>
          </Link>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
              <Calendar className="w-4.5 h-4.5" />
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
              Global Appointments Audit
            </h1>
          </div>
          <p className="text-xs text-slate-500">
            System-wide audit trail of all online video visits and in-clinic outpatient consultations.
          </p>
        </div>

        {/* Global Search */}
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search patient, doctor, token..."
            className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition"
          />
        </div>
      </div>

      {successMsg && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {error && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-800 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Filter Toolbar */}
      <div className="p-4 bg-white rounded-2xl border border-slate-200/90 shadow-xs flex flex-wrap items-center justify-between gap-4">
        {/* Status Filters */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider mr-1">Status:</span>
          {['all', 'confirmed', 'scheduled', 'completed', 'cancelled', 'no_show'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1 rounded-lg text-xs font-semibold capitalize transition ${
                statusFilter === st
                  ? 'bg-indigo-600 text-white shadow-2xs'
                  : 'bg-slate-100 text-slate-600 hover:text-slate-900'
              }`}
            >
              {st.replace('_', ' ')}
            </button>
          ))}
        </div>

        {/* Consultation Mode Filters */}
        <div className="flex items-center gap-1.5">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider mr-1">Mode:</span>
          {['all', 'online', 'offline'].map((mod) => (
            <button
              key={mod}
              onClick={() => setTypeFilter(mod)}
              className={`px-3 py-1 rounded-lg text-xs font-semibold capitalize transition ${
                typeFilter === mod
                  ? 'bg-slate-800 text-white shadow-2xs'
                  : 'bg-slate-100 text-slate-600 hover:text-slate-900'
              }`}
            >
              {mod === 'online' ? 'Online Video' : mod === 'offline' ? 'In-Clinic OPD' : 'All'}
            </button>
          ))}
        </div>
      </div>

      {/* Appointments Audit Table */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xs overflow-hidden">
        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center gap-2 text-slate-400">
            <Loader2 className="w-7 h-7 animate-spin text-indigo-600" />
            <span className="text-xs font-medium">Loading appointments audit...</span>
          </div>
        ) : appointments.length === 0 ? (
          <div className="py-16 text-center text-slate-400 space-y-2">
            <Calendar className="w-10 h-10 mx-auto text-slate-300" />
            <p className="text-sm font-semibold text-slate-700">No appointments matched criteria</p>
            <p className="text-xs text-slate-400">Adjust the filters or search query above.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/70 border-b border-slate-100 text-slate-400 font-semibold uppercase text-[10px] tracking-wider">
                <tr>
                  <th className="py-3.5 px-6">Patient</th>
                  <th className="py-3.5 px-6">Practitioner</th>
                  <th className="py-3.5 px-6">Schedule & Type</th>
                  <th className="py-3.5 px-6">Token / Link</th>
                  <th className="py-3.5 px-6">Status</th>
                  <th className="py-3.5 px-6">Payment</th>
                  <th className="py-3.5 px-6 text-right">Admin Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-600">
                {appointments.map((appt) => (
                  <tr key={appt._id} className="hover:bg-slate-50/50 transition">
                    <td className="py-4 px-6">
                      <div className="font-semibold text-slate-900">{appt.patient?.user?.name || 'Patient'}</div>
                      <div className="text-[11px] text-slate-400 font-mono">{appt.patient?.user?.email}</div>
                    </td>
                    <td className="py-4 px-6">
                      <div className="font-semibold text-slate-900">Dr. {appt.doctor?.user?.name || 'Doctor'}</div>
                      <div className="text-[11px] text-indigo-600 font-medium">{appt.specialization}</div>
                    </td>
                    <td className="py-4 px-6">
                      <div className="font-medium text-slate-800">{appt.date} • {appt.time}</div>
                      <div className="flex items-center gap-1 text-[11px] text-slate-400 mt-0.5">
                        {appt.consultationType === 'online' ? (
                          <>
                            <Video className="w-3 h-3 text-teal-600" />
                            <span>Telehealth Video</span>
                          </>
                        ) : (
                          <>
                            <Building2 className="w-3 h-3 text-cyan-600" />
                            <span>In-Clinic OPD</span>
                          </>
                        )}
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      {appt.consultationType === 'offline' ? (
                        <span className="px-2 py-0.5 rounded bg-cyan-50 text-cyan-700 font-mono font-bold text-xs">
                          Token #{appt.tokenNumber || '—'}
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded bg-teal-50 text-teal-700 font-mono text-[11px]">
                          Room ID: {appt._id.slice(-6)}
                        </span>
                      )}
                    </td>
                    <td className="py-4 px-6">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                          appt.status === 'completed'
                            ? 'bg-emerald-100 text-emerald-800'
                            : appt.status === 'cancelled'
                            ? 'bg-rose-100 text-rose-800'
                            : appt.status === 'no_show'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-cyan-100 text-cyan-800'
                        }`}
                      >
                        {appt.status}
                      </span>
                    </td>
                    <td className="py-4 px-6">
                      <span
                        className={`font-semibold text-xs ${
                          appt.paymentStatus === 'completed' || appt.paymentStatus === 'paid'
                            ? 'text-emerald-600'
                            : 'text-amber-600'
                        }`}
                      >
                        ₹{appt.fee} • {appt.paymentStatus}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-right">
                      {appt.status !== 'cancelled' && appt.status !== 'completed' ? (
                        <button
                          onClick={() => {
                            setCancellingId(appt._id);
                            setCancelReason('');
                          }}
                          className="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200 text-xs font-semibold transition"
                        >
                          Cancel
                        </button>
                      ) : (
                        <span className="text-slate-400 text-[11px]">Audit closed</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Admin Cancellation Modal */}
      {cancellingId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center gap-2 text-rose-600">
              <Ban className="w-5 h-5" />
              <h3 className="font-bold text-slate-900 text-base">Administrative Cancellation</h3>
            </div>
            <p className="text-xs text-slate-500">
              Are you sure you want to cancel this appointment as an administrator? This action will update system records and trigger notifications.
            </p>
            <textarea
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              placeholder="State reason for cancellation (e.g., Doctor on emergency leave, Scheduling conflict...)"
              rows={3}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 resize-none"
            />
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setCancellingId(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition"
              >
                Dismiss
              </button>
              <button
                type="button"
                disabled={actionLoading}
                onClick={() => handleAdminCancel(cancellingId)}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-rose-600 text-white hover:bg-rose-700 transition disabled:opacity-50"
              >
                {actionLoading ? 'Cancelling...' : 'Confirm Cancellation'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminAppointmentsPage;
