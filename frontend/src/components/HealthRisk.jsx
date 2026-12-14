import React from 'react';
import { Activity, Heart, AlertTriangle, TrendingDown } from 'lucide-react';

export default function HealthRisk({ healthData }) {
  const { heartRate = 72, bloodPressure = '120/80', bmi = 24.5 } = healthData || {};

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div>
        <h1 style={{ fontSize: '28px', fontWeight: '800', fontFamily: 'Outfit', letterSpacing: '-0.5px' }}>
          Health Risk Prediction
        </h1>
        <p style={{ color: '#94a3b8', fontSize: '14px', marginTop: '4px' }}>
          Analyzes BMI, heart rate, and activity to detect possible health risks.
        </p>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
        gap: '24px'
      }}>
        <div className="glass-panel" style={{
          background: 'rgba(10, 15, 29, 0.85)',
          border: '1px solid rgba(0, 229, 255, 0.15)',
          borderRadius: '20px',
          padding: '24px',
          display: 'flex',
          flexDirection: 'column',
          gap: '16px'
        }}>
          <h2 style={{ fontSize: '18px', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Activity color="#00e5ff" size={20} /> Current Metrics
          </h2>

          <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255, 255, 255, 0.05)', paddingBottom: '12px' }}>
            <span style={{ color: '#94a3b8' }}>BMI</span>
            <span style={{ color: '#f8fafc', fontWeight: '600' }}>{bmi}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255, 255, 255, 0.05)', paddingBottom: '12px' }}>
            <span style={{ color: '#94a3b8' }}>Heart Rate</span>
            <span style={{ color: '#f8fafc', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <Heart size={14} color="#ff3366" /> {heartRate} bpm
            </span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: '#94a3b8' }}>Blood Pressure</span>
            <span style={{ color: '#f8fafc', fontWeight: '600' }}>{bloodPressure}</span>
          </div>
        </div>

        <div className="glass-panel" style={{
          background: 'rgba(10, 15, 29, 0.85)',
          border: '1px solid rgba(255, 51, 102, 0.3)',
          borderRadius: '20px',
          padding: '24px',
          display: 'flex',
          flexDirection: 'column',
          gap: '16px'
        }}>
          <h2 style={{ fontSize: '18px', fontWeight: '700', color: '#ff3366', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <AlertTriangle size={20} /> AI Risk Assessment
          </h2>
          
          <div style={{
            background: 'rgba(255, 51, 102, 0.1)',
            padding: '16px',
            borderRadius: '12px',
            border: '1px solid rgba(255, 51, 102, 0.2)'
          }}>
            <p style={{ color: '#f8fafc', fontSize: '15px', lineHeight: '1.5' }}>
              "Your BMI is above the healthy range. Consider increasing daily activity."
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: 'auto' }}>
            <TrendingDown color="#ff3366" size={16} />
            <span style={{ fontSize: '13px', color: '#94a3b8' }}>Based on recent trends</span>
          </div>
        </div>
      </div>
    </div>
  );
}
