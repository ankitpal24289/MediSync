import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Ticket,
  Clock,
  Users,
  Building2,
  MapPin,
  ChevronLeft,
  Volume2,
  VolumeX,
  Play,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Radio,
  UserCheck,
  UserX,
  ArrowRight,
  Sparkles,
  Phone,
  ShieldCheck,
  Pause,
  RefreshCw
} from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../context/SocketContext';

// Synthesize pleasant chime using Web Audio API
const playChimeSound = () => {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(587.33, ctx.currentTime); // D5
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.15); // A5

    gain.gain.setValueAtTime(0.3, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.6);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + 0.6);
  } catch (err) {
    console.log('Audio playback prevented or unsupported:', err);
  }
};

export const ClinicQueuePage = () => {
  const { appointmentId, doctorId: paramDoctorId, date: paramDate } = useParams();
  const { user } = useAuth();
  const { socket, isConnected, joinQueue, leaveQueue } = useSocket();

  const [appointment, setAppointment] = useState(null);
  const [queueData, setQueueData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState('');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [specificTokenInput, setSpecificTokenInput] = useState('');
  const [lastUpdatedTime, setLastUpdatedTime] = useState(new Date());

  const previousTokenRef = useRef(null);

  // Resolved doctorId and date
  const doctorId = appointment?.doctor?._id || paramDoctorId;
  const date = appointment?.date || paramDate;

  // 1. Fetch appointment details if accessed via appointmentId
  useEffect(() => {
    if (!appointmentId) return;

    const fetchAppointment = async () => {
      try {
        const res = await api.get(`/appointments/${appointmentId}`);
        setAppointment(res.data.appointment);
      } catch (err) {
        setError(err.message || 'Failed to load appointment details.');
      }
    };

    fetchAppointment();
  }, [appointmentId]);

  // 2. Fetch Queue Data
  const fetchQueue = async () => {
    if (!doctorId || !date) return;
    try {
      const res = await api.get(`/queue/${doctorId}/${date}`);
      setQueueData(res.data);
      setLastUpdatedTime(new Date());

      // If token changed and sound is enabled, ring chime
      const currentToken = res.data.queue?.currentServingToken;
      if (
        previousTokenRef.current !== null &&
        previousTokenRef.current !== currentToken &&
        currentToken > 0
      ) {
        if (soundEnabled) playChimeSound();
      }
      previousTokenRef.current = currentToken;
    } catch (err) {
      setError(err.message || 'Failed to load live clinic queue.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (doctorId && date) {
      fetchQueue();
    }
  }, [doctorId, date]);

  // 3. Socket.IO Real-time Synchronization
  useEffect(() => {
    if (!doctorId || !date) return;

    // Join doctor's date queue room
    joinQueue(doctorId, date);

    // Listen for queue updates
    if (socket) {
      socket.on('queue:updated', () => {
        fetchQueue();
      });
    }

    // Auto-polling fallback every 10 seconds
    const interval = setInterval(fetchQueue, 10000);

    return () => {
      leaveQueue(doctorId, date);
      if (socket) socket.off('queue:updated');
      clearInterval(interval);
    };
  }, [doctorId, date, socket]);

  // Doctor Action: Call Next Patient
  const handleCallNext = async () => {
    setActionLoading(true);
    try {
      await api.post('/queue/call-next', { doctorId, date });
      await fetchQueue();
      if (soundEnabled) playChimeSound();
    } catch (err) {
      alert(err.message || 'Failed to call next patient.');
    } finally {
      setActionLoading(false);
    }
  };

  // Doctor Action: Call Specific Token
  const handleCallSpecific = async (e) => {
    e.preventDefault();
    const tokenNum = parseInt(specificTokenInput, 10);
    if (!tokenNum || isNaN(tokenNum)) return;

    setActionLoading(true);
    try {
      await api.post('/queue/call-token', {
        doctorId,
        date,
        tokenNumber: tokenNum,
      });
      setSpecificTokenInput('');
      await fetchQueue();
      if (soundEnabled) playChimeSound();
    } catch (err) {
      alert(err.message || `Failed to recall Token #${tokenNum}.`);
    } finally {
      setActionLoading(false);
    }
  };

  // Doctor Action: Mark Serving Patient Status
  const handleUpdateServingStatus = async (status) => {
    const servingApt = queueData?.queue?.servingAppointment;
    const aptId = servingApt?._id || servingApt;
    if (!aptId) return;

    setActionLoading(true);
    try {
      await api.put(`/appointments/${aptId}/status`, { status });
      await fetchQueue();
    } catch (err) {
      alert(err.message || 'Failed to update appointment status.');
    } finally {
      setActionLoading(false);
    }
  };

  // Doctor Action: Toggle Queue Pause
  const handleTogglePause = async () => {
    const newStatus = queueData?.queue?.status === 'paused' ? 'in_progress' : 'paused';
    setActionLoading(true);
    try {
      await api.put('/queue/status', { doctorId, date, status: newStatus });
      await fetchQueue();
    } catch (err) {
      alert(err.message || 'Failed to update queue state.');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-10 h-10 text-cyan-600 animate-spin" />
        <p className="text-xs sm:text-sm font-medium text-slate-500">
          Connecting to OPD Clinic Digital Queue...
        </p>
      </div>
    );
  }

  if (error || !queueData) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-4">
        <AlertCircle className="w-12 h-12 text-rose-500 mx-auto" />
        <h2 className="text-xl font-bold text-slate-900">Clinic Queue Unavailable</h2>
        <p className="text-xs sm:text-sm text-slate-500">{error || 'Session not found.'}</p>
        <Link
          to="/my-appointments"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-cyan-600 text-white text-xs font-semibold hover:bg-cyan-700 transition"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Back to My Appointments</span>
        </Link>
      </div>
    );
  }

  const { queue, doctor, summary, patientQueueInfo, appointments } = queueData;
  const isDoctorUser =
    user?.role === 'doctor' &&
    (doctor?._id === user?.profile?._id || user?.id === doctor?.user?._id);
  const myToken = patientQueueInfo?.myToken || appointment?.tokenNumber;
  const isMyTurn = myToken && myToken === queue.currentServingToken;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-in fade-in duration-200">
      {/* Top Navigation & Status Badge */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            to={user?.role === 'doctor' ? '/doctor/appointments' : '/my-appointments'}
            className="p-2.5 rounded-2xl bg-white border border-slate-200 hover:border-cyan-500 text-slate-600 hover:text-cyan-700 transition shadow-xs"
          >
            <ChevronLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Digital Clinic Queue
            </h1>
            <p className="text-xs text-slate-500">
              Live sequential token tracking for Dr. {doctor?.name} • Session: {date}
            </p>
          </div>
        </div>

        {/* Live sync controls */}
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            onClick={() => setSoundEnabled(!soundEnabled)}
            title={soundEnabled ? 'Mute Chime' : 'Unmute Chime'}
            className="p-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 transition"
          >
            {soundEnabled ? (
              <Volume2 className="w-4 h-4 text-cyan-600" />
            ) : (
              <VolumeX className="w-4 h-4 text-slate-400" />
            )}
          </button>

          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold ${
              isConnected
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                : 'bg-amber-50 text-amber-700 border-amber-200'
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                isConnected ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'
              }`}
            />
            <span>{isConnected ? 'Live Socket Sync' : 'Polling Sync'}</span>
          </span>

          <button
            onClick={fetchQueue}
            title="Refresh now"
            className="p-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 transition"
          >
            <RefreshCw className="w-4 h-4 text-slate-500 hover:rotate-180 transition-transform" />
          </button>
        </div>
      </div>

      {/* CALLING PATIENT ALERT BANNER (If it's patient's turn) */}
      {isMyTurn && (
        <div className="p-6 rounded-3xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-xl flex flex-col sm:flex-row items-center justify-between gap-4 animate-bounce">
          <div className="flex items-center gap-4 text-center sm:text-left">
            <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-xs flex items-center justify-center font-black text-3xl">
              <Sparkles className="w-7 h-7" />
            </div>
            <div>
              <span className="text-xs uppercase tracking-wider font-extrabold text-emerald-100">
                It&apos;s Your Turn!
              </span>
              <h2 className="text-2xl sm:text-3xl font-black">
                Token #{myToken} is Being Served!
              </h2>
              <p className="text-xs text-emerald-100">
                Please proceed directly to Dr. {doctor?.name}&apos;s consultation chamber.
              </p>
            </div>
          </div>
          <div className="px-5 py-2.5 rounded-2xl bg-white text-emerald-800 font-extrabold text-xs shadow-md">
            Consultation In Progress
          </div>
        </div>
      )}

      {/* Main Queue Dashboard: Now Serving vs Patient's Token */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Card 1: Currently Serving Token */}
        <div className="bg-gradient-to-br from-cyan-600 to-teal-700 rounded-3xl p-6 text-white shadow-lg space-y-4 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-cyan-200 flex items-center gap-1.5">
              <Radio className="w-3.5 h-3.5 animate-pulse text-cyan-300" />
              <span>Now Serving</span>
            </span>
            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white/20 capitalize">
              {queue.status.replace('_', ' ')}
            </span>
          </div>

          <div className="text-center py-2">
            <div className="text-6xl font-black tracking-tight text-white drop-shadow-sm">
              #{queue.currentServingToken || '--'}
            </div>
            <p className="text-xs text-cyan-100 mt-1">
              {queue.currentServingToken === 0
                ? 'Session not yet called'
                : `Active at Dr. ${doctor?.name}'s Desk`}
            </p>
          </div>

          <div className="pt-2 border-t border-white/20 flex items-center justify-between text-[11px] text-cyan-100">
            <span>Average time/slot</span>
            <span className="font-bold">{queue.avgConsultationMinutes || 20} mins</span>
          </div>
        </div>

        {/* Card 2: Patient's Personal Token Status (If patient has appointment) */}
        {myToken ? (
          <div
            className={`rounded-3xl p-6 border shadow-xs space-y-4 ${
              isMyTurn
                ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                : 'bg-white border-slate-200 text-slate-800'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Your Assigned Token
              </span>
              <span className="text-xs font-bold text-cyan-700 bg-cyan-50 px-2 py-0.5 rounded-full border border-cyan-200">
                You
              </span>
            </div>

            <div className="text-center py-2">
              <div className="text-6xl font-black tracking-tight text-cyan-700">
                #{myToken}
              </div>
              <p className="text-xs text-slate-500 mt-1">
                {isMyTurn
                  ? 'Your Turn Now!'
                  : myToken < queue.currentServingToken
                  ? 'Token already called'
                  : 'Waiting in OPD queue'}
              </p>
            </div>

            <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs font-medium text-slate-600">
              <span>Appointment Slot:</span>
              <span className="font-bold text-slate-900">
                {patientQueueInfo?.timeSlot?.startTime || appointment?.timeSlot?.startTime || '--:--'}
              </span>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-3xl p-6 border border-slate-200 text-slate-800 shadow-xs space-y-4">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block">
              Patient Token
            </span>
            <div className="text-center py-6 text-slate-400">
              <Ticket className="w-10 h-10 mx-auto mb-2 opacity-50" />
              <p className="text-xs">No active appointment token found for this session.</p>
            </div>
          </div>
        )}

        {/* Card 3: Patients Ahead */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200 text-slate-800 shadow-xs space-y-4">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block">
            Queue Position
          </span>

          <div className="text-center py-2">
            <div className="text-6xl font-black tracking-tight text-slate-900">
              {patientQueueInfo ? patientQueueInfo.patientsAhead : summary.waitingCount}
            </div>
            <p className="text-xs text-slate-500 mt-1">
              {patientQueueInfo ? 'Patients ahead of you' : 'Patients currently waiting'}
            </p>
          </div>

          <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Total Issued Tokens</span>
            <span className="font-bold text-slate-900">#{summary.totalTokens}</span>
          </div>
        </div>

        {/* Card 4: Estimated Waiting Time */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200 text-slate-800 shadow-xs space-y-4">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block">
            Estimated Wait
          </span>

          <div className="text-center py-2">
            <div className="text-5xl font-black tracking-tight text-slate-900">
              {patientQueueInfo ? `~${patientQueueInfo.estimatedWaitMinutes}m` : '--'}
            </div>
            <p className="text-xs text-slate-500 mt-1">
              {isMyTurn ? 'Immediate consultation' : 'Based on average doctor duration'}
            </p>
          </div>

          <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Completed Today</span>
            <span className="font-bold text-emerald-600">{summary.completedCount} attended</span>
          </div>
        </div>
      </div>

      {/* DOCTOR CONTROL CONSOLE (Visible if Doctor/Admin) */}
      {isDoctorUser && (
        <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 space-y-6 shadow-xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-cyan-400 bg-cyan-950 px-2.5 py-1 rounded-full border border-cyan-800">
                Doctor Controls
              </span>
              <h3 className="text-lg font-bold text-white mt-2">
                Outpatient Queue Management Console
              </h3>
              <p className="text-xs text-slate-400">
                Call sequential tokens, record attendance, and manage consultation flow.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={actionLoading}
                onClick={handleTogglePause}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
              >
                {queue.status === 'paused' ? (
                  <>
                    <Play className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Resume Queue</span>
                  </>
                ) : (
                  <>
                    <Pause className="w-3.5 h-3.5 text-amber-400" />
                    <span>Pause Queue</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Action Row */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* Primary Action: Call Next Patient */}
            <button
              type="button"
              disabled={actionLoading || queue.status === 'completed'}
              onClick={handleCallNext}
              className="py-4 px-6 rounded-2xl bg-cyan-600 hover:bg-cyan-500 text-white font-extrabold text-sm shadow-lg shadow-cyan-600/30 flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-50"
            >
              {actionLoading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <>
                  <Volume2 className="w-5 h-5" />
                  <span>Call Next Patient</span>
                </>
              )}
            </button>

            {/* Current Patient Actions */}
            {queue.currentServingToken > 0 && (
              <>
                <button
                  type="button"
                  disabled={actionLoading}
                  onClick={() => handleUpdateServingStatus('completed')}
                  className="py-4 px-6 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-50"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Mark Token #{queue.currentServingToken} Completed</span>
                </button>

                <button
                  type="button"
                  disabled={actionLoading}
                  onClick={() => handleUpdateServingStatus('no_show')}
                  className="py-4 px-6 rounded-2xl bg-slate-800 hover:bg-rose-950 hover:text-rose-300 border border-slate-700 text-slate-300 font-bold text-xs flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-50"
                >
                  <UserX className="w-4 h-4" />
                  <span>Mark #{queue.currentServingToken} No-Show</span>
                </button>
              </>
            )}
          </div>

          {/* Specific Token Recall Form */}
          <form
            onSubmit={handleCallSpecific}
            className="pt-2 border-t border-slate-800 flex items-center gap-3 text-xs"
          >
            <span className="text-slate-400">Recall specific token:</span>
            <input
              type="number"
              min="1"
              max="200"
              value={specificTokenInput}
              onChange={(e) => setSpecificTokenInput(e.target.value)}
              placeholder="e.g. 5"
              className="w-24 px-3 py-1.5 rounded-xl bg-slate-800 border border-slate-700 text-white font-mono focus:outline-none focus:border-cyan-500"
            />
            <button
              type="submit"
              disabled={actionLoading || !specificTokenInput}
              className="px-4 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold transition cursor-pointer"
            >
              Recall
            </button>
          </form>
        </div>
      )}

      {/* Visual Token Progression Sequence */}
      <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 space-y-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-100">
          <div>
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Ticket className="w-4 h-4 text-cyan-600" />
              <span>Token Progression Sequence</span>
            </h3>
            <p className="text-xs text-slate-500">
              Real-time sequence of issued Outpatient tokens for today&apos;s session.
            </p>
          </div>
          <div className="flex items-center gap-3 text-xs">
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-md bg-emerald-500" /> Attended
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-md bg-cyan-600 animate-pulse" /> Serving
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-md bg-slate-200" /> Waiting
            </span>
          </div>
        </div>

        {appointments.length === 0 ? (
          <p className="text-xs text-slate-400 text-center py-6">
            No outpatient tokens booked for this session yet.
          </p>
        ) : (
          <div className="flex flex-wrap gap-2.5">
            {appointments.map((apt) => {
              const isServing = apt.tokenNumber === queue.currentServingToken;
              const isMine = apt.tokenNumber === myToken;
              const isCompleted = apt.status === 'completed';
              const isNoShow = apt.status === 'no_show';
              const isWaiting = !isCompleted && !isNoShow && !isServing;

              return (
                <div
                  key={apt._id}
                  className={`px-4 py-3 rounded-2xl border text-center transition-all flex flex-col items-center min-w-[90px] ${
                    isServing
                      ? 'bg-cyan-600 border-cyan-600 text-white shadow-md ring-4 ring-cyan-500/20 scale-105'
                      : isMine
                      ? 'bg-amber-50 border-amber-400 text-amber-900 ring-2 ring-amber-400/40 font-bold'
                      : isCompleted
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                      : isNoShow
                      ? 'bg-slate-100 border-slate-200 text-slate-400 line-through'
                      : 'bg-white border-slate-200 text-slate-700'
                  }`}
                >
                  <span className="text-[10px] uppercase font-bold tracking-wider opacity-75">
                    {isServing
                      ? 'Serving'
                      : isMine
                      ? 'Your Token'
                      : isCompleted
                      ? 'Done'
                      : isNoShow
                      ? 'No Show'
                      : 'Waiting'}
                  </span>
                  <span className="text-lg font-black mt-0.5">#{apt.tokenNumber}</span>
                  <span className="text-[10px] mt-0.5 font-mono truncate max-w-[80px]">
                    {apt.timeSlot?.startTime}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Clinic Details & Contact Card */}
      {doctor.clinicAddress && (
        <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 space-y-4 shadow-xs">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-cyan-50 text-cyan-600 flex items-center justify-center shrink-0">
              <Building2 className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-bold text-slate-900">
                {doctor.clinicName || 'Outpatient Department'}
              </h3>
              <p className="text-xs text-slate-600 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span>
                  {doctor.clinicAddress.street}, {doctor.clinicAddress.city},{' '}
                  {doctor.clinicAddress.state} - {doctor.clinicAddress.zipCode}
                </span>
              </p>
              <p className="text-[11px] text-slate-400 pt-1">
                Please present your digital token number at the reception desk when arriving.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ClinicQueuePage;
