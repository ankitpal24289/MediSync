import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  MessageSquare,
  Star,
  Trash2,
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  Loader2,
  Calendar,
  User,
  Stethoscope,
  CornerDownRight
} from 'lucide-react';
import api from '../../services/api';

export const AdminFeedbackPage = () => {
  const [feedbackList, setFeedbackList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const fetchFeedback = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/admin/feedback');
      setFeedbackList(res.data.feedback || []);
    } catch (err) {
      console.error('Failed to load feedback:', err);
      setError(err.message || 'Failed to load feedback reviews.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFeedback();
  }, []);

  const handleDeleteFeedback = async (id) => {
    setActionLoading(true);
    try {
      await api.delete(`/admin/feedback/${id}`);
      setSuccessMsg('Review removed and doctor rating recalculated.');
      setDeletingId(null);
      fetchFeedback();
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      alert(err.message || 'Failed to delete feedback.');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header and Back Link */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <Link
            to="/admin/dashboard"
            className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-800 transition mb-1"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Back to Admin Dashboard</span>
          </Link>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center font-bold">
              <MessageSquare className="w-4.5 h-4.5" />
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
              Patient Feedback & Review Moderation
            </h1>
          </div>
          <p className="text-xs text-slate-500">
            Moderate submitted patient reviews and maintain clinical integrity across doctor ratings.
          </p>
        </div>

        <div className="px-3.5 py-2 rounded-xl bg-slate-100 text-xs font-semibold text-slate-700">
          Total Reviews: {feedbackList.length}
        </div>
      </div>

      {successMsg && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {error && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-800 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Feedback Cards Grid */}
      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center gap-2 text-slate-400">
          <Loader2 className="w-7 h-7 animate-spin text-teal-600" />
          <span className="text-xs font-medium">Loading feedback reviews...</span>
        </div>
      ) : feedbackList.length === 0 ? (
        <div className="py-16 text-center text-slate-400 space-y-2 bg-white rounded-3xl border border-slate-200 p-8">
          <MessageSquare className="w-10 h-10 mx-auto text-slate-300" />
          <p className="text-sm font-semibold text-slate-700">No feedback reviews recorded yet</p>
          <p className="text-xs text-slate-400">Patient reviews will appear here after completed consultations.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {feedbackList.map((fb) => (
            <div
              key={fb._id}
              className="bg-white rounded-3xl border border-slate-200/90 p-5 shadow-xs space-y-4 flex flex-col justify-between"
            >
              <div className="space-y-3">
                {/* Header: Rating & Date */}
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <div className="flex items-center text-amber-400">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`w-4 h-4 ${
                            i < fb.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-200'
                          }`}
                        />
                      ))}
                    </div>
                    <span className="text-xs font-bold text-slate-900 ml-1">
                      {fb.rating}.0
                    </span>
                  </div>
                  <span className="text-[11px] text-slate-400">
                    {new Date(fb.createdAt).toLocaleDateString()}
                  </span>
                </div>

                {/* Sub-ratings Breakdown */}
                <div className="flex items-center gap-3 text-[11px] text-slate-500">
                  <span>Communication: <strong className="text-slate-800">{fb.communicationRating || fb.rating}/5</strong></span>
                  <span>•</span>
                  <span>Professionalism: <strong className="text-slate-800">{fb.professionalismRating || fb.rating}/5</strong></span>
                </div>

                {/* Comment Text */}
                <p className="text-xs text-slate-700 leading-relaxed bg-slate-50/70 p-3 rounded-2xl border border-slate-100 italic">
                  "{fb.comment || 'No written comments provided.'}"
                </p>

                {/* Doctor's Response (if any) */}
                {fb.doctorResponse && (
                  <div className="p-3 rounded-2xl bg-teal-50/50 border border-teal-100 text-xs space-y-1">
                    <div className="flex items-center gap-1 text-[11px] font-bold text-teal-800">
                      <CornerDownRight className="w-3.5 h-3.5 text-teal-600" />
                      <span>Doctor's Official Response:</span>
                    </div>
                    <p className="text-slate-700 italic pl-4">
                      "{fb.doctorResponse}"
                    </p>
                  </div>
                )}
              </div>

              {/* Footer: Parties involved & Admin Moderation */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2 text-xs">
                <div>
                  <span className="font-semibold text-slate-900 block">
                    Patient: {fb.patient?.user?.name || 'Patient'}
                  </span>
                  <span className="text-[11px] text-teal-700">
                    Doctor: Dr. {fb.doctor?.user?.name || 'Doctor'}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setDeletingId(fb._id)}
                  className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
                  title="Delete Inappropriate Review"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-sm w-full p-6 space-y-4">
            <div className="flex items-center gap-2 text-rose-600">
              <Trash2 className="w-5 h-5" />
              <h3 className="font-bold text-slate-900 text-base">Remove Review</h3>
            </div>
            <p className="text-xs text-slate-500">
              Are you sure you want to delete this review? The doctor's average rating will be recalculated automatically.
            </p>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeletingId(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={actionLoading}
                onClick={() => handleDeleteFeedback(deletingId)}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-rose-600 text-white hover:bg-rose-700 transition disabled:opacity-50"
              >
                {actionLoading ? 'Deleting...' : 'Delete Review'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminFeedbackPage;
