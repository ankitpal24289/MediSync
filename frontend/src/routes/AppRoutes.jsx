import React from 'react';
import { Routes, Route } from 'react-router-dom';

// Public pages
import HomePage from '../pages/HomePage';
import AboutPage from '../pages/AboutPage';
import LoginPage from '../pages/LoginPage';
import RegisterPage from '../pages/RegisterPage';
import DoctorsPage from '../pages/DoctorsPage';
import DoctorDetailPage from '../pages/DoctorDetailPage';
import UnauthorizedPage from '../pages/UnauthorizedPage';
import NotFoundPage from '../pages/NotFoundPage';

// Protected role dashboards & profile pages
import PatientDashboard from '../pages/patient/PatientDashboard';
import PatientProfilePage from '../pages/patient/PatientProfilePage';
import BookAppointmentPage from '../pages/patient/BookAppointmentPage';
import MyAppointmentsPage from '../pages/patient/MyAppointmentsPage';
import PatientPaymentsPage from '../pages/patient/PatientPaymentsPage';
import DoctorDashboard from '../pages/doctor/DoctorDashboard';
import DoctorProfilePage from '../pages/doctor/DoctorProfilePage';
import DoctorAvailabilityPage from '../pages/doctor/DoctorAvailabilityPage';
import DoctorAppointmentsPage from '../pages/doctor/DoctorAppointmentsPage';
import DoctorEarningsPage from '../pages/doctor/DoctorEarningsPage';
import DoctorFeedbackPage from '../pages/doctor/DoctorFeedbackPage';
import ClinicQueuePage from '../pages/queue/ClinicQueuePage';
import ConsultationRoomPage from '../pages/consultation/ConsultationRoomPage';
import AdminDashboard from '../pages/admin/AdminDashboard';
import AdminDoctorsPage from '../pages/admin/AdminDoctorsPage';
import AdminPatientsPage from '../pages/admin/AdminPatientsPage';
import AdminAppointmentsPage from '../pages/admin/AdminAppointmentsPage';
import AdminFeedbackPage from '../pages/admin/AdminFeedbackPage';

// Route guard wrapper
import ProtectedRoute from './ProtectedRoute';

export const AppRoutes = () => {
  return (
    <Routes>
      {/* Public Pages */}
      <Route path="/" element={<HomePage />} />
      <Route path="/about" element={<AboutPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/doctors" element={<DoctorsPage />} />
      <Route path="/doctors/:id" element={<DoctorDetailPage />} />
      <Route path="/unauthorized" element={<UnauthorizedPage />} />

      {/* Patient Protected Portal */}
      <Route
        path="/patient/dashboard"
        element={
          <ProtectedRoute allowedRoles={['patient']}>
            <PatientDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/patient/profile"
        element={
          <ProtectedRoute allowedRoles={['patient']}>
            <PatientProfilePage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/book-appointment/:doctorId"
        element={
          <ProtectedRoute allowedRoles={['patient']}>
            <BookAppointmentPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/my-appointments"
        element={
          <ProtectedRoute allowedRoles={['patient']}>
            <MyAppointmentsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/patient/payments"
        element={
          <ProtectedRoute allowedRoles={['patient']}>
            <PatientPaymentsPage />
          </ProtectedRoute>
        }
      />

      {/* Doctor Protected Portal */}
      <Route
        path="/doctor/dashboard"
        element={
          <ProtectedRoute allowedRoles={['doctor']}>
            <DoctorDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/doctor/profile"
        element={
          <ProtectedRoute allowedRoles={['doctor']}>
            <DoctorProfilePage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/doctor/availability"
        element={
          <ProtectedRoute allowedRoles={['doctor']}>
            <DoctorAvailabilityPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/doctor/appointments"
        element={
          <ProtectedRoute allowedRoles={['doctor']}>
            <DoctorAppointmentsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/doctor/earnings"
        element={
          <ProtectedRoute allowedRoles={['doctor']}>
            <DoctorEarningsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/doctor/feedback"
        element={
          <ProtectedRoute allowedRoles={['doctor']}>
            <DoctorFeedbackPage />
          </ProtectedRoute>
        }
      />

      {/* Administrator Protected Portal */}
      <Route
        path="/admin/dashboard"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/doctors"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminDoctorsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/patients"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminPatientsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/appointments"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminAppointmentsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/feedback"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminFeedbackPage />
          </ProtectedRoute>
        }
      />

      {/* Telehealth Online Consultation Room */}
      <Route
        path="/consultation/:appointmentId"
        element={
          <ProtectedRoute allowedRoles={['patient', 'doctor', 'admin']}>
            <ConsultationRoomPage />
          </ProtectedRoute>
        }
      />

      {/* Live Digital Clinic Queue Token Tracker */}
      <Route
        path="/queue/:appointmentId"
        element={
          <ProtectedRoute allowedRoles={['patient', 'doctor', 'admin']}>
            <ClinicQueuePage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/queue/doctor/:doctorId/:date"
        element={
          <ProtectedRoute allowedRoles={['patient', 'doctor', 'admin']}>
            <ClinicQueuePage />
          </ProtectedRoute>
        }
      />

      {/* Fallback 404 */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
};

export default AppRoutes;
