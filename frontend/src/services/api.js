import axios from 'axios';

/**
 * Centralized Axios instance for MediSync
 *
 * IMPORTANT:
 * Use relative /api URLs so that Vite's proxy handles
 * the connection to the backend.
 *
 * Laptop:
 * https://localhost:5173
 *
 * Phone:
 * https://YOUR-LAPTOP-IP:5173
 *
 * Vite proxies /api -> http://localhost:5000
 */

const api = axios.create({
  // In production, set VITE_API_URL to the backend's public URL (no trailing slash).
  // Locally it stays empty, so requests use the relative /api path via Vite's proxy.
  baseURL: import.meta.env.VITE_API_URL
    ? `${import.meta.env.VITE_API_URL.replace(/\/$/, '')}/api`
    : '/api',
  timeout: 10000,

  headers: {
    'Content-Type': 'application/json',
  },
});

// ==========================================================
// REQUEST INTERCEPTOR
// ==========================================================

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('medisync_token');

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },

  (error) => {
    return Promise.reject(error);
  }
);

// ==========================================================
// RESPONSE INTERCEPTOR
// ==========================================================

api.interceptors.response.use(
  (response) => {
    return response;
  },

  (error) => {
    const customError = {
      message:
        error.response?.data?.message ||
        error.message ||
        'An unexpected network error occurred.',

      status: error.response?.status,

      data: error.response?.data,
    };

    return Promise.reject(customError);
  }
);

export default api;