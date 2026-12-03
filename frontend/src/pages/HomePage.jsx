import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Server,
  Database,
  CheckCircle2,
  ArrowRight,
  ShieldCheck,
  Calendar,
  Clock,
  Users,
  Sparkles,
  RefreshCw,
  AlertCircle,
  Activity,
  LogIn,
  UserPlus,
  Heart,
  UserCheck,
  Video,
  Building2,
  Stethoscope,
  ChevronDown,
  ChevronUp,
  CreditCard,
  MessageSquare,
  HelpCircle,
  ShieldAlert,
  Search,
  Bell,
  Star
} from 'lucide-react';
import { useHealthCheck } from '../hooks/useHealthCheck';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/common/StatusBadge';

export const HomePage = () => {
  const { user, isAuthenticated } = useAuth();
  const { healthData, loading, error, refreshHealth } = useHealthCheck();

  const isConnected = healthData?.status === 'Healthy' && healthData?.database?.status === 'Connected';

  // Interactive FAQ state
  const [openFaq, setOpenFaq] = useState(null);

  const toggleFaq = (idx) => {
    setOpenFaq(openFaq === idx ? null : idx);
  };

  const faqs = [
    {
      q: 'How does MediSync prevent double-booking and overlapping appointments?',
      a: 'MediSync implements a two-tier algorithmic conflict engine. Before displaying available slots, it computes active bookings against doctor working hours, break periods, and appointment durations. During checkout, an atomic database query ensures no slot can be reserved simultaneously by multiple users.',
    },
    {
      q: 'How does the Offline In-Clinic Digital Token Queue work?',
      a: 'For in-person OPD consultations, MediSync generates a sequential token number isolated per doctor and clinic date (e.g. Token #18). Patients track live queue metrics in real-time via Socket.IO: currently serving token, number of patients ahead, and estimated waiting time with Web Audio chime alerts.',
    },
    {
      q: 'Does MediSync provide automated medical diagnosis?',
      a: 'No. MediSync strictly provides explainable, rule-based keyword matching to assist patients in navigating to relevant clinical specializations (e.g., matching headache/migraine queries to Neurology). Every recommendation prominently displays a Non-Diagnostic Medical Disclaimer.',
    },
    {
      q: 'How is payment handled and how does money reach the bank account?',
      a: 'MediSync supports Razorpay Sandbox Mode and Pay-at-Clinic. In production, Razorpay captures payments via UPI, Credit/Debit Cards, or Net Banking into your merchant balance and automatically initiates an electronic NEFT/RTGS settlement directly into your linked bank account every business day (T+1/T+2).',
    },
    {
      q: 'Who can submit ratings and reviews for doctors?',
      a: 'To guarantee review integrity, only patients who have actually completed an appointment with that specific doctor can submit feedback. Reviews feature multi-criteria ratings (Overall, Communication, Professionalism) and doctors can publish verified replies.',
    },
  ];

  const specialties = [
    { name: 'Cardiology', icon: Heart, desc: 'Heart care, hypertension & cardiac health' },
    { name: 'Dermatology', icon: Sparkles, desc: 'Skin health, acne, allergies & cosmetic care' },
    { name: 'Pediatrics', icon: Users, desc: 'Child health, infant fever & immunizations' },
    { name: 'Neurology', icon: Activity, desc: 'Brain, migraines, headaches & nerve health' },
    { name: 'Orthopedics', icon: ShieldCheck, desc: 'Bone joints, spine & musculoskeletal care' },
    { name: 'General Physician', icon: Stethoscope, desc: 'Primary healthcare, flu & viral fevers' },
  ];

  const phases = [
    { id: 1, title: 'Phase 1: Project Setup & MongoDB', desc: 'Architecture, clean folder structure, Vite React 19, Tailwind CSS, Express, and active MongoDB connection.', status: 'completed' },
    { id: 2, title: 'Phase 2: Auth & Role-Based Access', desc: 'Patient, Doctor & Admin JWT authentication, password hashing, and role authorization.', status: 'completed' },
    { id: 3, title: 'Phase 3: Patient & Doctor Profiles', desc: 'Specializations, qualifications, clinics, consultation fees, and profile management.', status: 'completed' },
    { id: 4, title: 'Phase 4: Scheduling Engine', desc: 'Doctor working days, time slots, duration, break-times, and availability calculation.', status: 'completed' },
    { id: 5, title: 'Phase 5: Core Appointment Engine', desc: 'Online/offline booking, rescheduling, cancellation, and double-booking conflict prevention.', status: 'completed' },
    { id: 6, title: 'Phase 6: Online Video & Digital Queue', desc: 'Consultation room links & sequential clinic token generation with live waiting metrics.', status: 'completed' },
    { id: 7, title: 'Phase 7: Payment Sandbox Integration', desc: 'Razorpay test mode, UPI, cards, net banking, and Pay-at-Clinic receipt tracking.', status: 'completed' },
    { id: 8, title: 'Phase 8: Feedback, Waitlist & Alerts', desc: 'Verified reviews, slot-opening waitlist notifications, and in-app alert center.', status: 'completed' },
    { id: 9, title: 'Phase 9: Smart Recommendations', desc: 'Symptom-to-specialization matching and intelligent slot recommendation engine.', status: 'completed' },
    { id: 10, title: 'Phase 10: Admin Dashboard & Analytics', desc: 'Recharts analytics, doctor approvals, revenue reports, and project deployment ready.', status: 'completed' },
  ];

  return (
    <div className="space-y-20 pb-20">
      {/* Hero Section */}
      <section className="relative bg-white border-b border-slate-200 pt-16 pb-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-100/90 border border-cyan-200 text-cyan-800 text-xs font-semibold shadow-2xs">
              <Sparkles className="w-3.5 h-3.5 text-cyan-600" />
              <span>Your Health, Your Care, Simplified</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight leading-tight">
              Healthcare appointments,{' '}
              <span className="text-cyan-600">
                simplified.
              </span>
            </h1>

            <p className="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
              MediSync makes healthcare simpler by helping patients find the right
  doctor, book appointments, manage clinic visits, and connect with
  healthcare professionals online.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link
                to="/doctors"
                className="px-6 py-3.5 rounded-2xl bg-cyan-600 text-white font-semibold hover:bg-cyan-700 shadow-md shadow-cyan-600/25 transition flex items-center gap-2 text-sm"
              >
                <Search className="w-4 h-4" />
                <span>Find a Doctor</span>
              </Link>

              <Link
                to="/doctors?mode=symptoms"
                className="px-6 py-3.5 rounded-2xl bg-cyan-600 text-white font-semibold hover:bg-cyan-700 shadow-md shadow-cyan-600/25 transition flex items-center gap-2 text-sm"
              >
                <Sparkles className="w-4 h-4 text-amber-300" />
                <span>Smart Symptom Assistant</span>
              </Link>

              {isAuthenticated ? (
                <Link
                  to={user?.role === 'doctor' ? '/doctor/dashboard' : user?.role === 'admin' ? '/admin/dashboard' : '/patient/dashboard'}
                  className="px-5 py-3.5 rounded-2xl bg-white border border-slate-200 text-slate-700 font-semibold hover:bg-slate-50 transition text-sm shadow-xs flex items-center gap-2"
                >
                  <span>My Dashboard ({user?.role})</span>
                  <ArrowRight className="w-4 h-4 text-cyan-600" />
                </Link>
              ) : (
                <Link
                  to="/login"
                  className="px-5 py-3.5 rounded-2xl bg-white border border-slate-200 text-slate-700 font-semibold hover:bg-slate-50 transition text-sm shadow-xs flex items-center gap-2"
                >
                  <LogIn className="w-4 h-4 text-cyan-600" />
                  <span>Sign In or Get Started</span>
                </Link>
              )}
            </div>

            {/* Micro Feature Badges */}
            <div className="pt-6 flex flex-wrap items-center justify-center gap-6 text-xs font-medium text-slate-500">
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                <span>Zero Double Booking</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                <span>Digital Clinic Token Queue</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                <span>Telehealth Video Room</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                <span>Convenient online payments</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How MediSync Works Walkthrough */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12 space-y-2">
          <div className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-cyan-100 text-cyan-800 text-xs font-bold uppercase tracking-wider">
            Patient Journey
          </div>
          <h2 className="text-3xl font-extrabold text-slate-900">How MediSync Works</h2>
          <p className="text-sm text-slate-500">
            A frictionless, transparent workflow from discovery to appointment completion.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 relative">
          <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-xs space-y-3 relative">
            <div className="w-12 h-12 rounded-2xl bg-cyan-50 text-cyan-600 font-extrabold text-base flex items-center justify-center border border-cyan-100">
              01
            </div>
            <h3 className="font-bold text-slate-900 text-base">Select Specialist</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Explore verified doctors by specialty, ratings, experience, or let our Smart Symptom Assistant guide you.
            </p>
          </div>

          <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-xs space-y-3 relative">
            <div className="w-12 h-12 rounded-2xl bg-teal-50 text-teal-600 font-extrabold text-base flex items-center justify-center border border-teal-100">
              02
            </div>
            <h3 className="font-bold text-slate-900 text-base">Choose Mode</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Pick between an encrypted Telehealth Video consultation or an In-Clinic Outpatient (OPD) visit.
            </p>
          </div>

          <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-xs space-y-3 relative">
            <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 font-extrabold text-base flex items-center justify-center border border-indigo-100">
              03
            </div>
            <h3 className="font-bold text-slate-900 text-base">Conflict-Free Slot</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Browse live 14-day slot availability calculated dynamically with buffer times and double-booking prevention.
            </p>
          </div>

          <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-xs space-y-3 relative">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 font-extrabold text-base flex items-center justify-center border border-emerald-100">
              04
            </div>
            <h3 className="font-bold text-slate-900 text-base">Token & Live Queue</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Receive your sequential clinic token number or video link, track live wait times, and pay online or at clinic.
            </p>
          </div>
        </div>
      </section>

      {/* Dual Consultation Core Feature Showcase */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Online Video Feature Card */}
          <div className="p-8 rounded-3xl bg-gradient-to-br from-teal-900 via-teal-800 to-cyan-950 text-white shadow-xl space-y-6">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-400/20 text-teal-300 text-xs font-semibold">
              <Video className="w-3.5 h-3.5" />
              <span>Telehealth Telemedicine</span>
            </div>
            <h3 className="text-2xl font-bold tracking-tight">Online Video Consultation</h3>
            <p className="text-xs sm:text-sm text-teal-100 leading-relaxed">
              Consult doctors from the comfort of home with our encrypted consultation room. Doctors review patient vitals and record digital prescriptions (Rx) synchronized in real-time.
            </p>
            <ul className="space-y-2 text-xs text-teal-200">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-teal-400 shrink-0" />
                <span>WebRTC camera, microphone, and mute controls</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-teal-400 shrink-0" />
                <span>Active session countdown timer & status indicator</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-teal-400 shrink-0" />
                <span>Integrated clinical diagnosis & prescription writer</span>
              </li>
            </ul>
            <div className="pt-2">
              <Link
                to="/doctors?consultationType=online"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-teal-500 text-white font-semibold text-xs hover:bg-teal-400 transition"
              >
                <span>Find Online Specialists</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* Offline Clinic Digital Token Queue Card */}
          <div className="p-8 rounded-3xl bg-gradient-to-br from-slate-900 via-cyan-950 to-slate-800 text-white shadow-xl space-y-6">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-400/20 text-cyan-300 text-xs font-semibold">
              <Building2 className="w-3.5 h-3.5" />
              <span>Digital OPD Management</span>
            </div>
            <h3 className="text-2xl font-bold tracking-tight">In-Clinic Digital Token Queue</h3>
            <p className="text-xs sm:text-sm text-cyan-100 leading-relaxed">
              Say goodbye to chaotic waiting rooms. MediSync assigns sequential token numbers per doctor session and broadcasts live serving updates with estimated waiting times.
            </p>
            <ul className="space-y-2 text-xs text-cyan-200">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0" />
                <span>Real-time Socket.IO synchronization ("Now Serving: #15")</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0" />
                <span>Estimated waiting time & count of patients ahead</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0" />
                <span>Acoustic Web Audio API chime when next token is called</span>
              </li>
            </ul>
            <div className="pt-2">
              <Link
                to="/doctors?consultationType=offline"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-cyan-500 text-white font-semibold text-xs hover:bg-cyan-400 transition"
              >
                <span>Find In-Clinic Doctors</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Medical Specialties Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10 space-y-2">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            Explore Medical Specializations
          </h2>
          <p className="text-xs sm:text-sm text-slate-500">
            Consult verified specialists across primary healthcare, internal medicine, and surgery.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {specialties.map((spec, i) => {
            const Icon = spec.icon;
            return (
              <Link
                key={i}
                to={`/doctors?specialty=${encodeURIComponent(spec.name)}`}
                className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs hover:border-cyan-500/50 hover:shadow-md transition space-y-2.5 block group"
              >
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-cyan-50 text-cyan-600 flex items-center justify-center group-hover:scale-105 transition-transform">
                    <Icon className="w-5 h-5" />
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-cyan-600 group-hover:translate-x-1 transition-all" />
                </div>
                <h3 className="font-bold text-slate-900 text-sm">{spec.name}</h3>
                <p className="text-xs text-slate-500 leading-relaxed">{spec.desc}</p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Frequently Asked Questions (FAQ) */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-50 text-cyan-700 text-xs font-bold uppercase tracking-wider">
            <HelpCircle className="w-3.5 h-3.5" />
            <span>Got Questions?</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            Frequently Asked Questions
          </h2>
          <p className="text-xs sm:text-sm text-slate-500">
            Everything you need to know about MediSync scheduling, payments, and clinic workflows.
          </p>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, idx) => (
            <div
              key={idx}
              className="bg-white rounded-2xl border border-slate-200/90 overflow-hidden shadow-xs transition"
            >
              <button
                type="button"
                onClick={() => toggleFaq(idx)}
                className="w-full p-4 sm:p-5 text-left font-semibold text-xs sm:text-sm text-slate-900 flex items-center justify-between gap-4 hover:bg-slate-50/50 transition"
              >
                <span>{faq.q}</span>
                {openFaq === idx ? (
                  <ChevronUp className="w-4 h-4 text-cyan-600 shrink-0" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                )}
              </button>
              {openFaq === idx && (
                <div className="p-4 sm:p-5 pt-0 text-xs text-slate-600 leading-relaxed border-t border-slate-100 bg-slate-50/40">
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default HomePage;
