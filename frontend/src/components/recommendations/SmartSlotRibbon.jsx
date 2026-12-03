import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  Clock,
  Calendar,
  CheckCircle2,
  Loader2,
  ChevronRight,
  Sun,
  Sunset,
  Moon,
} from 'lucide-react';
import api from '../../services/api';

export const SmartSlotRibbon = ({
  doctorId,
  doctorName,
  consultationType = 'online',
  onSelectSlot,
}) => {
  const [preferredTime, setPreferredTime] = useState('any');
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchSmartSlots = async (timePreference) => {
    if (!doctorId) return;
    setLoading(true);
    try {
      const res = await api.get(
        `/recommendations/smart-slots?doctorId=${doctorId}&consultationType=${consultationType}&preferredTime=${timePreference}`
      );
      setRecommendations(res.data.recommendations || []);
    } catch (err) {
      console.error('Error fetching smart slots:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSmartSlots(preferredTime);
  }, [doctorId, consultationType, preferredTime]);

  const handleTimeChange = (time) => {
    setPreferredTime(time);
    fetchSmartSlots(time);
  };

  if (!doctorId || recommendations.length === 0) return null;

  return (
    <div className="p-4 sm:p-5 rounded-3xl bg-gradient-to-r from-cyan-50 via-teal-50 to-slate-50 border border-cyan-200/80 space-y-3">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-xl bg-cyan-600 text-white flex items-center justify-center">
            <Sparkles className="w-3.5 h-3.5" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-slate-900">
              Smart Recommended Slots
            </h4>
            <p className="text-[10px] text-slate-500">
              Optimized for availability and consultation pace
            </p>
          </div>
        </div>

        {/* Time of Day Preference Filter */}
        <div className="flex items-center gap-1 bg-white p-1 rounded-xl border border-slate-200/80 self-start sm:self-auto text-[10px] font-semibold">
          {[
            { id: 'any', label: 'Any' },
            { id: 'morning', label: 'Morning' },
            { id: 'afternoon', label: 'Afternoon' },
            { id: 'evening', label: 'Evening' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => handleTimeChange(t.id)}
              className={`px-2.5 py-1 rounded-lg transition cursor-pointer ${
                preferredTime === t.id
                  ? 'bg-cyan-600 text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Recommended Slot Chips */}
      {loading ? (
        <div className="py-4 flex items-center justify-center gap-2 text-xs text-slate-500">
          <Loader2 className="w-4 h-4 animate-spin text-cyan-600" />
          <span>Evaluating optimal schedule slots...</span>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {recommendations.map((rec, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => onSelectSlot(rec)}
              className="p-3 rounded-2xl bg-white border border-cyan-100 hover:border-cyan-500 hover:shadow-md transition text-left space-y-1.5 group cursor-pointer"
            >
              <div className="flex items-center justify-between">
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                    rec.matchType === 'best_match'
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-cyan-100 text-cyan-800'
                  }`}
                >
                  {rec.label}
                </span>
                <span className="text-[10px] font-mono text-slate-400 capitalize">
                  {rec.period}
                </span>
              </div>

              <div>
                <div className="text-sm font-extrabold text-slate-900 flex items-center gap-1 group-hover:text-cyan-700 transition">
                  <Clock className="w-3.5 h-3.5 text-cyan-600" />
                  <span>{rec.time12}</span>
                </div>
                <div className="text-[11px] font-medium text-slate-500 flex items-center gap-1">
                  <Calendar className="w-3 h-3 text-slate-400" />
                  <span>
                    {rec.day}, {rec.date}
                  </span>
                </div>
              </div>

              <div className="pt-1 border-t border-slate-100 flex items-center justify-between text-[10px] text-cyan-700 font-semibold">
                <span>Select this slot</span>
                <ChevronRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default SmartSlotRibbon;
