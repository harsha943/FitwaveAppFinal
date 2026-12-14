import React, { useState } from 'react';
import { Calendar, Clock, ChevronLeft, ChevronRight, AlertCircle } from 'lucide-react';

export default function WorkoutScheduler({ workouts = [] }) {
  const [currentWeek, setCurrentWeek] = useState(new Date());

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div>
        <h1 style={{ fontSize: '28px', fontWeight: '800', fontFamily: 'Outfit', letterSpacing: '-0.5px' }}>
          Smart Workout Scheduler
        </h1>
        <p style={{ color: '#94a3b8', fontSize: '14px', marginTop: '4px' }}>
          Automatically schedules workouts based on your availability and recovery time.
        </p>
      </div>

      <div className="glass-panel" style={{
        background: 'rgba(10, 15, 29, 0.85)',
        border: '1px solid rgba(0, 229, 255, 0.15)',
        borderRadius: '20px',
        padding: '24px',
        display: 'flex',
        flexDirection: 'column',
        gap: '20px'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ fontSize: '18px', fontWeight: '700' }}>This Week</h2>
          <div style={{ display: 'flex', gap: '10px' }}>
            <button className="btn-secondary" style={{ padding: '6px' }}><ChevronLeft size={16} /></button>
            <button className="btn-secondary" style={{ padding: '6px' }}><ChevronRight size={16} /></button>
          </div>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))',
          gap: '12px'
        }}>
          {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, idx) => (
            <div key={day} style={{
              background: idx === 1 ? 'rgba(0, 229, 255, 0.1)' : 'rgba(255, 255, 255, 0.03)',
              border: idx === 1 ? '1px solid rgba(0, 229, 255, 0.3)' : '1px solid rgba(255, 255, 255, 0.05)',
              borderRadius: '12px',
              padding: '16px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '8px'
            }}>
              <span style={{ fontSize: '14px', fontWeight: '600', color: idx === 1 ? '#00e5ff' : '#94a3b8' }}>{day}</span>
              {idx % 2 === 0 ? (
                <div style={{ fontSize: '12px', color: '#64748b' }}>Rest Day</div>
              ) : (
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '13px', fontWeight: '700', color: '#f8fafc' }}>Push Day</div>
                  <div style={{ fontSize: '11px', color: '#00e5ff', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px', marginTop: '4px' }}>
                    <Clock size={10} /> 18:00
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        <div style={{
          marginTop: '10px',
          background: 'rgba(255, 170, 0, 0.1)',
          border: '1px solid rgba(255, 170, 0, 0.3)',
          borderRadius: '12px',
          padding: '16px',
          display: 'flex',
          gap: '12px',
          alignItems: 'flex-start'
        }}>
          <AlertCircle size={20} color="#ffaa00" />
          <div>
            <div style={{ fontSize: '14px', fontWeight: '700', color: '#f8fafc' }}>Smart Adjustment</div>
            <div style={{ fontSize: '13px', color: '#94a3b8', marginTop: '4px' }}>
              Workout moved to 6 PM because of today's meeting schedule.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
