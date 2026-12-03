import React, { useState, useEffect, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { 
  Search, 
  Filter, 
  Star, 
  MapPin, 
  Video, 
  Building2, 
  CheckCircle2, 
  ChevronRight, 
  Loader2, 
  SlidersHorizontal,
  Stethoscope,
  Clock,
  Sparkles
} from 'lucide-react';
import api from '../services/api';
import SymptomToSpecialty from '../components/recommendations/SymptomToSpecialty';

export const DoctorsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialMode = searchParams.get('mode') === 'symptoms' ? 'symptoms' : 'directory';
  const initialSpec = searchParams.get('specialty') || 'All';

  const [activeMode, setActiveMode] = useState(initialMode);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedSpecialty, setSelectedSpecialty] = useState(initialSpec);
  const [consultationType, setConsultationType] = useState('all');
  const [sortBy, setSortBy] = useState('rating');
  const [specializations, setSpecializations] = useState([]);

  // Fetch specializations list
  useEffect(() => {
    const fetchSpecializations = async () => {
      try {
        const res = await api.get('/doctors/specializations');
        setSpecializations(res.data.specializations || []);
      } catch (err) {
        console.error('Error fetching specializations:', err);
      }
    };
    fetchSpecializations();
  }, []);

  // Fetch filtered doctors
  const fetchDoctors = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.append('search', search.trim());
      if (selectedSpecialty !== 'All') params.append('specialization', selectedSpecialty);
      if (consultationType !== 'all') params.append('consultationType', consultationType);
      if (sortBy) params.append('sortBy', sortBy);

      const res = await api.get(`/doctors?${params.toString()}`);
      setDoctors(res.data.doctors || []);
    } catch (err) {
      console.error('Error fetching doctors:', err);
      setDoctors([]);
    } finally {
      setLoading(false);
    }
  }, [search, selectedSpecialty, consultationType, sortBy]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchDoctors();
    }, 300); // debounce search
    return () => clearTimeout(timer);
  }, [fetchDoctors]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Search Header Banner */}
      <div className="bg-gradient-to-r from-cyan-600 via-teal-600 to-cyan-700 rounded-3xl p-6 sm:p-10 text-white shadow-xl shadow-cyan-600/10 space-y-6">
        <div className="max-w-2xl space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 text-white text-xs font-semibold backdrop-blur-xs">
            <Sparkles className="w-3.5 h-3.5 text-cyan-200" />
            <span>Verified Healthcare Professionals</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
            Find and Consult Expert Doctors
          </h1>
          <p className="text-xs sm:text-sm text-cyan-100">
            Search verified specialists across top medical disciplines for seamless online video visits or in-person clinic appointments.
          </p>
        </div>

        {/* Global Search Bar */}
        <div className="relative max-w-3xl">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
            <Search className="w-5 h-5" />
          </div>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by doctor name, specialty, clinic, or city..."
            className="w-full pl-12 pr-4 py-3.5 rounded-2xl bg-white text-slate-800 placeholder-slate-400 text-sm shadow-md focus:outline-none focus:ring-4 focus:ring-cyan-500/30 transition"
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              className="absolute inset-y-0 right-0 pr-4 flex items-center text-xs text-slate-400 hover:text-slate-600 font-semibold"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* View Mode Tabs */}
      <div className="flex items-center gap-3 border-b border-slate-200 pb-2">
        <button
          type="button"
          onClick={() => {
            setActiveMode('directory');
            setSearchParams({});
          }}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition ${
            activeMode === 'directory'
              ? 'bg-cyan-600 text-white shadow-sm shadow-cyan-600/20'
              : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200'
          }`}
        >
          <Stethoscope className="w-4 h-4" />
          <span>Doctor Directory</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveMode('symptoms');
            setSearchParams({ mode: 'symptoms' });
          }}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition ${
            activeMode === 'symptoms'
              ? 'bg-gradient-to-r from-teal-600 to-cyan-600 text-white shadow-sm shadow-teal-600/20'
              : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200'
          }`}
        >
          <Sparkles className="w-4 h-4 text-amber-300" />
          <span>Smart Symptom Assistant</span>
          <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded-md bg-teal-100 text-teal-800">
            Smart AI
          </span>
        </button>
      </div>

      {activeMode === 'symptoms' ? (
        <SymptomToSpecialty
          onSelectSpecialty={(spec) => {
            setSelectedSpecialty(spec);
            setActiveMode('directory');
            setSearchParams({ specialty: spec });
          }}
        />
      ) : (
        <>
          {/* Filter and Sort Toolbar */}
          <div className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 shadow-xs space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Consultation Type Radio Pills */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider mr-1 hidden sm:inline">
              Mode:
            </span>
            <div className="inline-flex p-1 rounded-xl bg-slate-100 border border-slate-200">
              <button
                type="button"
                onClick={() => setConsultationType('all')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                  consultationType === 'all'
                    ? 'bg-white text-cyan-700 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                All Modes
              </button>
              <button
                type="button"
                onClick={() => setConsultationType('online')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
                  consultationType === 'online'
                    ? 'bg-white text-cyan-700 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Video className="w-3.5 h-3.5 text-teal-600" />
                <span>Online Video</span>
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
                <span>In-Clinic</span>
              </button>
            </div>
          </div>

          {/* Sort By Dropdown */}
          <div className="flex items-center gap-2 self-start lg:self-auto">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Sort By:
            </span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="py-1.5 px-3 text-xs sm:text-sm rounded-xl border border-slate-200 bg-white font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-cyan-500/20"
            >
              <option value="rating">Highest Rated</option>
              <option value="experience">Most Experienced</option>
              <option value="fee_low">Consultation Fee: Low to High</option>
              <option value="fee_high">Consultation Fee: High to Low</option>
            </select>
          </div>
        </div>

        {/* Specialization Filter Chips */}
        <div className="pt-2 border-t border-slate-100 flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          <button
            type="button"
            onClick={() => setSelectedSpecialty('All')}
            className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition ${
              selectedSpecialty === 'All'
                ? 'bg-cyan-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            All Disciplines
          </button>
          {specializations.map((spec) => (
            <button
              key={spec.name}
              type="button"
              onClick={() => setSelectedSpecialty(spec.name)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition flex items-center gap-1.5 ${
                selectedSpecialty === spec.name
                  ? 'bg-cyan-600 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              <span>{spec.name}</span>
              <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                selectedSpecialty === spec.name ? 'bg-cyan-700 text-white' : 'bg-slate-200 text-slate-600'
              }`}>
                {spec.count}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Doctor Cards Grid */}
      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center space-y-3">
          <Loader2 className="w-8 h-8 text-cyan-600 animate-spin" />
          <p className="text-xs text-slate-500 font-medium">Finding available doctors...</p>
        </div>
      ) : doctors.length === 0 ? (
        <div className="py-16 text-center bg-white rounded-3xl border border-slate-200 p-8 space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-cyan-50 text-cyan-600 flex items-center justify-center mx-auto">
            <Stethoscope className="w-7 h-7" />
          </div>
          <h3 className="text-lg font-bold text-slate-900">No Doctors Match Your Criteria</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Try adjusting your search terms or clearing the active specialization filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setSelectedSpecialty('All');
              setConsultationType('all');
            }}
            className="px-4 py-2 rounded-xl bg-cyan-600 text-white text-xs font-semibold hover:bg-cyan-700 transition"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {doctors.map((doc) => (
            <div
              key={doc._id}
              className="bg-white rounded-2xl border border-slate-200/90 hover:border-cyan-500/50 hover:shadow-lg transition-all duration-200 flex flex-col justify-between overflow-hidden group"
            >
              <div className="p-6 space-y-4">
                {/* Doctor Header */}
                <div className="flex items-start gap-3.5">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-cyan-600 to-teal-500 text-white flex items-center justify-center font-bold text-lg shadow-md shadow-cyan-600/10 shrink-0">
                    {doc.user?.name?.replace(/^Dr\.\s*/i, '').charAt(0) || 'D'}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <h3 className="font-bold text-base text-slate-900 truncate">
                        {doc.user?.name}
                      </h3>
                      <CheckCircle2 className="w-4 h-4 text-cyan-600 shrink-0" title="Verified Practitioner" />
                    </div>

                    <p className="text-xs font-semibold text-teal-700 mt-0.5">
                      {doc.specialization}
                    </p>

                    <div className="flex items-center gap-3 text-xs text-slate-500 mt-1">
                      <span>{doc.experienceYears} yrs experience</span>
                      <span className="flex items-center gap-1 font-semibold text-amber-600">
                        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                        <span>{doc.ratingAvg > 0 ? doc.ratingAvg.toFixed(1) : 'New'}</span>
                        {doc.totalReviews > 0 && (
                          <span className="text-[11px] text-slate-400 font-normal">
                            ({doc.totalReviews})
                          </span>
                        )}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Bio Snippet */}
                {doc.bio && (
                  <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                    {doc.bio}
                  </p>
                )}

                {/* Clinic Location */}
                <div className="flex items-center gap-1.5 text-xs text-slate-500 pt-1">
                  <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="truncate">
                    {doc.clinicName} • {doc.clinicAddress?.city || 'Metropolis'}
                  </span>
                </div>

                {/* Fees Badges */}
                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100">
                  <div className="p-2 rounded-xl bg-slate-50 border border-slate-200/70 text-center">
                    <span className="text-[10px] text-slate-400 block font-medium">Online Video</span>
                    <span className="text-xs font-bold text-teal-700">₹{doc.consultationFeeOnline}</span>
                  </div>
                  <div className="p-2 rounded-xl bg-slate-50 border border-slate-200/70 text-center">
                    <span className="text-[10px] text-slate-400 block font-medium">In-Clinic Token</span>
                    <span className="text-xs font-bold text-cyan-700">₹{doc.consultationFeeOffline}</span>
                  </div>
                </div>
              </div>

              {/* Action Footer */}
              <div className="p-4 bg-slate-50/70 border-t border-slate-100 flex items-center justify-between gap-2">
                <Link
                  to={`/doctors/${doc._id}`}
                  className="text-xs font-semibold text-slate-700 hover:text-cyan-600 transition px-2 py-1"
                >
                  View Full Profile
                </Link>

                <Link
                  to={`/doctors/${doc._id}`}
                  className="inline-flex items-center gap-1 text-xs font-semibold px-3.5 py-2 rounded-xl bg-cyan-600 text-white hover:bg-cyan-700 shadow-xs transition group-hover:translate-x-0.5 duration-150"
                >
                  <span>Book Visit</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  )}
</div>
  );
};

export default DoctorsPage;
