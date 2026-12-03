import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  Users,
  UserCheck,
  Calendar,
  DollarSign,
  ArrowRight,
  Activity,
  BarChart3,
  TrendingUp,
  Star,
  CheckCircle2,
  Clock,
  Video,
  Building2,
  AlertTriangle,
  RefreshCw,
  MessageSquare,
  FileText
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
} from 'recharts';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

const COLORS = ['#0d9488', '#0284c7', '#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981'];

export const AdminDashboard = () => {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchStats = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/admin/stats');
      setData(res.data);
    } catch (err) {
      console.error('Failed to load admin stats:', err);
      setError(err.message || 'Failed to load administrator statistics.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const stats = data?.stats;
  const charts = data?.charts;
  const recentAppointments = data?.recentAppointments || [];
  const recentPayments = data?.recentPayments || [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-cyan-950 rounded-3xl p-6 sm:p-8 text-white shadow-xl shadow-slate-900/10">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-semibold backdrop-blur-xs">
              <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
              <span>Platform Super Administrator</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              MediSync System Analytics Console
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
              Real-time oversight over hospital revenue, practitioner credential verifications, global appointment fulfillment, and patient satisfaction metrics.
            </p>
          </div>

          <div className="flex items-center gap-3 self-start sm:self-auto">
            <button
              onClick={fetchStats}
              disabled={loading}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-xs font-semibold text-slate-200 border border-slate-700 transition disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-cyan-400' : ''}`} />
              <span>Sync Metrics</span>
            </button>
            <span className="px-3 py-2 rounded-xl bg-slate-800/80 border border-slate-700 text-xs font-mono font-medium text-amber-400">
              {user?.email}
            </span>
          </div>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-800 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* KPI Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {/* Revenue */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Gross Revenue</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-slate-900">
            ₹{stats?.financials?.totalRevenue?.toLocaleString('en-IN') || 0}
          </div>
          <p className="text-[11px] text-slate-500">
            ₹{stats?.financials?.onlineRevenue || 0} Online • ₹{stats?.financials?.offlineRevenue || 0} Desk
          </p>
        </div>

        {/* Appointments */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Appointments</span>
            <div className="w-8 h-8 rounded-lg bg-cyan-50 text-cyan-600 flex items-center justify-center font-bold">
              <Calendar className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-slate-900">
            {stats?.appointments?.totalAppointments || 0}
          </div>
          <p className="text-[11px] text-slate-500">
            {stats?.appointments?.completedAppointments || 0} Completed • {stats?.appointments?.scheduledAppointments || 0} Active
          </p>
        </div>

        {/* Patients */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Patients</span>
            <div className="w-8 h-8 rounded-lg bg-teal-50 text-teal-600 flex items-center justify-center font-bold">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-slate-900">
            {stats?.users?.totalPatients || 0}
          </div>
          <p className="text-[11px] text-slate-500">Active medical profiles</p>
        </div>

        {/* Doctors */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Doctors</span>
            <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
              <UserCheck className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-slate-900">
            {stats?.users?.approvedDoctors || 0}
            <span className="text-xs font-medium text-slate-400 ml-1">
              / {stats?.users?.totalDoctors || 0}
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-[11px]">
            {stats?.users?.pendingDoctors > 0 ? (
              <span className="font-semibold text-amber-600">
                ● {stats.users.pendingDoctors} pending verification
              </span>
            ) : (
              <span className="text-emerald-600 font-medium">All verified</span>
            )}
          </div>
        </div>

        {/* Patient Satisfaction */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Satisfaction</span>
            <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-500 flex items-center justify-center font-bold">
              <Star className="w-4 h-4 fill-amber-400" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-slate-900 flex items-center gap-1">
            <span>{stats?.feedback?.avgRating || 5.0}</span>
            <span className="text-xs font-normal text-slate-400">/ 5.0</span>
          </div>
          <p className="text-[11px] text-slate-500">
            {stats?.feedback?.totalReviews || 0} Verified Reviews
          </p>
        </div>
      </div>

      {/* Admin Action Navigation Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Link
          to="/admin/doctors"
          className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs hover:border-amber-500/50 hover:shadow-md transition space-y-3 block group"
        >
          <div className="flex items-center justify-between">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center group-hover:scale-105 transition-transform">
              <UserCheck className="w-5 h-5" />
            </div>
            {stats?.users?.pendingDoctors > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold">
                {stats.users.pendingDoctors} Pending
              </span>
            )}
          </div>
          <div>
            <h3 className="font-bold text-slate-900 text-sm">Doctor Verifications</h3>
            <p className="text-xs text-slate-500 mt-0.5">Review practitioner credentials & approve profiles.</p>
          </div>
          <div className="text-xs font-semibold text-amber-600 flex items-center gap-1">
            <span>Manage Doctors</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </div>
        </Link>

        <Link
          to="/admin/patients"
          className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs hover:border-cyan-500/50 hover:shadow-md transition space-y-3 block group"
        >
          <div className="w-10 h-10 rounded-xl bg-cyan-50 text-cyan-600 flex items-center justify-center group-hover:scale-105 transition-transform">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-slate-900 text-sm">Patient Directory</h3>
            <p className="text-xs text-slate-500 mt-0.5">View patient profiles, allergies, and visits.</p>
          </div>
          <div className="text-xs font-semibold text-cyan-600 flex items-center gap-1">
            <span>Inspect Patients</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </div>
        </Link>

        <Link
          to="/admin/appointments"
          className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs hover:border-indigo-500/50 hover:shadow-md transition space-y-3 block group"
        >
          <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center group-hover:scale-105 transition-transform">
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-slate-900 text-sm">Global Appointments</h3>
            <p className="text-xs text-slate-500 mt-0.5">Audit telehealth & clinic queue appointments.</p>
          </div>
          <div className="text-xs font-semibold text-indigo-600 flex items-center gap-1">
            <span>Audit Bookings</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </div>
        </Link>

        <Link
          to="/admin/feedback"
          className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs hover:border-teal-500/50 hover:shadow-md transition space-y-3 block group"
        >
          <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center group-hover:scale-105 transition-transform">
            <MessageSquare className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-slate-900 text-sm">Feedback & Reviews</h3>
            <p className="text-xs text-slate-500 mt-0.5">Moderate patient reviews and ratings.</p>
          </div>
          <div className="text-xs font-semibold text-teal-600 flex items-center gap-1">
            <span>Moderate Reviews</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </div>
        </Link>
      </div>

      {/* Recharts Analytics Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Monthly Revenue & Volume Trends (Area Chart - spans 2 cols) */}
        <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-200/90 p-6 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-slate-100">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-cyan-600" />
                <span>Revenue Growth & Appointment Volume</span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Monthly revenue collections and consultation count trends
              </p>
            </div>
            <span className="text-[11px] font-bold text-slate-400 bg-slate-100 px-2.5 py-1 rounded-lg self-start sm:self-auto">
              Last 6 Months
            </span>
          </div>

          <div className="h-72 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={charts?.monthlyTrends || []} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0891b2" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#0891b2" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#64748b' }} stroke="#cbd5e1" />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} stroke="#cbd5e1" />
                <Tooltip
                  formatter={(val, name) => [
                    name === 'revenue' ? `₹${val.toLocaleString('en-IN')}` : val,
                    name === 'revenue' ? 'Revenue' : 'Appointments',
                  ]}
                  contentStyle={{ borderRadius: '12px', fontSize: '12px', border: '1px solid #e2e8f0' }}
                />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  name="Revenue (₹)"
                  stroke="#0891b2"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#colorRev)"
                />
                <Area
                  type="monotone"
                  dataKey="appointments"
                  name="Appointments"
                  stroke="#10b981"
                  strokeWidth={2}
                  fill="#10b981"
                  fillOpacity={0.1}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Consultation Mode Distribution (Pie / Donut Chart) */}
        <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-xs space-y-4">
          <div className="pb-2 border-b border-slate-100">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Activity className="w-4 h-4 text-teal-600" />
              <span>Consultation Mode Share</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">Online Telehealth vs In-Clinic OPD Visits</p>
          </div>

          <div className="h-56 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={charts?.modeDistribution || []}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={75}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {(charts?.modeDistribution || []).map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color || COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value, name) => [`${value} Visits`, name]}
                  contentStyle={{ borderRadius: '12px', fontSize: '12px', border: '1px solid #e2e8f0' }}
                />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100 text-center">
            <div className="p-2.5 rounded-xl bg-teal-50 border border-teal-100">
              <span className="text-[10px] uppercase font-bold text-teal-700 block">Online Video</span>
              <span className="text-base font-extrabold text-teal-900">
                {stats?.appointments?.onlineAppointments || 0}
              </span>
            </div>
            <div className="p-2.5 rounded-xl bg-cyan-50 border border-cyan-100">
              <span className="text-[10px] uppercase font-bold text-cyan-700 block">In-Clinic Token</span>
              <span className="text-base font-extrabold text-cyan-900">
                {stats?.appointments?.offlineAppointments || 0}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Row 2 Analytics: Specializations & Appointment Status */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Specialization Distribution Bar Chart */}
        <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-xs space-y-4">
          <div className="pb-2 border-b border-slate-100">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-indigo-600" />
              <span>Practitioners by Medical Specialization</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">Active registered doctors across clinical specialties</p>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={charts?.specializationTrends || []}
                layout="vertical"
                margin={{ top: 5, right: 20, left: 40, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis
                  dataKey="specialization"
                  type="category"
                  tick={{ fontSize: 11, fill: '#334155' }}
                  width={100}
                />
                <Tooltip
                  formatter={(value) => [`${value} Doctors`, 'Registered']}
                  contentStyle={{ borderRadius: '12px', fontSize: '12px', border: '1px solid #e2e8f0' }}
                />
                <Bar dataKey="doctorsCount" name="Doctors" fill="#6366f1" radius={[0, 8, 8, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Appointment Status Distribution (Donut Chart) */}
        <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-xs space-y-4">
          <div className="pb-2 border-b border-slate-100">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Appointment Fulfillment Breakdown</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">Outcome distribution across all booked consultations</p>
          </div>

          <div className="h-64 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={charts?.statusDistribution || []}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={75}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {(charts?.statusDistribution || []).map((entry, index) => (
                    <Cell key={`cell-status-${index}`} fill={entry.color || COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value, name) => [`${value} Appointments`, name]}
                  contentStyle={{ borderRadius: '12px', fontSize: '12px', border: '1px solid #e2e8f0' }}
                />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Platform Activity Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Appointments */}
        <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-cyan-600" />
              <span>Recent Appointments</span>
            </h3>
            <Link to="/admin/appointments" className="text-xs font-semibold text-cyan-600 hover:text-cyan-700">
              View All
            </Link>
          </div>

          {recentAppointments.length === 0 ? (
            <p className="text-xs text-slate-400 py-6 text-center">No appointments booked yet.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {recentAppointments.map((appt) => (
                <div key={appt._id} className="py-3 flex items-center justify-between gap-3 text-xs">
                  <div>
                    <span className="font-semibold text-slate-800 block">
                      {appt.patient?.user?.name || 'Patient'} → Dr. {appt.doctor?.user?.name || 'Doctor'}
                    </span>
                    <span className="text-[11px] text-slate-400">
                      {appt.date} at {appt.time} • {appt.consultationType === 'online' ? 'Online Video' : `OPD Token #${appt.tokenNumber || '—'}`}
                    </span>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold capitalize ${
                      appt.status === 'completed'
                        ? 'bg-emerald-100 text-emerald-800'
                        : appt.status === 'cancelled'
                        ? 'bg-rose-100 text-rose-800'
                        : 'bg-cyan-100 text-cyan-800'
                    }`}
                  >
                    {appt.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Financial Transactions */}
        <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-emerald-600" />
              <span>Recent Financial Settlements</span>
            </h3>
            <span className="text-xs font-semibold text-slate-400">Audit Trail</span>
          </div>

          {recentPayments.length === 0 ? (
            <p className="text-xs text-slate-400 py-6 text-center">No payment transactions recorded.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {recentPayments.map((p) => (
                <div key={p._id} className="py-3 flex items-center justify-between gap-3 text-xs">
                  <div>
                    <span className="font-semibold text-slate-800 block">
                      {p.patient?.name || 'Patient'}
                    </span>
                    <span className="text-[11px] text-slate-400 font-mono">
                      {p.paymentMethod?.toUpperCase()} • {p.transactionId || p.orderId || 'TXN'}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="font-bold text-slate-900 block">₹{p.amount}</span>
                    <span
                      className={`text-[10px] font-bold capitalize ${
                        p.status === 'successful'
                          ? 'text-emerald-600'
                          : p.status === 'refunded'
                          ? 'text-amber-600'
                          : 'text-slate-400'
                      }`}
                    >
                      {p.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
