import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  TrendingUp,
  BarChart3,
  Scale,
  Award,
  Flame,
  Calendar,
  CheckCircle2,
  Plus,
  Calculator,
  Zap,
  Target
} from 'lucide-react';

export default function ProgressAnalytics() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  // Weight logger inputs
  const [newWeight, setNewWeight] = useState('');
  const [newBodyFat, setNewBodyFat] = useState('');
  const [logSuccess, setLogSuccess] = useState(false);

  // 1RM calculator state
  const [calcWeight, setCalcWeight] = useState(100);
  const [calcReps, setCalcReps] = useState(5);
  const [calculated1RM, setCalculated1RM] = useState(116);

  useEffect(() => {
    const fetchAnalytics = async () => {
      setLoading(true);
      try {
        const res = await axios.get('/api/analytics');
        if (res.data.success) {
          setAnalytics(res.data.data);
        }
      } catch (err) {
        console.error('Error fetching analytics:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  // Epley Formula: 1RM = Weight * (1 + Reps/30)
  const calculate1RM = (w, r) => {
    const wt = parseFloat(w) || 0;
    const rp = parseInt(r) || 1;
    if (rp === 1) return wt;
    return Math.round(wt * (1 + rp / 30));
  };

  const handleCalcChange = (w, r) => {
    setCalcWeight(w);
    setCalcReps(r);
    setCalculated1RM(calculate1RM(w, r));
  };

  const handleLogWeight = async (e) => {
    e.preventDefault();
    if (!newWeight) return;
    try {
      const res = await axios.post('/api/analytics/weight', {
        weight: parseFloat(newWeight),
        bodyFat: newBodyFat ? parseFloat(newBodyFat) : undefined
      });
      if (res.data.success) {
        setAnalytics(prev => ({ ...prev, weightLogs: res.data.data }));
        setNewWeight('');
        setNewBodyFat('');
        setLogSuccess(true);
        setTimeout(() => setLogSuccess(false), 3000);
      }
    } catch (err) {
      console.error('Error logging weight:', err);
    }
  };

  const weightLogs = analytics?.weightLogs || [
    { date: '2026-08-01', weight: 80.5, bodyFat: 15.6 },
    { date: '2026-08-06', weight: 80.0, bodyFat: 15.3 },
    { date: '2026-08-11', weight: 79.4, bodyFat: 15.0 },
    { date: '2026-08-16', weight: 78.8, bodyFat: 14.8 },
    { date: '2026-08-21', weight: 78.2, bodyFat: 14.6 },
    { date: '2026-08-23', weight: 78.0, bodyFat: 14.5 }
  ];

  const oneRepMaxes = analytics?.oneRepMaxes || [
    { exercise: 'Bench Press', weight: 110 },
    { exercise: 'Squat', weight: 150 },
    { exercise: 'Deadlift', weight: 185 },
    { exercise: 'Overhead Press', weight: 70 },
    { exercise: 'Barbell Row', weight: 95 }
  ];

  const weeklyVolume = analytics?.weeklyVolume || [
    { muscleGroup: 'Chest', setsCount: 16, totalTonnage: 12800 },
    { muscleGroup: 'Back', setsCount: 18, totalTonnage: 15200 },
    { muscleGroup: 'Legs', setsCount: 20, totalTonnage: 22400 },
    { muscleGroup: 'Shoulders', setsCount: 14, totalTonnage: 9200 },
    { muscleGroup: 'Arms', setsCount: 12, totalTonnage: 6800 },
    { muscleGroup: 'Core', setsCount: 10, totalTonnage: 3400 }
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Header */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <h1 style={{ fontSize: '28px', fontWeight: '800', fontFamily: 'Outfit', letterSpacing: '-0.5px' }}>
            Progress & Performance Analytics
          </h1>
          <span className="badge-cyan">Cycle: Hypertrophy 2026</span>
        </div>
        <p style={{ color: '#94a3b8', fontSize: '14px', marginTop: '4px' }}>
          Longitudinal body composition trajectories, 1-Rep-Max curves, and muscular tonnage volume.
        </p>
      </div>

      {/* Body Weight Progression & Quick Logger */}
      <div className="grid-responsive-3" style={{ gridTemplateColumns: '2fr 1fr' }}>
        {/* Weight Curve SVG Chart */}
        <div className="glass-panel" style={{ background: 'rgba(10, 16, 30, 0.85)', padding: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
            <div>
              <h3 style={{ fontSize: '18px', fontWeight: '700', color: '#f8fafc' }}>
                Body Weight Trajectory (kg)
              </h3>
              <span style={{ fontSize: '12px', color: '#10b981', fontWeight: '600' }}>
                📉 -2.5 kg lean fat reduction over 4 weeks
              </span>
            </div>
            <span className="badge-cyan">Current: 78.0 kg</span>
          </div>

          {/* SVG Line Graph */}
          <div style={{ height: '180px', width: '100%', position: 'relative' }}>
            <svg width="100%" height="100%" viewBox="0 0 500 160" preserveAspectRatio="none">
              {/* Grid lines */}
              <line x1="0" y1="40" x2="500" y2="40" stroke="rgba(255, 255, 255, 0.05)" strokeDasharray="4" />
              <line x1="0" y1="80" x2="500" y2="80" stroke="rgba(255, 255, 255, 0.05)" strokeDasharray="4" />
              <line x1="0" y1="120" x2="500" y2="120" stroke="rgba(255, 255, 255, 0.05)" strokeDasharray="4" />

              {/* Area fill */}
              <polygon
                points="0,30 100,50 200,80 300,110 400,130 500,140 500,160 0,160"
                fill="url(#weightGradient)"
                opacity="0.25"
              />

              {/* Line stroke */}
              <polyline
                fill="none"
                stroke="#00e5ff"
                strokeWidth="3.5"
                points="0,30 100,50 200,80 300,110 400,130 500,140"
                style={{ filter: 'drop-shadow(0 0 10px rgba(0, 229, 255, 0.5))' }}
              />

              {/* Data points */}
              {[
                { x: 0, y: 30, w: 80.5 },
                { x: 100, y: 50, w: 80.0 },
                { x: 200, y: 80, w: 79.4 },
                { x: 300, y: 110, w: 78.8 },
                { x: 400, y: 130, w: 78.2 },
                { x: 500, y: 140, w: 78.0 }
              ].map((pt, idx) => (
                <circle
                  key={idx}
                  cx={pt.x}
                  cy={pt.y}
                  r="5"
                  fill="#f8fafc"
                  stroke="#00e5ff"
                  strokeWidth="2.5"
                />
              ))}

              <defs>
                <linearGradient id="weightGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#00e5ff" />
                  <stop offset="100%" stopColor="#00e5ff" stopOpacity="0" />
                </linearGradient>
              </defs>
            </svg>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: '#64748b', marginTop: '10px' }}>
            {weightLogs.map((log, i) => (
              <span key={i}>{log.date.slice(5)} ({log.weight}k)</span>
            ))}
          </div>
        </div>

        {/* Log New Weight Entry Form */}
        <div className="glass-panel" style={{ background: 'rgba(10, 16, 30, 0.85)', padding: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
            <Scale size={18} color="#00e5ff" />
            <h3 style={{ fontSize: '17px', fontWeight: '700', color: '#f8fafc' }}>
              Log Scale Check-In
            </h3>
          </div>

          <form onSubmit={handleLogWeight} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div>
              <label style={{ fontSize: '11px', color: '#64748b', fontWeight: '700', textTransform: 'uppercase' }}>
                Weight (kg)
              </label>
              <input
                type="number"
                step="0.1"
                placeholder="e.g. 77.8"
                value={newWeight}
                onChange={(e) => setNewWeight(e.target.value)}
                className="input-control"
                style={{ marginTop: '4px' }}
                required
              />
            </div>

            <div>
              <label style={{ fontSize: '11px', color: '#64748b', fontWeight: '700', textTransform: 'uppercase' }}>
                Body Fat % (Optional)
              </label>
              <input
                type="number"
                step="0.1"
                placeholder="e.g. 14.3"
                value={newBodyFat}
                onChange={(e) => setNewBodyFat(e.target.value)}
                className="input-control"
                style={{ marginTop: '4px' }}
              />
            </div>

            <button type="submit" className="btn-cyan" style={{ width: '100%', padding: '12px' }}>
              {logSuccess ? <CheckCircle2 size={16} /> : <Plus size={16} />}
              <span>{logSuccess ? 'Logged Successfully!' : 'Record Weigh-In'}</span>
            </button>
          </form>
        </div>
      </div>

      {/* 1RM Strength Matrix & 1RM Calculator */}
      <div className="grid-responsive-2">
        {/* 1RM Big Lift Progress Cards */}
        <div className="glass-panel" style={{ background: 'rgba(10, 16, 30, 0.85)', padding: '24px' }}>
          <h3 style={{ fontSize: '18px', fontWeight: '700', color: '#f8fafc', marginBottom: '16px' }}>
            Estimated 1-Rep-Max (1RM) Matrix
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {oneRepMaxes.map((item, idx) => (
              <div
                key={idx}
                style={{
                  background: 'rgba(14, 21, 38, 0.7)',
                  border: '1px solid rgba(255, 255, 255, 0.06)',
                  borderRadius: '12px',
                  padding: '12px 18px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between'
                }}
              >
                <div>
                  <div style={{ fontSize: '14.5px', fontWeight: '700', color: '#f8fafc' }}>
                    {item.exercise}
                  </div>
                  <div style={{ fontSize: '11.5px', color: '#10b981', marginTop: '2px' }}>
                    +5.0kg all-time high
                  </div>
                </div>

                <div style={{
                  fontSize: '22px',
                  fontWeight: '800',
                  fontFamily: 'Outfit',
                  color: '#00e5ff',
                  textShadow: '0 0 12px rgba(0, 229, 255, 0.4)'
                }}>
                  {item.weight} <span style={{ fontSize: '13px', color: '#94a3b8' }}>kg</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Dynamic 1RM Calculator Widget */}
        <div className="glass-panel" style={{ background: 'rgba(10, 16, 30, 0.85)', padding: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
            <Calculator size={18} color="#00e5ff" />
            <h3 style={{ fontSize: '18px', fontWeight: '700', color: '#f8fafc' }}>
              Kinetic 1RM Calculator
            </h3>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '18px' }}>
            <div>
              <label style={{ fontSize: '11px', color: '#64748b', fontWeight: '700', textTransform: 'uppercase' }}>
                Weight Lifted (kg)
              </label>
              <input
                type="number"
                value={calcWeight}
                onChange={(e) => handleCalcChange(e.target.value, calcReps)}
                className="input-control"
                style={{ marginTop: '4px' }}
              />
            </div>
            <div>
              <label style={{ fontSize: '11px', color: '#64748b', fontWeight: '700', textTransform: 'uppercase' }}>
                Reps to Failure
              </label>
              <input
                type="number"
                value={calcReps}
                onChange={(e) => handleCalcChange(calcWeight, e.target.value)}
                className="input-control"
                style={{ marginTop: '4px' }}
              />
            </div>
          </div>

          <div style={{
            background: 'rgba(0, 229, 255, 0.06)',
            border: '1px solid rgba(0, 229, 255, 0.25)',
            borderRadius: '16px',
            padding: '20px',
            textAlign: 'center'
          }}>
            <div style={{ fontSize: '11px', color: '#94a3b8', fontWeight: '700', textTransform: 'uppercase' }}>
              Calculated 1-Rep Max (Epley Protocol)
            </div>
            <div style={{ fontSize: '48px', fontWeight: '800', fontFamily: 'Outfit', color: '#00e5ff', margin: '4px 0' }}>
              {calculated1RM} <span style={{ fontSize: '20px', color: '#f8fafc' }}>kg</span>
            </div>
            <div style={{ fontSize: '12px', color: '#64748b' }}>
              85% Working Load: {Math.round(calculated1RM * 0.85)} kg (5 reps) • 70% Hypertrophy: {Math.round(calculated1RM * 0.7)} kg (10 reps)
            </div>
          </div>
        </div>
      </div>

      {/* Weekly Muscle Volume Heatmap */}
      <div className="glass-panel" style={{ background: 'rgba(10, 16, 30, 0.85)', padding: '24px' }}>
        <h3 style={{ fontSize: '18px', fontWeight: '700', color: '#f8fafc', marginBottom: '16px' }}>
          Weekly Muscular Volume & Tonnage Load
        </h3>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '14px' }}>
          {weeklyVolume.map((vol, i) => (
            <div
              key={i}
              style={{
                background: 'rgba(14, 21, 38, 0.7)',
                border: '1px solid rgba(0, 229, 255, 0.15)',
                borderRadius: '14px',
                padding: '16px',
                textAlign: 'center',
                display: 'flex',
                flexDirection: 'column',
                gap: '6px'
              }}
            >
              <span style={{ fontSize: '12px', color: '#94a3b8', fontWeight: '700' }}>
                {vol.muscleGroup}
              </span>
              <span style={{ fontSize: '24px', fontWeight: '800', fontFamily: 'Outfit', color: '#00e5ff' }}>
                {vol.setsCount} <span style={{ fontSize: '12px', color: '#64748b' }}>sets</span>
              </span>
              <span style={{ fontSize: '11px', color: '#10b981', fontWeight: '600' }}>
                {(vol.totalTonnage / 1000).toFixed(1)}k kg moved
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
