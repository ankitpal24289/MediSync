import React, { useState, useEffect } from 'react';
import { 
  Calendar, 
  Clock, 
  Video, 
  Building2, 
  Sun, 
  Sunset, 
  Moon, 
  AlertCircle, 
  CheckCircle2, 
  Loader2, 
  ChevronLeft, 
  ChevronRight,
  ShieldCheck,
  Sparkles
} from 'lucide-react';
import api from '../../services/api';
import WaitlistModal from '../waitlist/WaitlistModal';
import SmartSlotRibbon from '../recommendations/SmartSlotRibbon';

export const SlotPicker = ({ doctor, onSelectSlot, initialConsultationType = 'online' }) => {
  const [selectedDate, setSelectedDate] = useState(() => {
    // Default to tomorrow or today
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  });
  const [consultationType, setConsultationType] = useState(initialConsultationType);
  const [slotsData, setSlotsData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [showWaitlistModal, setShowWaitlistModal] = useState(false);

  const handleSelectSmartSlot = (rec) => {
    setSelectedDate(rec.date);
    const slotObj = {
      startTime: rec.startTime,
      endTime: rec.endTime,
      durationMinutes: rec.durationMinutes,
      time: rec.time12,
      isAvailable: true,
    };
    setSelectedSlot(slotObj);
    if (onSelectSlot) {
      onSelectSlot({
        date: rec.date,
        timeSlot: {
          startTime: rec.startTime,
          endTime: rec.endTime,
          durationMinutes: rec.durationMinutes,
        },
        consultationType,
        consultationFee: rec.consultationFee,
      });
    }
  };

  // Generate next 14 selectable calendar dates
  const nextDays = Array.from({ length: 14 }).map((_, idx) => {
    const d = new Date();
    d.setDate(d.getDate() + idx);
    const dateStr = d.toISOString().split('T')[0];
    const dayName = d.toLocaleDateString('en-US', { weekday: 'short' });
    const dayNum = d.getDate();
    const month = d.toLocaleDateString('en-US', { month: 'short' });
    const isToday = idx === 0;

    return {
      dateStr,
      dayName,
      dayNum,
      month,
      isToday,
    };
  });

  // Fetch slots whenever doctor, date, or consultationType changes
  useEffect(() => {
    if (!doctor?._id || !selectedDate) return;

    const fetchSlots = async () => {
      setLoading(true);
      setError('');
      setSelectedSlot(null);
      try {
        const res = await api.get(
          `/availability/doctor/${doctor._id}/slots?date=${selectedDate}&type=${consultationType}`
        );
        setSlotsData(res.data);
      } catch (err) {
        setError(err.message || 'Could not calculate available slots.');
      } finally {
        setLoading(false);
      }
    };

    fetchSlots();
  }, [doctor?._id, selectedDate, consultationType]);

  const handleSlotClick = (slot) => {
    if (!slot.isAvailable) return;
    setSelectedSlot(slot);
    if (onSelectSlot) {
      onSelectSlot({
        date: selectedDate,
        day: slotsData?.day,
        timeSlot: slot,
        consultationType,
        fee:
          consultationType === 'online'
            ? doctor.consultationFeeOnline
            : doctor.consultationFeeOffline,
      });
    }
  };

  // Group slots by period
  const morningSlots = slotsData?.slots?.filter((s) => s.period === 'morning') || [];
  const afternoonSlots = slotsData?.slots?.filter((s) => s.period === 'afternoon') || [];
  const eveningSlots = slotsData?.slots?.filter((s) => s.period === 'evening') || [];

  return (
    <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 space-y-6 shadow-xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
        <div>
          <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Clock className="w-5 h-5 text-cyan-600" />
            <span>Select Appointment Slot</span>
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Real-time conflict-free slots calculated by MediSync Scheduling Engine.
          </p>
        </div>

        {/* Consultation Mode Picker */}
        <div className="inline-flex p-1 rounded-xl bg-slate-100 border border-slate-200 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setConsultationType('online')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
              consultationType === 'online'
                ? 'bg-white text-teal-700 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Video className="w-3.5 h-3.5 text-teal-600" />
            <span>Online (₹{doctor.consultationFeeOnline})</span>
          </button>
          <button
            type="button"
            onClick={() => setConsultationType('offline')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
              consultationType === 'offline'
                ? 'bg-white text-cyan-700 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Building2 className="w-3.5 h-3.5 text-cyan-600" />
            <span>Clinic (₹{doctor.consultationFeeOffline})</span>
          </button>
        </div>
      </div>

      {/* Smart Slot Recommendation Ribbon */}
      <SmartSlotRibbon
        doctorId={doctor?._id}
        doctorName={doctor?.user?.name}
        consultationType={consultationType}
        onSelectSlot={handleSelectSmartSlot}
      />

      {/* Date Carousel (Horizontal Scroll) */}
      <div className="space-y-2">
        <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">
          Choose Date (Next 14 Days)
        </label>
        <div className="flex items-center gap-2.5 overflow-x-auto pb-2 scrollbar-none">
          {nextDays.map((day) => {
            const isSelected = selectedDate === day.dateStr;
            return (
              <button
                key={day.dateStr}
                type="button"
                onClick={() => setSelectedDate(day.dateStr)}
                className={`py-2.5 px-3.5 rounded-2xl border text-center transition shrink-0 min-w-[70px] ${
                  isSelected
                    ? 'bg-cyan-600 border-cyan-600 text-white shadow-md shadow-cyan-600/20'
                    : 'bg-white border-slate-200 text-slate-700 hover:border-cyan-400 hover:bg-slate-50'
                }`}
              >
                <span className={`text-[11px] font-semibold block uppercase tracking-wider ${
                  isSelected ? 'text-cyan-100' : 'text-slate-400'
                }`}>
                  {day.isToday ? 'Today' : day.dayName}
                </span>
                <span className="text-base font-extrabold block -my-0.5">
                  {day.dayNum}
                </span>
                <span className={`text-[10px] block font-medium ${
                  isSelected ? 'text-cyan-100' : 'text-slate-400'
                }`}>
                  {day.month}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Slots Section */}
      <div className="space-y-4">
        {loading ? (
          <div className="py-12 flex flex-col items-center justify-center space-y-2">
            <Loader2 className="w-7 h-7 text-cyan-600 animate-spin" />
            <p className="text-xs text-slate-400">Computing available slots for {selectedDate}...</p>
          </div>
        ) : error ? (
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        ) : slotsData?.isBlocked ? (
          <div className="p-6 rounded-2xl bg-amber-50 border border-amber-200 text-center space-y-2">
            <AlertCircle className="w-6 h-6 text-amber-600 mx-auto" />
            <p className="text-sm font-bold text-amber-900">Doctor Unavailable on this Date</p>
            <p className="text-xs text-amber-700">{slotsData.message}</p>
          </div>
        ) : !slotsData?.isWorking ? (
          <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 text-center space-y-2">
            <Calendar className="w-6 h-6 text-slate-400 mx-auto" />
            <p className="text-sm font-bold text-slate-800">No Clinic Hours Scheduled</p>
            <p className="text-xs text-slate-500">{slotsData?.message || 'Please select another day.'}</p>
          </div>
        ) : slotsData?.slots?.length === 0 || slotsData?.availableSlotsCount === 0 ? (
          <div className="p-6 rounded-2xl bg-purple-50/70 border border-purple-200 text-center space-y-3">
            <Sparkles className="w-8 h-8 text-purple-600 mx-auto" />
            <div>
              <p className="text-sm font-bold text-purple-950">All Slots Occupied for this Date</p>
              <p className="text-xs text-purple-700">Get notified immediately if another patient reschedules or cancels.</p>
            </div>
            <button
              type="button"
              onClick={() => setShowWaitlistModal(true)}
              className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold shadow-xs inline-flex items-center gap-1.5 transition cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Join Standby Waitlist</span>
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span className="font-semibold text-slate-700">
                {slotsData.day}, {selectedDate}
              </span>
              <span>
                <strong className="text-teal-700">{slotsData.availableSlotsCount}</strong> available of {slotsData.totalSlots} slots ({slotsData.slotDuration} min/slot)
              </span>
            </div>

            {/* Morning Section */}
            {morningSlots.length > 0 && (
              <div className="space-y-2.5">
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-600">
                  <Sun className="w-3.5 h-3.5 text-amber-500" />
                  <span>Morning Slots</span>
                </div>
                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2">
                  {morningSlots.map((slot) => {
                    const isSelected = selectedSlot?.startTime === slot.startTime;
                    return (
                      <button
                        key={slot.startTime}
                        type="button"
                        disabled={!slot.isAvailable}
                        onClick={() => handleSlotClick(slot)}
                        className={`py-2 px-2 rounded-xl text-xs font-semibold border transition text-center ${
                          isSelected
                            ? 'bg-cyan-600 border-cyan-600 text-white shadow-sm ring-2 ring-cyan-500/30'
                            : slot.isAvailable
                            ? 'bg-white border-slate-200 text-slate-800 hover:border-cyan-500 hover:bg-cyan-50/50'
                            : 'bg-slate-100/70 border-slate-200/50 text-slate-400 cursor-not-allowed line-through'
                        }`}
                        title={slot.reason}
                      >
                        {slot.time}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Afternoon Section */}
            {afternoonSlots.length > 0 && (
              <div className="space-y-2.5">
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-600">
                  <Sunset className="w-3.5 h-3.5 text-orange-500" />
                  <span>Afternoon Slots</span>
                </div>
                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2">
                  {afternoonSlots.map((slot) => {
                    const isSelected = selectedSlot?.startTime === slot.startTime;
                    return (
                      <button
                        key={slot.startTime}
                        type="button"
                        disabled={!slot.isAvailable}
                        onClick={() => handleSlotClick(slot)}
                        className={`py-2 px-2 rounded-xl text-xs font-semibold border transition text-center ${
                          isSelected
                            ? 'bg-cyan-600 border-cyan-600 text-white shadow-sm ring-2 ring-cyan-500/30'
                            : slot.isAvailable
                            ? 'bg-white border-slate-200 text-slate-800 hover:border-cyan-500 hover:bg-cyan-50/50'
                            : 'bg-slate-100/70 border-slate-200/50 text-slate-400 cursor-not-allowed line-through'
                        }`}
                        title={slot.reason}
                      >
                        {slot.time}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Evening Section */}
            {eveningSlots.length > 0 && (
              <div className="space-y-2.5">
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-600">
                  <Moon className="w-3.5 h-3.5 text-indigo-500" />
                  <span>Evening Slots</span>
                </div>
                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2">
                  {eveningSlots.map((slot) => {
                    const isSelected = selectedSlot?.startTime === slot.startTime;
                    return (
                      <button
                        key={slot.startTime}
                        type="button"
                        disabled={!slot.isAvailable}
                        onClick={() => handleSlotClick(slot)}
                        className={`py-2 px-2 rounded-xl text-xs font-semibold border transition text-center ${
                          isSelected
                            ? 'bg-cyan-600 border-cyan-600 text-white shadow-sm ring-2 ring-cyan-500/30'
                            : slot.isAvailable
                            ? 'bg-white border-slate-200 text-slate-800 hover:border-cyan-500 hover:bg-cyan-50/50'
                            : 'bg-slate-100/70 border-slate-200/50 text-slate-400 cursor-not-allowed line-through'
                        }`}
                        title={slot.reason}
                      >
                        {slot.time}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Selected Slot Summary Bar */}
      {selectedSlot && (
        <div className="p-4 rounded-2xl bg-cyan-50 border border-cyan-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs sm:text-sm animate-in fade-in duration-150">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-5 h-5 text-cyan-600 shrink-0" />
            <div>
              <span className="font-bold text-slate-900">
                Selected: {slotsData?.day}, {selectedDate} @ {selectedSlot.time}
              </span>
              <span className="text-xs text-slate-600 block">
                Mode: {consultationType === 'online' ? 'Online Telehealth Video' : 'In-Person Clinic Token'} • Fee: ₹{consultationType === 'online' ? doctor.consultationFeeOnline : doctor.consultationFeeOffline}
              </span>
            </div>
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-cyan-600 text-white font-semibold text-xs self-start sm:self-auto shadow-xs">
            <ShieldCheck className="w-4 h-4" />
            <span>Ready for Booking</span>
          </div>
        </div>
      )}

      {showWaitlistModal && (
        <WaitlistModal
          isOpen={showWaitlistModal}
          onClose={() => setShowWaitlistModal(false)}
          doctor={doctor}
          date={selectedDate}
          consultationType={consultationType}
        />
      )}
    </div>
  );
};

export default SlotPicker;
