import React, { useState } from 'react';
import {
  X,
  CreditCard,
  QrCode,
  Building,
  Banknote,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Lock,
  ArrowRight,
  Printer,
  Sparkles
} from 'lucide-react';
import api from '../../services/api';

export const PaymentModal = ({
  isOpen,
  onClose,
  appointment,
  doctor,
  onSuccess,
}) => {
  const [activeTab, setActiveTab] = useState('upi'); // 'upi', 'card', 'netbanking', 'clinic'
  const [upiId, setUpiId] = useState('patient@okhdfcbank');
  const [selectedApp, setSelectedApp] = useState('gpay');
  const [selectedBank, setSelectedBank] = useState('HDFC');
  const [cardNumber, setCardNumber] = useState('4111 2222 3333 4444');
  const [cardExpiry, setCardExpiry] = useState('12/28');
  const [cardCvv, setCardCvv] = useState('123');
  const [cardName, setCardName] = useState('John Doe');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [paymentReceipt, setPaymentReceipt] = useState(null);

  if (!isOpen || !appointment) return null;

  const fee = appointment.consultationFee;

  const handleSimulatePayment = async (forceFailure = false) => {
    setLoading(true);
    setError('');

    if (forceFailure) {
      setTimeout(() => {
        setLoading(false);
        setError('Sandbox Payment Failed: Card declined by issuing bank simulator.');
      }, 1000);
      return;
    }

    try {
      // Step 1: Create Order
      const orderRes = await api.post('/payments/create-order', {
        appointmentId: appointment._id,
        paymentMethod: activeTab === 'clinic' ? 'cash_at_clinic' : activeTab,
      });

      const { orderId } = orderRes.data.order;

      // Step 2: If Pay at Clinic
      if (activeTab === 'clinic') {
        const clinicRes = await api.post('/payments/pay-at-clinic', {
          appointmentId: appointment._id,
        });
        setPaymentReceipt(clinicRes.data.payment);
        if (onSuccess) onSuccess(clinicRes.data.payment, clinicRes.data.appointment);
        setLoading(false);
        return;
      }

      // Step 3: Verify Razorpay Sandbox Transaction
      const mockPaymentId = `pay_rzp_mock_${Date.now().toString(36)}_${Math.random().toString(36).substring(2, 6)}`;
      const verifyRes = await api.post('/payments/verify', {
        appointmentId: appointment._id,
        orderId,
        paymentId: mockPaymentId,
        paymentMethod: activeTab,
      });

      setPaymentReceipt(verifyRes.data.payment);
      if (onSuccess) onSuccess(verifyRes.data.payment, verifyRes.data.appointment);
    } catch (err) {
      setError(err.message || 'Payment processing failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handlePrintReceipt = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden transform transition-all">
        {/* Modal Top Bar */}
        <div className="p-6 bg-gradient-to-r from-cyan-600 to-teal-600 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/20 backdrop-blur-xs flex items-center justify-center">
              <ShieldCheck className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-extrabold text-white">Razorpay Secure Sandbox</h3>
                <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-white/20">
                  Test Mode
                </span>
              </div>
              <p className="text-xs text-cyan-100">
                Dr. {doctor?.user?.name || 'Doctor'} • Fee: ₹{fee}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            disabled={loading}
            className="p-2 rounded-xl text-white/80 hover:text-white hover:bg-white/10 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body: Receipt View or Checkout View */}
        {paymentReceipt ? (
          <div className="p-6 sm:p-8 space-y-6 text-center animate-in zoom-in-95 duration-200">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-md">
              <CheckCircle2 className="w-10 h-10" />
            </div>

            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                {paymentReceipt.status === 'successful' ? 'Payment Verified' : 'Pay at Clinic Registered'}
              </span>
              <h3 className="text-2xl font-black text-slate-900 mt-2">
                ₹{paymentReceipt.amount} Paid Successfully
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Transaction ID: {paymentReceipt.transactionId}
              </p>
            </div>

            {/* Receipt Summary Box */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 text-xs text-left space-y-2.5">
              <div className="flex justify-between text-slate-600">
                <span>Receipt Number:</span>
                <span className="font-mono font-bold text-slate-900">{paymentReceipt.receiptNumber || 'RCPT-ONLINE'}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Payment Method:</span>
                <span className="font-semibold capitalize text-slate-900">{paymentReceipt.paymentMethod.replace('_', ' ')}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Doctor:</span>
                <span className="font-bold text-slate-900">Dr. {doctor?.user?.name}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Consultation Mode:</span>
                <span className="font-semibold capitalize text-slate-900">{appointment.consultationType}</span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handlePrintReceipt}
                className="w-1/2 py-2.5 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer"
              >
                <Printer className="w-4 h-4 text-slate-500" />
                <span>Print Receipt</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                className="w-1/2 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white text-xs font-semibold transition cursor-pointer shadow-xs"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <div className="p-6 sm:p-7 space-y-5">
            {error && (
              <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Payment Method Tabs */}
            <div className="grid grid-cols-4 gap-1.5 p-1 rounded-2xl bg-slate-100 border border-slate-200 text-xs font-bold">
              {[
                { id: 'upi', label: 'UPI', icon: QrCode },
                { id: 'card', label: 'Card', icon: CreditCard },
                { id: 'netbanking', label: 'NetBank', icon: Building },
                ...(appointment.consultationType === 'offline'
                  ? [{ id: 'clinic', label: 'Desk Pay', icon: Banknote }]
                  : []),
              ].map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`py-2 rounded-xl flex items-center justify-center gap-1.5 transition cursor-pointer ${
                      activeTab === tab.id
                        ? 'bg-white text-cyan-800 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* TAB 1: UPI */}
            {activeTab === 'upi' && (
              <div className="space-y-4 text-xs animate-in fade-in duration-150">
                <div className="grid grid-cols-4 gap-2">
                  {[
                    { id: 'gpay', label: 'Google Pay' },
                    { id: 'phonepe', label: 'PhonePe' },
                    { id: 'paytm', label: 'Paytm' },
                    { id: 'bhim', label: 'BHIM UPI' },
                  ].map((app) => (
                    <button
                      key={app.id}
                      type="button"
                      onClick={() => setSelectedApp(app.id)}
                      className={`p-2.5 rounded-xl border text-center transition cursor-pointer ${
                        selectedApp === app.id
                          ? 'border-cyan-600 bg-cyan-50/50 text-cyan-900 font-bold'
                          : 'border-slate-200 hover:border-slate-300 text-slate-700'
                      }`}
                    >
                      {app.label}
                    </button>
                  ))}
                </div>

                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                    Virtual Payment Address (VPA) / UPI ID
                  </label>
                  <input
                    type="text"
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    placeholder="e.g. mobile@upi"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 font-mono text-xs focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 outline-none"
                  />
                  <p className="text-[10px] text-slate-400">
                    Test Mode: Any valid test handle format will simulate an instant UPI push notification.
                  </p>
                </div>
              </div>
            )}

            {/* TAB 2: CREDIT / DEBIT CARD */}
            {activeTab === 'card' && (
              <div className="space-y-3.5 text-xs animate-in fade-in duration-150">
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                    Card Number
                  </label>
                  <input
                    type="text"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                    placeholder="4111 2222 3333 4444"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 font-mono text-xs focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                      Expiry Date
                    </label>
                    <input
                      type="text"
                      value={cardExpiry}
                      onChange={(e) => setCardExpiry(e.target.value)}
                      placeholder="MM/YY"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 font-mono text-xs focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                      CVV
                    </label>
                    <input
                      type="password"
                      maxLength={4}
                      value={cardCvv}
                      onChange={(e) => setCardCvv(e.target.value)}
                      placeholder="123"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 font-mono text-xs focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                    Name on Card
                  </label>
                  <input
                    type="text"
                    value={cardName}
                    onChange={(e) => setCardName(e.target.value)}
                    placeholder="John Doe"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 outline-none"
                  />
                </div>
              </div>
            )}

            {/* TAB 3: NET BANKING */}
            {activeTab === 'netbanking' && (
              <div className="space-y-3 text-xs animate-in fade-in duration-150">
                <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider block">
                  Select Popular Bank
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {['HDFC', 'ICICI', 'SBI', 'Axis Bank', 'Kotak', 'PNB'].map((bank) => (
                    <button
                      key={bank}
                      type="button"
                      onClick={() => setSelectedBank(bank)}
                      className={`p-3 rounded-xl border text-center font-semibold transition cursor-pointer ${
                        selectedBank === bank
                          ? 'border-cyan-600 bg-cyan-50/50 text-cyan-900'
                          : 'border-slate-200 hover:border-slate-300 text-slate-700'
                      }`}
                    >
                      {bank}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 4: PAY AT CLINIC DESK */}
            {activeTab === 'clinic' && (
              <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs space-y-2 animate-in fade-in duration-150">
                <div className="flex items-center gap-2 text-amber-900 font-bold">
                  <Banknote className="w-4 h-4 text-amber-600" />
                  <span>Pay Cash / Card at OPD Reception</span>
                </div>
                <p className="text-amber-800 leading-relaxed text-[11px]">
                  Your appointment slot and queue token will be confirmed now. You can settle the consultation fee of{' '}
                  <strong>₹{fee}</strong> at the clinic desk upon arrival.
                </p>
              </div>
            )}

            {/* Total Fee & Secure Checkout Button */}
            <div className="pt-2 border-t border-slate-100 space-y-3">
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-500">Payable Amount:</span>
                <span className="text-lg font-black text-slate-900">₹{fee}</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => handleSimulatePayment(false)}
                  className="flex-1 py-3.5 rounded-2xl bg-cyan-600 hover:bg-cyan-700 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-md shadow-cyan-600/20 transition cursor-pointer disabled:opacity-50"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Processing Payment...</span>
                    </>
                  ) : (
                    <>
                      <Lock className="w-4 h-4" />
                      <span>Pay ₹{fee} Securely</span>
                    </>
                  )}
                </button>

                {/* Developer failure test button */}
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => handleSimulatePayment(true)}
                  title="Simulate bank failure response"
                  className="p-3 rounded-2xl border border-slate-200 hover:bg-rose-50 hover:border-rose-200 text-slate-400 hover:text-rose-600 transition text-[11px] cursor-pointer"
                >
                  Fail Test
                </button>
              </div>

              <p className="text-[10px] text-slate-400 text-center flex items-center justify-center gap-1">
                <Lock className="w-3 h-3 text-slate-400" />
                <span>256-Bit SSL Encrypted • PCI-DSS Compliant (Card details never stored)</span>
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PaymentModal;
