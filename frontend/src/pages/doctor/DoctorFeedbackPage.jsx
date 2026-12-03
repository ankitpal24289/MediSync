import React, { useState, useEffect } from 'react';
import {
  Star,
  MessageSquare,
  CornerDownRight,
  Send,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Calendar,
  ShieldCheck,
  Building2,
  Video,
} from 'lucide-react';
import api from '../../services/api';

export const DoctorFeedbackPage = () => {
  const [reviews, setReviews] = useState([]);
  const [doctorStats, setDoctorStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeReplyId, setActiveReplyId] = useState(null);
  const [replyText, setReplyText] = useState('');
  const [submittingReply, setSubmittingReply] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  const fetchDoctorReviews = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/feedback/doctor-console');
      setReviews(res.data.reviews || []);
      setDoctorStats(res.data.doctor || null);
    } catch (err) {
      setError(err.message || 'Unable to retrieve your patient feedback.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDoctorReviews();
  }, []);

  const handlePostReply = async (feedbackId) => {
    if (!replyText.trim()) return;
    setSubmittingReply(true);
    setSuccessMsg('');
    try {
      const res = await api.post(`/feedback/${feedbackId}/response`, {
        response: replyText,
      });

      // Update state
      setReviews((prev) =>
        prev.map((r) => (r._id === feedbackId ? res.data.feedback : r))
      );
      setActiveReplyId(null);
      setReplyText('');
      setSuccessMsg('Your reply was published and notified to the patient.');
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      setError(err.message || 'Failed to post reply. Please try again.');
    } finally {
      setSubmittingReply(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Patient Feedback & Reviews
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Read verified patient testimonials, track your ratings, and respond to reviews.
          </p>
        </div>
      </div>

      {successMsg && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>{successMsg}</span>
        </div>
      )}

      {error && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-600" />
          <span>{error}</span>
        </div>
      )}

      {/* KPI Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="p-6 rounded-3xl bg-white border border-slate-200/90 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-500 flex items-center justify-center">
            <Star className="w-6 h-6 fill-amber-400" />
          </div>
          <div>
            <span className="text-xs text-slate-400 font-semibold block">Practice Rating</span>
            <span className="text-2xl font-bold text-slate-900">
              {doctorStats?.ratingAvg ? doctorStats.ratingAvg.toFixed(1) : '5.0'} / 5.0
            </span>
          </div>
        </div>

        <div className="p-6 rounded-3xl bg-white border border-slate-200/90 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-cyan-50 text-cyan-600 flex items-center justify-center">
            <MessageSquare className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-slate-400 font-semibold block">Total Reviews</span>
            <span className="text-2xl font-bold text-slate-900">
              {reviews.length} {reviews.length === 1 ? 'review' : 'reviews'}
            </span>
          </div>
        </div>

        <div className="p-6 rounded-3xl bg-white border border-slate-200/90 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-slate-400 font-semibold block">Verified Status</span>
            <span className="text-sm font-bold text-emerald-700">
              100% Completed Appointments
            </span>
          </div>
        </div>
      </div>

      {/* Reviews List */}
      <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 space-y-6">
        <h2 className="text-base font-bold text-slate-900">Patient Testimonials</h2>

        {loading ? (
          <div className="py-16 flex items-center justify-center">
            <Loader2 className="w-8 h-8 animate-spin text-cyan-600" />
          </div>
        ) : reviews.length === 0 ? (
          <div className="py-12 text-center space-y-2">
            <MessageSquare className="w-10 h-10 text-slate-300 mx-auto" />
            <p className="text-sm font-semibold text-slate-600">No reviews received yet</p>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">
              Once patients complete an online or offline consultation, they receive an in-app prompt to rate your session.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 space-y-6">
            {reviews.map((r) => (
              <div key={r._id} className="pt-6 first:pt-0 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-cyan-50 border border-cyan-100 flex items-center justify-center text-cyan-800 font-bold text-xs">
                      {r.patient?.user?.name?.charAt(0) || 'P'}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900 text-sm">
                          {r.patient?.user?.name || 'Verified Patient'}
                        </span>
                        <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full font-medium flex items-center gap-1">
                          {r.appointment?.consultationType === 'online' ? (
                            <>
                              <Video className="w-3 h-3 text-cyan-600" />
                              <span>Telehealth</span>
                            </>
                          ) : (
                            <>
                              <Building2 className="w-3 h-3 text-amber-600" />
                              <span>OPD Visit</span>
                            </>
                          )}
                        </span>
                      </div>
                      <span className="text-[11px] text-slate-400">
                        {r.appointment?.date} • Phone: {r.patient?.user?.phone || 'Confidential'}
                      </span>
                    </div>
                  </div>

                  {/* Stars */}
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star
                        key={s}
                        className={`w-4 h-4 ${
                          r.rating >= s ? 'fill-amber-400 text-amber-400' : 'text-slate-200'
                        }`}
                      />
                    ))}
                    <span className="text-xs font-bold text-slate-700 ml-1.5">
                      {r.rating}.0
                    </span>
                  </div>
                </div>

                {/* Sub-ratings */}
                <div className="flex flex-wrap items-center gap-2 text-[11px]">
                  <span className="px-2.5 py-0.5 rounded-lg bg-cyan-50 text-cyan-800 font-medium">
                    Communication: {r.communicationRating || 5}/5
                  </span>
                  <span className="px-2.5 py-0.5 rounded-lg bg-teal-50 text-teal-800 font-medium">
                    Professionalism: {r.professionalismRating || 5}/5
                  </span>
                </div>

                {/* Written review */}
                {r.review && (
                  <p className="text-xs text-slate-700 leading-relaxed bg-slate-50/60 p-3.5 rounded-2xl border border-slate-100">
                    "{r.review}"
                  </p>
                )}

                {/* Existing Doctor Response */}
                {r.doctorResponse?.response ? (
                  <div className="ml-4 sm:ml-8 p-3.5 rounded-2xl bg-cyan-50/50 border border-cyan-100 space-y-1">
                    <div className="flex items-center justify-between text-xs font-bold text-cyan-900">
                      <span className="flex items-center gap-1.5">
                        <CornerDownRight className="w-3.5 h-3.5 text-cyan-700" />
                        <span>Your Reply to Patient</span>
                      </span>
                      <span className="text-[10px] font-normal text-slate-400">
                        {new Date(r.doctorResponse.respondedAt).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-xs text-cyan-950 pl-5">
                      {r.doctorResponse.response}
                    </p>
                  </div>
                ) : (
                  <div>
                    {activeReplyId === r._id ? (
                      <div className="ml-4 sm:ml-8 space-y-3 p-4 rounded-2xl bg-slate-50 border border-slate-200">
                        <label className="text-xs font-semibold text-slate-700 block">
                          Write a public response to this patient:
                        </label>
                        <textarea
                          value={replyText}
                          onChange={(e) => setReplyText(e.target.value)}
                          rows={3}
                          placeholder="Thank the patient, acknowledge their notes, or provide follow-up guidance..."
                          className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 text-xs text-slate-800 resize-none bg-white"
                        />
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setActiveReplyId(null);
                              setReplyText('');
                            }}
                            className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-500 hover:bg-slate-200 transition"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            disabled={submittingReply || !replyText.trim()}
                            onClick={() => handlePostReply(r._id)}
                            className="px-4 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-700 text-white text-xs font-semibold flex items-center gap-1.5 shadow-xs transition disabled:opacity-50"
                          >
                            {submittingReply ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <Send className="w-3.5 h-3.5" />
                            )}
                            <span>Post Response</span>
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setActiveReplyId(r._id);
                          setReplyText('');
                        }}
                        className="text-xs font-semibold text-cyan-600 hover:text-cyan-700 hover:underline flex items-center gap-1 cursor-pointer"
                      >
                        <CornerDownRight className="w-3.5 h-3.5" />
                        <span>Reply to this review</span>
                      </button>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default DoctorFeedbackPage;
