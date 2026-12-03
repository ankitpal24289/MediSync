import React, { useState, useEffect, useCallback } from 'react';
import { 
  ShieldCheck, 
  Search, 
  CheckCircle2, 
  XCircle, 
  AlertTriangle, 
  Loader2, 
  RefreshCw, 
  Filter, 
  UserCheck, 
  Clock 
} from 'lucide-react';
import api from '../../services/api';

export const AdminDoctorsPage = () => {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [actionLoading, setActionLoading] = useState(null);
  const [bannerMessage, setBannerMessage] = useState({ text: '', type: '' });

  const fetchDoctors = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get(`/doctors?status=${statusFilter}`);
      setDoctors(res.data.doctors || []);
    } catch (err) {
      console.error('Failed to load doctors for admin:', err);
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    fetchDoctors();
  }, [fetchDoctors]);

  const handleStatusUpdate = async (doctorId, newStatus) => {
    setActionLoading(doctorId);
    try {
      const res = await api.put(`/doctors/${doctorId}/status`, { status: newStatus });
      setBannerMessage({
        text: `Doctor status successfully updated to "${newStatus}"!`,
        type: 'success',
      });
      // Update locally
      setDoctors((prev) =>
        prev.map((doc) =>
          doc._id === doctorId
            ? { ...doc, status: newStatus, isApproved: newStatus === 'approved' }
            : doc
        )
      );
      setTimeout(() => setBannerMessage({ text: '', type: '' }), 4000);
    } catch (err) {
      setBannerMessage({
        text: err.message || 'Failed to update doctor verification status.',
        type: 'error',
      });
    } finally {
      setActionLoading(null);
    }
  };

  const filteredDoctors = doctors.filter((doc) => {
    const term = search.toLowerCase();
    const name = doc.user?.name?.toLowerCase() || '';
    const email = doc.user?.email?.toLowerCase() || '';
    const spec = doc.specialization?.toLowerCase() || '';
    return name.includes(term) || email.includes(term) || spec.includes(term);
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-semibold mb-2">
            <ShieldCheck className="w-3.5 h-3.5 text-amber-600" />
            <span>Admin Management</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Doctor Verification & Oversight
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Review practicing credentials, verify medical licenses, and approve or reject clinical providers.
          </p>
        </div>

        <button
          onClick={fetchDoctors}
          disabled={loading}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition disabled:opacity-50 self-start sm:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-cyan-600' : ''}`} />
          <span>Refresh List</span>
        </button>
      </div>

      {/* Banner Alert */}
      {bannerMessage.text && (
        <div
          className={`p-4 rounded-2xl border text-xs sm:text-sm flex items-center gap-3 ${
            bannerMessage.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}
        >
          {bannerMessage.type === 'success' ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          ) : (
            <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0" />
          )}
          <span>{bannerMessage.text}</span>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
        {/* Status Filter Tabs */}
        <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 border border-slate-200 overflow-x-auto">
          {['all', 'pending', 'approved', 'rejected'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition ${
                statusFilter === st
                  ? 'bg-white text-slate-900 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        {/* Search input */}
        <div className="relative min-w-[260px]">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search doctors by name or specialty..."
            className="w-full pl-9 pr-3 py-1.5 text-xs sm:text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
          />
        </div>
      </div>

      {/* Doctors Table */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center space-y-3">
            <Loader2 className="w-8 h-8 text-amber-600 animate-spin" />
            <p className="text-xs text-slate-500 font-medium">Loading doctor records...</p>
          </div>
        ) : filteredDoctors.length === 0 ? (
          <div className="py-16 text-center text-slate-500 text-xs sm:text-sm space-y-2">
            <UserCheck className="w-8 h-8 mx-auto text-slate-300" />
            <p className="font-semibold text-slate-700">No doctor records match current filter</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                  <th className="py-3 px-4">Doctor Practitioner</th>
                  <th className="py-3 px-4">Specialization</th>
                  <th className="py-3 px-4">Experience & Fees</th>
                  <th className="py-3 px-4">Verification Status</th>
                  <th className="py-3 px-4 text-right">Admin Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
                {filteredDoctors.map((doc) => (
                  <tr key={doc._id} className="hover:bg-slate-50/50 transition">
                    <td className="py-3.5 px-4">
                      <div>
                        <span className="font-bold text-slate-900 block">{doc.user?.name}</span>
                        <span className="text-[11px] text-slate-400 font-mono">{doc.user?.email}</span>
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <span className="font-semibold text-teal-700 block">{doc.specialization}</span>
                      <span className="text-[11px] text-slate-500">{doc.qualifications?.join(', ')}</span>
                    </td>

                    <td className="py-3.5 px-4">
                      <span className="block text-slate-700">{doc.experienceYears} Years Exp</span>
                      <span className="text-[11px] text-slate-500">
                        Online: ₹{doc.consultationFeeOnline} • Offline: ₹{doc.consultationFeeOffline}
                      </span>
                    </td>

                    <td className="py-3.5 px-4">
                      {doc.status === 'approved' ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-semibold">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                          <span>Approved</span>
                        </span>
                      ) : doc.status === 'rejected' ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-rose-100 text-rose-800 text-xs font-semibold">
                          <XCircle className="w-3 h-3 text-rose-600" />
                          <span>Rejected</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-semibold">
                          <Clock className="w-3 h-3 text-amber-600" />
                          <span>Pending</span>
                        </span>
                      )}
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        {doc.status !== 'approved' && (
                          <button
                            type="button"
                            disabled={actionLoading === doc._id}
                            onClick={() => handleStatusUpdate(doc._id, 'approved')}
                            className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition disabled:opacity-50"
                          >
                            Approve
                          </button>
                        )}

                        {doc.status !== 'rejected' && (
                          <button
                            type="button"
                            disabled={actionLoading === doc._id}
                            onClick={() => handleStatusUpdate(doc._id, 'rejected')}
                            className="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-semibold transition disabled:opacity-50"
                          >
                            Reject
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDoctorsPage;
