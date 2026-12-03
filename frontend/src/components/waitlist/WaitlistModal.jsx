import React, { useState } from 'react';
import {
  Sparkles,
  X,
  Clock,
  Calendar,
  CheckCircle2,
  AlertCircle,
  Loader2,
  UserCheck,
} from 'lucide-react';
import api from '../../services/api';

export const WaitlistModal = ({
  isOpen,
  onClose,
  doctor,
  date,
  consultationType = 'online',
  onSuccess,
}) => {
  const [preferredTime, setPreferredTime] = useState('any');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [joinedData, setJoinedData] = useState(null);

  if (!isOpen || !doctor) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await api.post('/waitlist/join', {
        doctorId: doctor._id,
        date,
        preferredTime,
        consultationType,
        notes,
      });

      setJoinedData(res.data.waitlist);
      if (onSuccess) onSuccess(res.data.waitlist);
    } catch (err) {
      setError(err.message || 'Unable to join waitlist. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-100 p-6 sm:p-8 space-y-6">
        <button
          type="button"
          onClick={onClose}
          disabled={loading}
          className="absolute top-5 right-5 p-2 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {joinedData ? (
          <div className="py-6 text-center space-y-4 animate-in zoom-in-95 duration-200">
            <div className="w-16 h-16 rounded-3xl bg-purple-100 text-purple-700 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <div>
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-purple-100 text-purple-800 text-xs font-bold mb-2">
                Queue Position #{joinedData.queuePosition}
              </span>
              <h3 className="text-xl font-bold text-slate-900">
                You're on the Standby Waitlist!
              </h3>
              <p className="text-xs text-slate-500 mt-2 max-w-xs mx-auto">
                If an appointment opens up with Dr. {doctor.user?.name} on {date}, you will receive an instant notification in your bell menu.
              </p>
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={onClose}
                className="w-full py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold shadow-xs transition"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-50 text-purple-700 text-xs font-semibold mb-2">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Standby Priority Queue</span>
              </div>
              <h2 className="text-lg font-bold text-slate-900">Join Doctor Waitlist</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Slots for Dr. {doctor.user?.name} on {date} are currently full. Get notified first when a slot frees up.
              </p>
            </div>

            {error && (
              <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Preferred Time Selector */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700 block">
                Preferred Time of Day
              </label>
              <div className="grid grid-cols-2 gap-2 text-xs">
                {[
                  { id: 'any', label: 'Any Slot (Fastest)' },
                  { id: 'morning', label: 'Morning (09:00 - 13:00)' },
                  { id: 'afternoon', label: 'Afternoon (13:00 - 17:00)' },
                  { id: 'evening', label: 'Evening (17:00 - 21:00)' },
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setPreferredTime(t.id)}
                    className={`p-2.5 rounded-xl text-left border text-xs font-semibold transition cursor-pointer ${
                      preferredTime === t.id
                        ? 'border-purple-600 bg-purple-50 text-purple-900 shadow-2xs'
                        : 'border-slate-200 text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Patient Notes */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 block">
                Urgency or Symptoms Note (Optional)
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g., Follow-up consultation or high blood pressure check"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 text-xs text-slate-800"
              />
            </div>

            {/* Footer Actions */}
            <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={onClose}
                disabled={loading}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold shadow-md shadow-purple-600/20 flex items-center gap-1.5 transition disabled:opacity-50 cursor-pointer"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Joining...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Join Waitlist</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default WaitlistModal;
