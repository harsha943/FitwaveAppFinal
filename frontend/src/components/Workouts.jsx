import React, { useState } from 'react';
import { Dumbbell, Plus, Check, Calendar, Clock, Sparkles } from 'lucide-react';

export default function Workouts({ workouts, onLogWorkout, onUpdateWorkout }) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [workoutName, setWorkoutName] = useState('');
  const [duration, setDuration] = useState(45);
  const [caloriesBurned, setCaloriesBurned] = useState(300);
  const [exercises, setExercises] = useState([{ name: '', sets: [{ reps: 10, weight: 20, completed: false }] }]);
  const [notes, setNotes] = useState('');

  // Handle adding another exercise input row
  const addExerciseField = () => {
    setExercises([...exercises, { name: '', sets: [{ reps: 10, weight: 20, completed: false }] }]);
  };

  // Handle adding another set row to a specific exercise
  const addSetField = (exerciseIndex) => {
    const updated = [...exercises];
    updated[exerciseIndex].sets.push({ reps: 10, weight: 20, completed: false });
    setExercises(updated);
  };

  const handleExerciseNameChange = (index, value) => {
    const updated = [...exercises];
    updated[index].name = value;
    setExercises(updated);
  };

  const handleSetChange = (exerciseIdx, setIdx, field, value) => {
    const updated = [...exercises];
    updated[exerciseIdx].sets[setIdx][field] = Number(value);
    setExercises(updated);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!workoutName) return;

    onLogWorkout({
      name: workoutName,
      duration,
      caloriesBurned,
      exercises: exercises.filter(ex => ex.name.trim() !== ''),
      notes
    });

    // Reset form
    setWorkoutName('');
    setExercises([{ name: '', sets: [{ reps: 10, weight: 20, completed: false }] }]);
    setNotes('');
    setShowAddForm(false);
  };

  const toggleSetCompleted = (workout, exerciseIdx, setIdx) => {
    const updatedExercises = JSON.parse(JSON.stringify(workout.exercises)); // Deep clone
    const currentStatus = updatedExercises[exerciseIdx].sets[setIdx].completed;
    updatedExercises[exerciseIdx].sets[setIdx].completed = !currentStatus;

    onUpdateWorkout(workout._id, { exercises: updatedExercises });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      
      {/* Top action header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ fontSize: '22px', fontWeight: '800' }}>Gym Sessions</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '13px' }}>Plan, record, and check off sets live</p>
        </div>
        <button onClick={() => setShowAddForm(!showAddForm)} className="btn-gradient" style={{ gap: '6px', padding: '10px 20px', borderRadius: '10px' }}>
          <Plus size={16} /> Log Routine
        </button>
      </div>

      {/* Add Workout Form (Expandable Panel) */}
      {showAddForm && (
        <form onSubmit={handleSubmit} className="glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '16px', border: '1px solid rgba(0, 242, 254, 0.2)' }}>
          <h3 style={{ fontSize: '18px', fontWeight: '700' }}>Record New Routine</h3>
          
          <div className="dashboard-grid">
            <div style={{ gridColumn: 'span 6', display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Workout Name</label>
              <input
                type="text"
                placeholder="e.g. Chest & Triceps hypertrophic"
                className="input-glass"
                value={workoutName}
                onChange={e => setWorkoutName(e.target.value)}
                required
              />
            </div>
            <div style={{ gridColumn: 'span 3', display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Duration (minutes)</label>
              <input
                type="number"
                className="input-glass"
                value={duration}
                onChange={e => setDuration(Number(e.target.value))}
              />
            </div>
            <div style={{ gridColumn: 'span 3', display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Est. Burn (kcal)</label>
              <input
                type="number"
                className="input-glass"
                value={caloriesBurned}
                onChange={e => setCaloriesBurned(Number(e.target.value))}
              />
            </div>
          </div>

          <div style={{ borderTop: '1px solid var(--glass-border)', paddingTop: '15px' }}>
            <h4 style={{ fontSize: '14px', fontWeight: '600', marginBottom: '12px' }}>Exercises & Sets</h4>
            {exercises.map((exercise, exIdx) => (
              <div key={exIdx} style={{
                background: 'rgba(255, 255, 255, 0.02)',
                border: '1px solid var(--glass-border)',
                borderRadius: '10px',
                padding: '14px',
                marginBottom: '12px'
              }}>
                <div style={{ display: 'flex', gap: '10px', marginBottom: '10px' }}>
                  <input
                    type="text"
                    placeholder={`Exercise #${exIdx + 1} Name`}
                    className="input-glass"
                    style={{ flex: 1, padding: '8px 12px' }}
                    value={exercise.name}
                    onChange={e => handleExerciseNameChange(exIdx, e.target.value)}
                    required
                  />
                  <button type="button" onClick={() => addSetField(exIdx)} className="btn-outline" style={{ padding: '6px 12px', fontSize: '11px', borderRadius: '8px' }}>
                    + Set
                  </button>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {exercise.sets.map((set, setIdx) => (
                    <div key={setIdx} style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                      <span style={{ fontSize: '12px', color: 'var(--text-muted)', width: '45px' }}>Set {setIdx + 1}</span>
                      <input
                        type="number"
                        placeholder="Reps"
                        className="input-glass"
                        style={{ width: '80px', padding: '6px 10px', fontSize: '12px' }}
                        value={set.reps}
                        onChange={e => handleSetChange(exIdx, setIdx, 'reps', e.target.value)}
                        required
                      />
                      <input
                        type="number"
                        placeholder="Weight (kg)"
                        className="input-glass"
                        style={{ width: '90px', padding: '6px 10px', fontSize: '12px' }}
                        value={set.weight}
                        onChange={e => handleSetChange(exIdx, setIdx, 'weight', e.target.value)}
                        required
                      />
                    </div>
                  ))}
                </div>
              </div>
            ))}
            <button type="button" onClick={addExerciseField} className="btn-outline" style={{ width: '100%', fontSize: '13px', padding: '10px' }}>
              + Add Exercise
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Coach Notes / Comments</label>
            <input
              type="text"
              placeholder="e.g. Increase bench weight next week"
              className="input-glass"
              value={notes}
              onChange={e => setNotes(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '10px' }}>
            <button type="button" onClick={() => setShowAddForm(false)} className="btn-outline">
              Cancel
            </button>
            <button type="submit" className="btn-gradient">
              Save Routine
            </button>
          </div>
        </form>
      )}

      {/* Routine list */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
        {workouts.length === 0 ? (
          <div className="glass-panel" style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
            <Dumbbell size={36} style={{ marginBottom: '10px', strokeWidth: '1.5' }} />
            <p>No workout sessions logged yet. Log your first routine or check your mobile app!</p>
          </div>
        ) : (
          workouts.map((w) => (
            <div key={w._id} className="glass-panel">
              {/* Workout Header Info */}
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '12px',
                borderBottom: '1px solid var(--glass-border)',
                paddingBottom: '12px',
                marginBottom: '15px'
              }}>
                <div>
                  <h3 style={{ fontSize: '17px', fontWeight: '700', color: '#00f2fe', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Dumbbell size={18} /> {w.name}
                  </h3>
                  {w.notes && <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '4px', fontStyle: 'italic' }}>Note: {w.notes}</p>}
                </div>
                <div style={{ display: 'flex', gap: '15px', color: 'var(--text-muted)', fontSize: '12px' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Calendar size={13} /> {new Date(w.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                  </span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Clock size={13} /> {w.duration} mins
                  </span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--color-green)' }}>
                    🔥 {w.caloriesBurned} kcal
                  </span>
                </div>
              </div>

              {/* Exercises & Interactive set list */}
              <div className="dashboard-grid" style={{ gap: '15px' }}>
                {w.exercises.map((ex, exIdx) => (
                  <div key={ex._id || exIdx} style={{
                    gridColumn: 'span 6',
                    background: 'rgba(255, 255, 255, 0.02)',
                    border: '1px solid var(--glass-border)',
                    borderRadius: '10px',
                    padding: '12px'
                  }}>
                    <h4 style={{ fontSize: '14px', fontWeight: '600', marginBottom: '10px', display: 'flex', justifyContent: 'space-between' }}>
                      <span>{ex.name}</span>
                      <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{ex.sets.length} sets</span>
                    </h4>
                    
                    {/* Interactive Sets Checklist */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      {ex.sets.map((set, setIdx) => (
                        <div
                          key={set._id || setIdx}
                          onClick={() => toggleSetCompleted(w, exIdx, setIdx)}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            padding: '8px 12px',
                            borderRadius: '8px',
                            background: set.completed ? 'rgba(0, 255, 135, 0.06)' : 'rgba(255, 255, 255, 0.02)',
                            border: `1px solid ${set.completed ? 'rgba(0, 255, 135, 0.2)' : 'var(--glass-border)'}`,
                            cursor: 'pointer',
                            transition: 'all 0.15s ease'
                          }}
                        >
                          <span style={{
                            fontSize: '13px',
                            color: set.completed ? 'var(--color-green)' : 'var(--text-main)',
                            textDecoration: set.completed ? 'line-through' : 'none'
                          }}>
                            Set {setIdx + 1}: {set.reps} reps x {set.weight} kg
                          </span>
                          
                          <div style={{
                            width: '20px',
                            height: '20px',
                            borderRadius: '6px',
                            border: `1px solid ${set.completed ? 'var(--color-green)' : 'var(--text-muted)'}`,
                            background: set.completed ? 'var(--color-green)' : 'transparent',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: 'black'
                          }}>
                            {set.completed && <Check size={14} strokeWidth={3} />}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
