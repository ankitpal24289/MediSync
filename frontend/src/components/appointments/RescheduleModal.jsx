import React, { useState } from 'react';
import { Calendar, Clock, X, Loader2, ArrowRight, CheckCircle2, AlertCircle } from 'lucide-react';
import SlotPicker from '../booking/SlotPicker';
import api from '../../services/api';

export const RescheduleModal = ({ isOpen, onClose, appointment, onRescheduled }) => {
  const [selectedSlotData, setSelectedSlotData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen || !appointment) return null;

  const handleSlotSelect = (slotInfo) => {
    setSelectedSlotData(slotInfo);
    setError('');
  };

  const handleConfirmReschedule = async () => {
    if (!selectedSlotData) {
      setError('Please select an available slot from the calendar first.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await api.put(`/appointments/${appointment._id}/reschedule`, {
        newDate: selectedSlotData.date,
        newTimeSlot: {
          startTime: selectedSlotData.timeSlot.startTime,
          endTime: selectedSlotData.timeSlot.endTime,
          durationMinutes: selectedSlotData.timeSlot.durationMinutes,
        },
      });

      if (onRescheduled) {
        onRescheduled(res.data.appointment);
      }
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to reschedule appointment. Slot may have been taken.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl max-w-3xl w-full shadow-2xl border border-slate-200 overflow-hidden my-8">
        {/* Header */}
        <div className="p-6 bg-cyan-50/70 border-b border-cyan-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-cyan-100 text-cyan-700 flex items-center justify-center font-bold">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900">Reschedule Appointment</h3>
              <p className="text-xs text-slate-500">
                Dr. {appointment.doctor?.user?.name} • {appointment.consultationType === 'online' ? 'Telehealth Consultation' : 'In-Clinic Outpatient'}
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

        {/* Current vs New comparison banner */}
        <div className="px-6 py-4 bg-slate-50 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div>
            <span className="text-slate-500 uppercase font-semibold tracking-wider block text-[10px]">
              Current Booking
            </span>
            <div className="font-bold text-slate-800 flex items-center gap-1.5 mt-0.5">
              <span>{appointment.date}</span>
              <span>•</span>
              <span>{appointment.timeSlot?.startTime} - {appointment.timeSlot?.endTime}</span>
            </div>
          </div>

          <div className="hidden sm:block text-slate-400">
            <ArrowRight className="w-4 h-4" />
          </div>

          <div>
            <span className="text-cyan-700 uppercase font-semibold tracking-wider block text-[10px]">
              New Selection
            </span>
            <div className="font-bold text-cyan-800 mt-0.5">
              {selectedSlotData ? (
                <span className="text-emerald-700 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 inline" />
                  {selectedSlotData.date} @ {selectedSlotData.timeSlot.startTime}
                </span>
              ) : (
                <span className="text-slate-400 italic">Select a new slot below...</span>
              )}
            </div>
          </div>
        </div>

        {/* Slot Picker Body */}
        <div className="p-6 max-h-[60vh] overflow-y-auto space-y-4">
          {error && (
            <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <SlotPicker
            doctor={appointment.doctor}
            initialConsultationType={appointment.consultationType}
            onSelectSlot={handleSlotSelect}
          />
        </div>

        {/* Modal Actions */}
        <div className="p-6 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
          <p className="text-xs text-slate-500">
            Rescheduling keeps your booking fee and updates your calendar schedule.
          </p>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-white transition"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleConfirmReschedule}
              disabled={loading || !selectedSlotData}
              className="px-5 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white text-xs font-semibold transition flex items-center gap-2 shadow-xs disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Rescheduling...</span>
                </>
              ) : (
                <span>Confirm Reschedule</span>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RescheduleModal;
