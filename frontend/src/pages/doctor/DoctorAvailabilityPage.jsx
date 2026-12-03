import React, { useState, useEffect } from 'react';
import { 
  Clock, 
  Calendar, 
  Plus, 
  Trash2, 
  CheckCircle2, 
  AlertTriangle, 
  Loader2, 
  Save, 
  Coffee, 
  Sun, 
  Ban, 
  Eye, 
  Sliders 
} from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

export const DoctorAvailabilityPage = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const [weeklySchedule, setWeeklySchedule] = useState([]);
  const [slotDurationMinutes, setSlotDurationMinutes] = useState(30);
  const [blockedDates, setBlockedDates] = useState([]);
  const [newBlockDate, setNewBlockDate] = useState('');
  const [previewDate, setPreviewDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().split('T')[0];
  });
  const [previewSlots, setPreviewSlots] = useState(null);
  const [previewLoading, setPreviewLoading] = useState(false);

  useEffect(() => {
    const fetchAvailability = async () => {
      try {
        setLoading(true);
        const res = await api.get('/availability/me');
        const a = res.data.availability;
        setWeeklySchedule(a.weeklySchedule || []);
        setSlotDurationMinutes(a.slotDurationMinutes || 30);
        setBlockedDates(a.blockedDates || []);
      } catch (err) {
        setErrorMessage(err.message || 'Failed to load availability configuration');
      } finally {
        setLoading(false);
      }
    };

    fetchAvailability();
  }, []);

  // Update working day toggle
  const handleToggleDay = (dayIndex) => {
    setWeeklySchedule((prev) =>
      prev.map((day, idx) =>
        idx === dayIndex
          ? {
              ...day,
              isWorking: !day.isWorking,
              // If enabling, ensure default shift exists
              shifts:
                !day.isWorking && (!day.shifts || day.shifts.length === 0)
                  ? [{ startTime: '09:00', endTime: '17:00' }]
                  : day.shifts,
            }
          : day
      )
    );
  };

  // Update shift hours
  const handleShiftChange = (dayIndex, shiftIndex, field, value) => {
    setWeeklySchedule((prev) =>
      prev.map((day, dIdx) => {
        if (dIdx !== dayIndex) return day;
        const newShifts = [...day.shifts];
        newShifts[shiftIndex] = { ...newShifts[shiftIndex], [field]: value };
        return { ...day, shifts: newShifts };
      })
    );
  };

  // Update break hours
  const handleBreakChange = (dayIndex, breakIndex, field, value) => {
    setWeeklySchedule((prev) =>
      prev.map((day, dIdx) => {
        if (dIdx !== dayIndex) return day;
        const newBreaks = [...day.breaks];
        newBreaks[breakIndex] = { ...newBreaks[breakIndex], [field]: value };
        return { ...day, breaks: newBreaks };
      })
    );
  };

  // Add break to day
  const handleAddBreak = (dayIndex) => {
    setWeeklySchedule((prev) =>
      prev.map((day, dIdx) => {
        if (dIdx !== dayIndex) return day;
        return {
          ...day,
          breaks: [...(day.breaks || []), { startTime: '13:00', endTime: '14:00', label: 'Lunch Break' }],
        };
      })
    );
  };

  // Remove break from day
  const handleRemoveBreak = (dayIndex, breakIndex) => {
    setWeeklySchedule((prev) =>
      prev.map((day, dIdx) => {
        if (dIdx !== dayIndex) return day;
        return {
          ...day,
          breaks: day.breaks.filter((_, bIdx) => bIdx !== breakIndex),
        };
      })
    );
  };

  // Save changes to backend
  const handleSave = async () => {
    setSaving(true);
    setSuccessMessage('');
    setErrorMessage('');
    try {
      await api.put('/availability/me', {
        weeklySchedule,
        slotDurationMinutes,
      });
      setSuccessMessage('Availability schedule saved successfully!');
      setTimeout(() => setSuccessMessage(''), 4000);
      // Refresh preview slots
      fetchPreviewSlots();
    } catch (err) {
      setErrorMessage(err.message || 'Failed to save availability schedule');
    } finally {
      setSaving(false);
    }
  };

  // Block a single date
  const handleBlockDate = async (e) => {
    e.preventDefault();
    if (!newBlockDate) return;
    try {
      const res = await api.post('/availability/block-date', { date: newBlockDate });
      setBlockedDates(res.data.blockedDates || []);
      setNewBlockDate('');
      setSuccessMessage(`Date ${newBlockDate} blocked successfully`);
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      setErrorMessage(err.message || 'Failed to block date');
    }
  };

  // Unblock date
  const handleUnblockDate = async (dateToUnblock) => {
    try {
      const res = await api.delete('/availability/unblock-date', {
        data: { date: dateToUnblock },
      });
      setBlockedDates(res.data.blockedDates || []);
      setSuccessMessage(`Date ${dateToUnblock} unblocked`);
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      setErrorMessage(err.message || 'Failed to unblock date');
    }
  };

  // Live Slot Generation Preview
  const fetchPreviewSlots = async () => {
    if (!user?.profile?._id && !user?._id) return;
    const docId = user?.profile?._id || user?.doctorProfileId;
    if (!docId) return;

    setPreviewLoading(true);
    try {
      const res = await api.get(`/availability/doctor/${docId}/slots?date=${previewDate}`);
      setPreviewSlots(res.data);
    } catch (err) {
      console.error('Error fetching preview slots:', err);
    } finally {
      setPreviewLoading(false);
    }
  };

  useEffect(() => {
    fetchPreviewSlots();
  }, [previewDate, user]);

  if (loading) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center space-y-3">
        <Loader2 className="w-8 h-8 text-teal-600 animate-spin" />
        <p className="text-xs text-slate-500 font-medium">Loading clinical scheduling rules...</p>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-100 text-teal-800 text-xs font-semibold mb-2">
            <Clock className="w-3.5 h-3.5 text-teal-700" />
            <span>Doctor Scheduling Engine</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Working Days, Hours & Breaks
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Define recurring weekly shifts, break periods, slot intervals, and planned leave dates.
          </p>
        </div>

        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-medium text-xs sm:text-sm shadow-sm transition disabled:opacity-50 self-start sm:self-auto"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          <span>{saving ? 'Saving...' : 'Save Availability'}</span>
        </button>
      </div>

      {/* Alerts */}
      {successMessage && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center gap-3 text-emerald-800 text-sm">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}

      {errorMessage && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 flex items-center gap-3 text-rose-800 text-sm">
          <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* General Settings: Slot Duration */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Sliders className="w-4 h-4 text-teal-600" />
            <span>Appointment Slot Duration</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Determines the time interval allotted for each consecutive patient consultation.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {[15, 20, 30, 45, 60].map((dur) => (
            <button
              key={dur}
              type="button"
              onClick={() => setSlotDurationMinutes(dur)}
              className={`py-1.5 px-3 rounded-xl text-xs font-semibold border transition ${
                slotDurationMinutes === dur
                  ? 'bg-teal-600 border-teal-600 text-white shadow-xs'
                  : 'bg-white border-slate-200 text-slate-700 hover:border-teal-400'
              }`}
            >
              {dur}m
            </button>
          ))}
        </div>
      </div>

      {/* Weekly Schedule Days */}
      <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 space-y-6 shadow-xs">
        <h2 className="text-base font-bold text-slate-900 pb-2 border-b border-slate-100 flex items-center gap-2">
          <Calendar className="w-5 h-5 text-teal-600" />
          <span>Weekly Recurring Schedule</span>
        </h2>

        <div className="space-y-4">
          {weeklySchedule.map((dayConfig, dayIdx) => (
            <div
              key={dayConfig.day}
              className={`p-4 sm:p-5 rounded-2xl border transition ${
                dayConfig.isWorking
                  ? 'bg-white border-slate-200 shadow-2xs'
                  : 'bg-slate-50/70 border-slate-200/50 opacity-60'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                {/* Day Name and Toggle */}
                <div className="flex items-center gap-3 min-w-[140px]">
                  <input
                    type="checkbox"
                    id={`toggle-${dayConfig.day}`}
                    checked={dayConfig.isWorking}
                    onChange={() => handleToggleDay(dayIdx)}
                    className="w-4 h-4 text-teal-600 rounded-sm focus:ring-teal-500 cursor-pointer"
                  />
                  <label
                    htmlFor={`toggle-${dayConfig.day}`}
                    className="font-bold text-sm text-slate-900 cursor-pointer select-none"
                  >
                    {dayConfig.day}
                  </label>
                  <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                    dayConfig.isWorking ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'
                  }`}>
                    {dayConfig.isWorking ? 'Active' : 'Off'}
                  </span>
                </div>

                {/* Shift Hours */}
                {dayConfig.isWorking && (
                  <div className="flex-1 flex flex-col md:flex-row md:items-center gap-4">
                    {/* Shift */}
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-slate-500">Hours:</span>
                      <input
                        type="time"
                        value={dayConfig.shifts[0]?.startTime || '09:00'}
                        onChange={(e) => handleShiftChange(dayIdx, 0, 'startTime', e.target.value)}
                        className="px-2 py-1 text-xs rounded-lg border border-slate-200 font-mono"
                      />
                      <span className="text-slate-400 text-xs">to</span>
                      <input
                        type="time"
                        value={dayConfig.shifts[0]?.endTime || '17:00'}
                        onChange={(e) => handleShiftChange(dayIdx, 0, 'endTime', e.target.value)}
                        className="px-2 py-1 text-xs rounded-lg border border-slate-200 font-mono"
                      />
                    </div>

                    {/* Break */}
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-semibold text-slate-500 flex items-center gap-1">
                        <Coffee className="w-3.5 h-3.5 text-amber-500" />
                        <span>Break:</span>
                      </span>

                      {dayConfig.breaks?.length > 0 ? (
                        dayConfig.breaks.map((brk, bIdx) => (
                          <div key={bIdx} className="inline-flex items-center gap-1 bg-amber-50 px-2 py-1 rounded-lg border border-amber-200">
                            <input
                              type="time"
                              value={brk.startTime}
                              onChange={(e) => handleBreakChange(dayIdx, bIdx, 'startTime', e.target.value)}
                              className="bg-transparent text-xs font-mono text-amber-900 focus:outline-none"
                            />
                            <span className="text-amber-500 text-xs">-</span>
                            <input
                              type="time"
                              value={brk.endTime}
                              onChange={(e) => handleBreakChange(dayIdx, bIdx, 'endTime', e.target.value)}
                              className="bg-transparent text-xs font-mono text-amber-900 focus:outline-none"
                            />
                            <button
                              type="button"
                              onClick={() => handleRemoveBreak(dayIdx, bIdx)}
                              className="text-amber-600 hover:text-amber-800 ml-1"
                              title="Remove break"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        ))
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleAddBreak(dayIdx)}
                          className="text-xs text-teal-600 hover:text-teal-700 font-medium inline-flex items-center gap-1"
                        >
                          <Plus className="w-3 h-3" /> Add Lunch/Break
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Blocked Dates / Leave Management */}
      <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 space-y-6 shadow-xs">
        <div>
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Ban className="w-4 h-4 text-rose-500" />
            <span>Block Specific Dates (Holidays / Leave)</span>
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Prevent patients from booking on specific vacation or emergency off-days.
          </p>
        </div>

        <form onSubmit={handleBlockDate} className="flex flex-wrap items-center gap-3">
          <input
            type="date"
            required
            value={newBlockDate}
            min={new Date().toISOString().split('T')[0]}
            onChange={(e) => setNewBlockDate(e.target.value)}
            className="px-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-rose-500/20"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs transition flex items-center gap-1.5 shadow-xs"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Block Date</span>
          </button>
        </form>

        {blockedDates.length > 0 ? (
          <div className="flex flex-wrap items-center gap-2 pt-2">
            {blockedDates.map((dateStr) => (
              <span
                key={dateStr}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-mono font-medium"
              >
                <span>{dateStr}</span>
                <button
                  type="button"
                  onClick={() => handleUnblockDate(dateStr)}
                  className="hover:text-rose-950"
                  title="Unblock this date"
                >
                  <Trash2 className="w-3 h-3 text-rose-500" />
                </button>
              </span>
            ))}
          </div>
        ) : (
          <p className="text-xs text-slate-400 italic">No blocked dates scheduled.</p>
        )}
      </div>

      {/* Live Slot Generation Preview */}
      <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 space-y-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div>
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Eye className="w-4 h-4 text-cyan-600" />
              <span>Live Patient Slot Preview</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Inspect exactly how your configured rules render bookable slots for patients.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-500">Preview Date:</span>
            <input
              type="date"
              value={previewDate}
              onChange={(e) => setPreviewDate(e.target.value)}
              className="px-2.5 py-1 text-xs rounded-xl border border-slate-200 font-mono"
            />
          </div>
        </div>

        {previewLoading ? (
          <div className="py-8 flex flex-col items-center justify-center space-y-2">
            <Loader2 className="w-6 h-6 text-teal-600 animate-spin" />
            <p className="text-xs text-slate-400">Computing preview slots...</p>
          </div>
        ) : previewSlots?.isBlocked ? (
          <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs text-center font-medium">
            This date is currently blocked. No slots available.
          </div>
        ) : !previewSlots?.isWorking ? (
          <div className="p-4 rounded-xl bg-slate-100 text-slate-600 text-xs text-center font-medium">
            Doctor does not practice on this day.
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span className="font-semibold text-slate-700">
                {previewSlots.day}, {previewDate}
              </span>
              <span className="font-semibold text-teal-700">
                {previewSlots.availableSlotsCount} of {previewSlots.totalSlots} Slots Available ({previewSlots.slotDuration}m interval)
              </span>
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2">
              {previewSlots.slots?.map((slot) => (
                <div
                  key={slot.startTime}
                  className={`py-2 px-1 text-center rounded-xl text-xs font-semibold border ${
                    slot.isAvailable
                      ? 'bg-teal-50 border-teal-200 text-teal-800'
                      : 'bg-slate-100 border-slate-200 text-slate-400 line-through'
                  }`}
                  title={slot.reason}
                >
                  {slot.time}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DoctorAvailabilityPage;
