import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Stethoscope,
  User,
  Users,
  LogOut,
  LayoutDashboard,
  LogIn,
  UserPlus,
  ChevronDown,
  ShieldCheck,
  Heart,
  UserCheck,
  Search,
  FileEdit,
  CheckSquare,
  Calendar,
  Clock,
  CreditCard,
  DollarSign,
  Star
} from 'lucide-react';
import StatusBadge from './StatusBadge';
import { useHealthCheck } from '../../hooks/useHealthCheck';
import { useAuth } from '../../context/AuthContext';
import NotificationDropdown from '../notifications/NotificationDropdown';

export const Navbar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { healthData, loading: healthLoading } = useHealthCheck();
  const { user, isAuthenticated, logout } = useAuth();
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const isConnected = healthData?.status === 'Healthy' && healthData?.database?.status === 'Connected';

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

  const getProfilePath = () => {
    switch (user?.role) {
      case 'doctor':
        return '/doctor/profile';
      case 'patient':
        return '/patient/profile';
      default:
        return null;
    }
  };

  const handleLogout = () => {
    logout();
    setDropdownOpen(false);
    navigate('/');
  };

  const getRoleBadge = (role) => {
    switch (role) {
      case 'doctor':
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-teal-100 text-teal-800">
            <UserCheck className="w-3 h-3" /> Doctor
          </span>
        );
      case 'admin':
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
            <ShieldCheck className="w-3 h-3" /> Admin
          </span>
        );
      case 'patient':
      default:
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-cyan-100 text-cyan-800">
            <Heart className="w-3 h-3" /> Patient
          </span>
        );
    }
  };

  return (
    <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand Logo */}
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-10 h-10 rounded-xl bg-cyan-600 flex items-center justify-center text-white shadow-md shadow-cyan-600/20 group-hover:scale-105 transition-transform duration-200">
              <Stethoscope className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5" >
                <span className="font-bold text-xl tracking-tight text-slate-900">Medi<span className="text-cyan-600">Sync</span></span>
                <span className="text-[10px] font-semibold tracking-wider uppercase px-1.5 py-0.5 rounded bg-teal-100 text-teal-800">
                  ✓
                </span>
              </div>
              <p className="text-[11px] text-slate-500 hidden sm:block">Smart Healthcare Scheduling</p>
            </div>
          </Link>

          {/* Nav Links */}
          <nav className="hidden md:flex items-center gap-6">
            <Link
              to="/"
              className={`text-sm font-medium transition-colors hover:text-cyan-600 ${
                location.pathname === '/' ? 'text-cyan-600 font-semibold' : 'text-slate-600'
              }`}
            >
              Home
            </Link>
            <Link
              to="/doctors"
              className={`text-sm font-medium transition-colors hover:text-cyan-600 flex items-center gap-1.5 ${
                location.pathname.startsWith('/doctors') ? 'text-cyan-600 font-semibold' : 'text-slate-600'
              }`}
            >
              <Search className="w-4 h-4 text-cyan-600" />
              <span>Find Doctors</span>
            </Link>
            {user?.role === 'patient' && (
              <Link
                to="/my-appointments"
                className={`text-sm font-medium transition-colors hover:text-cyan-600 flex items-center gap-1.5 ${
                  location.pathname === '/my-appointments' ? 'text-cyan-600 font-semibold' : 'text-slate-600'
                }`}
              >
                <Calendar className="w-4 h-4 text-cyan-600" />
                <span>My Appointments</span>
              </Link>
            )}
            {user?.role === 'doctor' && (
              <Link
                to="/doctor/appointments"
                className={`text-sm font-medium transition-colors hover:text-cyan-600 flex items-center gap-1.5 ${
                  location.pathname === '/doctor/appointments' ? 'text-cyan-600 font-semibold' : 'text-slate-600'
                }`}
              >
                <Calendar className="w-4 h-4 text-cyan-600" />
                <span>Appointments</span>
              </Link>
            )}
            <Link
              to="/about"
              className={`text-sm font-medium transition-colors hover:text-cyan-600 ${
                location.pathname === '/about' ? 'text-cyan-600 font-semibold' : 'text-slate-600'
              }`}
            >
              About
            </Link>
            {isAuthenticated && (
              <Link
                to={getDashboardPath()}
                className={`text-sm font-medium transition-colors hover:text-cyan-600 ${
                  location.pathname.includes('/dashboard') ? 'text-cyan-600 font-semibold' : 'text-slate-600'
                }`}
              >
                Dashboard
              </Link>
            )}
          </nav>

          {/* Right Side Controls */}
          <div className="flex items-center gap-3">

            {isAuthenticated && <NotificationDropdown />}

            {isAuthenticated ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="flex items-center gap-2 p-1.5 pr-2.5 rounded-xl border border-slate-200 hover:border-slate-300 bg-white transition shadow-2xs"
                >
                  <div className="w-8 h-8 rounded-lg bg-cyan-100 text-cyan-700 flex items-center justify-center font-bold text-xs">
                    {user?.name?.charAt(0) || 'U'}
                  </div>
                  <div className="text-left hidden sm:block">
                    <span className="text-xs font-semibold text-slate-800 block truncate max-w-[120px]">
                      {user?.name}
                    </span>
                    <span className="text-[10px] text-slate-400 capitalize block -mt-0.5">
                      {user?.role}
                    </span>
                  </div>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                </button>

                {/* Dropdown Menu */}
                {dropdownOpen && (
                  <div 
                    className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-slate-200 py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150"
                    onMouseLeave={() => setDropdownOpen(false)}
                  >
                    <div className="px-4 py-2 border-b border-slate-100 space-y-1">
                      <p className="text-xs font-bold text-slate-900 truncate">{user?.name}</p>
                      <p className="text-[11px] text-slate-500 truncate">{user?.email}</p>
                      <div className="pt-1">{getRoleBadge(user?.role)}</div>
                    </div>

                    <Link
                      to={getDashboardPath()}
                      onClick={() => setDropdownOpen(false)}
                      className="w-full px-4 py-2 text-xs text-slate-700 hover:bg-slate-50 flex items-center gap-2 font-medium"
                    >
                      <LayoutDashboard className="w-4 h-4 text-cyan-600" />
                      <span>{user?.role?.charAt(0).toUpperCase() + user?.role?.slice(1)} Dashboard</span>
                    </Link>

                    {user?.role === 'patient' && (
                      <>
                        <Link
                          to="/my-appointments"
                          onClick={() => setDropdownOpen(false)}
                          className="w-full px-4 py-2 text-xs text-slate-700 hover:bg-slate-50 flex items-center gap-2 font-medium"
                        >
                          <Calendar className="w-4 h-4 text-cyan-600" />
                          <span>My Appointments</span>
                        </Link>
                        <Link
                          to="/patient/payments"
                          onClick={() => setDropdownOpen(false)}
                          className="w-full px-4 py-2 text-xs text-slate-700 hover:bg-slate-50 flex items-center gap-2 font-medium"
                        >
                          <CreditCard className="w-4 h-4 text-cyan-600" />
                          <span>Billing & Receipts</span>
                        </Link>
                      </>
                    )}

                    {user?.role === 'doctor' && (
                      <>
                        <Link
                          to="/doctor/appointments"
                          onClick={() => setDropdownOpen(false)}
                          className="w-full px-4 py-2 text-xs text-slate-700 hover:bg-slate-50 flex items-center gap-2 font-medium"
                        >
                          <Calendar className="w-4 h-4 text-cyan-600" />
                          <span>Appointments</span>
                        </Link>
                        <Link
                          to="/doctor/availability"
                          onClick={() => setDropdownOpen(false)}
                          className="w-full px-4 py-2 text-xs text-slate-700 hover:bg-slate-50 flex items-center gap-2 font-medium"
                        >
                          <Clock className="w-4 h-4 text-teal-600" />
                          <span>Availability Slots</span>
                        </Link>
                        <Link
                          to="/doctor/earnings"
                          onClick={() => setDropdownOpen(false)}
                          className="w-full px-4 py-2 text-xs text-slate-700 hover:bg-slate-50 flex items-center gap-2 font-medium"
                        >
                          <DollarSign className="w-4 h-4 text-emerald-600" />
                          <span>Earnings & Revenue</span>
                        </Link>
                        <Link
                          to="/doctor/feedback"
                          onClick={() => setDropdownOpen(false)}
                          className="w-full px-4 py-2 text-xs text-slate-700 hover:bg-slate-50 flex items-center gap-2 font-medium"
                        >
                          <Star className="w-4 h-4 text-amber-500" />
                          <span>Patient Reviews</span>
                        </Link>
                      </>
                    )}

                    {user?.role === 'admin' && (
                      <>
                        <Link
                          to="/admin/doctors"
                          onClick={() => setDropdownOpen(false)}
                          className="w-full px-4 py-2 text-xs text-slate-700 hover:bg-slate-50 flex items-center gap-2 font-medium"
                        >
                          <UserCheck className="w-4 h-4 text-amber-600" />
                          <span>Doctor Verifications</span>
                        </Link>
                        <Link
                          to="/admin/patients"
                          onClick={() => setDropdownOpen(false)}
                          className="w-full px-4 py-2 text-xs text-slate-700 hover:bg-slate-50 flex items-center gap-2 font-medium"
                        >
                          <Users className="w-4 h-4 text-cyan-600" />
                          <span>Patient Directory</span>
                        </Link>
                        <Link
                          to="/admin/appointments"
                          onClick={() => setDropdownOpen(false)}
                          className="w-full px-4 py-2 text-xs text-slate-700 hover:bg-slate-50 flex items-center gap-2 font-medium"
                        >
                          <Calendar className="w-4 h-4 text-indigo-600" />
                          <span>Global Appointments</span>
                        </Link>
                        <Link
                          to="/admin/feedback"
                          onClick={() => setDropdownOpen(false)}
                          className="w-full px-4 py-2 text-xs text-slate-700 hover:bg-slate-50 flex items-center gap-2 font-medium"
                        >
                          <Star className="w-4 h-4 text-teal-600" />
                          <span>Feedback Moderation</span>
                        </Link>
                      </>
                    )}

                    {getProfilePath() && (
                      <Link
                        to={getProfilePath()}
                        onClick={() => setDropdownOpen(false)}
                        className="w-full px-4 py-2 text-xs text-slate-700 hover:bg-slate-50 flex items-center gap-2 font-medium"
                      >
                        <FileEdit className="w-4 h-4 text-teal-600" />
                        <span>Manage Profile</span>
                      </Link>
                    )}

                    {user?.role === 'admin' && (
                      <Link
                        to="/admin/doctors"
                        onClick={() => setDropdownOpen(false)}
                        className="w-full px-4 py-2 text-xs text-slate-700 hover:bg-slate-50 flex items-center gap-2 font-medium"
                      >
                        <CheckSquare className="w-4 h-4 text-amber-600" />
                        <span>Doctor Approvals</span>
                      </Link>
                    )}

                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full px-4 py-2 text-xs text-rose-600 hover:bg-rose-50 flex items-center gap-2 font-medium border-t border-slate-100 mt-1"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-xl text-slate-700 hover:text-cyan-600 hover:bg-slate-100 transition"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Sign In</span>
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold px-3.5 py-2 rounded-xl bg-cyan-600 text-white hover:bg-cyan-700 shadow-xs transition"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Register</span>
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
