import React, { useState, useEffect, useRef } from 'react';
import { Bell, ShieldAlert, X, CheckCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useCounselorSocket } from '../context/CounselorSocketContext';

/* ── Single alert item ───────────────────────────────────────── */
function AlertItem({ alert, index }) {
  const isCritical = alert.riskLevel === 'CRITICAL';
  const badgeColor = isCritical ? 'bg-red-700' : 'bg-rose-500';

  return (
    <motion.div
      initial={{ opacity: 0, x: 10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.05 }}
      className='flex items-start gap-3 p-3 rounded-2xl bg-rose-50 border border-rose-200 hover:bg-rose-100 transition-colors'
    >
      <div className='flex-shrink-0 w-8 h-8 rounded-xl bg-rose-200 flex items-center justify-center mt-0.5'>
        <ShieldAlert className='w-4 h-4 text-rose-700' />
      </div>

      <div className='flex-1 min-w-0'>
        {/* Risk badge + score */}
        <div className='flex items-center gap-1.5 mb-1'>
          <span className={`text-[9px] font-black text-white px-1.5 py-0.5 rounded-md uppercase tracking-wider ${badgeColor}`}>
            {alert.riskLevel || 'HIGH'} RISK
          </span>
          {alert.totalRisk != null && (
            <span className='text-[10px] text-rose-500 font-bold'>
              Score: {alert.totalRisk}
            </span>
          )}
        </div>

        {/* Trigger message */}
        {alert.message && (
          <p className='text-[11px] text-rose-700 font-semibold break-words line-clamp-2'>
            🚨 "{alert.message}"
          </p>
        )}

        {/* Footer: userId + time */}
        <p className='text-[10px] text-rose-400 font-medium mt-1'>
          User #{String(alert.userId).slice(0, 8)}
          {' · '}
          {new Date(alert.timestamp).toLocaleTimeString('en-IN', {
            hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true,
          })}
        </p>
      </div>
    </motion.div>
  );
}

/* ── Bell component (reads from shared CounselorSocketContext) ── */
export default function CounselorAlertBell() {
  const { liveAlerts, clearAlerts } = useCounselorSocket();

  const [open,    setOpen]    = useState(false);
  const [hasNew,  setHasNew]  = useState(false);
  const [shaking, setShaking] = useState(false);
  const prevCountRef          = useRef(0);
  const dropdownRef           = useRef(null);

  /* ── Detect NEW alerts arriving ── */
  useEffect(() => {
    if (liveAlerts.length > prevCountRef.current) {
      setHasNew(true);
      setShaking(true);
      setTimeout(() => setShaking(false), 800);
      prevCountRef.current = liveAlerts.length;
    }
  }, [liveAlerts.length]);

  /* ── Close dropdown on outside click ── */
  useEffect(() => {
    const handler = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target))
        setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleToggle = () => {
    setOpen(prev => !prev);
    if (!open) setHasNew(false); // mark as read
  };

  const handleClear = () => {
    clearAlerts();
    setHasNew(false);
    prevCountRef.current = 0;
    setOpen(false);
  };

  const count = liveAlerts.length;

  return (
    <div className='relative' ref={dropdownRef}>

      {/* Bell shake keyframe */}
      <style>{`
        @keyframes bellShake {
          0%,100% { transform: rotate(0deg); }
          15%      { transform: rotate(18deg); }
          30%      { transform: rotate(-14deg); }
          45%      { transform: rotate(10deg); }
          60%      { transform: rotate(-8deg); }
          75%      { transform: rotate(5deg); }
          90%      { transform: rotate(-3deg); }
        }
        .bell-shake { animation: bellShake 0.7s ease-in-out; }
      `}</style>

      {/* ── Bell Button ── */}
      <button
        id='counselor-alert-bell'
        onClick={handleToggle}
        title='Real-time crisis alerts'
        className={`relative w-9 h-9 rounded-2xl flex items-center justify-center transition-all duration-200
          ${hasNew || count > 0
            ? 'bg-rose-600 text-white shadow-lg shadow-rose-300/60 hover:bg-rose-700'
            : 'bg-gray-100 text-gray-500 hover:bg-gray-200 hover:text-gray-700'
          }`}
      >
        <Bell className={`w-4 h-4 ${shaking ? 'bell-shake' : ''}`} />

        {/* Count badge */}
        {count > 0 && (
          <motion.span
            key={count}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className='absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] bg-rose-500 rounded-full text-white text-[9px] font-black flex items-center justify-center border-2 border-white leading-none px-0.5'
          >
            {count > 9 ? '9+' : count}
          </motion.span>
        )}

        {/* Pulse ring on new alert */}
        {hasNew && (
          <span className='absolute inset-0 rounded-2xl bg-rose-400/50 animate-ping pointer-events-none' />
        )}
      </button>

      {/* ── Dropdown ── */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -6 }}
            transition={{ duration: 0.15, ease: 'easeOut' }}
            className='absolute right-0 top-11 w-80 bg-white rounded-3xl shadow-2xl border border-rose-100 z-[200] overflow-hidden'
          >
            {/* Header */}
            <div
              className='flex items-center justify-between px-4 py-3 border-b border-rose-100'
              style={{ background: 'linear-gradient(135deg, #fff1f2 0%, #ffe4e6 100%)' }}
            >
              <div className='flex items-center gap-2'>
                <ShieldAlert className='w-4 h-4 text-rose-600' />
                <span className='text-sm font-black text-rose-900'>Real-Time Alerts</span>
                {count > 0 && (
                  <span className='text-[10px] font-black bg-rose-600 text-white px-2 py-0.5 rounded-full animate-pulse'>
                    {count} new
                  </span>
                )}
              </div>
              <button
                onClick={() => setOpen(false)}
                className='p-1 rounded-lg hover:bg-rose-200 text-rose-500 transition-colors'
              >
                <X className='w-3.5 h-3.5' />
              </button>
            </div>

            {/* Alert list */}
            <div className='max-h-72 overflow-y-auto p-3 space-y-2'>
              {count === 0 ? (
                <div className='text-center py-8'>
                  <Bell className='w-10 h-10 text-gray-200 mx-auto mb-2' />
                  <p className='text-sm text-gray-400 font-semibold'>No alerts yet</p>
                  <p className='text-xs text-gray-300 mt-1'>
                    Crisis chat alerts will appear here in real-time
                  </p>
                </div>
              ) : (
                liveAlerts.map((alert, i) => (
                  <AlertItem key={i} alert={alert} index={i} />
                ))
              )}
            </div>

            {/* Footer */}
            {count > 0 && (
              <div className='border-t border-rose-100 px-4 py-2.5'>
                <button
                  onClick={handleClear}
                  className='w-full flex items-center justify-center gap-1.5 text-xs font-black text-rose-600 hover:text-rose-800 hover:bg-rose-50 py-1.5 rounded-xl transition-colors'
                >
                  <CheckCheck className='w-3.5 h-3.5' />
                  Clear All Alerts
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
