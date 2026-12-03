import React from 'react';
import { Stethoscope, Shield, Users, Clock, Award, CheckCircle2 } from 'lucide-react';

export const AboutPage = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12 space-y-12">
      <div className="text-center space-y-4">
        <div className="inline-flex p-3 rounded-2xl bg-cyan-100 text-cyan-700">
          <Stethoscope className="w-8 h-8" />
        </div>
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">About MediSync</h1>
        <p className="text-base text-slate-600 max-w-xl mx-auto">
          A smart, full-stack healthcare appointment and clinic queue management ecosystem designed to streamline outpatient visits, prevent scheduling conflicts, and deliver transparent healthcare experiences.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
            <Users className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-slate-900">Three Distinct Roles</h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            Tailored user experiences for Patients, Certified Doctors, and Clinic Administrators with strict authorization.
          </p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-3">
          <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center font-bold">
            <Clock className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-slate-900">Dual Consultation Modes</h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            Instant video consultations or sequential digital token queues for in-person outpatient clinic visits.
          </p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-3">
          <div className="w-10 h-10 rounded-xl bg-cyan-50 text-cyan-600 flex items-center justify-center font-bold">
            <Shield className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-slate-900">Zero Conflict Scheduling</h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            Rigorous validation on both frontend and backend to eliminate double-bookings, overlap, and off-schedule requests.
          </p>
        </div>
      </div>

      <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <h3 className="text-lg font-bold text-slate-900">Academic & Technical Highlights</h3>
        <ul className="space-y-3 text-sm text-slate-700">
          <li className="flex items-start gap-2.5">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <span><strong>Full-Stack Architecture:</strong> Engineered with Node.js, Express, MongoDB (Mongoose), and React 19 + Vite.</span>
          </li>
          <li className="flex items-start gap-2.5">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <span><strong>Clean Codebase:</strong> Separation of controllers, services, middlewares, models, and routes.</span>
          </li>
          <li className="flex items-start gap-2.5">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <span><strong>Security First:</strong> Password hashing via bcrypt, stateless JWT tokens, input validation, and rate limiting.</span>
          </li>
        </ul>
      </div>
    </div>
  );
};

export default AboutPage;
