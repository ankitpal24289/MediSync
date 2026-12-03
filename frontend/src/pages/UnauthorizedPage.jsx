import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ShieldAlert, ArrowLeft, Home } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const UnauthorizedPage = () => {
  const { user } = useAuth();
  const location = useLocation();

  // Determine dashboard redirect based on role
  const getDashboardPath = () => {
    switch (user?.role) {
      case 'doctor':
        return '/doctor/dashboard';
      case 'admin':
        return '/admin/dashboard';
      case 'patient':
      default:
        return '/patient/dashboard';
    }
  };

  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4 py-12">
      <div className="w-16 h-16 rounded-2xl bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-600 mb-5 shadow-sm">
        <ShieldAlert className="w-8 h-8" />
      </div>

      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-100 text-rose-800 text-xs font-semibold mb-3">
        HTTP 403 Forbidden
      </div>

      <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mb-2">
        Access Restricted
      </h1>

      <p className="text-sm text-slate-600 max-w-md mb-6 leading-relaxed">
        Your account role (<span className="font-semibold text-slate-900 capitalize">{user?.role || 'Guest'}</span>) does not have authorization to view this resource. MediSync enforces strict role-based access control.
      </p>

      <div className="flex flex-wrap items-center justify-center gap-3">
        <Link
          to={getDashboardPath()}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-cyan-600 text-white text-sm font-medium hover:bg-cyan-700 transition shadow-sm"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Go to My Dashboard</span>
        </Link>
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-700 text-sm font-medium hover:bg-slate-50 transition"
        >
          <Home className="w-4 h-4" />
          <span>Homepage</span>
        </Link>
      </div>
    </div>
  );
};

export default UnauthorizedPage;
