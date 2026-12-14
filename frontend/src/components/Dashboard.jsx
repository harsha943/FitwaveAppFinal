import React from 'react';
import {
  Flame,
  Droplet,
  TrendingUp,
  Activity,
  Moon,
  Footprints,
  Sparkles,
  RefreshCw,
  Zap,
  Dumbbell,
  Camera,
  Apple,
  BarChart3,
  ChevronRight,
  Heart,
  Play
} from 'lucide-react';

export default function Dashboard({ healthData, user, workouts, onUpdateHealth, syncStatus, onNavigateScreen }) {
  const steps = healthData?.steps ?? 0;
  const stepGoal = user?.dailyStepGoal || 10000;
  const stepPercentage = Math.min((steps / stepGoal) * 100, 100);

  const water = healthData?.waterIntake ?? 0;
  const waterGoal = user?.dailyWaterGoal || 3200;
  const waterPercentage = Math.min((water / waterGoal) * 100, 100);

  const caloriesBurned = healthData?.caloriesBurned ?? 0;

  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffsetSteps = circumference - (stepPercentage / 100) * circumference;
  const strokeDashoffsetWater = circumference - (waterPercentage / 100) * circumference;

  const quickAddSteps = (amount) => {
    onUpdateHealth({
      steps: steps + amount,
      caloriesBurned: caloriesBurned + Math.round(amount * 0.045)
    });
  };

  const quickAddWater = (amount) => {
    onUpdateHealth({ waterIntake: water + amount });
  };

  // Build hourly step chart from real data or show empty bars
  const hourlyStepsRaw = healthData?.hourlySteps || [];
  const hourLabels = [
    { hour: 6, label: '6AM' },
    { hour: 8, label: '8AM' },
    { hour: 10, label: '10AM' },
    { hour: 12, label: '12PM' },
    { hour: 14, label: '2PM' },
    { hour: 16, label: '4PM' },
    { hour: 18, label: '6PM' },
    { hour: 20, label: '8PM' }
  ];
  const hourlyBars = hourLabels.map(({ hour, label }) => {
    const entry = hourlyStepsRaw.find(h => h.hour === hour);
    return { time: label, count: entry?.steps || 0 };
  });
  const maxHourlySteps = Math.max(...hourlyBars.map(b => b.count), 1);
  const peakBar = hourlyBars.reduce((best, bar, i) =>
    bar.count > (hourlyBars[best]?.count ?? 0) ? i : best, 0);
  const stepsRemaining = Math.max(stepGoal - steps, 0);

  // Today's workout: use the most recent logged workout, or show empty state
  const todayWorkout = workouts && workouts.length > 0 ? workouts[0] : null;

  // Recovery score badge
  const recoveryScore = healthData?.recoveryScore ?? null;
  const recoveryLabel = recoveryScore !== null
    ? `${recoveryScore}% Recovery`
    : 'No recovery data';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Welcome Banner */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '16px'
      }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <h1 style={{ fontSize: '28px', fontWeight: '800', fontFamily: 'Outfit', letterSpacing: '-0.5px' }}>
              Welcome back, {user?.name || 'Athlete'}!
            </h1>
            {recoveryScore !== null && (
              <span className="badge-cyan">{recoveryLabel}</span>
            )}
          </div>
          <p style={{ color: '#94a3b8', fontSize: '14px', marginTop: '4px' }}>
            {healthData?.stressLevel != null
              ? `Stress level: ${healthData.stressLevel}/100 · Sleep: ${healthData.sleepHours ?? '--'} hrs · SpO₂: ${healthData.spo2 ?? '--'}%`
              : 'Sync your device or log data to see today\'s vitals.'}
          </p>
        </div>

        {/* Sync Status Pill */}
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '8px',
          background: 'rgba(14, 21, 38, 0.8)',
          border: '1px solid rgba(0, 229, 255, 0.2)',
          borderRadius: '9999px',
          padding: '6px 14px',
          fontSize: '12px',
          fontWeight: '600'
        }}>
          <span style={{
            width: '8px',
            height: '8px',
            borderRadius: '50%',
            backgroundColor: syncStatus === 'synced' ? '#10b981' : '#f59e0b',
            boxShadow: syncStatus === 'synced' ? '0 0 10px #10b981' : 'none'
          }} />
          <span style={{ color: syncStatus === 'synced' ? '#f8fafc' : '#94a3b8' }}>
            {syncStatus === 'synced' ? 'Backend Synced' : 'Syncing...'}
          </span>
        </div>
      </div>

      {/* 4 Core Ring Gauges */}
      <div className="grid-responsive-4">
        {/* Steps Ring */}
        <div className="glass-panel" style={{ background: 'rgba(10, 16, 30, 0.85)', padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ position: 'relative', width: '80px', height: '80px', flexShrink: 0 }}>
            <svg width="80" height="80" style={{ transform: 'rotate(-90deg)' }}>
              <circle cx="40" cy="40" r={radius} stroke="rgba(255,255,255,0.06)" strokeWidth="6" fill="transparent" />
              <circle cx="40" cy="40" r={radius} stroke="#00e5ff" strokeWidth="6" fill="transparent"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffsetSteps}
                strokeLinecap="round"
                style={{ transition: 'stroke-dashoffset 0.5s ease-in-out' }}
              />
            </svg>
            <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
              <Footprints size={18} color="#00e5ff" />
              <span style={{ fontSize: '11px', fontWeight: '700', color: '#f8fafc' }}>{Math.round(stepPercentage)}%</span>
            </div>
          </div>
          <div>
            <div style={{ fontSize: '11px', fontWeight: '700', color: '#64748b', textTransform: 'uppercase' }}>Daily Steps</div>
            <div style={{ fontSize: '20px', fontWeight: '800', color: '#f8fafc', fontFamily: 'Outfit' }}>{steps.toLocaleString()}</div>
            <button onClick={() => quickAddSteps(500)} style={{ background: 'none', border: 'none', color: '#00e5ff', fontSize: '11.5px', fontWeight: '700', cursor: 'pointer', marginTop: '2px' }}>
              +500 steps
            </button>
          </div>
        </div>

        {/* Calories Burned */}
        <div className="glass-panel" style={{ background: 'rgba(10, 16, 30, 0.85)', padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ width: '56px', height: '56px', borderRadius: '16px', background: 'rgba(244, 63, 94, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#f43f5e', flexShrink: 0 }}>
            <Flame size={24} />
          </div>
          <div>
            <div style={{ fontSize: '11px', fontWeight: '700', color: '#64748b', textTransform: 'uppercase' }}>Active Burn</div>
            <div style={{ fontSize: '20px', fontWeight: '800', color: '#f8fafc', fontFamily: 'Outfit' }}>{caloriesBurned} <span style={{ fontSize: '12px', color: '#64748b' }}>kcal</span></div>
            <span style={{ fontSize: '11.5px', color: '#94a3b8' }}>Today's total burned</span>
          </div>
        </div>

        {/* Hydration Ring */}
        <div className="glass-panel" style={{ background: 'rgba(10, 16, 30, 0.85)', padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ position: 'relative', width: '80px', height: '80px', flexShrink: 0 }}>
            <svg width="80" height="80" style={{ transform: 'rotate(-90deg)' }}>
              <circle cx="40" cy="40" r={radius} stroke="rgba(255,255,255,0.06)" strokeWidth="6" fill="transparent" />
              <circle cx="40" cy="40" r={radius} stroke="#3b82f6" strokeWidth="6" fill="transparent"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffsetWater}
                strokeLinecap="round"
                style={{ transition: 'stroke-dashoffset 0.5s ease-in-out' }}
              />
            </svg>
            <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
              <Droplet size={18} color="#3b82f6" />
              <span style={{ fontSize: '11px', fontWeight: '700', color: '#f8fafc' }}>{Math.round(waterPercentage)}%</span>
            </div>
          </div>
          <div>
            <div style={{ fontSize: '11px', fontWeight: '700', color: '#64748b', textTransform: 'uppercase' }}>Hydration</div>
            <div style={{ fontSize: '20px', fontWeight: '800', color: '#f8fafc', fontFamily: 'Outfit' }}>{(water / 1000).toFixed(1)} <span style={{ fontSize: '12px', color: '#64748b' }}>/ {(waterGoal / 1000).toFixed(1)}L</span></div>
            <button onClick={() => quickAddWater(250)} style={{ background: 'none', border: 'none', color: '#3b82f6', fontSize: '11.5px', fontWeight: '700', cursor: 'pointer', marginTop: '2px' }}>
              +250ml
            </button>
          </div>
        </div>

        {/* Heart Rate / ECG */}
        <div className="glass-panel" style={{ background: 'rgba(10, 16, 30, 0.85)', padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ width: '56px', height: '56px', borderRadius: '16px', background: 'rgba(16, 185, 129, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#10b981', flexShrink: 0 }}>
            <Heart size={24} fill="#10b981" />
          </div>
          <div>
            <div style={{ fontSize: '11px', fontWeight: '700', color: '#64748b', textTransform: 'uppercase' }}>Resting Heart Rate</div>
            <div style={{ fontSize: '20px', fontWeight: '800', color: '#f8fafc', fontFamily: 'Outfit' }}>
              {healthData?.heartRate ? healthData.heartRate : '--'} <span style={{ fontSize: '12px', color: '#64748b' }}>BPM</span>
            </div>
            <span style={{ fontSize: '11.5px', color: '#10b981' }}>
              SpO₂: {healthData?.spo2 ? `${healthData.spo2}%` : '--'}
            </span>
          </div>
        </div>
      </div>

      {/* Quick Access Feature Launchers Grid */}
      <div>
        <h3 style={{ fontSize: '18px', fontWeight: '700', color: '#f8fafc', marginBottom: '14px' }}>
          Quick Action Matrix
        </h3>
        <div className="grid-responsive-3">
          {[
            { id: 'workout-planner', title: 'AI Workout Planner', desc: 'Generate personalized splits tailored to your biometrics', icon: Sparkles, color: '#00e5ff' },
            { id: 'realtime-analysis', title: 'Real-Time AI Form Tracker', desc: 'Kinetic landmark tracking with webcam & rep counter', icon: Camera, color: '#f43f5e' },
            { id: 'exercise-library', title: 'Kinetic Exercise Library', desc: 'Explore biomechanics, muscle maps, and instructions', icon: Dumbbell, color: '#8b5cf6' },
            { id: 'nutrition-tracker', title: 'Nutrition & Macro Hub', desc: 'Track calories, amino acid distribution & meals', icon: Apple, color: '#10b981' },
            { id: 'health-monitoring', title: 'Health & ECG Telemetry', desc: 'Live cardiac stream, sleep stages & autonomic recovery', icon: Activity, color: '#00e5ff' },
            { id: 'progress-analytics', title: 'Progress & 1RM Matrix', desc: 'Weight trajectories, 1RM curves & volume tonnage', icon: BarChart3, color: '#f59e0b' }
          ].map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.id}
                onClick={() => onNavigateScreen(card.id)}
                className="glass-panel glass-panel-hover"
                style={{
                  background: 'rgba(14, 21, 38, 0.75)',
                  cursor: 'pointer',
                  padding: '20px',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '16px'
                }}
              >
                <div style={{
                  width: '44px',
                  height: '44px',
                  borderRadius: '12px',
                  background: `rgba(${card.color === '#00e5ff' ? '0, 229, 255' : card.color === '#f43f5e' ? '244, 63, 94' : card.color === '#8b5cf6' ? '139, 92, 246' : card.color === '#10b981' ? '16, 185, 129' : '245, 158, 11'}, 0.15)`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: card.color,
                  flexShrink: 0
                }}>
                  <Icon size={22} />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <h4 style={{ fontSize: '15px', fontWeight: '700', color: '#f8fafc' }}>
                      {card.title}
                    </h4>
                    <ChevronRight size={16} color="#64748b" />
                  </div>
                  <p style={{ fontSize: '12px', color: '#94a3b8', marginTop: '4px', lineHeight: '1.4' }}>
                    {card.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Today's Recommended Routine & Hourly Steps Distribution */}
      <div className="grid-responsive-2">
        {/* Today's Workout Widget */}
        <div className="glass-panel" style={{ background: 'rgba(10, 16, 30, 0.85)', padding: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
            <h3 style={{ fontSize: '17px', fontWeight: '700', color: '#f8fafc' }}>
              Today's Scheduled Protocol
            </h3>
            {todayWorkout && (
              <span className="badge-cyan">{todayWorkout.name || 'Workout'}</span>
            )}
          </div>

          {todayWorkout && todayWorkout.exercises && todayWorkout.exercises.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {todayWorkout.exercises.slice(0, 4).map((ex, idx) => {
                // exercises may have sets[] or flat set/rep fields depending on how they were logged
                const setsSummary = ex.sets && ex.sets.length > 0
                  ? `${ex.sets.length} sets × ${ex.sets[0]?.reps ?? '--'} reps`
                  : ex.sets_count
                    ? `${ex.sets_count} sets`
                    : '--';
                const weightDisplay = ex.sets && ex.sets[0]?.weight
                  ? `${ex.sets[0].weight} kg`
                  : ex.weight
                    ? `${ex.weight} kg`
                    : null;
                return (
                  <div
                    key={idx}
                    style={{
                      background: 'rgba(14, 21, 38, 0.7)',
                      borderRadius: '10px',
                      padding: '10px 14px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between'
                    }}
                  >
                    <div>
                      <div style={{ fontSize: '13.5px', fontWeight: '700', color: '#f8fafc' }}>{ex.name}</div>
                      <div style={{ fontSize: '11.5px', color: '#64748b' }}>{setsSummary}</div>
                    </div>
                    {weightDisplay && (
                      <span style={{ fontSize: '13px', fontWeight: '700', color: '#00e5ff' }}>{weightDisplay}</span>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '32px 0',
              gap: '8px'
            }}>
              <Dumbbell size={32} color="#334155" />
              <p style={{ fontSize: '13px', color: '#64748b', textAlign: 'center' }}>
                No workout logged yet today.<br />Use the AI Workout Planner to generate your session.
              </p>
            </div>
          )}

          <button
            onClick={() => onNavigateScreen('workout-planner')}
            className="btn-cyan"
            style={{ width: '100%', marginTop: '16px', padding: '10px' }}
          >
            <Play size={14} /> Open Full AI Workout Routine
          </button>
        </div>

        {/* Hourly Step Graph */}
        <div className="glass-panel" style={{ background: 'rgba(10, 16, 30, 0.85)', padding: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
            <h3 style={{ fontSize: '17px', fontWeight: '700', color: '#f8fafc' }}>
              Hourly Step Distribution
            </h3>
            {hourlyBars[peakBar]?.count > 0 && (
              <span style={{ fontSize: '12px', color: '#10b981', fontWeight: '600' }}>
                Active Peak: {hourlyBars[peakBar].time}
              </span>
            )}
          </div>

          <div style={{
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'space-between',
            height: '140px',
            paddingTop: '20px',
            gap: '8px'
          }}>
            {hourlyBars.map((bar, i) => {
              const heightPct = maxHourlySteps > 0 ? `${(bar.count / maxHourlySteps) * 100}%` : '4px';
              const isPeak = i === peakBar && bar.count > 0;
              return (
                <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px', height: '100%', justifyContent: 'flex-end' }}>
                  <div
                    style={{
                      width: '100%',
                      maxWidth: '24px',
                      height: bar.count > 0 ? heightPct : '4px',
                      background: isPeak
                        ? 'linear-gradient(180deg, #00e5ff 0%, #0077ff 100%)'
                        : bar.count > 0
                          ? 'rgba(0, 229, 255, 0.25)'
                          : 'rgba(255,255,255,0.05)',
                      borderRadius: '6px',
                      transition: 'height 0.4s ease',
                      boxShadow: isPeak ? '0 0 12px rgba(0, 229, 255, 0.5)' : 'none'
                    }}
                    title={`${bar.time}: ${bar.count.toLocaleString()} steps`}
                  />
                  <span style={{ fontSize: '10px', color: '#64748b' }}>{bar.time}</span>
                </div>
              );
            })}
          </div>

          <div style={{ fontSize: '12px', color: '#94a3b8', textAlign: 'center', marginTop: '16px' }}>
            {stepsRemaining > 0
              ? `🚶‍♂️ ${stepsRemaining.toLocaleString()} steps to reach your ${stepGoal.toLocaleString()} step goal.`
              : steps > 0
                ? `🎉 Goal reached! You've hit ${steps.toLocaleString()} steps today.`
                : 'No step data yet. Log steps or sync your device.'}
          </div>
        </div>
      </div>
    </div>
  );
}
