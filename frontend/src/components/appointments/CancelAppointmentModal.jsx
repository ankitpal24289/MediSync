import React, { useState } from 'react';
import { AlertTriangle, X, Loader2, CheckCircle2 } from 'lucide-react';
import api from '../../services/api';

export const CancelAppointmentModal = ({ isOpen, onClose, appointment, onCancelled }) => {
  const [reasonPreset, setReasonPreset] = useState('Personal schedule conflict');
  const [customReason, setCustomReason] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen || !appointment) return null;

  const presets = [
    'Personal schedule conflict',
    'Feeling better / condition improved',
    'Emergency at work or home',
    'Need to visit a different specialist',
    'Booked wrong time slot by mistake',
    'Other reason',
  ];

  const handleConfirmCancel = async () => {
    setLoading(true);
    setError('');

    const finalReason = reasonPreset === 'Other reason' && customReason.trim()
      ? customReason.trim()
      : customReason.trim()
      ? `${reasonPreset}: ${customReason.trim()}`
      : reasonPreset;

    try {
      const res = await api.put(`/appointments/${appointment._id}/cancel`, {
        cancellationReason: finalReason,
      });

      if (onCancelled) {
        onCancelled(res.data.appointment);
      }
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to cancel appointment. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden transform transition-all">
        {/* Modal Header */}
        <div className="p-6 bg-red-50/60 border-b border-red-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-red-100 text-red-600 flex items-center justify-center">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900">Cancel Appointment</h3>
              <p className="text-xs text-slate-500">
                Dr. {appointment.doctor?.user?.name || 'Doctor'} • {appointment.date}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            disabled={loading}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-white/80 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-5">
          {error && (
            <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-xs text-red-700">
              {error}
            </div>
          )}

          <p className="text-sm text-slate-600">
            Are you sure you want to cancel this appointment for{' '}
            <span className="font-semibold text-slate-900">
              {appointment.timeSlot?.startTime} - {appointment.timeSlot?.endTime}
            </span>
            ? If you already completed an online payment, a refund request will be registered.
          </p>

          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
              Reason for Cancellation
            </label>
            <div className="space-y-1.5">
              {presets.map((preset) => (
                <label
                  key={preset}
                  className={`flex items-center gap-2.5 p-2.5 rounded-xl border text-xs cursor-pointer transition ${
                    reasonPreset === preset
                      ? 'border-red-500 bg-red-50/50 text-red-900 font-semibold'
                      : 'border-slate-200 hover:border-slate-300 text-slate-700'
                  }`}
                >
                  <input
                    type="radio"
                    name="cancelReasonPreset"
                    value={preset}
                    checked={reasonPreset === preset}
                    onChange={(e) => setReasonPreset(e.target.value)}
                    className="text-red-600 focus:ring-red-500"
                  />
                  <span>{preset}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-600">
              Additional Details (Optional)
            </label>
            <textarea
              rows={2}
              value={customReason}
              onChange={(e) => setCustomReason(e.target.value)}
              placeholder="Provide any additional context for the clinic..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-red-500/20 focus:border-red-500 outline-none resize-none"
            />
          </div>
        </div>

        {/* Modal Actions */}
        <div className="p-6 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-white transition"
          >
            Keep Appointment
          </button>
          <button
            type="button"
            onClick={handleConfirmCancel}
            disabled={loading}
            className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold transition flex items-center gap-2 shadow-xs disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Cancelling...</span>
              </>
            ) : (
              <span>Confirm Cancellation</span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default CancelAppointmentModal;
