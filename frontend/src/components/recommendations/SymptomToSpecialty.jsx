import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  Search,
  AlertTriangle,
  ArrowRight,
  Star,
  CheckCircle2,
  Calendar,
  Loader2,
  HelpCircle,
  Video,
  Building2,
  Info,
  Stethoscope,
} from 'lucide-react';
import api from '../../services/api';

const QUICK_SYMPTOMS = [
  { label: 'Frequent Headaches & Migraine', text: 'I have severe migraine and frequent headaches with dizziness' },
  { label: 'Chest Tightness & Palpitation', text: 'Experiencing chest tightness, heart palpitations and high blood pressure' },
  { label: 'Knee & Joint Stiffness', text: 'Severe knee pain, swollen joints and difficulty walking' },
  { label: 'Skin Rashes & Acne', text: 'Itchy skin rash, red pimples and facial acne' },
  { label: 'High Fever & Persistent Cough', text: 'High viral fever, throat pain, fatigue and persistent dry cough' },
  { label: 'Ear Infection & Sinus Pressure', text: 'Sharp ear pain, sinus pressure and blocked nasal passage' },
  { label: 'Anxiety & Sleep Disruption', text: 'Excessive anxiety, panic symptoms and chronic insomnia' },
];

export const SymptomToSpecialty = ({ onSelectSpecialty }) => {
  const [symptomText, setSymptomText] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const handleAnalyze = async (textToAnalyze) => {
    const query = textToAnalyze || symptomText;
    if (!query || !query.trim()) {
      setError('Please enter a brief description of what you are experiencing.');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const res = await api.post('/recommendations/specialties', {
        symptoms: query.trim(),
      });
      setResult(res.data);
    } catch (err) {
      setError(err.message || 'Unable to analyze symptoms. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleChipClick = (chip) => {
    setSymptomText(chip.text);
    handleAnalyze(chip.text);
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 space-y-6 shadow-xs">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-50 text-cyan-700 text-xs font-semibold mb-2">
            <Sparkles className="w-3.5 h-3.5 text-cyan-600" />
            <span>Rule-Based Medical Specialty Matcher</span>
          </div>
          <h2 className="text-xl font-bold text-slate-900">
            Smart Symptom-to-Doctor Recommendation
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Describe what symptoms or concerns you have in everyday words to discover the most appropriate clinical specialty.
          </p>
        </div>
      </div>

      {/* Prominent Medical Disclaimer */}
      <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200/80 flex items-start gap-3 text-xs text-amber-900">
        <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
        <div className="space-y-0.5">
          <span className="font-bold block">Non-Diagnostic Healthcare Navigation Disclaimer</span>
          <p className="text-amber-800 text-[11px] leading-relaxed">
            MediSync recommendations provide navigational guidance to help connect you with relevant medical practitioners. This tool does not provide clinical diagnoses, pathology interpretations, or emergency triage. If you are experiencing acute chest pain, severe shortness of breath, or trauma, contact emergency medical services immediately.
          </p>
        </div>
      </div>

      {/* Search Input Box */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleAnalyze();
        }}
        className="space-y-3"
      >
        <div className="relative">
          <textarea
            value={symptomText}
            onChange={(e) => {
              setSymptomText(e.target.value);
              if (error) setError('');
            }}
            rows={2}
            placeholder="e.g. 'I have frequent headaches and occasional dizziness when standing up...'"
            className="w-full px-4 py-3 rounded-2xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 transition resize-none"
          />
        </div>

        {error && (
          <p className="text-xs font-medium text-rose-600 flex items-center gap-1">
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>{error}</span>
          </p>
        )}

        {/* Quick Symptom Chips */}
        <div className="space-y-1.5">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
            Common Inquiries
          </span>
          <div className="flex flex-wrap gap-2">
            {QUICK_SYMPTOMS.map((chip, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleChipClick(chip)}
                className="px-3 py-1.5 rounded-xl border border-slate-200 hover:border-cyan-400 hover:bg-cyan-50/50 bg-slate-50 text-[11px] font-medium text-slate-700 transition cursor-pointer"
              >
                {chip.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex justify-end pt-1">
          <button
            type="submit"
            disabled={loading || !symptomText.trim()}
            className="px-6 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white text-xs font-semibold shadow-md shadow-cyan-600/20 flex items-center gap-2 transition disabled:opacity-50 cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Analyzing Symptoms...</span>
              </>
            ) : (
              <>
                <Search className="w-4 h-4" />
                <span>Find Recommended Specialists</span>
              </>
            )}
          </button>
        </div>
      </form>

      {/* Analysis Results Panel */}
      {result && (
        <div className="space-y-6 pt-4 border-t border-slate-100 animate-in fade-in duration-200">
          <div>
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <span>Matching Medical Specializations</span>
              <span className="px-2 py-0.5 rounded-full bg-cyan-100 text-cyan-800 text-[11px] font-bold">
                {result.matches?.length || 0} Found
              </span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Based on keyword analysis of: <span className="font-semibold text-slate-700">"{result.query}"</span>
            </p>
          </div>

          {/* Specialty Matches Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {result.matches?.map((match, idx) => (
              <div
                key={idx}
                className="p-5 rounded-2xl border border-slate-200 bg-slate-50/50 hover:bg-white hover:border-cyan-400 transition space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-cyan-100 text-cyan-700 flex items-center justify-center font-bold text-xs">
                      <Stethoscope className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-slate-900">{match.displayName}</h4>
                      <span className="text-[11px] text-teal-700 font-medium">
                        {match.specialty} Department
                      </span>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-bold">
                    {match.confidence}% Match
                  </span>
                </div>

                <p className="text-xs text-slate-600 leading-relaxed">
                  {match.explanation}
                </p>

                {match.matchedKeywords?.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    <span className="text-[10px] uppercase font-bold text-slate-400">Trigger Keywords:</span>
                    {match.matchedKeywords.map((kw, i) => (
                      <span
                        key={i}
                        className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-600 text-[10px] font-mono"
                      >
                        #{kw}
                      </span>
                    ))}
                  </div>
                )}

                {onSelectSpecialty && (
                  <button
                    type="button"
                    onClick={() => onSelectSpecialty(match.specialty)}
                    className="w-full mt-2 py-2 px-3 rounded-xl bg-cyan-50 hover:bg-cyan-100 text-cyan-800 text-xs font-semibold flex items-center justify-center gap-1 transition"
                  >
                    <span>View All {match.displayName} Doctors</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ))}
          </div>

          {/* Recommended Doctors Cards */}
          {result.recommendedDoctors?.length > 0 && (
            <div className="space-y-4 pt-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Top Rated Doctors in Recommended Specialties
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {result.recommendedDoctors.map((doc) => (
                  <div
                    key={doc._id}
                    className="p-4 rounded-2xl bg-white border border-slate-200/90 shadow-2xs hover:border-cyan-400 transition space-y-3 flex flex-col justify-between"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-cyan-50 text-cyan-700 flex items-center justify-center font-bold text-xs shrink-0">
                          {doc.user?.name?.charAt(0) || 'Dr'}
                        </div>
                        <div className="min-w-0">
                          <h5 className="text-xs font-bold text-slate-900 truncate">
                            Dr. {doc.user?.name}
                          </h5>
                          <p className="text-[11px] text-teal-700 truncate font-medium">
                            {doc.specialization}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between text-[11px] pt-1 border-t border-slate-100">
                        <div className="flex items-center gap-1 text-amber-500 font-bold">
                          <Star className="w-3 h-3 fill-amber-400" />
                          <span>{doc.ratingAvg ? doc.ratingAvg.toFixed(1) : '5.0'}</span>
                        </div>
                        <span className="text-slate-500 font-medium">
                          {doc.experienceYears}y exp
                        </span>
                      </div>

                      <div className="text-[11px] text-slate-600 space-y-0.5">
                        <div className="flex items-center justify-between">
                          <span>Online Telehealth:</span>
                          <span className="font-bold text-slate-800">₹{doc.consultationFeeOnline}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span>Clinic Visit:</span>
                          <span className="font-bold text-slate-800">₹{doc.consultationFeeOffline}</span>
                        </div>
                      </div>
                    </div>

                    <Link
                      to={`/book-appointment/${doc._id}`}
                      className="w-full py-2 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white text-xs font-semibold text-center block transition shadow-2xs"
                    >
                      Book Session
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default SymptomToSpecialty;
