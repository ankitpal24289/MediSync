import React, {
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';

import { useParams, Link } from 'react-router-dom';

import {
  Video,
  VideoOff,
  Mic,
  MicOff,
  PhoneOff,
  Share2,
  CheckCircle2,
  AlertCircle,
  FileText,
  User,
  HeartPulse,
  Loader2,
  ShieldCheck,
  ChevronLeft,
} from 'lucide-react';

import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../context/SocketContext';

export const ConsultationRoomPage = () => {
  const { appointmentId } = useParams();

  const { user } = useAuth();

  const {
    socket,
    joinConsultation,
    leaveConsultation,
  } = useSocket();

  // ==========================================================
  // APPOINTMENT STATE
  // ==========================================================

  const [appointment, setAppointment] =
    useState(null);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState('');

  // ==========================================================
  // MEDIA STATE
  // ==========================================================

  const [localStream, setLocalStream] =
    useState(null);

  const [remoteStream, setRemoteStream] =
    useState(null);

  const [isMicOn, setIsMicOn] =
    useState(true);

  const [isCamOn, setIsCamOn] =
    useState(true);

  const [isScreenSharing, setIsScreenSharing] =
    useState(false);

  const [peerConnected, setPeerConnected] =
    useState(false);

  const [mediaError, setMediaError] =
    useState('');

  const [consultationFull, setConsultationFull] =
    useState(false);

  // ==========================================================
  // CLINICAL STATE
  // ==========================================================

  const [prescriptionNotes, setPrescriptionNotes] =
    useState('');

  const [consultationNotes, setConsultationNotes] =
    useState('');

  const [submittingNotes, setSubmittingNotes] =
    useState(false);

  const [completedSuccess, setCompletedSuccess] =
    useState(false);

  // ==========================================================
  // VIDEO REFERENCES
  // ==========================================================

  const localVideoRef =
    useRef(null);

  const remoteVideoRef =
    useRef(null);

  // ==========================================================
  // WEBRTC REFERENCES
  // ==========================================================

  const peerConnectionRef =
    useRef(null);

  const remotePeerIdRef =
    useRef(null);

  const localStreamRef =
    useRef(null);

  const screenStreamRef =
    useRef(null);

  const pendingIceCandidatesRef =
    useRef([]);

  const pendingOfferRef =
    useRef(null);

  const shouldInitiateRef =
    useRef(false);

  // ==========================================================
  // FETCH APPOINTMENT
  // ==========================================================

  const fetchAppointment = async () => {
    setLoading(true);
    setError('');

    try {
      const res = await api.get(
        `/appointments/${appointmentId}`
      );

      const data = res.data.appointment;

      setAppointment(data);

      if (data.prescriptionNotes) {
        setPrescriptionNotes(
          data.prescriptionNotes
        );
      }

      if (data.consultationNotes) {
        setConsultationNotes(
          data.consultationNotes
        );
      }

      if (data.status === 'completed') {
        setCompletedSuccess(true);
      }
    } catch (err) {
      console.error(
        '[Consultation] Appointment error:',
        err
      );

      setError(
        err.message ||
          'Could not load consultation record.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (appointmentId) {
      fetchAppointment();
    }
  }, [appointmentId]);

  // ==========================================================
  // START CAMERA + MICROPHONE
  // ==========================================================

  useEffect(() => {
    let streamInstance = null;

    const startMedia = async () => {
      try {
        if (
          !navigator.mediaDevices ||
          !navigator.mediaDevices.getUserMedia
        ) {
          throw new Error(
            'Camera and microphone are not supported by this browser.'
          );
        }

        const stream =
          await navigator.mediaDevices.getUserMedia({
            video: true,
            audio: true,
          });

        streamInstance = stream;

        localStreamRef.current = stream;

        setLocalStream(stream);

        setIsCamOn(true);
        setIsMicOn(true);

        setMediaError('');

        if (localVideoRef.current) {
          localVideoRef.current.srcObject =
            stream;
        }

        console.log(
          '[MediSync WebRTC] Local camera and microphone ready.'
        );
      } catch (err) {
        console.error(
          '[MediSync WebRTC] Camera/Microphone error:',
          err
        );

        setMediaError(
          'Camera or microphone access was denied. Please allow both permissions and reload the page.'
        );
      }
    };

    startMedia();

    return () => {
      if (streamInstance) {
        streamInstance
          .getTracks()
          .forEach((track) => {
            track.stop();
          });
      }
    };
  }, []);

  // ==========================================================
  // ATTACH LOCAL VIDEO
  // ==========================================================

  useEffect(() => {
    if (
      localVideoRef.current &&
      localStream
    ) {
      localVideoRef.current.srcObject =
        localStream;
    }
  }, [localStream]);

  // ==========================================================
  // ATTACH REMOTE VIDEO
  // ==========================================================

  useEffect(() => {
    if (
      remoteVideoRef.current &&
      remoteStream
    ) {
      remoteVideoRef.current.srcObject =
        remoteStream;

      remoteVideoRef.current
        .play()
        .catch(() => {
          console.log(
            '[MediSync WebRTC] Browser waiting for user interaction before remote playback.'
          );
        });
    }
  }, [remoteStream]);

  // ==========================================================
  // CLOSE PEER CONNECTION
  // ==========================================================

  const closePeerConnection =
    useCallback(() => {
      if (peerConnectionRef.current) {
        peerConnectionRef.current.onicecandidate =
          null;

        peerConnectionRef.current.ontrack =
          null;

        peerConnectionRef.current.onconnectionstatechange =
          null;

        peerConnectionRef.current.close();

        peerConnectionRef.current =
          null;
      }

      pendingIceCandidatesRef.current = [];

      pendingOfferRef.current = null;

      remotePeerIdRef.current = null;

      shouldInitiateRef.current = false;

      setRemoteStream(null);

      setPeerConnected(false);
    }, []);

  // ==========================================================
  // CREATE WEBRTC PEER CONNECTION
  // ==========================================================

  const createPeerConnection =
    useCallback(
      (peerId) => {
        if (
          !socket ||
          !appointmentId ||
          !peerId
        ) {
          return null;
        }

        // Reuse existing connection
        if (peerConnectionRef.current) {
          return peerConnectionRef.current;
        }

        const peerConnection =
          new RTCPeerConnection({
            iceServers: [
              {
                urls:
                  'stun:stun.l.google.com:19302',
              },
              {
                urls:
                  'stun:stun1.l.google.com:19302',
              },
            ],
          });

        peerConnectionRef.current =
          peerConnection;

        remotePeerIdRef.current =
          peerId;

        // ----------------------------------------------------
        // ADD CAMERA + MICROPHONE TRACKS
        // ----------------------------------------------------

        const currentLocalStream =
          localStreamRef.current;

        if (currentLocalStream) {
          currentLocalStream
            .getTracks()
            .forEach((track) => {
              peerConnection.addTrack(
                track,
                currentLocalStream
              );
            });
        }

        // ----------------------------------------------------
        // RECEIVE REMOTE TRACKS
        // ----------------------------------------------------

        peerConnection.ontrack = (
          event
        ) => {
          const incomingStream =
            event.streams?.[0];

          if (incomingStream) {
            console.log(
              '[MediSync WebRTC] Remote stream received.'
            );

            setRemoteStream(
              incomingStream
            );

            setPeerConnected(true);
          }
        };

        // ----------------------------------------------------
        // ICE CANDIDATES
        // ----------------------------------------------------

        peerConnection.onicecandidate =
          (event) => {
            if (
              event.candidate &&
              remotePeerIdRef.current
            ) {
              socket.emit(
                'webrtc:ice-candidate',
                {
                  appointmentId,
                  targetPeerId:
                    remotePeerIdRef.current,
                  candidate:
                    event.candidate,
                }
              );
            }
          };

        // ----------------------------------------------------
        // CONNECTION STATE
        // ----------------------------------------------------

        peerConnection.onconnectionstatechange =
          () => {
            const state =
              peerConnection.connectionState;

            console.log(
              '[MediSync WebRTC] Connection state:',
              state
            );

            if (
              state === 'connected'
            ) {
              setPeerConnected(true);
            }

            if (
              state === 'failed' ||
              state === 'disconnected' ||
              state === 'closed'
            ) {
              setPeerConnected(false);
            }
          };

        return peerConnection;
      },
      [socket, appointmentId]
    );

  // ==========================================================
  // FLUSH ICE CANDIDATES
  // ==========================================================

  const flushPendingIceCandidates =
    useCallback(async () => {
      const peerConnection =
        peerConnectionRef.current;

      if (
        !peerConnection ||
        !peerConnection.remoteDescription
      ) {
        return;
      }

      const candidates = [
        ...pendingIceCandidatesRef.current,
      ];

      pendingIceCandidatesRef.current =
        [];

      for (const candidate of candidates) {
        try {
          await peerConnection.addIceCandidate(
            candidate
          );
        } catch (err) {
          console.warn(
            '[MediSync WebRTC] ICE candidate error:',
            err
          );
        }
      }
    }, []);

  // ==========================================================
  // CREATE OFFER
  // ==========================================================

  const createOffer =
    useCallback(
      async (peerId) => {
        if (
          !socket ||
          !appointmentId ||
          !peerId ||
          !localStreamRef.current
        ) {
          return;
        }

        try {
          const peerConnection =
            createPeerConnection(peerId);

          if (!peerConnection) {
            return;
          }

          const offer =
            await peerConnection.createOffer({
              offerToReceiveAudio: true,
              offerToReceiveVideo: true,
            });

          await peerConnection.setLocalDescription(
            offer
          );

          socket.emit(
            'webrtc:offer',
            {
              appointmentId,
              targetPeerId: peerId,
              offer,
            }
          );

          console.log(
            '[MediSync WebRTC] Offer sent.'
          );
        } catch (err) {
          console.error(
            '[MediSync WebRTC] Offer creation failed:',
            err
          );
        }
      },
      [
        socket,
        appointmentId,
        createPeerConnection,
      ]
    );

  // ==========================================================
  // HANDLE OFFER
  // ==========================================================

  const handleOffer =
    useCallback(
      async ({
        fromPeerId,
        offer,
      }) => {
        if (
          !socket ||
          !appointmentId ||
          !fromPeerId ||
          !offer
        ) {
          return;
        }

        // If camera/mic is not ready yet,
        // save the offer and process it later.
        if (!localStreamRef.current) {
          pendingOfferRef.current = {
            fromPeerId,
            offer,
          };

          return;
        }

        try {
          const peerConnection =
            createPeerConnection(
              fromPeerId
            );

          if (!peerConnection) {
            return;
          }

          remotePeerIdRef.current =
            fromPeerId;

          await peerConnection.setRemoteDescription(
            new RTCSessionDescription(
              offer
            )
          );

          await flushPendingIceCandidates();

          const answer =
            await peerConnection.createAnswer();

          await peerConnection.setLocalDescription(
            answer
          );

          socket.emit(
            'webrtc:answer',
            {
              appointmentId,
              targetPeerId:
                fromPeerId,
              answer,
            }
          );

          console.log(
            '[MediSync WebRTC] Answer sent.'
          );
        } catch (err) {
          console.error(
            '[MediSync WebRTC] Offer handling failed:',
            err
          );
        }
      },
      [
        socket,
        appointmentId,
        createPeerConnection,
        flushPendingIceCandidates,
      ]
    );

  // ==========================================================
  // HANDLE ANSWER
  // ==========================================================

  const handleAnswer =
    useCallback(
      async ({
        fromPeerId,
        answer,
      }) => {
        if (
          !peerConnectionRef.current ||
          !fromPeerId ||
          !answer
        ) {
          return;
        }

        try {
          remotePeerIdRef.current =
            fromPeerId;

          await peerConnectionRef.current.setRemoteDescription(
            new RTCSessionDescription(
              answer
            )
          );

          await flushPendingIceCandidates();

          console.log(
            '[MediSync WebRTC] Answer received.'
          );
        } catch (err) {
          console.error(
            '[MediSync WebRTC] Answer handling failed:',
            err
          );
        }
      },
      [flushPendingIceCandidates]
    );

  // ==========================================================
  // HANDLE ICE CANDIDATE
  // ==========================================================

  const handleIceCandidate =
    useCallback(
      async ({
        fromPeerId,
        candidate,
      }) => {
        if (
          !fromPeerId ||
          !candidate
        ) {
          return;
        }

        remotePeerIdRef.current =
          fromPeerId;

        const peerConnection =
          peerConnectionRef.current;

        if (
          !peerConnection ||
          !peerConnection.remoteDescription
        ) {
          pendingIceCandidatesRef.current.push(
            candidate
          );

          return;
        }

        try {
          await peerConnection.addIceCandidate(
            candidate
          );
        } catch (err) {
          console.warn(
            '[MediSync WebRTC] Could not add ICE candidate:',
            err
          );
        }
      },
      []
    );

  // ==========================================================
  // SOCKET.IO + WEBRTC SIGNALING
  // ==========================================================

  useEffect(() => {
    if (
      !appointmentId ||
      !socket
    ) {
      return;
    }

    // --------------------------------------------------------
    // CONSULTATION UPDATE
    // --------------------------------------------------------

    const handleConsultationUpdated =
      (data) => {
        if (
          data.status ===
          'completed'
        ) {
          setCompletedSuccess(true);

          if (
            data.prescriptionNotes
          ) {
            setPrescriptionNotes(
              data.prescriptionNotes
            );
          }

          if (
            data.consultationNotes
          ) {
            setConsultationNotes(
              data.consultationNotes
            );
          }
        }
      };

    // --------------------------------------------------------
    // EXISTING PEER
    // --------------------------------------------------------

    const handlePeers =
      ({ peers = [] }) => {
        if (
          peers.length === 0
        ) {
          return;
        }

        const peerId =
          peers[0];

        remotePeerIdRef.current =
          peerId;

        // New participant becomes offerer
        shouldInitiateRef.current =
          true;

        setPeerConnected(false);

        if (
          localStreamRef.current
        ) {
          createOffer(peerId);
        }
      };

    // --------------------------------------------------------
    // NEW PEER JOINED
    // --------------------------------------------------------

    const handlePeerJoined =
      ({ peerId }) => {
        remotePeerIdRef.current =
          peerId;

        // Existing participant waits
        // for the new participant's offer.
        shouldInitiateRef.current =
          false;

        setPeerConnected(false);

        console.log(
          '[MediSync WebRTC] Participant joined.'
        );
      };

    // --------------------------------------------------------
    // PEER LEFT
    // --------------------------------------------------------

    const handlePeerLeft =
      ({ peerId }) => {
        if (
          !remotePeerIdRef.current ||
          remotePeerIdRef.current ===
            peerId
        ) {
          closePeerConnection();
        }
      };

    // --------------------------------------------------------
    // ROOM FULL
    // --------------------------------------------------------

    const handleRoomFull =
      () => {
        setConsultationFull(true);

        setError(
          'This consultation already has two participants connected.'
        );
      };

    // --------------------------------------------------------
    // SOCKET RECONNECT
    // --------------------------------------------------------

    const handleSocketConnect =
      () => {
        joinConsultation(
          appointmentId
        );
      };

    // --------------------------------------------------------
    // REGISTER EVENTS
    // --------------------------------------------------------

    socket.on(
      'connect',
      handleSocketConnect
    );

    socket.on(
      'consultation:updated',
      handleConsultationUpdated
    );

    socket.on(
      'consultation:peers',
      handlePeers
    );

    socket.on(
      'consultation:peer-joined',
      handlePeerJoined
    );

    socket.on(
      'consultation:peer-left',
      handlePeerLeft
    );

    socket.on(
      'consultation:full',
      handleRoomFull
    );

    socket.on(
      'webrtc:offer',
      handleOffer
    );

    socket.on(
      'webrtc:answer',
      handleAnswer
    );

    socket.on(
      'webrtc:ice-candidate',
      handleIceCandidate
    );

    // --------------------------------------------------------
    // JOIN CONSULTATION
    // --------------------------------------------------------

    joinConsultation(
      appointmentId
    );

    // --------------------------------------------------------
    // CLEANUP
    // --------------------------------------------------------

    return () => {
      leaveConsultation(
        appointmentId
      );

      socket.off(
        'connect',
        handleSocketConnect
      );

      socket.off(
        'consultation:updated',
        handleConsultationUpdated
      );

      socket.off(
        'consultation:peers',
        handlePeers
      );

      socket.off(
        'consultation:peer-joined',
        handlePeerJoined
      );

      socket.off(
        'consultation:peer-left',
        handlePeerLeft
      );

      socket.off(
        'consultation:full',
        handleRoomFull
      );

      socket.off(
        'webrtc:offer',
        handleOffer
      );

      socket.off(
        'webrtc:answer',
        handleAnswer
      );

      socket.off(
        'webrtc:ice-candidate',
        handleIceCandidate
      );

      closePeerConnection();
    };
  }, [
    appointmentId,
    socket,
    joinConsultation,
    leaveConsultation,
    createOffer,
    handleOffer,
    handleAnswer,
    handleIceCandidate,
    closePeerConnection,
  ]);

  // ==========================================================
  // WHEN MEDIA BECOMES AVAILABLE
  // ==========================================================

  useEffect(() => {
    if (!localStream) {
      return;
    }

    const peerConnection =
      peerConnectionRef.current;

    // Add tracks if connection already exists
    if (peerConnection) {
      const existingTrackIds =
        new Set(
          peerConnection
            .getSenders()
            .map(
              (sender) =>
                sender.track?.id
            )
            .filter(Boolean)
        );

      localStream
        .getTracks()
        .forEach((track) => {
          if (
            !existingTrackIds.has(
              track.id
            )
          ) {
            peerConnection.addTrack(
              track,
              localStream
            );
          }
        });
    }

    // Process delayed offer
    if (
      pendingOfferRef.current
    ) {
      const pendingOffer =
        pendingOfferRef.current;

      pendingOfferRef.current =
        null;

      handleOffer(
        pendingOffer
      );

      return;
    }

    // Process delayed offer creation
    if (
      shouldInitiateRef.current &&
      remotePeerIdRef.current &&
      !peerConnectionRef.current
    ) {
      createOffer(
        remotePeerIdRef.current
      );
    }
  }, [
    localStream,
    createOffer,
    handleOffer,
  ]);

  // ==========================================================
  // MIC TOGGLE
  // ==========================================================

  const handleToggleMic = () => {
    if (localStream) {
      const audioTrack =
        localStream.getAudioTracks()[0];

      if (audioTrack) {
        audioTrack.enabled =
          !audioTrack.enabled;

        setIsMicOn(
          audioTrack.enabled
        );

        return;
      }
    }

    setIsMicOn(
      (previous) => !previous
    );
  };

  // ==========================================================
  // CAMERA TOGGLE
  // ==========================================================

  const handleToggleCam = () => {
    if (localStream) {
      const videoTrack =
        localStream.getVideoTracks()[0];

      if (videoTrack) {
        videoTrack.enabled =
          !videoTrack.enabled;

        setIsCamOn(
          videoTrack.enabled
        );

        return;
      }
    }

    setIsCamOn(
      (previous) => !previous
    );
  };

  // ==========================================================
  // SCREEN SHARING
  // ==========================================================

  const handleToggleScreenShare =
    async () => {
      const peerConnection =
        peerConnectionRef.current;

      // ------------------------------------------------------
      // STOP SCREEN SHARING
      // ------------------------------------------------------

      if (isScreenSharing) {
        const screenStream =
          screenStreamRef.current;

        const screenTrack =
          screenStream?.getVideoTracks?.()[0];

        const cameraTrack =
          localStreamRef.current?.getVideoTracks?.()[0];

        if (
          peerConnection &&
          cameraTrack
        ) {
          const sender =
            peerConnection
              .getSenders()
              .find(
                (item) =>
                  item.track?.kind ===
                  'video'
              );

          if (sender) {
            await sender.replaceTrack(
              cameraTrack
            );
          }
        }

        if (screenTrack) {
          screenTrack.stop();
        }

        screenStreamRef.current =
          null;

        setIsScreenSharing(false);

        if (
          localVideoRef.current &&
          localStreamRef.current
        ) {
          localVideoRef.current.srcObject =
            localStreamRef.current;
        }

        return;
      }

      // ------------------------------------------------------
      // START SCREEN SHARING
      // ------------------------------------------------------

      if (
        !navigator.mediaDevices?.getDisplayMedia
      ) {
        alert(
          'Screen sharing is not supported by this browser.'
        );

        return;
      }

      try {
        const screenStream =
          await navigator.mediaDevices.getDisplayMedia(
            {
              video: true,
            }
          );

        const screenTrack =
          screenStream.getVideoTracks()[0];

        screenStreamRef.current =
          screenStream;

        if (
          peerConnection &&
          screenTrack
        ) {
          const sender =
            peerConnection
              .getSenders()
              .find(
                (item) =>
                  item.track?.kind ===
                  'video'
              );

          if (sender) {
            await sender.replaceTrack(
              screenTrack
            );
          }
        }

        if (
          localVideoRef.current
        ) {
          localVideoRef.current.srcObject =
            screenStream;
        }

        setIsScreenSharing(true);

        // When browser's "Stop Sharing" button is used
        screenTrack.onended =
          async () => {
            const cameraTrack =
              localStreamRef.current?.getVideoTracks?.()[0];

            const currentPeerConnection =
              peerConnectionRef.current;

            if (
              currentPeerConnection &&
              cameraTrack
            ) {
              const sender =
                currentPeerConnection
                  .getSenders()
                  .find(
                    (item) =>
                      item.track?.kind ===
                      'video'
                  );

              if (sender) {
                await sender.replaceTrack(
                  cameraTrack
                );
              }
            }

            screenStreamRef.current =
              null;

            setIsScreenSharing(
              false
            );

            if (
              localVideoRef.current &&
              localStreamRef.current
            ) {
              localVideoRef.current.srcObject =
                localStreamRef.current;
            }
          };
      } catch (err) {
        console.warn(
          '[MediSync WebRTC] Screen sharing cancelled:',
          err
        );
      }
    };

  // ==========================================================
  // COMPLETE CONSULTATION
  // ==========================================================

  const handleCompleteConsultation =
    async (event) => {
      event.preventDefault();

      setSubmittingNotes(true);

      try {
        await api.put(
          `/appointments/${appointmentId}/status`,
          {
            status: 'completed',
            prescriptionNotes,
            consultationNotes,
          }
        );

        setCompletedSuccess(true);

        setAppointment(
          (previous) => ({
            ...previous,
            status: 'completed',
          })
        );
      } catch (err) {
        alert(
          err.message ||
            'Failed to submit consultation notes.'
        );
      } finally {
        setSubmittingNotes(false);
      }
    };

  // ==========================================================
  // LOADING
  // ==========================================================

  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-10 h-10 text-cyan-600 animate-spin" />

        <p className="text-xs sm:text-sm font-medium text-slate-500">
          Entering Telehealth Video Chamber...
        </p>
      </div>
    );
  }

  // ==========================================================
  // ERROR
  // ==========================================================

  if (
    error ||
    !appointment
  ) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-4">
        <AlertCircle className="w-12 h-12 text-rose-500 mx-auto" />

        <h2 className="text-xl font-bold text-slate-900">
          Consultation Session Not Found
        </h2>

        <p className="text-xs sm:text-sm text-slate-500">
          {error ||
            'Appointment record unavailable.'}
        </p>

        <Link
          to="/my-appointments"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-cyan-600 text-white text-xs font-semibold hover:bg-cyan-700 transition"
        >
          <ChevronLeft className="w-4 h-4" />

          <span>
            Back to Appointments
          </span>
        </Link>
      </div>
    );
  }

  // ==========================================================
  // USER ROLE
  // ==========================================================

  const isDoctorUser =
    user?.role === 'doctor' ||
    user?.id ===
      appointment.doctor?.user?._id;

  const patientProfile =
    appointment.patient;

  const doctorProfile =
    appointment.doctor;

  // ==========================================================
  // PAGE
  // ==========================================================

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">

      {/* ======================================================
          HEADER
      ====================================================== */}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white rounded-3xl p-5 border border-slate-200 shadow-sm">

        <div className="flex items-center gap-3">

          <Link
            to={
              isDoctorUser
                ? '/doctor/appointments'
                : '/my-appointments'
            }
            className="p-2 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-600 transition"
          >
            <ChevronLeft className="w-5 h-5" />
          </Link>

          <div>

            <div className="flex items-center gap-2">

              <h1 className="text-lg sm:text-xl font-extrabold text-slate-900">
                Telehealth Consultation Room
              </h1>

              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-cyan-50 text-cyan-700 border border-cyan-200 text-[10px] font-bold uppercase tracking-wider">

                <ShieldCheck className="w-3 h-3 text-cyan-600" />

                <span>
                  Encrypted
                </span>

              </span>

            </div>

            <p className="text-xs text-slate-500">
              Dr. {doctorProfile?.user?.name}
              {' & '}
              {patientProfile?.user?.name}
              {' • '}
              {appointment.date}
              {' ('}
              {appointment.timeSlot?.startTime}
              {' - '}
              {appointment.timeSlot?.endTime}
              {')'}
            </p>

          </div>
        </div>

        <div>

          {completedSuccess ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-bold">

              <CheckCircle2 className="w-4 h-4 text-emerald-600" />

              Consultation Completed

            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-cyan-50 text-cyan-800 border border-cyan-200 text-xs font-bold">

              <span className="w-2 h-2 rounded-full bg-cyan-500 animate-ping" />

              Session In Progress

            </span>
          )}

        </div>
      </div>

      {/* ======================================================
          MAIN CONTENT
      ====================================================== */}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">

        {/* ====================================================
            VIDEO SECTION
        ==================================================== */}

        <div className="lg:col-span-2 space-y-4">

          <div className="relative rounded-3xl bg-slate-950 aspect-video overflow-hidden border border-slate-800 shadow-2xl">

            {/* ------------------------------------------------
                REMOTE VIDEO
            ------------------------------------------------ */}

            {remoteStream ? (
              <video
                ref={remoteVideoRef}
                autoPlay
                playsInline
                className="absolute inset-0 w-full h-full object-cover"
              />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center">

                <div className="text-center space-y-4 px-4">

                  <div className={`w-24 h-24 rounded-full bg-gradient-to-tr from-cyan-600 to-teal-500 text-white flex items-center justify-center font-bold text-3xl mx-auto shadow-xl ring-4 ring-white/10 ${
                    peerConnected
                      ? 'animate-pulse'
                      : ''
                  }`}>

                    {isDoctorUser
                      ? patientProfile?.user?.name
                          ?.charAt(0)
                          .toUpperCase() ||
                        'P'
                      : doctorProfile?.user?.name
                          ?.charAt(0)
                          .toUpperCase() ||
                        'D'}

                  </div>

                  <div>

                    <h3 className="text-lg font-bold text-white">

                      {isDoctorUser
                        ? patientProfile?.user?.name ||
                          'Patient'
                        : `Dr. ${
                            doctorProfile?.user?.name ||
                            'Doctor'
                          }`}

                    </h3>

                    <p className="text-xs text-cyan-300">

                      {consultationFull
                        ? 'Consultation room is full'
                        : peerConnected
                        ? 'Live audio/video connected'
                        : 'Waiting for the other participant to join...'}

                    </p>

                  </div>

                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-black/40 backdrop-blur-md text-[11px] text-white/80 border border-white/10">

                    <span className={`w-2 h-2 rounded-full ${
                      peerConnected
                        ? 'bg-emerald-400'
                        : 'bg-amber-400'
                    }`} />

                    <span>
                      {peerConnected
                        ? 'HD Audio/Video Active'
                        : 'Waiting for participant'}
                    </span>

                  </div>

                </div>

              </div>
            )}

            {/* ------------------------------------------------
                LOCAL VIDEO
            ------------------------------------------------ */}

            <div className="absolute bottom-5 right-5 w-36 sm:w-44 aspect-video rounded-2xl bg-slate-900 border-2 border-white/20 shadow-xl overflow-hidden z-20">

              {isCamOn ? (
                <video
                  ref={localVideoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 text-xs">

                  <VideoOff className="w-5 h-5 mb-1 text-slate-500" />

                  <span>
                    Camera Off
                  </span>

                </div>
              )}

              <div className="absolute bottom-1 left-2 text-[10px] text-white/80 font-semibold bg-black/50 px-1.5 py-0.5 rounded">

                You ({user?.role})

              </div>

            </div>

            {/* ------------------------------------------------
                MEDIA ERROR
            ------------------------------------------------ */}

            {mediaError && (
              <div className="absolute top-4 left-4 right-4 z-30 px-3 py-2 rounded-xl bg-rose-950/90 border border-rose-400/30 text-rose-100 text-[11px]">

                {mediaError}

              </div>
            )}

          </div>

          {/* ==================================================
              MEDIA CONTROLS
          ================================================== */}

          <div className="bg-slate-900 text-white rounded-3xl p-4 flex items-center justify-between shadow-lg">

            <div className="flex items-center gap-3">

              {/* MIC */}

              <button
                type="button"
                onClick={
                  handleToggleMic
                }
                className={`p-3.5 rounded-2xl transition cursor-pointer ${
                  isMicOn
                    ? 'bg-slate-800 hover:bg-slate-700'
                    : 'bg-rose-600 hover:bg-rose-700'
                }`}
                title={
                  isMicOn
                    ? 'Mute Microphone'
                    : 'Unmute Microphone'
                }
              >

                {isMicOn ? (
                  <Mic className="w-5 h-5" />
                ) : (
                  <MicOff className="w-5 h-5" />
                )}

              </button>

              {/* CAMERA */}

              <button
                type="button"
                onClick={
                  handleToggleCam
                }
                className={`p-3.5 rounded-2xl transition cursor-pointer ${
                  isCamOn
                    ? 'bg-slate-800 hover:bg-slate-700'
                    : 'bg-rose-600 hover:bg-rose-700'
                }`}
                title={
                  isCamOn
                    ? 'Turn Camera Off'
                    : 'Turn Camera On'
                }
              >

                {isCamOn ? (
                  <Video className="w-5 h-5" />
                ) : (
                  <VideoOff className="w-5 h-5" />
                )}

              </button>

              {/* SCREEN SHARE */}

              <button
                type="button"
                onClick={
                  handleToggleScreenShare
                }
                className={`p-3.5 rounded-2xl transition cursor-pointer hidden sm:block ${
                  isScreenSharing
                    ? 'bg-cyan-600 text-white'
                    : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
                }`}
                title={
                  isScreenSharing
                    ? 'Stop Screen Sharing'
                    : 'Share Screen'
                }
              >

                <Share2 className="w-5 h-5" />

              </button>

            </div>

            {/* LEAVE */}

            <Link
              to={
                isDoctorUser
                  ? '/doctor/appointments'
                  : '/my-appointments'
              }
              className="px-5 py-3 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs flex items-center gap-2 transition shadow-md"
            >

              <PhoneOff className="w-4 h-4" />

              Leave Consultation

            </Link>

          </div>

        </div>

        {/* ====================================================
            CLINICAL SIDE PANEL
        ==================================================== */}

        <div className="space-y-6">

          {/* --------------------------------------------------
              PATIENT VITALS
          -------------------------------------------------- */}

          <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4 shadow-sm">

            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">

              <User className="w-4 h-4 text-cyan-600" />

              Patient Clinical Vitals

            </h3>

            <div className="space-y-3 text-xs">

              <div className="flex justify-between items-center p-2.5 rounded-xl bg-slate-50 border border-slate-100">

                <span className="text-slate-500">
                  Patient:
                </span>

                <span className="font-bold text-slate-900">
                  {patientProfile?.user?.name}
                </span>

              </div>

              <div className="flex justify-between items-center p-2.5 rounded-xl bg-slate-50 border border-slate-100">

                <span className="text-slate-500">
                  Blood Group:
                </span>

                <span className="font-bold text-rose-600 flex items-center gap-1">

                  <HeartPulse className="w-3.5 h-3.5" />

                  {patientProfile?.bloodGroup ||
                    'Not specified'}

                </span>

              </div>

              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 space-y-1">

                <span className="text-slate-500 block">
                  Recorded Allergies:
                </span>

                {patientProfile?.allergies?.length >
                0 ? (
                  <span className="font-bold text-rose-600">
                    {patientProfile.allergies.join(
                      ', '
                    )}
                  </span>
                ) : (
                  <span className="text-slate-400 italic">
                    No drug allergies reported
                  </span>
                )}

              </div>

              {appointment.patientNotes && (
                <div className="p-3 rounded-xl bg-cyan-50 border border-cyan-100 space-y-1">

                  <span className="font-bold text-cyan-900 block text-[11px] uppercase tracking-wider">
                    Chief Complaint / Notes:
                  </span>

                  <p className="text-slate-700 leading-relaxed">
                    {appointment.patientNotes}
                  </p>

                </div>
              )}

            </div>
          </div>

          {/* --------------------------------------------------
              PRESCRIPTION
          -------------------------------------------------- */}

          <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4 shadow-sm">

            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">

              <FileText className="w-4 h-4 text-cyan-600" />

              Prescription & Doctor Advice

            </h3>

            {isDoctorUser &&
            !completedSuccess ? (
              <form
                onSubmit={
                  handleCompleteConsultation
                }
                className="space-y-4"
              >

                <div className="space-y-1">

                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
                    Prescription (Rx)
                  </label>

                  <textarea
                    rows={3}
                    value={
                      prescriptionNotes
                    }
                    onChange={(event) =>
                      setPrescriptionNotes(
                        event.target.value
                      )
                    }
                    placeholder="e.g. Tab Paracetamol 500mg (1-0-1) for 3 days after meals..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 outline-none resize-none"
                  />

                </div>

                <div className="space-y-1">

                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
                    Clinical Advice & Diagnosis
                  </label>

                  <textarea
                    rows={3}
                    value={
                      consultationNotes
                    }
                    onChange={(event) =>
                      setConsultationNotes(
                        event.target.value
                      )
                    }
                    placeholder="e.g. Adequate rest, hydrate, review in 1 week if fever persists..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 outline-none resize-none"
                  />

                </div>

                <button
                  type="submit"
                  disabled={
                    submittingNotes
                  }
                  className="w-full py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-2 transition shadow-md disabled:opacity-50"
                >

                  {submittingNotes ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4" />

                      Complete & Sign Off Session
                    </>
                  )}

                </button>

              </form>
            ) : (
              <div className="space-y-3 text-xs">

                {prescriptionNotes ? (
                  <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 space-y-1">

                    <span className="font-bold text-emerald-900 block text-[11px] uppercase tracking-wider">
                      Prescribed Medication (Rx):
                    </span>

                    <p className="text-emerald-950 font-mono whitespace-pre-line">
                      {prescriptionNotes}
                    </p>

                  </div>
                ) : (
                  <p className="text-slate-400 italic py-2">

                    {completedSuccess
                      ? 'No formal prescription was recorded for this session.'
                      : 'Doctor will record your prescription during the video session.'}

                  </p>
                )}

                {consultationNotes && (
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">

                    <span className="font-bold text-slate-700 block text-[11px] uppercase tracking-wider">
                      Doctor Advice:
                    </span>

                    <p className="text-slate-700">
                      {consultationNotes}
                    </p>

                  </div>
                )}

              </div>
            )}

          </div>

        </div>
      </div>
    </div>
  );
};

export default ConsultationRoomPage;