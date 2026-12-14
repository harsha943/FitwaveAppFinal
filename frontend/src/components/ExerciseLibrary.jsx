import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  Search,
  Dumbbell,
  Filter,
  Layers,
  ChevronRight,
  Info,
  Check,
  Plus,
  Play,
  Camera,
  X
} from 'lucide-react';

export default function ExerciseLibrary({ onSelectForAnalysis, onAddToWorkout }) {
  const [exercises, setExercises] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedEquipment, setSelectedEquipment] = useState('all');
  const [activeModalExercise, setActiveModalExercise] = useState(null);
  const [addedIds, setAddedIds] = useState({});

  const categories = [
    { id: 'all', label: 'All Muscles' },
    { id: 'chest', label: 'Chest' },
    { id: 'back', label: 'Back' },
    { id: 'legs', label: 'Legs' },
    { id: 'shoulders', label: 'Shoulders' },
    { id: 'arms', label: 'Arms' },
    { id: 'core', label: 'Core' }
  ];

  const equipments = [
    { id: 'all', label: 'All Equipment' },
    { id: 'barbell', label: 'Barbell' },
    { id: 'dumbbell', label: 'Dumbbell' },
    { id: 'cable', label: 'Cable' },
    { id: 'machine', label: 'Machine' },
    { id: 'bodyweight', label: 'Bodyweight' }
  ];

  useEffect(() => {
    const fetchExercises = async () => {
      setLoading(true);
      try {
        const params = {};
        if (selectedCategory !== 'all') params.category = selectedCategory;
        if (selectedEquipment !== 'all') params.equipment = selectedEquipment;
        if (searchQuery) params.search = searchQuery;

        const res = await axios.get('/api/exercises', { params });
        if (res.data.success) {
          setExercises(res.data.data);
        }
      } catch (err) {
        console.error('Error loading exercises:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchExercises();
  }, [selectedCategory, selectedEquipment, searchQuery]);

  const handleAdd = (ex) => {
    setAddedIds(prev => ({ ...prev, [ex._id]: true }));
    if (onAddToWorkout) onAddToWorkout(ex);
    setTimeout(() => {
      setAddedIds(prev => ({ ...prev, [ex._id]: false }));
    }, 2000);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: '800', fontFamily: 'Outfit', letterSpacing: '-0.5px' }}>
            Exercise Library
          </h1>
          <p style={{ color: '#94a3b8', fontSize: '14px', marginTop: '4px' }}>
            Explore verified kinetic movement guides, muscle activation paths, and biomechanical form cues.
          </p>
        </div>

        {/* Search Input */}
        <div style={{ position: 'relative', width: '100%', maxWidth: '320px' }}>
          <Search size={18} color="#00e5ff" style={{ position: 'absolute', left: '14px', top: '14px' }} />
          <input
            type="text"
            placeholder="Search exercises or muscles..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="input-control"
            style={{ paddingLeft: '42px' }}
          />
        </div>
      </div>

      {/* Filter Row */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {/* Category Pills */}
        <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '4px' }}>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              style={{
                padding: '8px 16px',
                borderRadius: '12px',
                border: selectedCategory === cat.id ? '1px solid #00e5ff' : '1px solid rgba(255, 255, 255, 0.08)',
                background: selectedCategory === cat.id ? 'rgba(0, 229, 255, 0.15)' : 'rgba(255, 255, 255, 0.03)',
                color: selectedCategory === cat.id ? '#00e5ff' : '#94a3b8',
                fontWeight: selectedCategory === cat.id ? '700' : '500',
                fontSize: '13px',
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                transition: 'all 0.2s ease'
              }}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Equipment Filter */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', overflowX: 'auto' }}>
          <span style={{ fontSize: '11px', color: '#64748b', fontWeight: '700', textTransform: 'uppercase' }}>
            Equipment:
          </span>
          {equipments.map((eq) => (
            <button
              key={eq.id}
              onClick={() => setSelectedEquipment(eq.id)}
              style={{
                padding: '4px 10px',
                borderRadius: '8px',
                border: selectedEquipment === eq.id ? '1px solid rgba(0, 229, 255, 0.4)' : '1px solid transparent',
                background: selectedEquipment === eq.id ? 'rgba(0, 229, 255, 0.1)' : 'transparent',
                color: selectedEquipment === eq.id ? '#00e5ff' : '#64748b',
                fontSize: '12px',
                fontWeight: '600',
                cursor: 'pointer'
              }}
            >
              {eq.label}
            </button>
          ))}
        </div>
      </div>

      {/* Exercise Cards Grid */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px 0', color: '#00e5ff' }}>
          Loading kinetic exercise models...
        </div>
      ) : exercises.length === 0 ? (
        <div className="glass-panel" style={{ textAlign: 'center', padding: '50px 20px', color: '#94a3b8' }}>
          No exercises matching your filter criteria.
        </div>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
          gap: '20px'
        }}>
          {exercises.map((ex) => (
            <div
              key={ex._id}
              className="glass-panel glass-panel-hover"
              style={{
                background: 'rgba(14, 21, 38, 0.75)',
                padding: '0',
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column'
              }}
            >
              {/* Media Thumbnail */}
              <div style={{
                position: 'relative',
                height: '160px',
                overflow: 'hidden',
                background: '#0a0f1d'
              }}>
                <img
                  src={ex.demoAnimation || 'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?auto=format&fit=crop&q=80&w=600'}
                  alt={ex.name}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    opacity: 0.85,
                    transition: 'transform 0.4s ease'
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.transform = 'scale(1.05)')}
                  onMouseLeave={(e) => (e.currentTarget.style.transform = 'scale(1)')}
                />
                <div style={{
                  position: 'absolute',
                  top: '12px',
                  right: '12px',
                  display: 'flex',
                  gap: '6px'
                }}>
                  <span className="badge-cyan" style={{ textTransform: 'capitalize' }}>
                    {ex.category}
                  </span>
                </div>
                <div style={{
                  position: 'absolute',
                  bottom: '12px',
                  left: '12px'
                }}>
                  <span style={{
                    fontSize: '11px',
                    fontWeight: '700',
                    background: 'rgba(3, 7, 18, 0.8)',
                    padding: '3px 8px',
                    borderRadius: '6px',
                    color: '#00e5ff',
                    border: '1px solid rgba(0, 229, 255, 0.3)',
                    textTransform: 'capitalize'
                  }}>
                    {ex.equipment}
                  </span>
                </div>
              </div>

              {/* Card Body */}
              <div style={{ padding: '18px', display: 'flex', flexDirection: 'column', flex: 1, gap: '12px' }}>
                <div>
                  <h3 style={{ fontSize: '17px', fontWeight: '700', color: '#f8fafc', marginBottom: '4px' }}>
                    {ex.name}
                  </h3>
                  <p style={{ fontSize: '12.5px', color: '#94a3b8' }}>
                    Prime: <span style={{ color: '#00e5ff', fontWeight: '600' }}>{ex.targetMuscle}</span>
                  </p>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 'auto', paddingTop: '10px', borderTop: '1px solid rgba(255, 255, 255, 0.06)' }}>
                  <button
                    onClick={() => setActiveModalExercise(ex)}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: '#00e5ff',
                      fontSize: '12.5px',
                      fontWeight: '700',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px'
                    }}
                  >
                    <Info size={14} /> Guide
                  </button>

                  <div style={{ display: 'flex', gap: '8px' }}>
                    {onSelectForAnalysis && (
                      <button
                        onClick={() => onSelectForAnalysis(ex)}
                        className="btn-secondary"
                        style={{ padding: '6px 10px', fontSize: '11.5px', borderRadius: '8px' }}
                        title="Analyze with AI Camera"
                      >
                        <Camera size={13} /> Form
                      </button>
                    )}
                    <button
                      onClick={() => handleAdd(ex)}
                      className="btn-cyan"
                      style={{ padding: '6px 12px', fontSize: '11.5px', borderRadius: '8px' }}
                    >
                      {addedIds[ex._id] ? <Check size={13} /> : <Plus size={13} />}
                      <span>{addedIds[ex._id] ? 'Added' : 'Add'}</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Guide Detail Modal */}
      {activeModalExercise && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(3, 7, 18, 0.85)',
          backdropFilter: 'blur(10px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 100,
          padding: '20px'
        }}>
          <div className="glass-panel" style={{
            maxWidth: '650px',
            width: '100%',
            maxHeight: '90vh',
            overflowY: 'auto',
            background: 'rgba(10, 16, 30, 0.98)',
            border: '1px solid rgba(0, 229, 255, 0.3)',
            borderRadius: '24px',
            padding: '28px',
            display: 'flex',
            flexDirection: 'column',
            gap: '20px',
            boxShadow: '0 20px 60px rgba(0, 0, 0, 0.8), 0 0 30px rgba(0, 229, 255, 0.2)'
          }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
              <div>
                <div style={{ display: 'flex', gap: '8px', marginBottom: '6px' }}>
                  <span className="badge-cyan">{activeModalExercise.category}</span>
                  <span className="badge-green">{activeModalExercise.difficulty}</span>
                </div>
                <h2 style={{ fontSize: '24px', fontWeight: '800', fontFamily: 'Outfit' }}>
                  {activeModalExercise.name}
                </h2>
              </div>
              <button
                onClick={() => setActiveModalExercise(null)}
                style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', padding: '4px' }}
              >
                <X size={22} />
              </button>
            </div>

            {/* Target & Secondary Muscles */}
            <div style={{
              background: 'rgba(0, 229, 255, 0.05)',
              border: '1px solid rgba(0, 229, 255, 0.15)',
              borderRadius: '14px',
              padding: '16px',
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '12px'
            }}>
              <div>
                <div style={{ fontSize: '11px', color: '#64748b', fontWeight: '700', textTransform: 'uppercase' }}>
                  Primary Target
                </div>
                <div style={{ fontSize: '15px', fontWeight: '700', color: '#00e5ff', marginTop: '2px' }}>
                  {activeModalExercise.targetMuscle}
                </div>
              </div>
              <div>
                <div style={{ fontSize: '11px', color: '#64748b', fontWeight: '700', textTransform: 'uppercase' }}>
                  Equipment & Sets
                </div>
                <div style={{ fontSize: '14px', fontWeight: '600', color: '#f8fafc', marginTop: '2px', textTransform: 'capitalize' }}>
                  {activeModalExercise.equipment} • {activeModalExercise.defaultSets} × {activeModalExercise.defaultReps}
                </div>
              </div>
            </div>

            {/* Step by step instructions */}
            <div>
              <h4 style={{ fontSize: '15px', fontWeight: '700', color: '#f8fafc', marginBottom: '10px' }}>
                Biomechanical Execution Steps
              </h4>
              <ol style={{ paddingLeft: '18px', display: 'flex', flexDirection: 'column', gap: '8px', color: '#cbd5e1', fontSize: '13.5px', lineHeight: '1.5' }}>
                {activeModalExercise.instructions?.map((step, idx) => (
                  <li key={idx}>{step}</li>
                ))}
              </ol>
            </div>

            {/* Form tips */}
            {activeModalExercise.formTips?.length > 0 && (
              <div style={{ background: 'rgba(16, 185, 129, 0.06)', border: '1px solid rgba(16, 185, 129, 0.2)', borderRadius: '12px', padding: '14px' }}>
                <h4 style={{ fontSize: '13px', fontWeight: '700', color: '#10b981', marginBottom: '6px' }}>
                  ⚡ Pro Hypertrophy Tips
                </h4>
                <ul style={{ paddingLeft: '16px', color: '#94a3b8', fontSize: '12.5px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  {activeModalExercise.formTips.map((tip, idx) => (
                    <li key={idx}>{tip}</li>
                  ))}
                </ul>
              </div>
            )}

            <button
              onClick={() => {
                handleAdd(activeModalExercise);
                setActiveModalExercise(null);
              }}
              className="btn-cyan"
              style={{ width: '100%', padding: '12px' }}
            >
              <Plus size={16} /> Add to Active Workout Session
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
