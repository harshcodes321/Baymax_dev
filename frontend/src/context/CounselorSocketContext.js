import React, { createContext, useContext, useState, useEffect } from 'react';
import io from 'socket.io-client';

const CounselorSocketContext = createContext({
  socket:      null,
  liveAlerts:  [],
  clearAlerts: () => {},
});

export function CounselorSocketProvider({ children }) {
  const [socket,     setSocket]     = useState(null);
  const [liveAlerts, setLiveAlerts] = useState([]);

  useEffect(() => {
    const s = io('http://localhost:5000');
    setSocket(s);

    s.on('connect', () => {
      console.log('✅ Counselor socket connected:', s.id);
      s.emit('join_counselor');
    });

    // Re-join room on reconnect (handles brief disconnects)
    s.on('reconnect', () => {
      console.log('🔄 Counselor socket reconnected');
      s.emit('join_counselor');
    });

    s.on('emergency_alert', (data) => {
      console.log('🚨 emergency_alert received in context:', data);
      setLiveAlerts(prev => [
        { ...data, timestamp: data.timestamp || new Date().toISOString() },
        ...prev,
      ]);
    });

    s.on('disconnect', (reason) => {
      console.log('🔌 Counselor socket disconnected:', reason);
    });

    return () => {
      s.off('emergency_alert');
      s.off('connect');
      s.off('reconnect');
      s.off('disconnect');
      s.close();
    };
  }, []);

  const clearAlerts = () => setLiveAlerts([]);

  return (
    <CounselorSocketContext.Provider value={{ socket, liveAlerts, clearAlerts }}>
      {children}
    </CounselorSocketContext.Provider>
  );
}

export const useCounselorSocket = () => useContext(CounselorSocketContext);
