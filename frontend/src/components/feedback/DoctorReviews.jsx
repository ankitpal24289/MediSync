import React, { useState, useEffect } from 'react';
import {
  Star,
  MessageSquare,
  ThumbsUp,
  ShieldCheck,
  Calendar,
  CornerDownRight,
  Loader2,
} from 'lucide-react';
import api from '../../services/api';

export const DoctorReviews = ({ doctorId, doctorName }) => {
  const [reviews, setReviews] = useState([]);
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!doctorId) return;
    const fetchReviews = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/feedback/doctor/${doctorId}`);
        setReviews(res.data.reviews || []);
        setMetrics(res.data.metrics || null);
      } catch (err) {
        console.error('Error fetching doctor reviews:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchReviews();
  }, [doctorId]);

  if (loading) {
    return (
      <div className="py-12 flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-cyan-600" />
      </div>
    );
  }

  const totalReviews = reviews.length;
  const avgOverall = metrics?.avgOverall || 0;
  const distribution = metrics?.distribution || { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };

  return (
    <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <span>Patient Reviews & Ratings</span>
            <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 text-xs font-bold">
              {totalReviews} {totalReviews === 1 ? 'Review' : 'Reviews'}
            </span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Verified ratings from completed consultations with Dr. {doctorName}
          </p>
        </div>
      </div>

      {totalReviews === 0 ? (
        <div className="py-10 text-center space-y-2">
          <MessageSquare className="w-8 h-8 text-slate-300 mx-auto" />
          <p className="text-xs font-semibold text-slate-600">No patient reviews yet</p>
          <p className="text-[11px] text-slate-400 max-w-xs mx-auto">
            Reviews from verified patients who complete an appointment with Dr. {doctorName} will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Summary Scorecard */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 p-5 rounded-2xl bg-amber-50/40 border border-amber-100/80">
            {/* Big Score */}
            <div className="flex flex-col items-center justify-center text-center p-3 sm:border-r border-amber-100">
              <span className="text-4xl font-extrabold text-slate-900">
                {avgOverall.toFixed(1)}
              </span>
              <div className="flex items-center gap-1 my-1">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star
                    key={s}
                    className={`w-4 h-4 ${
                      avgOverall >= s ? 'fill-amber-400 text-amber-400' : 'text-slate-300'
                    }`}
                  />
                ))}
              </div>
              <span className="text-xs font-medium text-slate-500">
                Out of 5 stars ({totalReviews} verified)
              </span>
            </div>

            {/* Sub-Criteria */}
            <div className="flex flex-col justify-center space-y-3 sm:border-r border-amber-100 px-2">
              <div>
                <div className="flex items-center justify-between text-xs font-semibold text-slate-700 mb-1">
                  <span>Communication</span>
                  <span className="text-cyan-700 font-bold">
                    {metrics?.avgCommunication?.toFixed(1) || avgOverall.toFixed(1)}/5
                  </span>
                </div>
                <div className="w-full bg-slate-200 rounded-full h-1.5 overflow-hidden">
                  <div
                    className="bg-cyan-600 h-1.5 rounded-full"
                    style={{
                      width: `${((metrics?.avgCommunication || avgOverall) / 5) * 100}%`,
                    }}
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs font-semibold text-slate-700 mb-1">
                  <span>Professionalism</span>
                  <span className="text-teal-700 font-bold">
                    {metrics?.avgProfessionalism?.toFixed(1) || avgOverall.toFixed(1)}/5
                  </span>
                </div>
                <div className="w-full bg-slate-200 rounded-full h-1.5 overflow-hidden">
                  <div
                    className="bg-teal-600 h-1.5 rounded-full"
                    style={{
                      width: `${((metrics?.avgProfessionalism || avgOverall) / 5) * 100}%`,
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Distribution */}
            <div className="space-y-1.5 justify-center flex flex-col px-2">
              {[5, 4, 3, 2, 1].map((star) => {
                const count = distribution[star] || 0;
                const pct = totalReviews > 0 ? (count / totalReviews) * 100 : 0;
                return (
                  <div key={star} className="flex items-center gap-2 text-[11px] text-slate-600">
                    <span className="w-4 font-bold text-slate-700">{star}★</span>
                    <div className="flex-1 bg-slate-200 rounded-full h-1.5 overflow-hidden">
                      <div
                        className="bg-amber-400 h-1.5 rounded-full"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="w-6 text-right text-slate-400">{count}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Individual Reviews */}
          <div className="divide-y divide-slate-100 space-y-4 pt-2">
            {reviews.map((r) => (
              <div key={r._id} className="pt-4 first:pt-0 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-cyan-100 text-cyan-800 font-bold text-xs flex items-center justify-center">
                      {r.patient?.user?.name?.charAt(0) || 'P'}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="text-xs font-bold text-slate-900">
                          {r.patient?.user?.name || 'Verified Patient'}
                        </h4>
                        <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                          <ShieldCheck className="w-3 h-3 text-emerald-600" />
                          <span>Verified Visit</span>
                        </span>
                      </div>
                      <span className="text-[10px] text-slate-400 block mt-0.5">
                        {new Date(r.createdAt).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </span>
                    </div>
                  </div>

                  {/* Stars */}
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star
                        key={s}
                        className={`w-3.5 h-3.5 ${
                          r.rating >= s ? 'fill-amber-400 text-amber-400' : 'text-slate-200'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                {/* Review Text */}
                {r.review && (
                  <p className="text-xs text-slate-700 leading-relaxed pl-12">
                    "{r.review}"
                  </p>
                )}

                {/* Doctor Response Card */}
                {r.doctorResponse?.response && (
                  <div className="ml-12 p-3.5 rounded-2xl bg-cyan-50/50 border border-cyan-100 space-y-1">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-cyan-900">
                      <CornerDownRight className="w-3.5 h-3.5 text-cyan-700" />
                      <span>Response from Dr. {doctorName}</span>
                      <span className="text-[10px] font-normal text-slate-400 ml-auto">
                        {new Date(r.doctorResponse.respondedAt).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-xs text-cyan-950 pl-5">
                      {r.doctorResponse.response}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default DoctorReviews;
