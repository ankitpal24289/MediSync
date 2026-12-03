import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';

import { io } from 'socket.io-client';

const SocketContext = createContext(null);

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);

  // ==========================================================
  // CREATE SOCKET CONNECTION
  // ==========================================================

  useEffect(() => {
    // IMPORTANT:
    // Do NOT use http://localhost:5000 here.
    // Socket.IO will connect to the same origin as the frontend.
    //
    // Laptop:
    // https://localhost:5173
    //
    // Phone:
    // https://YOUR-LAPTOP-IP:5173
    //
    // Vite will proxy /socket.io to the backend on port 5000.

    // In production, VITE_SOCKET_URL is the backend's public URL.
    // Locally it is empty, so the socket uses the Vite proxy on the same origin.
    const socketUrl = import.meta.env.VITE_SOCKET_URL || '/';

    const newSocket = io(socketUrl, {
      path: '/socket.io',

      transports: ['websocket', 'polling'],

      withCredentials: true,

      autoConnect: true,

      reconnection: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 2000,
    });

    // ========================================================
    // CONNECTED
    // ========================================================

    newSocket.on('connect', () => {
      console.log(
        '[SocketContext] Connected to MediSync Real-time Hub:',
        newSocket.id
      );

      setIsConnected(true);
    });

    // ========================================================
    // DISCONNECTED
    // ========================================================

    newSocket.on('disconnect', (reason) => {
      console.log(
        '[SocketContext] Disconnected from MediSync Real-time Hub:',
        reason
      );

      setIsConnected(false);
    });

    // ========================================================
    // CONNECTION ERROR
    // ========================================================

    newSocket.on('connect_error', (err) => {
      console.warn(
        '[SocketContext] Connection warning:',
        err.message
      );

      setIsConnected(false);
    });

    // ========================================================
    // SET SOCKET
    // ========================================================

    setSocket(newSocket);

    // ========================================================
    // CLEANUP
    // ========================================================

    return () => {
      console.log(
        '[SocketContext] Cleaning up MediSync socket connection'
      );

      newSocket.removeAllListeners();
      newSocket.disconnect();
    };
  }, []);

  // ==========================================================
  // QUEUE FUNCTIONS
  // ==========================================================

  const joinQueue = (doctorId, date) => {
    if (
      socket &&
      isConnected &&
      doctorId &&
      date
    ) {
      socket.emit('join_queue', {
        doctorId,
        date,
      });
    }
  };

  const leaveQueue = (doctorId, date) => {
    if (
      socket &&
      isConnected &&
      doctorId &&
      date
    ) {
      socket.emit('leave_queue', {
        doctorId,
        date,
      });
    }
  };

  // ==========================================================
  // CONSULTATION FUNCTIONS
  // ==========================================================

  // Socket.IO can queue this emit while connection
  // is being established, so we do NOT depend on isConnected.

  const joinConsultation = useCallback(
    (appointmentId) => {
      if (socket && appointmentId) {
        socket.emit('join_consultation', {
          appointmentId,
        });

        console.log(
          '[SocketContext] Joining consultation:',
          appointmentId
        );
      }
    },
    [socket]
  );

  const leaveConsultation = useCallback(
    (appointmentId) => {
      if (socket && appointmentId) {
        socket.emit('leave_consultation', {
          appointmentId,
        });

        console.log(
          '[SocketContext] Leaving consultation:',
          appointmentId
        );
      }
    },
    [socket]
  );

  // ==========================================================
  // PROVIDER
  // ==========================================================

  return (
    <SocketContext.Provider
      value={{
        socket,
        isConnected,

        joinQueue,
        leaveQueue,

        joinConsultation,
        leaveConsultation,
      }}
    >
      {children}
    </SocketContext.Provider>
  );
};

// ============================================================
// HOOK
// ============================================================

export const useSocket = () => {
  const context = useContext(SocketContext);

  if (!context) {
    throw new Error(
      'useSocket must be used within a SocketProvider'
    );
  }

  return context;
};

export default SocketContext;