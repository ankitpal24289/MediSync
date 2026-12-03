import React from 'react';
import { Link } from 'react-router-dom';
import { Stethoscope, Heart, ShieldCheck } from 'lucide-react';

export const Footer = () => {
  return (
    <footer className="mt-auto bg-slate-900 text-slate-300 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Main Footer */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="md:col-span-2">
            <Link to="/" className="inline-flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-cyan-600 flex items-center justify-center text-white shadow-sm">
                <Stethoscope className="w-5 h-5" />
              </div>
              <div>
                <div className="font-bold text-xl tracking-tight text-white">
                  Medi<span className="text-cyan-400">Sync</span>
                </div>
                <p className="text-[11px] text-slate-400">
                  Smart Healthcare Scheduling
                </p>
              </div>
            </Link>
            <p className="text-sm text-slate-400 leading-relaxed max-w-md">
              Making healthcare simpler by connecting patients with doctors, appointments, digital clinic queues, and online consultations through one convenient platform.
            </p>
            <div className="flex items-center gap-4 mt-5 text-xs text-slate-400">
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-cyan-400" /> Secure Healthcare
              </div>
              <div className="flex items-center gap-1.5">
                <Heart className="w-4 h-4 text-teal-400" /> Patient Focused
              </div>
            </div>
          </div>

          {/* Platform */}
          <div>
            <h3 className="text-sm font-semibold text-white mb-4">
              Platform
            </h3>
            <div className="space-y-3 text-sm text-slate-400">
              <Link to="/" className="block hover:text-cyan-400 transition" >
                Home
              </Link>
              <Link to="/doctors" className="block hover:text-cyan-400 transition" >
                Find Doctors
              </Link>
              <Link to="/about" className="block hover:text-cyan-400 transition" >
                About MediSync
              </Link>
              <Link to="/login" className="block hover:text-cyan-400 transition" >
                Sign In
              </Link>
            </div>
          </div>

          {/* Services */}
          <div>
            <h3 className="text-sm font-semibold text-white mb-4">
              Healthcare Services
            </h3>
            <div className="space-y-3 text-sm text-slate-400">
              <p>Online Consultations</p>
              <p>In-Clinic Appointments</p>
              <p>Digital Clinic Queue</p>
              <p>Doctor Discovery</p>
            </div>
          </div>
        </div>

        {/* Bottom */}
        <div className="mt-10 pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-slate-500">
            © {new Date().getFullYear()} MediSync. All rights reserved.
          </p>
          <p className="text-xs text-slate-500">
            Healthcare made simpler.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
