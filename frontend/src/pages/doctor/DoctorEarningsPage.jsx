import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  DollarSign,
  TrendingUp,
  CreditCard,
  Banknote,
  CheckCircle2,
  Clock,
  Calendar,
  Users,
  Search,
  Filter,
  Loader2,
  AlertCircle,
  ChevronLeft,
  ArrowRight,
  ShieldCheck,
  Check
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar
} from 'recharts';
import api from '../../services/api';

export const DoctorEarningsPage = () => {
  const [earningsData, setEarningsData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [settlingId, setSettlingId] = useState(null);

  const fetchEarnings = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/payments/doctor-earnings');
      setEarningsData(res.data);
    } catch (err) {
      setError(err.message || 'Unable to retrieve earnings data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEarnings();
  }, []);

  const handleSettleDeskPayment = async (paymentId) => {
    setSettlingId(paymentId);
    try {
      await api.put(`/payments/${paymentId}/settle`, {
        paymentMethod: 'cash_at_clinic',
      });
      await fetchEarnings();
    } catch (err) {
      alert(err.message || 'Failed to settle desk payment.');
    } finally {
      setSettlingId(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-10 h-10 text-cyan-600 animate-spin" />
        <p className="text-xs sm:text-sm font-medium text-slate-500">
          Loading revenue &amp; earnings ledger...
        </p>
      </div>
    );
  }

  if (error || !earningsData) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-4">
        <AlertCircle className="w-12 h-12 text-rose-500 mx-auto" />
        <h2 className="text-xl font-bold text-slate-900">Earnings Data Unavailable</h2>
        <p className="text-xs sm:text-sm text-slate-500">{error || 'Could not load data.'}</p>
        <Link
          to="/doctor/dashboard"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-cyan-600 text-white text-xs font-semibold hover:bg-cyan-700 transition"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Back to Dashboard</span>
        </Link>
      </div>
    );
  }

  const { metrics, dailyEarnings, payments } = earningsData;

  const filteredPayments = (payments || []).filter((p) => {
    if (!searchQuery.trim()) return true;
    const patName = p.patient?.user?.name?.toLowerCase() || '';
    const txn = p.transactionId?.toLowerCase() || '';
    const q = searchQuery.toLowerCase();
    return patName.includes(q) || txn.includes(q);
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-in fade-in duration-200">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Earnings &amp; Revenue Analytics
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Real-time consultation fees, online gateway payouts, and clinic counter collections.
          </p>
        </div>

        <Link
          to="/doctor/appointments"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl border border-slate-200 hover:border-cyan-500 bg-white text-slate-700 hover:text-cyan-700 text-xs sm:text-sm font-semibold transition self-start sm:self-auto shadow-xs"
        >
          <Calendar className="w-4 h-4 text-cyan-600" />
          <span>Appointments Console</span>
        </Link>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-gradient-to-br from-cyan-600 to-teal-700 rounded-3xl p-6 text-white shadow-lg space-y-3">
          <span className="text-xs font-bold uppercase tracking-wider text-cyan-200 block">
            Total Revenue
          </span>
          <div className="text-3xl sm:text-4xl font-black">₹{metrics.totalEarnings}</div>
          <p className="text-[11px] text-cyan-100">
            {metrics.totalTransactions} Total Transactions Recorded
          </p>
        </div>

        <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-xs space-y-3">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block">
            Today&apos;s Earnings
          </span>
          <div className="text-3xl font-black text-slate-900">₹{metrics.todayEarnings}</div>
          <p className="text-[11px] text-emerald-600 font-semibold flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Today&apos;s Sessions</span>
          </p>
        </div>

        <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-xs space-y-3">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block">
            This Month
          </span>
          <div className="text-3xl font-black text-slate-900">₹{metrics.thisMonthEarnings}</div>
          <p className="text-[11px] text-slate-500">
            Current Billing Cycle
          </p>
        </div>

        <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-xs space-y-3">
          <span className="text-xs font-bold uppercase tracking-wider text-amber-600 block">
            Pending Clinic Desk
          </span>
          <div className="text-3xl font-black text-amber-950">₹{metrics.pendingDeskAmount}</div>
          <p className="text-[11px] text-amber-700 font-medium">
            Cash/Desk Payments Awaiting Settlement
          </p>
        </div>
      </div>

      {/* Breakdown Metrics & Recharts Visual Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recharts Revenue Trends Chart */}
        <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-200/90 p-6 space-y-4 shadow-xs">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-cyan-600" />
                <span>Revenue Growth Trends</span>
              </h3>
              <p className="text-xs text-slate-500">Daily consultation fee receipts</p>
            </div>
            <span className="text-xs font-bold text-cyan-700 bg-cyan-50 px-2.5 py-1 rounded-full border border-cyan-200">
              INR (₹)
            </span>
          </div>

          <div className="h-64 w-full pt-4">
            {dailyEarnings && dailyEarnings.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={dailyEarnings} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0891b2" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#0891b2" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#64748b' }} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#64748b' }} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      borderRadius: '16px',
                      color: '#fff',
                      fontSize: '12px',
                    }}
                    formatter={(val) => [`₹${val}`, 'Revenue']}
                  />
                  <Area
                    type="monotone"
                    dataKey="amount"
                    stroke="#0891b2"
                    strokeWidth={3}
                    fillOpacity={1}
                    fill="url(#revenueGradient)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-slate-400">
                No historical daily receipts yet to plot.
              </div>
            )}
          </div>
        </div>

        {/* Online vs Offline Revenue Distribution */}
        <div className="bg-white rounded-3xl border border-slate-200/90 p-6 space-y-6 shadow-xs flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900">Revenue by Channel</h3>
            <p className="text-xs text-slate-500">Telehealth Video vs OPD Clinic Desk</p>
          </div>

          <div className="space-y-4">
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-slate-600 flex items-center gap-1.5">
                  <CreditCard className="w-3.5 h-3.5 text-cyan-600" />
                  <span>Online Telehealth</span>
                </span>
                <span className="text-slate-900 font-bold">₹{metrics.onlineRevenue}</span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                <div
                  className="bg-cyan-600 h-2.5 rounded-full"
                  style={{
                    width: `${
                      metrics.totalEarnings > 0
                        ? (metrics.onlineRevenue / metrics.totalEarnings) * 100
                        : 0
                    }%`,
                  }}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-slate-600 flex items-center gap-1.5">
                  <Banknote className="w-3.5 h-3.5 text-emerald-600" />
                  <span>In-Clinic OPD</span>
                </span>
                <span className="text-slate-900 font-bold">₹{metrics.offlineRevenue}</span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                <div
                  className="bg-emerald-500 h-2.5 rounded-full"
                  style={{
                    width: `${
                      metrics.totalEarnings > 0
                        ? (metrics.offlineRevenue / metrics.totalEarnings) * 100
                        : 0
                    }%`,
                  }}
                />
              </div>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-cyan-50/60 border border-cyan-100 text-xs text-cyan-950 space-y-1">
            <div className="flex items-center gap-1 font-bold">
              <ShieldCheck className="w-4 h-4 text-cyan-600" />
              <span>Razorpay Sandbox Connected</span>
            </div>
            <p className="text-[11px] text-cyan-800 leading-relaxed">
              All transactions are automatically balanced and credited in sandbox test mode.
            </p>
          </div>
        </div>
      </div>

      {/* Transactions Ledger Table */}
      <div className="bg-white rounded-3xl border border-slate-200/90 p-6 space-y-4 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div>
            <h3 className="text-base font-bold text-slate-900">Patient Payment Transactions</h3>
            <p className="text-xs text-slate-500">Live ledger of consultation fees and settlements</p>
          </div>

          <div className="relative min-w-[240px]">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search patient name or txn ID..."
              className="w-full pl-9 pr-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500"
            />
          </div>
        </div>

        {filteredPayments.length === 0 ? (
          <p className="text-xs text-slate-400 text-center py-8">
            No payment transaction records found.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] uppercase font-bold text-slate-400">
                  <th className="pb-3 pl-2">Patient</th>
                  <th className="pb-3">Consultation</th>
                  <th className="pb-3">Method</th>
                  <th className="pb-3">Amount</th>
                  <th className="pb-3">Status</th>
                  <th className="pb-3 text-right pr-2">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredPayments.map((p) => {
                  const isSettling = settlingId === p._id;
                  const isPendingDesk = p.status === 'pending';

                  return (
                    <tr key={p._id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 pl-2">
                        <div className="font-bold text-slate-900">
                          {p.patient?.user?.name || 'Patient'}
                        </div>
                        <div className="text-[11px] text-slate-400 font-mono">
                          {p.transactionId}
                        </div>
                      </td>

                      <td className="py-3">
                        <div className="font-semibold text-slate-800 capitalize">
                          {p.appointment?.consultationType || 'Consultation'}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {p.appointment?.date} ({p.appointment?.timeSlot?.startTime})
                        </div>
                      </td>

                      <td className="py-3">
                        <span className="capitalize font-medium text-slate-700">
                          {p.paymentMethod.replace('_', ' ')}
                        </span>
                      </td>

                      <td className="py-3 font-black text-slate-900">
                        ₹{p.amount}
                      </td>

                      <td className="py-3">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                            p.status === 'successful'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : p.status === 'pending'
                              ? 'bg-amber-50 text-amber-700 border border-amber-200'
                              : 'bg-cyan-50 text-cyan-700 border border-cyan-200'
                          }`}
                        >
                          {p.status}
                        </span>
                      </td>

                      <td className="py-3 text-right pr-2">
                        {isPendingDesk && (
                          <button
                            type="button"
                            disabled={isSettling}
                            onClick={() => handleSettleDeskPayment(p._id)}
                            className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs shadow-2xs transition cursor-pointer disabled:opacity-50"
                          >
                            {isSettling ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <Check className="w-3.5 h-3.5" />
                            )}
                            <span>Settle at Desk</span>
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default DoctorEarningsPage;
