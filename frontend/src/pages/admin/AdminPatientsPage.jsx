import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  Search,
  Calendar,
  Heart,
  AlertTriangle,
  ChevronLeft,
  Loader2,
  FileText,
  Clock
} from 'lucide-react';
import api from '../../services/api';

export const AdminPatientsPage = () => {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');

  const fetchPatients = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get(`/admin/patients?search=${encodeURIComponent(search.trim())}`);
      setPatients(res.data.patients || []);
    } catch (err) {
      console.error('Failed to load patients:', err);
      setError(err.message || 'Failed to load patient records.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchPatients();
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Back button and Header */}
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
            <div className="w-8 h-8 rounded-xl bg-cyan-50 text-cyan-600 flex items-center justify-center font-bold">
              <Users className="w-4.5 h-4.5" />
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
              Registered Patient Directory
            </h1>
          </div>
          <p className="text-xs text-slate-500">
            Supervise registered patient profiles, medical allergy records, and appointment history.
          </p>
        </div>

        {/* Search Bar */}
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, email, blood..."
            className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition"
          />
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-800 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Patient Table */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xs overflow-hidden">
        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center gap-2 text-slate-400">
            <Loader2 className="w-7 h-7 animate-spin text-cyan-600" />
            <span className="text-xs font-medium">Loading patient directory...</span>
          </div>
        ) : patients.length === 0 ? (
          <div className="py-16 text-center text-slate-400 space-y-2">
            <Users className="w-10 h-10 mx-auto text-slate-300" />
            <p className="text-sm font-semibold text-slate-700">No patients found</p>
            <p className="text-xs text-slate-400">Try changing your search terms.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/70 border-b border-slate-100 text-slate-400 font-semibold uppercase text-[10px] tracking-wider">
                <tr>
                  <th className="py-3.5 px-6">Patient Details</th>
                  <th className="py-3.5 px-6">Blood Group</th>
                  <th className="py-3.5 px-6">Allergies & Conditions</th>
                  <th className="py-3.5 px-6">Bookings</th>
                  <th className="py-3.5 px-6">Last Activity</th>
                  <th className="py-3.5 px-6">Member Since</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-600">
                {patients.map((p) => (
                  <tr key={p._id} className="hover:bg-slate-50/50 transition">
                    <td className="py-4 px-6">
                      <div className="font-semibold text-slate-900">{p.name}</div>
                      <div className="text-[11px] text-slate-400 font-mono">{p.email}</div>
                    </td>
                    <td className="py-4 px-6">
                      <span className="px-2 py-0.5 rounded-md bg-rose-50 text-rose-700 border border-rose-100 font-bold text-[11px]">
                        {p.bloodGroup}
                      </span>
                    </td>
                    <td className="py-4 px-6 max-w-xs">
                      {p.allergies?.length > 0 ? (
                        <div className="flex flex-wrap gap-1">
                          {p.allergies.map((allergy, i) => (
                            <span
                              key={i}
                              className="px-1.5 py-0.5 rounded bg-amber-50 text-amber-800 text-[10px] font-medium border border-amber-200/60"
                            >
                              {allergy}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="text-slate-400 text-[11px]">None recorded</span>
                      )}
                    </td>
                    <td className="py-4 px-6">
                      <span className="px-2 py-1 rounded-lg bg-cyan-50 text-cyan-700 font-bold text-xs">
                        {p.appointmentCount} visits
                      </span>
                    </td>
                    <td className="py-4 px-6 text-slate-500">
                      {p.lastAppointmentDate ? (
                        <span className="font-medium text-slate-700">{p.lastAppointmentDate}</span>
                      ) : (
                        <span className="text-slate-400 italic">No bookings yet</span>
                      )}
                    </td>
                    <td className="py-4 px-6 text-slate-400">
                      {p.joinedAt ? new Date(p.joinedAt).toLocaleDateString() : '—'}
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

export default AdminPatientsPage;
