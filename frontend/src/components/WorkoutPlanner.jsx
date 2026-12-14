import React, { useState } from 'react';
import axios from 'axios';
import {
  Sparkles,
  Box,
  Layers,
  Flame,
  Clock,
  Dumbbell,
  CheckCircle2,
  Calendar,
  ChevronRight,
  RefreshCw,
  Play,
  Save,
  Zap,
  Sliders,
  ShieldAlert,
  Star,
  X,
  ThumbsUp
} from 'lucide-react';

export default function WorkoutPlanner({ user, onLogWorkout, onOpenRestTimer }) {
  const [trainingGoal, setTrainingGoal] = useState('hypertrophy');
  const [experienceLevel, setExperienceLevel] = useState('Beginner');
  const [equipment, setEquipment] = useState('full_gym');
  const [daysPerWeek, setDaysPerWeek] = useState('3');
  const [focusArea, setFocusArea] = useState('full_body');

  const [loading, setLoading] = useState(false);
  const [generatedPlan, setGeneratedPlan] = useState(null);
  const [activeDayTab, setActiveDayTab] = useState(0);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [savedWorkoutId, setSavedWorkoutId] = useState(null);

  // Feedback modal state
  const [showFeedback, setShowFeedback] = useState(false);
  const [fbRating, setFbRating] = useState(0);
  const [fbHoverRating, setFbHoverRating] = useState(0);
  const [fbDifficulty, setFbDifficulty] = useState('just_right');
  const [fbEnergy, setFbEnergy] = useState(3);
  const [fbComment, setFbComment] = useState('');
  const [fbSubmitting, setFbSubmitting] = useState(false);
  const [fbDone, setFbDone] = useState(false);

  const handleGenerate = async () => {
    setLoading(true);
    setSaveSuccess(false);
    setShowFeedback(false);
    setFbDone(false);
    setSavedWorkoutId(null);
    try {
      const response = await axios.post('/api/planner/generate', {
        goal: trainingGoal,
        experienceLevel: experienceLevel.toLowerCase(),
        equipment,
        daysPerWeek,
        focusArea
      });

      if (response.data.success) {
        setGeneratedPlan(response.data.data);
        setActiveDayTab(0);
      }
    } catch (err) {
      console.error('Error generating AI workout plan:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveToWorkouts = async () => {
    if (!generatedPlan || !generatedPlan.routines[activeDayTab]) return;
    const currentRoutine = generatedPlan.routines[activeDayTab];

    const formattedExercises = currentRoutine.exercises.map(ex => ({
      name: ex.name,
      sets: Array.from({ length: ex.sets || 3 }).map(() => ({
        reps: typeof ex.reps === 'number' ? ex.reps : parseInt(ex.reps) || 10,
        weight: 0,
        completed: false
      }))
    }));

    const result = await onLogWorkout({
      name: currentRoutine.dayName,
      duration: parseInt(currentRoutine.estimatedDuration) || 45,
      caloriesBurned: 420,
      exercises: formattedExercises,
      notes: `AI Generated Protocol: ${generatedPlan.title}. Focus: ${currentRoutine.warmup}`
    });

    setSaveSuccess(true);
    if (result?._id) setSavedWorkoutId(result._id);

    // Show feedback modal after short delay
    setTimeout(() => {
      setShowFeedback(true);
      setFbRating(0);
      setFbDifficulty('just_right');
      setFbEnergy(3);
      setFbComment('');
      setFbDone(false);
    }, 800);

    setTimeout(() => setSaveSuccess(false), 3000);
  };

  const handleSubmitFeedback = async () => {
    if (fbRating === 0) return;
    setFbSubmitting(true);
    try {
      if (savedWorkoutId) {
        await axios.post(`/api/workouts/${savedWorkoutId}/feedback`, {
          rating: fbRating,
          difficulty: fbDifficulty,
          energyLevel: fbEnergy,
          comment: fbComment
        });
      }
      setFbDone(true);
    } catch (err) {
      console.error('Error submitting feedback:', err);
      setFbDone(true); // close anyway
    } finally {
      setFbSubmitting(false);
    }
  };

  const difficultyOptions = [
    { value: 'too_easy', label: '😴 Too Easy' },
    { value: 'just_right', label: '✅ Just Right' },
    { value: 'challenging', label: '💪 Challenging' },
    { value: 'too_hard', label: '🔥 Too Hard' }
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

      {/* Feedback Modal Overlay */}
      {showFeedback && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 1000,
          background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(6px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          padding: '20px'
        }}>
          <div style={{
            background: 'linear-gradient(145deg, #0d1526, #0a0f1e)',
            border: '1px solid rgba(0,229,255,0.25)',
            borderRadius: '24px',
            padding: '32px',
            width: '100%', maxWidth: '460px',
            display: 'flex', flexDirection: 'column', gap: '24px',
            boxShadow: '0 20px 60px rgba(0,0,0,0.6)'
          }}>
            {fbDone ? (
              /* Thank-you state */
              <div style={{ textAlign: 'center', padding: '12px 0', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
                <div style={{
                  width: '72px', height: '72px', borderRadius: '50%',
                  background: 'rgba(0,229,255,0.1)', border: '2px solid #00e5ff',
                  display: 'flex', alignItems: 'center', justifyContent: 'center'
                }}>
                  <ThumbsUp size={32} color="#00e5ff" />
                </div>
                <div>
                  <h3 style={{ fontSize: '22px', fontWeight: '800', color: '#f8fafc' }}>Thanks for the feedback!</h3>
                  <p style={{ color: '#64748b', fontSize: '14px', marginTop: '6px' }}>
                    Your input helps us improve future AI-generated plans.
                  </p>
                </div>
                <button
                  onClick={() => setShowFeedback(false)}
                  style={{
                    background: 'linear-gradient(135deg,#00e5ff,#00a2ff)',
                    color: '#030712', border: 'none', borderRadius: '12px',
                    padding: '12px 32px', fontWeight: '700', fontSize: '14px', cursor: 'pointer'
                  }}
                >
                  Close
                </button>
              </div>
            ) : (
              <>
                {/* Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <h3 style={{ fontSize: '20px', fontWeight: '800', color: '#f8fafc' }}>
                      How was your workout?
                    </h3>
                    <p style={{ color: '#64748b', fontSize: '13px', marginTop: '4px' }}>
                      Rate your session to help personalise future plans.
                    </p>
                  </div>
                  <button
                    onClick={() => setShowFeedback(false)}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b', padding: '4px' }}
                  >
                    <X size={20} />
                  </button>
                </div>

                {/* Star Rating */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <label style={{ fontSize: '12px', fontWeight: '700', color: '#64748b', letterSpacing: '0.8px', textTransform: 'uppercase' }}>
                    Overall Rating
                  </label>
                  <div style={{ display: 'flex', gap: '10px' }}>
                    {[1, 2, 3, 4, 5].map(star => (
                      <button
                        key={star}
                        onMouseEnter={() => setFbHoverRating(star)}
                        onMouseLeave={() => setFbHoverRating(0)}
                        onClick={() => setFbRating(star)}
                        style={{
                          background: 'none', border: 'none', cursor: 'pointer', padding: '4px'
                        }}
                      >
                        <Star
                          size={34}
                          fill={(fbHoverRating || fbRating) >= star ? '#facc15' : 'transparent'}
                          color={(fbHoverRating || fbRating) >= star ? '#facc15' : '#334155'}
                          strokeWidth={1.5}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                {/* Difficulty */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <label style={{ fontSize: '12px', fontWeight: '700', color: '#64748b', letterSpacing: '0.8px', textTransform: 'uppercase' }}>
                    Difficulty
                  </label>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                    {difficultyOptions.map(opt => (
                      <button
                        key={opt.value}
                        onClick={() => setFbDifficulty(opt.value)}
                        style={{
                          padding: '10px 12px', borderRadius: '12px', fontSize: '13px', fontWeight: '600',
                          cursor: 'pointer', transition: 'all 0.2s',
                          background: fbDifficulty === opt.value ? 'rgba(0,229,255,0.15)' : 'rgba(255,255,255,0.03)',
                          border: fbDifficulty === opt.value ? '1px solid #00e5ff' : '1px solid rgba(255,255,255,0.08)',
                          color: fbDifficulty === opt.value ? '#00e5ff' : '#94a3b8'
                        }}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Energy Level */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <label style={{ fontSize: '12px', fontWeight: '700', color: '#64748b', letterSpacing: '0.8px', textTransform: 'uppercase' }}>
                    Energy Level: {['', '🪫 Drained', '😓 Low', '😊 Moderate', '⚡ High', '🚀 Peak'][fbEnergy]}
                  </label>
                  <input
                    type="range" min="1" max="5" value={fbEnergy}
                    onChange={e => setFbEnergy(Number(e.target.value))}
                    style={{ width: '100%', accentColor: '#00e5ff', cursor: 'pointer' }}
                  />
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: '#475569' }}>
                    <span>Drained</span><span>Peak</span>
                  </div>
                </div>

                {/* Comment */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <label style={{ fontSize: '12px', fontWeight: '700', color: '#64748b', letterSpacing: '0.8px', textTransform: 'uppercase' }}>
                    Comments (optional)
                  </label>
                  <textarea
                    rows={3}
                    placeholder="What went well? What could improve?"
                    value={fbComment}
                    onChange={e => setFbComment(e.target.value)}
                    style={{
                      background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)',
                      borderRadius: '12px', color: '#f8fafc', padding: '12px 14px',
                      fontSize: '14px', resize: 'none', outline: 'none',
                      fontFamily: 'inherit'
                    }}
                    onFocus={e => e.target.style.borderColor = 'rgba(0,229,255,0.4)'}
                    onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.08)'}
                  />
                </div>

                {/* Submit */}
                <button
                  onClick={handleSubmitFeedback}
                  disabled={fbRating === 0 || fbSubmitting}
                  style={{
                    background: fbRating === 0 ? 'rgba(255,255,255,0.05)' : 'linear-gradient(135deg,#00e5ff,#00a2ff)',
                    color: fbRating === 0 ? '#475569' : '#030712',
                    border: 'none', borderRadius: '12px',
                    padding: '14px', fontWeight: '800', fontSize: '14px',
                    cursor: fbRating === 0 ? 'not-allowed' : 'pointer',
                    transition: 'all 0.2s'
                  }}
                >
                  {fbSubmitting ? 'Submitting...' : 'Submit Feedback'}
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {/* Header */}
      <div>
        <h1 style={{ fontSize: '28px', fontWeight: '800', fontFamily: 'Outfit', letterSpacing: '-0.5px' }}>
          AI Workout Planner
        </h1>
        <p style={{ color: '#94a3b8', fontSize: '14px', marginTop: '4px' }}>
          Generate highly-personalized training regimens based on your biometrics.
        </p>
      </div>

      {/* Main 2-Column Responsive Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'minmax(320px, 380px) 1fr',
        gap: '24px',
        alignItems: 'start'
      }} className="planner-grid">

        {/* Left Card: Parameters Box */}
        <div className="glass-panel" style={{
          background: 'rgba(10, 15, 29, 0.85)',
          border: '1px solid rgba(0, 229, 255, 0.15)',
          borderRadius: '20px',
          padding: '24px',
          display: 'flex',
          flexDirection: 'column',
          gap: '20px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Sliders size={18} color="#00e5ff" />
            <h2 style={{ fontSize: '16px', fontWeight: '700', letterSpacing: '0.5px' }}>
              Parameters
            </h2>
          </div>

          {/* TRAINING GOAL */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label style={{ fontSize: '11px', fontWeight: '700', color: '#64748b', letterSpacing: '0.8px', textTransform: 'uppercase' }}>
              Training Goal
            </label>
            <select
              value={trainingGoal}
              onChange={(e) => setTrainingGoal(e.target.value)}
              className="select-control"
            >
              <option value="hypertrophy">Hypertrophy (Muscle Gain)</option>
              <option value="fat_loss">Fat Loss & Leanness (Cutting)</option>
              <option value="strength">Strength & Power (Max 1RM)</option>
              <option value="endurance">Endurance & Conditioning</option>
              <option value="calisthenics">Calisthenics & Bodyweight</option>
            </select>
          </div>

          {/* EXPERIENCE LEVEL */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label style={{ fontSize: '11px', fontWeight: '700', color: '#64748b', letterSpacing: '0.8px', textTransform: 'uppercase' }}>
              Experience Level
            </label>
            <div style={{
              display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px',
              background: 'rgba(8, 12, 22, 0.9)', padding: '4px',
              borderRadius: '14px', border: '1px solid rgba(255, 255, 255, 0.05)'
            }}>
              {['Beginner', 'Advanced'].map((lvl) => (
                <button key={lvl} type="button" onClick={() => setExperienceLevel(lvl)}
                  style={{
                    padding: '10px 0', borderRadius: '10px',
                    border: experienceLevel === lvl ? '1px solid #00e5ff' : '1px solid transparent',
                    background: experienceLevel === lvl ? 'rgba(0, 229, 255, 0.15)' : 'transparent',
                    color: experienceLevel === lvl ? '#00e5ff' : '#94a3b8',
                    fontWeight: experienceLevel === lvl ? '700' : '500',
                    fontSize: '13px', cursor: 'pointer', transition: 'all 0.2s ease'
                  }}>
                  {lvl}
                </button>
              ))}
            </div>
          </div>

          {/* EQUIPMENT */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label style={{ fontSize: '11px', fontWeight: '700', color: '#64748b', letterSpacing: '0.8px', textTransform: 'uppercase' }}>
              Equipment Available
            </label>
            <select value={equipment} onChange={(e) => setEquipment(e.target.value)} className="select-control">
              <option value="full_gym">Full Gym Access</option>
              <option value="dumbbells">Dumbbells Only</option>
              <option value="home">Home / Bodyweight</option>
              <option value="barbell">Barbell & Power Rack</option>
              <option value="bands">Resistance Bands</option>
            </select>
          </div>

          {/* DAYS PER WEEK */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label style={{ fontSize: '11px', fontWeight: '700', color: '#64748b', letterSpacing: '0.8px', textTransform: 'uppercase' }}>
              Days Per Week
            </label>
            <select value={daysPerWeek} onChange={(e) => setDaysPerWeek(e.target.value)} className="select-control">
              <option value="2">2 Days (Full Body)</option>
              <option value="3">3 Days (Split)</option>
              <option value="4">4 Days (Upper / Lower)</option>
              <option value="5">5 Days (Bro Split)</option>
              <option value="6">6 Days (PPL x2)</option>
            </select>
          </div>

          {/* GENERATE BUTTON */}
          <button onClick={handleGenerate} disabled={loading}
            style={{
              marginTop: '8px',
              background: 'linear-gradient(135deg, #00e5ff 0%, #00a2ff 100%)',
              color: '#030712', fontWeight: '800', fontSize: '14.5px',
              padding: '14px', borderRadius: '14px', border: 'none',
              cursor: loading ? 'not-allowed' : 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px',
              boxShadow: '0 6px 25px rgba(0, 229, 255, 0.4)',
              transition: 'all 0.25s ease', opacity: loading ? 0.7 : 1
            }}>
            <Zap size={18} strokeWidth={2.5} fill="#030712" />
            <span>{loading ? 'Synthesizing Protocol...' : '⚡ Generate AI Routine'}</span>
          </button>
        </div>

        {/* Right Card: Preview / Output */}
        <div className="glass-panel" style={{
          minHeight: '480px', background: 'rgba(10, 15, 29, 0.85)',
          border: '1px solid rgba(0, 229, 255, 0.15)', borderRadius: '20px',
          padding: '28px', display: 'flex', flexDirection: 'column'
        }}>
          {!generatedPlan ? (
            <div style={{
              flex: 1, display: 'flex', flexDirection: 'column',
              alignItems: 'center', justifyContent: 'center',
              textAlign: 'center', padding: '40px 20px', gap: '14px'
            }}>
              <div style={{
                width: '72px', height: '72px', borderRadius: '20px',
                background: 'rgba(0, 229, 255, 0.05)', border: '1px solid rgba(0, 229, 255, 0.2)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                boxShadow: '0 0 30px rgba(0, 229, 255, 0.1)'
              }}>
                <Box size={36} color="#00e5ff" strokeWidth={1.5} />
              </div>
              <h3 style={{ fontSize: '20px', fontWeight: '700', color: '#f8fafc', fontFamily: 'Outfit' }}>
                Awaiting Parameters
              </h3>
              <p style={{ color: '#64748b', fontSize: '14px', maxWidth: '380px', lineHeight: '1.6' }}>
                Set your goals and click generate. Our AI model will craft your targeted gym template.
              </p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {/* Header Badge Row */}
              <div style={{
                display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between',
                flexWrap: 'wrap', gap: '12px',
                borderBottom: '1px solid rgba(255, 255, 255, 0.08)', paddingBottom: '16px'
              }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                    <span className="badge-cyan">{generatedPlan.splitName}</span>
                    <span className="badge-green">{generatedPlan.aiConfidenceScore} AI Match</span>
                  </div>
                  <h2 style={{ fontSize: '22px', fontWeight: '800', fontFamily: 'Outfit', color: '#f8fafc' }}>
                    {generatedPlan.title}
                  </h2>
                </div>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <button onClick={handleSaveToWorkouts} className="btn-cyan" style={{ padding: '8px 16px', fontSize: '13px' }}>
                    {saveSuccess ? <CheckCircle2 size={16} /> : <Save size={16} />}
                    <span>{saveSuccess ? 'Saved to Logs!' : 'Save Routine'}</span>
                  </button>
                  <button onClick={handleGenerate} className="btn-secondary"
                    style={{ padding: '8px 14px', fontSize: '13px' }} title="Regenerate with AI">
                    <RefreshCw size={15} />
                  </button>
                </div>
              </div>

              {/* Day Tabs */}
              <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '4px' }}>
                {generatedPlan.routines.map((routine, idx) => (
                  <button key={idx} onClick={() => setActiveDayTab(idx)}
                    style={{
                      padding: '10px 16px', borderRadius: '12px', whiteSpace: 'nowrap',
                      border: activeDayTab === idx ? '1px solid #00e5ff' : '1px solid rgba(255,255,255,0.08)',
                      background: activeDayTab === idx ? 'rgba(0,229,255,0.15)' : 'rgba(255,255,255,0.03)',
                      color: activeDayTab === idx ? '#00e5ff' : '#94a3b8',
                      fontWeight: activeDayTab === idx ? '700' : '500',
                      fontSize: '13px', cursor: 'pointer',
                      display: 'flex', alignItems: 'center', gap: '6px', transition: 'all 0.2s ease'
                    }}>
                    <Calendar size={14} />
                    <span>Day {routine.dayNumber}</span>
                  </button>
                ))}
              </div>

              {/* Current Day Details */}
              {generatedPlan.routines[activeDayTab] && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <div style={{
                    background: 'rgba(0,229,255,0.04)', border: '1px solid rgba(0,229,255,0.15)',
                    borderRadius: '14px', padding: '14px 18px',
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    flexWrap: 'wrap', gap: '10px'
                  }}>
                    <div>
                      <h4 style={{ fontSize: '16px', fontWeight: '700', color: '#f8fafc' }}>
                        {generatedPlan.routines[activeDayTab].dayName}
                      </h4>
                      <p style={{ fontSize: '12px', color: '#94a3b8', marginTop: '2px' }}>
                        Warmup: {generatedPlan.routines[activeDayTab].warmup}
                      </p>
                    </div>
                    <div style={{ display: 'flex', gap: '14px', fontSize: '13px', color: '#00e5ff' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Clock size={14} /> {generatedPlan.routines[activeDayTab].estimatedDuration}
                      </span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Flame size={14} /> {generatedPlan.estimatedCaloriesPerSession}
                      </span>
                    </div>
                  </div>

                  {/* Exercise List */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {generatedPlan.routines[activeDayTab].exercises.map((ex, i) => (
                      <div key={i}
                        style={{
                          background: 'rgba(14,21,38,0.7)', border: '1px solid rgba(255,255,255,0.06)',
                          borderRadius: '14px', padding: '14px 18px',
                          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                          gap: '12px', transition: 'all 0.2s ease'
                        }}
                        onMouseEnter={e => (e.currentTarget.style.borderColor = 'rgba(0,229,255,0.3)')}
                        onMouseLeave={e => (e.currentTarget.style.borderColor = 'rgba(255,255,255,0.06)')}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                          <span style={{
                            width: '28px', height: '28px', borderRadius: '8px',
                            background: 'rgba(0,229,255,0.1)', color: '#00e5ff',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            fontSize: '12px', fontWeight: '700'
                          }}>{i + 1}</span>
                          <div>
                            <div style={{ fontSize: '15px', fontWeight: '700', color: '#f8fafc' }}>{ex.name}</div>
                            <div style={{ fontSize: '12px', color: '#64748b', display: 'flex', gap: '8px', marginTop: '2px' }}>
                              <span>Target: {ex.target}</span>
                              <span>•</span>
                              <span>Eq: {ex.equipment}</span>
                            </div>
                          </div>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                          <div style={{
                            background: 'rgba(255,255,255,0.05)', padding: '6px 12px',
                            borderRadius: '8px', fontSize: '13px', fontWeight: '700',
                            color: '#00e5ff', border: '1px solid rgba(0,229,255,0.2)'
                          }}>
                            {ex.sets} sets × {ex.reps}
                          </div>
                          <div style={{ fontSize: '11px', color: '#94a3b8', textAlign: 'right' }}>
                            <div>RPE {ex.rpe}</div>
                            <div>{ex.restSeconds}s rest</div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}


export default function WorkoutPlanner({ user, onLogWorkout, onOpenRestTimer }) {
  const [trainingGoal, setTrainingGoal] = useState('hypertrophy');
  const [experienceLevel, setExperienceLevel] = useState('Beginner');
  const [equipment, setEquipment] = useState('full_gym');
  const [daysPerWeek, setDaysPerWeek] = useState('3');
  const [focusArea, setFocusArea] = useState('full_body');

  const [loading, setLoading] = useState(false);
  const [generatedPlan, setGeneratedPlan] = useState(null);
  const [activeDayTab, setActiveDayTab] = useState(0);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const handleGenerate = async () => {
    setLoading(true);
    setSaveSuccess(false);
    try {
      const response = await axios.post('/api/planner/generate', {
        goal: trainingGoal,
        experienceLevel: experienceLevel.toLowerCase(),
        equipment,
        daysPerWeek,
        focusArea
      });

      if (response.data.success) {
        setGeneratedPlan(response.data.data);
        setActiveDayTab(0);
      }
    } catch (err) {
      console.error('Error generating AI workout plan:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveToWorkouts = async () => {
    if (!generatedPlan || !generatedPlan.routines[activeDayTab]) return;
    const currentRoutine = generatedPlan.routines[activeDayTab];
    
    const formattedExercises = currentRoutine.exercises.map(ex => ({
      name: ex.name,
      sets: Array.from({ length: ex.sets || 3 }).map(() => ({
        reps: typeof ex.reps === 'number' ? ex.reps : parseInt(ex.reps) || 10,
        weight: 0,
        completed: false
      }))
    }));

    await onLogWorkout({
      name: currentRoutine.dayName,
      duration: parseInt(currentRoutine.estimatedDuration) || 45,
      caloriesBurned: 420,
      exercises: formattedExercises,
      notes: `AI Generated Protocol: ${generatedPlan.title}. Focus: ${currentRoutine.warmup}`
    });

    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Header (Exact wording and typography from screenshot) */}
      <div>
        <h1 style={{ fontSize: '28px', fontWeight: '800', fontFamily: 'Outfit', letterSpacing: '-0.5px' }}>
          AI Workout Planner
        </h1>
        <p style={{ color: '#94a3b8', fontSize: '14px', marginTop: '4px' }}>
          Generate highly-personalized training regimens based on your biometrics.
        </p>
      </div>

      {/* Main 2-Column Responsive Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'minmax(320px, 380px) 1fr',
        gap: '24px',
        alignItems: 'start'
      }} className="planner-grid">
        
        {/* Left Card: Parameters Box */}
        <div className="glass-panel" style={{
          background: 'rgba(10, 15, 29, 0.85)',
          border: '1px solid rgba(0, 229, 255, 0.15)',
          borderRadius: '20px',
          padding: '24px',
          display: 'flex',
          flexDirection: 'column',
          gap: '20px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Sliders size={18} color="#00e5ff" />
            <h2 style={{ fontSize: '16px', fontWeight: '700', letterSpacing: '0.5px' }}>
              Parameters
            </h2>
          </div>

          {/* TRAINING GOAL */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label style={{ fontSize: '11px', fontWeight: '700', color: '#64748b', letterSpacing: '0.8px', textTransform: 'uppercase' }}>
              Training Goal
            </label>
            <select
              value={trainingGoal}
              onChange={(e) => setTrainingGoal(e.target.value)}
              className="select-control"
            >
              <option value="hypertrophy">Hypertrophy (Muscle Gain)</option>
              <option value="fat_loss">Fat Loss & Leanness (Cutting)</option>
              <option value="strength">Strength & Power (Max 1RM)</option>
              <option value="endurance">Endurance & Conditioning</option>
              <option value="calisthenics">Calisthenics & Bodyweight</option>
            </select>
          </div>

          {/* EXPERIENCE LEVEL TOGGLE (Exact toggle pill layout from screenshot) */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label style={{ fontSize: '11px', fontWeight: '700', color: '#64748b', letterSpacing: '0.8px', textTransform: 'uppercase' }}>
              Experience Level
            </label>
            <div style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '8px',
              background: 'rgba(8, 12, 22, 0.9)',
              padding: '4px',
              borderRadius: '14px',
              border: '1px solid rgba(255, 255, 255, 0.05)'
            }}>
              {['Beginner', 'Advanced'].map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setExperienceLevel(lvl)}
                  style={{
                    padding: '10px 0',
                    borderRadius: '10px',
                    border: experienceLevel === lvl ? '1px solid #00e5ff' : '1px solid transparent',
                    background: experienceLevel === lvl ? 'rgba(0, 229, 255, 0.15)' : 'transparent',
                    color: experienceLevel === lvl ? '#00e5ff' : '#94a3b8',
                    fontWeight: experienceLevel === lvl ? '700' : '500',
                    fontSize: '13px',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease'
                  }}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>

          {/* EQUIPMENT AVAILABLE */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label style={{ fontSize: '11px', fontWeight: '700', color: '#64748b', letterSpacing: '0.8px', textTransform: 'uppercase' }}>
              Equipment Available
            </label>
            <select
              value={equipment}
              onChange={(e) => setEquipment(e.target.value)}
              className="select-control"
            >
              <option value="full_gym">Full Gym Access</option>
              <option value="dumbbells">Dumbbells Only</option>
              <option value="home">Home / Bodyweight</option>
              <option value="barbell">Barbell & Power Rack</option>
              <option value="bands">Resistance Bands</option>
            </select>
          </div>

          {/* DAYS PER WEEK */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label style={{ fontSize: '11px', fontWeight: '700', color: '#64748b', letterSpacing: '0.8px', textTransform: 'uppercase' }}>
              Days Per Week
            </label>
            <select
              value={daysPerWeek}
              onChange={(e) => setDaysPerWeek(e.target.value)}
              className="select-control"
            >
              <option value="2">2 Days (Full Body)</option>
              <option value="3">3 Days (Split)</option>
              <option value="4">4 Days (Upper / Lower)</option>
              <option value="5">5 Days (Bro Split)</option>
              <option value="6">6 Days (PPL x2)</option>
            </select>
          </div>

          {/* GENERATE AI ROUTINE BUTTON (Exact cyan button style from screenshot) */}
          <button
            onClick={handleGenerate}
            disabled={loading}
            style={{
              marginTop: '8px',
              background: 'linear-gradient(135deg, #00e5ff 0%, #00a2ff 100%)',
              color: '#030712',
              fontWeight: '800',
              fontSize: '14.5px',
              padding: '14px',
              borderRadius: '14px',
              border: 'none',
              cursor: loading ? 'not-allowed' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '10px',
              boxShadow: '0 6px 25px rgba(0, 229, 255, 0.4)',
              transition: 'all 0.25s ease',
              opacity: loading ? 0.7 : 1
            }}
          >
            <Zap size={18} strokeWidth={2.5} fill="#030712" />
            <span>{loading ? 'Synthesizing Protocol...' : '⚡ Generate AI Routine'}</span>
          </button>
        </div>

        {/* Right Card: Preview / Output Card */}
        <div className="glass-panel" style={{
          minHeight: '480px',
          background: 'rgba(10, 15, 29, 0.85)',
          border: '1px solid rgba(0, 229, 255, 0.15)',
          borderRadius: '20px',
          padding: '28px',
          display: 'flex',
          flexDirection: 'column'
        }}>
          {!generatedPlan ? (
            /* Default State (Exact copy of the screenshot cube and text) */
            <div style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              textAlign: 'center',
              padding: '40px 20px',
              gap: '14px'
            }}>
              <div style={{
                width: '72px',
                height: '72px',
                borderRadius: '20px',
                background: 'rgba(0, 229, 255, 0.05)',
                border: '1px solid rgba(0, 229, 255, 0.2)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 0 30px rgba(0, 229, 255, 0.1)'
              }}>
                <Box size={36} color="#00e5ff" strokeWidth={1.5} />
              </div>
              <h3 style={{ fontSize: '20px', fontWeight: '700', color: '#f8fafc', fontFamily: 'Outfit' }}>
                Awaiting Parameters
              </h3>
              <p style={{ color: '#64748b', fontSize: '14px', maxWidth: '380px', lineHeight: '1.6' }}>
                Set your goals and click generate. Our AI model will craft your targeted gym template.
              </p>
            </div>
          ) : (
            /* Generated Routine View */
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {/* Header Badge Row */}
              <div style={{
                display: 'flex',
                alignItems: 'flex-start',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '12px',
                borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
                paddingBottom: '16px'
              }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                    <span className="badge-cyan">{generatedPlan.splitName}</span>
                    <span className="badge-green">{generatedPlan.aiConfidenceScore} AI Match</span>
                  </div>
                  <h2 style={{ fontSize: '22px', fontWeight: '800', fontFamily: 'Outfit', color: '#f8fafc' }}>
                    {generatedPlan.title}
                  </h2>
                </div>

                <div style={{ display: 'flex', gap: '10px' }}>
                  <button
                    onClick={handleSaveToWorkouts}
                    className="btn-cyan"
                    style={{ padding: '8px 16px', fontSize: '13px' }}
                  >
                    {saveSuccess ? <CheckCircle2 size={16} /> : <Save size={16} />}
                    <span>{saveSuccess ? 'Saved to Logs!' : 'Save Routine'}</span>
                  </button>
                  <button
                    onClick={handleGenerate}
                    className="btn-secondary"
                    style={{ padding: '8px 14px', fontSize: '13px' }}
                    title="Regenerate with AI"
                  >
                    <RefreshCw size={15} />
                  </button>
                </div>
              </div>

              {/* Day Tabs */}
              <div style={{
                display: 'flex',
                gap: '8px',
                overflowX: 'auto',
                paddingBottom: '4px'
              }}>
                {generatedPlan.routines.map((routine, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveDayTab(idx)}
                    style={{
                      padding: '10px 16px',
                      borderRadius: '12px',
                      border: activeDayTab === idx ? '1px solid #00e5ff' : '1px solid rgba(255, 255, 255, 0.08)',
                      background: activeDayTab === idx ? 'rgba(0, 229, 255, 0.15)' : 'rgba(255, 255, 255, 0.03)',
                      color: activeDayTab === idx ? '#00e5ff' : '#94a3b8',
                      fontWeight: activeDayTab === idx ? '700' : '500',
                      fontSize: '13px',
                      cursor: 'pointer',
                      whiteSpace: 'nowrap',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      transition: 'all 0.2s ease'
                    }}
                  >
                    <Calendar size={14} />
                    <span>Day {routine.dayNumber}</span>
                  </button>
                ))}
              </div>

              {/* Current Day Routine Details */}
              {generatedPlan.routines[activeDayTab] && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <div style={{
                    background: 'rgba(0, 229, 255, 0.04)',
                    border: '1px solid rgba(0, 229, 255, 0.15)',
                    borderRadius: '14px',
                    padding: '14px 18px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '10px'
                  }}>
                    <div>
                      <h4 style={{ fontSize: '16px', fontWeight: '700', color: '#f8fafc' }}>
                        {generatedPlan.routines[activeDayTab].dayName}
                      </h4>
                      <p style={{ fontSize: '12px', color: '#94a3b8', marginTop: '2px' }}>
                        Warmup: {generatedPlan.routines[activeDayTab].warmup}
                      </p>
                    </div>
                    <div style={{ display: 'flex', gap: '14px', fontSize: '13px', color: '#00e5ff' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Clock size={14} /> {generatedPlan.routines[activeDayTab].estimatedDuration}
                      </span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Flame size={14} /> {generatedPlan.estimatedCaloriesPerSession}
                      </span>
                    </div>
                  </div>

                  {/* Exercise List */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {generatedPlan.routines[activeDayTab].exercises.map((ex, i) => (
                      <div
                        key={i}
                        style={{
                          background: 'rgba(14, 21, 38, 0.7)',
                          border: '1px solid rgba(255, 255, 255, 0.06)',
                          borderRadius: '14px',
                          padding: '14px 18px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '12px',
                          transition: 'all 0.2s ease'
                        }}
                        onMouseEnter={(e) => (e.currentTarget.style.borderColor = 'rgba(0, 229, 255, 0.3)')}
                        onMouseLeave={(e) => (e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.06)')}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                          <span style={{
                            width: '28px',
                            height: '28px',
                            borderRadius: '8px',
                            background: 'rgba(0, 229, 255, 0.1)',
                            color: '#00e5ff',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '12px',
                            fontWeight: '700'
                          }}>
                            {i + 1}
                          </span>
                          <div>
                            <div style={{ fontSize: '15px', fontWeight: '700', color: '#f8fafc' }}>
                              {ex.name}
                            </div>
                            <div style={{ fontSize: '12px', color: '#64748b', display: 'flex', gap: '8px', marginTop: '2px' }}>
                              <span>Target: {ex.target}</span>
                              <span>•</span>
                              <span>Eq: {ex.equipment}</span>
                            </div>
                          </div>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                          <div style={{
                            background: 'rgba(255, 255, 255, 0.05)',
                            padding: '6px 12px',
                            borderRadius: '8px',
                            fontSize: '13px',
                            fontWeight: '700',
                            color: '#00e5ff',
                            border: '1px solid rgba(0, 229, 255, 0.2)'
                          }}>
                            {ex.sets} sets × {ex.reps}
                          </div>
                          <div style={{ fontSize: '11px', color: '#94a3b8', textAlign: 'right' }}>
                            <div>RPE {ex.rpe}</div>
                            <div>{ex.restSeconds}s rest</div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
