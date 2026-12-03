import React, { useState, useEffect } from 'react';
import { 
  Stethoscope, 
  User, 
  Phone, 
  Award, 
  MapPin, 
  Clock, 
  DollarSign, 
  CheckCircle2, 
  AlertTriangle, 
  Loader2, 
  Save, 
  Briefcase, 
  FileText 
} from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

export const DoctorProfilePage = () => {
  const { user, updateUser } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    specialization: 'General Physician',
    qualifications: '',
    experienceYears: 0,
    licenseNumber: '',
    bio: '',
    clinicName: '',
    clinicAddress: {
      street: '',
      city: '',
      state: '',
      pincode: '',
    },
    consultationFeeOnline: 500,
    consultationFeeOffline: 600,
    appointmentDurationMinutes: 30,
    isApproved: false,
    status: 'pending',
  });

  const specializations = [
    'General Physician',
    'Cardiology',
    'Dermatology',
    'Pediatrics',
    'Neurology',
    'Orthopedics',
    'Gynecology',
    'ENT',
    'Psychiatry',
    'Ophthalmology',
    'Dentistry',
    'Pulmonology',
  ];

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);
        const res = await api.get('/doctors/profile');
        const d = res.data.doctor;
        setFormData({
          name: d.user?.name || '',
          phone: d.user?.phone || '',
          email: d.user?.email || '',
          specialization: d.specialization || 'General Physician',
          qualifications: (d.qualifications || []).join(', '),
          experienceYears: d.experienceYears || 0,
          licenseNumber: d.licenseNumber || '',
          bio: d.bio || '',
          clinicName: d.clinicName || '',
          clinicAddress: {
            street: d.clinicAddress?.street || '',
            city: d.clinicAddress?.city || '',
            state: d.clinicAddress?.state || '',
            pincode: d.clinicAddress?.pincode || '',
          },
          consultationFeeOnline: d.consultationFeeOnline || 500,
          consultationFeeOffline: d.consultationFeeOffline || 600,
          appointmentDurationMinutes: d.appointmentDurationMinutes || 30,
          isApproved: d.isApproved || false,
          status: d.status || 'pending',
        });
      } catch (err) {
        setErrorMessage(err.message || 'Failed to load doctor profile');
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name.startsWith('clinicAddress.')) {
      const field = name.split('.')[1];
      setFormData((prev) => ({
        ...prev,
        clinicAddress: { ...prev.clinicAddress, [field]: value },
      }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSuccessMessage('');
    setErrorMessage('');

    try {
      const payload = {
        name: formData.name,
        phone: formData.phone,
        specialization: formData.specialization,
        qualifications: formData.qualifications
          ? formData.qualifications.split(',').map((q) => q.trim()).filter(Boolean)
          : [],
        experienceYears: Number(formData.experienceYears),
        licenseNumber: formData.licenseNumber,
        bio: formData.bio,
        clinicName: formData.clinicName,
        clinicAddress: formData.clinicAddress,
        consultationFeeOnline: Number(formData.consultationFeeOnline),
        consultationFeeOffline: Number(formData.consultationFeeOffline),
        appointmentDurationMinutes: Number(formData.appointmentDurationMinutes),
      };

      const res = await api.put('/doctors/profile', payload);
      setSuccessMessage('Doctor practice profile updated successfully!');
      if (updateUser) {
        updateUser({ name: formData.name, phone: formData.phone });
      }
      setTimeout(() => setSuccessMessage(''), 4000);
    } catch (err) {
      setErrorMessage(err.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center space-y-3">
        <Loader2 className="w-8 h-8 text-teal-600 animate-spin" />
        <p className="text-xs text-slate-500 font-medium">Loading clinical profile...</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-100 text-teal-800 text-xs font-semibold">
              <Stethoscope className="w-3.5 h-3.5 text-teal-700" />
              <span>Doctor Portal</span>
            </span>
            {formData.isApproved ? (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-semibold">
                <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                <span>Verified Practicing Doctor</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-xs font-semibold">
                <AlertTriangle className="w-3 h-3 text-amber-600" />
                <span>Pending Verification</span>
              </span>
            )}
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Doctor Practice Profile & Fees
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Configure your specialization, clinic address, and online vs. in-person consultation rates.
          </p>
        </div>

        <button
          type="button"
          onClick={handleSubmit}
          disabled={saving}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-medium text-xs sm:text-sm shadow-sm transition disabled:opacity-50 self-start sm:self-auto"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          <span>{saving ? 'Saving...' : 'Save Profile'}</span>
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

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Professional Identity */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-8 space-y-6 shadow-xs">
          <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100">
            <Award className="w-5 h-5 text-teal-600" />
            <h2 className="text-base font-bold text-slate-900">Professional Credentials</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Full Doctor Name
              </label>
              <input
                type="text"
                required
                name="name"
                value={formData.name}
                onChange={handleChange}
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Specialization
              </label>
              <select
                name="specialization"
                value={formData.specialization}
                onChange={handleChange}
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 font-medium text-teal-800"
              >
                {specializations.map((spec) => (
                  <option key={spec} value={spec}>
                    {spec}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Degrees & Qualifications (comma-separated)
              </label>
              <input
                type="text"
                name="qualifications"
                value={formData.qualifications}
                onChange={handleChange}
                placeholder="MBBS, MD - Cardiology, FACC"
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Years of Clinical Experience
              </label>
              <input
                type="number"
                min="0"
                name="experienceYears"
                value={formData.experienceYears}
                onChange={handleChange}
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Medical License / Registration Number
              </label>
              <input
                type="text"
                name="licenseNumber"
                value={formData.licenseNumber}
                onChange={handleChange}
                placeholder="MED-NY-89421"
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Clinic Phone Number
              </label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="+1-555-0144"
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Doctor Bio & Clinical Background
            </label>
            <textarea
              name="bio"
              rows="3"
              value={formData.bio}
              onChange={handleChange}
              placeholder="Describe your medical background, areas of clinical focus, and patient philosophy..."
              className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
            />
          </div>
        </div>

        {/* Consultation Fees & Duration */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-8 space-y-6 shadow-xs">
          <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100">
            <DollarSign className="w-5 h-5 text-emerald-600" />
            <h2 className="text-base font-bold text-slate-900">Consultation Pricing & Timing</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Online Consultation Fee (₹ / $)
              </label>
              <div className="relative">
                <input
                  type="number"
                  min="0"
                  name="consultationFeeOnline"
                  value={formData.consultationFeeOnline}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2 text-sm font-semibold text-teal-700 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                />
              </div>
              <p className="text-[11px] text-slate-400 mt-1">Telehealth / video appointment rate</p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Offline Clinic Fee (₹ / $)
              </label>
              <div className="relative">
                <input
                  type="number"
                  min="0"
                  name="consultationFeeOffline"
                  value={formData.consultationFeeOffline}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2 text-sm font-semibold text-cyan-700 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500"
                />
              </div>
              <p className="text-[11px] text-slate-400 mt-1">In-person outpatient token rate</p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Appointment Duration
              </label>
              <select
                name="appointmentDurationMinutes"
                value={formData.appointmentDurationMinutes}
                onChange={handleChange}
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
              >
                <option value="15">15 Minutes</option>
                <option value="20">20 Minutes</option>
                <option value="30">30 Minutes (Recommended)</option>
                <option value="45">45 Minutes</option>
                <option value="60">60 Minutes</option>
              </select>
              <p className="text-[11px] text-slate-400 mt-1">Base slot interval for scheduling</p>
            </div>
          </div>
        </div>

        {/* Clinic Location Information */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-8 space-y-6 shadow-xs">
          <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100">
            <MapPin className="w-5 h-5 text-cyan-600" />
            <h2 className="text-base font-bold text-slate-900">Clinic Location & Details</h2>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Clinic / Hospital Name
              </label>
              <input
                type="text"
                name="clinicName"
                value={formData.clinicName}
                onChange={handleChange}
                placeholder="e.g. MediSync Heart & Vascular Clinic"
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Street Address
                </label>
                <input
                  type="text"
                  name="clinicAddress.street"
                  value={formData.clinicAddress.street}
                  onChange={handleChange}
                  placeholder="450 Wellness Blvd, Suite 300"
                  className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  City
                </label>
                <input
                  type="text"
                  name="clinicAddress.city"
                  value={formData.clinicAddress.city}
                  onChange={handleChange}
                  placeholder="Metropolis"
                  className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  State / Postal Code
                </label>
                <input
                  type="text"
                  name="clinicAddress.pincode"
                  value={formData.clinicAddress.pincode}
                  onChange={handleChange}
                  placeholder="10001"
                  className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-4">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-medium text-sm shadow-md shadow-teal-600/20 transition disabled:opacity-50"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            <span>{saving ? 'Updating Practice...' : 'Save Practice Details'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};

export default DoctorProfilePage;
