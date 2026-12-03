import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  CreditCard,
  CheckCircle2,
  Clock,
  RotateCcw,
  Search,
  Printer,
  FileText,
  Calendar,
  Building2,
  Loader2,
  AlertCircle,
  ExternalLink,
  ChevronLeft,
  X,
  ShieldCheck,
  DollarSign
} from 'lucide-react';
import api from '../../services/api';

export const PatientPaymentsPage = () => {
  const [payments, setPayments] = useState([]);
  const [summary, setSummary] = useState({ totalPaid: 0, pendingCount: 0, refundedTotal: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedReceipt, setSelectedReceipt] = useState(null);

  const fetchPayments = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/payments/patient-history');
      setPayments(res.data.payments || []);
      setSummary(res.data.summary || { totalPaid: 0, pendingCount: 0, refundedTotal: 0 });
    } catch (err) {
      setError(err.message || 'Unable to retrieve payment records.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, []);

  const filteredPayments = payments.filter((p) => {
    // Search query
    const docName = p.doctor?.user?.name?.toLowerCase() || '';
    const txn = p.transactionId?.toLowerCase() || '';
    const rcpt = p.receiptNumber?.toLowerCase() || '';
    const q = searchQuery.toLowerCase();
    const matchesSearch = docName.includes(q) || txn.includes(q) || rcpt.includes(q);

    if (!matchesSearch) return false;

    if (activeTab === 'all') return true;
    if (activeTab === 'successful') return p.status === 'successful';
    if (activeTab === 'pending') return p.status === 'pending';
    if (activeTab === 'refunded') return p.status === 'refunded';

    return true;
  });

  const getStatusBadge = (status) => {
    switch (status) {
      case 'successful':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-semibold">
            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
            <span>Successful</span>
          </span>
        );
      case 'pending':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-xs font-semibold">
            <Clock className="w-3 h-3 text-amber-600" />
            <span>Pay at Desk</span>
          </span>
        );
      case 'refunded':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-cyan-50 text-cyan-700 border border-cyan-200 text-xs font-semibold">
            <RotateCcw className="w-3 h-3 text-cyan-600" />
            <span>Refunded</span>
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
            Billing &amp; Payment History
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Review your digital consultation receipts, Razorpay Sandbox transactions, and refunds.
          </p>
        </div>

        <Link
          to="/my-appointments"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl border border-slate-200 hover:border-cyan-500 bg-white text-slate-700 hover:text-cyan-700 text-xs sm:text-sm font-semibold transition self-start sm:self-auto shadow-xs"
        >
          <Calendar className="w-4 h-4 text-cyan-600" />
          <span>My Appointments</span>
        </Link>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-3xl border border-slate-200/90 p-5 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-black text-xl">
            ₹
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Total Settled
            </span>
            <h3 className="text-2xl font-black text-slate-900">₹{summary.totalPaid}</h3>
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-slate-200/90 p-5 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Pending at Clinic Desk
            </span>
            <h3 className="text-2xl font-black text-slate-900">{summary.pendingCount} bookings</h3>
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-slate-200/90 p-5 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-cyan-50 text-cyan-600 flex items-center justify-center">
            <RotateCcw className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Refunds Processed
            </span>
            <h3 className="text-2xl font-black text-slate-900">₹{summary.refundedTotal}</h3>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-3xl border border-slate-200/90 p-4 sm:p-6 space-y-4 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'all', label: 'All Receipts' },
              { id: 'successful', label: 'Paid (Online)' },
              { id: 'pending', label: 'Pay at Desk' },
              { id: 'refunded', label: 'Refunded' },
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

          <div className="relative min-w-[240px]">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by doctor or transaction ID..."
              className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500"
            />
          </div>
        </div>
      </div>

      {/* Receipts Table / List */}
      {loading ? (
        <div className="min-h-[40vh] flex flex-col items-center justify-center gap-3">
          <Loader2 className="w-8 h-8 text-cyan-600 animate-spin" />
          <p className="text-xs font-medium text-slate-500">Loading payment receipts...</p>
        </div>
      ) : error ? (
        <div className="p-6 rounded-3xl bg-rose-50 border border-rose-200 text-rose-700 text-center space-y-3">
          <AlertCircle className="w-8 h-8 text-rose-500 mx-auto" />
          <p className="text-sm font-semibold">{error}</p>
        </div>
      ) : filteredPayments.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center space-y-3">
          <CreditCard className="w-12 h-12 text-slate-300 mx-auto" />
          <h3 className="text-base font-bold text-slate-800">No payment receipts found</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Transactions will appear here automatically when booking online consultations or in-clinic visits.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredPayments.map((p) => (
            <div
              key={p._id}
              className="bg-white rounded-3xl border border-slate-200/90 p-5 shadow-xs hover:border-cyan-300 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-cyan-50 border border-cyan-100 flex items-center justify-center text-cyan-700 font-bold shrink-0">
                  <FileText className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-bold text-slate-900">
                      Dr. {p.doctor?.user?.name || 'Healthcare Specialist'}
                    </h3>
                    {getStatusBadge(p.status)}
                  </div>
                  <p className="text-xs text-slate-500">
                    {p.receiptNumber || 'RCPT'} • Method: <span className="font-semibold capitalize text-slate-700">{p.paymentMethod.replace('_', ' ')}</span> • {p.paidAt ? new Date(p.paidAt).toLocaleDateString() : new Date(p.createdAt).toLocaleDateString()}
                  </p>
                  <p className="text-[11px] text-slate-400 font-mono">
                    Txn ID: {p.transactionId}
                  </p>
                </div>
              </div>

              <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-3 pt-3 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                <div className="text-lg font-black text-slate-900">
                  ₹{p.amount}
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedReceipt(p)}
                  className="px-3.5 py-1.5 rounded-xl border border-slate-200 hover:border-cyan-500 bg-white hover:bg-cyan-50/50 text-slate-700 hover:text-cyan-800 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer shadow-2xs"
                >
                  <Printer className="w-3.5 h-3.5 text-slate-500" />
                  <span>Invoice</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Detailed Invoice / Receipt Modal */}
      {selectedReceipt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden my-8">
            <div className="p-6 bg-slate-900 text-white flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-400">
                  Official Medical Invoice
                </span>
                <h3 className="text-lg font-extrabold mt-0.5">MediSync Healthcare</h3>
              </div>
              <button
                onClick={() => setSelectedReceipt(null)}
                className="p-2 rounded-xl text-slate-400 hover:text-white transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 sm:p-8 space-y-6 text-xs" id="printable-receipt">
              <div className="flex justify-between items-start border-b border-slate-100 pb-4">
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Billed To</span>
                  <p className="font-bold text-slate-900 text-sm">{selectedReceipt.billingDetails?.patientName || 'Registered Patient'}</p>
                  <p className="text-slate-500">{selectedReceipt.billingDetails?.patientEmail}</p>
                </div>
                <div className="text-right">
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Invoice Details</span>
                  <p className="font-bold text-slate-900">{selectedReceipt.receiptNumber || 'RCPT-ONLINE'}</p>
                  <p className="text-slate-500">{new Date(selectedReceipt.createdAt).toLocaleDateString()}</p>
                </div>
              </div>

              <div className="space-y-3">
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Consultation Service</span>
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 flex justify-between items-center">
                  <div>
                    <h4 className="font-bold text-slate-900">Dr. {selectedReceipt.doctor?.user?.name}</h4>
                    <p className="text-[11px] text-slate-500">{selectedReceipt.doctor?.specialization} Consultation</p>
                  </div>
                  <span className="font-black text-sm text-slate-900">₹{selectedReceipt.amount}</span>
                </div>
              </div>

              <div className="border-t border-slate-100 pt-3 space-y-2">
                <div className="flex justify-between text-slate-600">
                  <span>Platform Processing:</span>
                  <span className="font-semibold text-emerald-600">₹0 (Waived)</span>
                </div>
                <div className="flex justify-between text-slate-900 font-extrabold text-sm pt-2 border-t border-slate-100">
                  <span>Total Amount:</span>
                  <span className="text-cyan-700 text-base">₹{selectedReceipt.amount}</span>
                </div>
                <div className="flex justify-between text-slate-500 pt-1 text-[11px]">
                  <span>Payment Gateway:</span>
                  <span className="font-mono font-semibold uppercase">{selectedReceipt.paymentGateway}</span>
                </div>
              </div>

              <div className="pt-4 flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="w-1/2 py-2.5 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 font-bold flex items-center justify-center gap-1.5 transition"
                >
                  <Printer className="w-4 h-4" />
                  <span>Print Invoice</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedReceipt(null)}
                  className="w-1/2 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white font-bold transition shadow-xs"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PatientPaymentsPage;
