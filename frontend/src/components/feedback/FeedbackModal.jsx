import React, { useState } from 'react';
import {
  Star,
  X,
  MessageSquare,
  Sparkles,
  Loader2,
  AlertCircle,
  CheckCircle2,
  ThumbsUp,
} from 'lucide-react';
import api from '../../services/api';

export const FeedbackModal = ({ isOpen, onClose, appointment, onSuccess }) => {
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [communicationRating, setCommunicationRating] = useState(5);
  const [professionalismRating, setProfessionalismRating] = useState(5);
  const [review, setReview] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  if (!isOpen || !appointment) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await api.post('/feedback', {
        appointmentId: appointment._id,
        rating,
        communicationRating,
        professionalismRating,
        review,
      });

      setSubmitted(true);
      setTimeout(() => {
        if (onSuccess) onSuccess(res.data.feedback);
        onClose();
      }, 1500);
    } catch (err) {
      setError(err.message || 'Unable to submit review. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const getRatingLabel = (stars) => {
    switch (stars) {
      case 5:
        return 'Exceptional — Highly Recommended';
      case 4:
        return 'Very Good — Satisfactory';
      case 3:
        return 'Average — Met Expectations';
      case 2:
        return 'Below Average — Needs Improvement';
      case 1:
        return 'Poor — Unsatisfactory';
      default:
        return 'Select a rating';
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-slate-100 p-6 sm:p-8 space-y-6">
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          disabled={loading}
          className="absolute top-5 right-5 p-2 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {submitted ? (
          <div className="py-8 text-center space-y-3 animate-in zoom-in-95 duration-200">
            <div className="w-16 h-16 rounded-3xl bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold text-slate-900">Thank You for Your Feedback!</h3>
            <p className="text-xs text-slate-500 max-w-xs mx-auto">
              Your verified review helps other patients and supports Dr. {appointment.doctor?.user?.name}'s continuous care.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Header */}
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 text-amber-700 text-xs font-semibold mb-2">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Verified Patient Consultation</span>
              </div>
              <h2 className="text-lg font-bold text-slate-900">Rate Your Experience</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Dr. {appointment.doctor?.user?.name} • {appointment.doctor?.specialization} ({appointment.date})
              </p>
            </div>

            {error && (
              <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Overall Rating Stars */}
            <div className="p-4 rounded-2xl bg-amber-50/50 border border-amber-100 text-center space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-900 block">
                Overall Rating
              </span>
              <div className="flex items-center justify-center gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(0)}
                    onClick={() => setRating(star)}
                    className="p-1 text-amber-400 hover:scale-110 transition-transform cursor-pointer"
                  >
                    <Star
                      className={`w-7 h-7 ${
                        (hoverRating || rating) >= star
                          ? 'fill-amber-400 text-amber-400'
                          : 'text-slate-300'
                      }`}
                    />
                  </button>
                ))}
              </div>
              <p className="text-xs font-semibold text-amber-800">
                {getRatingLabel(hoverRating || rating)}
              </p>
            </div>

            {/* Sub-Criteria */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100 space-y-1.5">
                <span className="font-semibold text-slate-700 block">Communication</span>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setCommunicationRating(s)}
                      className="p-0.5 cursor-pointer"
                    >
                      <Star
                        className={`w-4 h-4 ${
                          communicationRating >= s
                            ? 'fill-cyan-500 text-cyan-500'
                            : 'text-slate-300'
                        }`}
                      />
                    </button>
                  ))}
                  <span className="text-[11px] text-slate-500 ml-1 font-semibold">
                    {communicationRating}/5
                  </span>
                </div>
              </div>

              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100 space-y-1.5">
                <span className="font-semibold text-slate-700 block">Professionalism</span>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setProfessionalismRating(s)}
                      className="p-0.5 cursor-pointer"
                    >
                      <Star
                        className={`w-4 h-4 ${
                          professionalismRating >= s
                            ? 'fill-teal-500 text-teal-500'
                            : 'text-slate-300'
                        }`}
                      />
                    </button>
                  ))}
                  <span className="text-[11px] text-slate-500 ml-1 font-semibold">
                    {professionalismRating}/5
                  </span>
                </div>
              </div>
            </div>

            {/* Written Review */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 flex items-center justify-between">
                <span>Written Review (Optional)</span>
                <span className="text-[11px] text-slate-400 font-normal">
                  {review.length}/1000
                </span>
              </label>
              <textarea
                value={review}
                onChange={(e) => setReview(e.target.value)}
                maxLength={1000}
                rows={3}
                placeholder="Share your experience: How was doctor attentiveness, explanation of treatment, and clinic environment?"
                className="w-full px-3.5 py-2.5 rounded-2xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 text-xs text-slate-800 placeholder:text-slate-400 resize-none transition"
              />
            </div>

            {/* Actions */}
            <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={onClose}
                disabled={loading}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition cursor-pointer"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={loading}
                className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-semibold shadow-md shadow-amber-500/20 flex items-center gap-1.5 transition disabled:opacity-50 cursor-pointer"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Submitting...</span>
                  </>
                ) : (
                  <>
                    <ThumbsUp className="w-4 h-4" />
                    <span>Submit Review</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default FeedbackModal;
