import React, { useState, useEffect, useRef } from 'react';
import { Timer, Play, Pause, RotateCcw, X, Volume2, VolumeX, Plus, Minus } from 'lucide-react';

export default function RestTimer() {
  const [isOpen, setIsOpen] = useState(false);
  const [duration, setDuration] = useState(60); // in seconds
  const [timeLeft, setTimeLeft] = useState(60);
  const [isRunning, setIsRunning] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const audioContextRef = useRef(null);

  // Play beep sound using Web Audio API (no external file needed)
  const playBeep = () => {
    if (!soundEnabled) return;
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, ctx.currentTime); // A5 note
      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.start();
      osc.stop(ctx.currentTime + 0.5);
    } catch (e) {
      console.log('Audio playback error:', e);
    }
  };

  useEffect(() => {
    let timer = null;
    if (isRunning && timeLeft > 0) {
      timer = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            setIsRunning(false);
            playBeep();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [isRunning, timeLeft]);

  const handleStart = () => {
    if (timeLeft === 0) setTimeLeft(duration);
    setIsRunning(true);
  };

  const handlePause = () => {
    setIsRunning(false);
  };

  const handleReset = (newDuration = duration) => {
    setIsRunning(false);
    setDuration(newDuration);
    setTimeLeft(newDuration);
  };

  const formatTime = (secs) => {
    const mins = Math.floor(secs / 60);
    const remainder = secs % 60;
    return `${mins}:${remainder < 10 ? '0' : ''}${remainder}`;
  };

  const percentage = duration > 0 ? ((duration - timeLeft) / duration) * 100 : 0;

  return (
    <>
      {/* Floating Action Button (Always in bottom right corner as in screenshot) */}
      <div style={{
        position: 'fixed',
        bottom: '24px',
        right: '24px',
        zIndex: 1000,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-end',
        gap: '12px'
      }}>
        {isOpen && (
          <div className="glass-panel" style={{
            width: '320px',
            padding: '20px',
            background: 'rgba(10, 16, 30, 0.95)',
            border: '1px solid rgba(0, 229, 255, 0.3)',
            boxShadow: '0 15px 40px rgba(0, 0, 0, 0.7), 0 0 25px rgba(0, 229, 255, 0.2)',
            borderRadius: '20px',
            animation: 'fadeIn 0.2s ease'
          }}>
            {/* Modal Header */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Timer size={18} color="#00e5ff" />
                <span style={{ fontWeight: '700', fontSize: '15px', color: '#f8fafc' }}>Rest Interval Timer</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <button
                  onClick={() => setSoundEnabled(!soundEnabled)}
                  style={{ background: 'none', border: 'none', color: soundEnabled ? '#00e5ff' : '#64748b', cursor: 'pointer' }}
                  title="Toggle Audio Beep"
                >
                  {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
                </button>
                <button
                  onClick={() => setIsOpen(false)}
                  style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer' }}
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* Circular Progress & Countdown Display */}
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '15px 0'
            }}>
              <div style={{
                position: 'relative',
                width: '140px',
                height: '140px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <svg width="140" height="140" style={{ transform: 'rotate(-90deg)' }}>
                  <circle
                    cx="70"
                    cy="70"
                    r="58"
                    stroke="rgba(255, 255, 255, 0.08)"
                    strokeWidth="8"
                    fill="transparent"
                  />
                  <circle
                    cx="70"
                    cy="70"
                    r="58"
                    stroke="#00e5ff"
                    strokeWidth="8"
                    fill="transparent"
                    strokeDasharray={2 * Math.PI * 58}
                    strokeDashoffset={2 * Math.PI * 58 * (1 - percentage / 100)}
                    strokeLinecap="round"
                    style={{ transition: 'stroke-dashoffset 0.5s ease' }}
                  />
                </svg>
                <div style={{ position: 'absolute', textAlign: 'center' }}>
                  <div style={{ fontSize: '32px', fontWeight: '800', fontFamily: 'Outfit', color: timeLeft <= 5 && isRunning ? '#ff006e' : '#00e5ff' }}>
                    {formatTime(timeLeft)}
                  </div>
                  <div style={{ fontSize: '11px', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    {isRunning ? 'RESTING...' : timeLeft === 0 ? 'READY TO LIFT!' : 'PAUSED'}
                  </div>
                </div>
              </div>
            </div>

            {/* Preset Buttons */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '6px', marginBottom: '16px' }}>
              {[30, 45, 60, 90].map((s) => (
                <button
                  key={s}
                  onClick={() => handleReset(s)}
                  style={{
                    background: duration === s ? 'rgba(0, 229, 255, 0.2)' : 'rgba(255, 255, 255, 0.05)',
                    border: duration === s ? '1px solid #00e5ff' : '1px solid rgba(255, 255, 255, 0.1)',
                    color: duration === s ? '#00e5ff' : '#f8fafc',
                    borderRadius: '8px',
                    padding: '6px 0',
                    fontSize: '12px',
                    fontWeight: '600',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease'
                  }}
                >
                  {s}s
                </button>
              ))}
            </div>

            {/* Controls */}
            <div style={{ display: 'flex', gap: '8px' }}>
              {isRunning ? (
                <button
                  onClick={handlePause}
                  className="btn-secondary"
                  style={{ flex: 1, padding: '10px', fontSize: '13px', background: 'rgba(245, 158, 11, 0.15)', borderColor: 'rgba(245, 158, 11, 0.4)', color: '#f59e0b' }}
                >
                  <Pause size={16} /> Pause
                </button>
              ) : (
                <button
                  onClick={handleStart}
                  className="btn-cyan"
                  style={{ flex: 1, padding: '10px', fontSize: '13px' }}
                >
                  <Play size={16} /> Start Rest
                </button>
              )}
              <button
                onClick={() => handleReset(duration)}
                className="btn-secondary"
                style={{ padding: '10px 14px', fontSize: '13px' }}
                title="Reset Timer"
              >
                <RotateCcw size={16} />
              </button>
            </div>
          </div>
        )}

        {/* Floating Trigger Button (Matching the cyan pill in the user's screenshot) */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          style={{
            background: 'linear-gradient(135deg, #00e5ff 0%, #0099ff 100%)',
            color: '#040b18',
            border: 'none',
            borderRadius: '9999px',
            padding: '10px 20px',
            fontWeight: '700',
            fontSize: '14px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            boxShadow: '0 8px 25px rgba(0, 229, 255, 0.45), 0 0 15px rgba(0, 229, 255, 0.3)',
            transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
            transform: isRunning ? 'scale(1.03)' : 'scale(1)'
          }}
        >
          <Timer size={18} style={{ animation: isRunning ? 'spin 3s linear infinite' : 'none' }} />
          <span>{isRunning ? formatTime(timeLeft) : 'Rest Timer'}</span>
        </button>
      </div>
    </>
  );
}
