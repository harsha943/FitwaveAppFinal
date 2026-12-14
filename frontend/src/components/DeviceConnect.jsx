import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  Watch,
  Bluetooth,
  BluetoothConnected,
  Activity,
  Footprints,
  Flame,
  Heart,
  RefreshCw,
  CheckCircle2,
  XCircle,
  ExternalLink,
  Wifi,
  WifiOff,
  Zap,
  Smartphone,
  AlertCircle,
} from 'lucide-react';

const DEVICES = [
  {
    id: 'fireboltt',
    name: 'Fire-Boltt (Quantum / Ring / Ninja / Jaguar)',
    brand: 'Fire-Boltt',
    icon: '🔥',
    color: '#f59e0b',
    via: 'Manual / FireBoltt Fit app',
    description: 'Fire-Boltt watches use a proprietary protocol and do not support Google Fit or Web Bluetooth sync. Pair your watch with the FireBoltt Fit app, check your daily stats there, and manually log them using the Vitals form in FitWave\'s Health Monitoring page.',
  },
  {
    id: 'fastrack',
    name: 'Fastrack Reflex',
    brand: 'Fastrack',
    icon: '⌚',
    color: '#00e5ff',
    via: 'Google Fit',
    description: 'Connect via Google Fit. Your Fastrack watch syncs automatically to Google Fit through the Fastrack Smart World app.',
  },
  {
    id: 'fitbit',
    name: 'Fitbit (Charge 6 / Versa / Sense / Inspire)',
    brand: 'Fitbit / Google',
    icon: '💚',
    color: '#10b981',
    via: 'Google Fit',
    description: 'Connect via Google Fit. Open the Google Health app → Connections → enable Google Fit sync. The Fitbit Web API shuts down Sep 2026 — FitWave uses Google Fit for all Fitbit data.',
  },
  {
    id: 'samsung',
    name: 'Samsung Galaxy Watch',
    brand: 'Samsung',
    icon: '🌀',
    color: '#4facfe',
    via: 'Google Fit',
    description: 'Connect via Google Fit / Health Connect. Samsung Health syncs to Google Fit automatically.',
  },
  {
    id: 'mi_band',
    name: 'Mi Band / Redmi Watch',
    brand: 'Xiaomi',
    icon: '🔴',
    color: '#ef4444',
    via: 'Google Fit',
    description: 'Connect via Google Fit. The Mi Fitness app syncs steps and heart rate to Google Fit.',
  },
  {
    id: 'noise',
    name: 'Noise Smartwatch',
    brand: 'Noise',
    icon: '🔊',
    color: '#8b5cf6',
    via: 'Google Fit',
    description: 'Connect via Google Fit. The NoiseFit app supports Google Fit sync.',
  },
];

export default function DeviceConnect({ onUpdateHealth }) {
  const [connected, setConnected] = useState(false);
  const [accessToken, setAccessToken] = useState(localStorage.getItem('gfit_access_token') || null);
  const [syncing, setSyncing] = useState(false);
  const [syncData, setSyncData] = useState(null);
  const [syncError, setSyncError] = useState('');
  const [selectedDevice, setSelectedDevice] = useState(localStorage.getItem('gfit_device') || null);
  const [syncedAt, setSyncedAt] = useState(localStorage.getItem('gfit_synced_at') || null);
  const [authLoading, setAuthLoading] = useState(false);

  // Check if we returned from OAuth
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get('access_token');
    if (token) {
      localStorage.setItem('gfit_access_token', token);
      setAccessToken(token);
      setConnected(true);
      // Clean URL
      window.history.replaceState({}, '', '/');
    }
    if (accessToken) setConnected(true);
  }, []);

  const handleConnectGoogleFit = async () => {
    setAuthLoading(true);
    try {
      const res = await axios.get('/api/devices/google-fit/auth-url');
      if (res.data?.url) {
        window.location.href = res.data.url;
      }
    } catch (err) {
      setSyncError('Could not reach the server. Make sure the backend is running.');
      setAuthLoading(false);
    }
  };

  const handleSync = async () => {
    if (!accessToken) return;
    setSyncing(true);
    setSyncError('');
    try {
      const res = await axios.post('/api/devices/google-fit/sync', { access_token: accessToken });
      if (res.data.success) {
        setSyncData(res.data.data);
        const now = new Date().toLocaleTimeString();
        setSyncedAt(now);
        localStorage.setItem('gfit_synced_at', now);
        // Update app health state
        if (onUpdateHealth) {
          onUpdateHealth(res.data.data);
        }
      }
    } catch (err) {
      setSyncError(err.response?.data?.message || 'Sync failed. Your Google Fit token may have expired.');
    } finally {
      setSyncing(false);
    }
  };

  const handleDisconnect = () => {
    localStorage.removeItem('gfit_access_token');
    localStorage.removeItem('gfit_device');
    localStorage.removeItem('gfit_synced_at');
    setAccessToken(null);
    setConnected(false);
    setSyncData(null);
    setSelectedDevice(null);
  };

  const handleSelectDevice = (id) => {
    setSelectedDevice(id);
    localStorage.setItem('gfit_device', id);
  };

  const device = DEVICES.find((d) => d.id === selectedDevice);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Header */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
          <h1 style={{ fontSize: '28px', fontWeight: '800', fontFamily: 'Outfit', letterSpacing: '-0.5px' }}>
            Smartwatch Integration
          </h1>
          <span className="badge-cyan">Beta</span>
        </div>
        <p style={{ color: '#94a3b8', fontSize: '14px' }}>
          Connect your smartwatch via Google Fit to sync real health data — steps, heart rate, and calories — directly into FitWave.
        </p>
      </div>

      {/* How It Works Banner */}
      <div className="glass-panel" style={{ background: 'rgba(0, 229, 255, 0.05)', border: '1px solid rgba(0, 229, 255, 0.2)', padding: '16px 20px' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '14px' }}>
          <AlertCircle size={20} color="#00e5ff" style={{ flexShrink: 0, marginTop: '2px' }} />
          <div>
            <div style={{ fontSize: '14px', fontWeight: '700', color: '#f8fafc', marginBottom: '4px' }}>How Smartwatch Sync Works</div>
            <div style={{ fontSize: '13px', color: '#94a3b8', lineHeight: '1.6' }}>
              <strong style={{ color: '#00e5ff' }}>Step 1:</strong> Open your watch's companion app (Fastrack Smart World, Mi Fitness, NoiseFit, etc.) and enable <strong style={{ color: '#f8fafc' }}>Google Fit sync</strong> in its settings.{' '}
              <strong style={{ color: '#00e5ff' }}>Step 2:</strong> Click "Connect Google Fit" below to authorize FitWave.{' '}
              <strong style={{ color: '#00e5ff' }}>Step 3:</strong> Hit "Sync Now" anytime to pull the latest data from your watch into FitWave.
            </div>
          </div>
        </div>
      </div>

      {/* Device Selection */}
      <div className="glass-panel" style={{ background: 'rgba(10, 16, 30, 0.85)', padding: '24px' }}>
        <h3 style={{ fontSize: '16px', fontWeight: '700', color: '#f8fafc', marginBottom: '16px' }}>
          Select Your Watch
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '12px' }}>
          {DEVICES.map((d) => (
            <div
              key={d.id}
              onClick={() => handleSelectDevice(d.id)}
              style={{
                padding: '16px',
                borderRadius: '14px',
                border: `1.5px solid ${selectedDevice === d.id ? d.color : 'rgba(255,255,255,0.08)'}`,
                background: selectedDevice === d.id ? `rgba(${d.color === '#00e5ff' ? '0,229,255' : d.color === '#4facfe' ? '79,172,254' : d.color === '#ef4444' ? '239,68,68' : '139,92,246'}, 0.07)` : 'rgba(255,255,255,0.02)',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                boxShadow: selectedDevice === d.id ? `0 0 18px ${d.color}33` : 'none',
              }}
            >
              <div style={{ fontSize: '28px', marginBottom: '10px' }}>{d.icon}</div>
              <div style={{ fontSize: '14px', fontWeight: '700', color: '#f8fafc' }}>{d.name}</div>
              <div style={{ fontSize: '11px', color: '#64748b', marginTop: '4px' }}>via {d.via}</div>
              {selectedDevice === d.id && (
                <div style={{ marginTop: '8px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <CheckCircle2 size={12} color={d.color} />
                  <span style={{ fontSize: '11px', color: d.color, fontWeight: '600' }}>Selected</span>
                </div>
              )}
            </div>
          ))}
        </div>
        {device && (
          <div style={{ marginTop: '14px', fontSize: '12.5px', color: '#94a3b8', lineHeight: '1.6', padding: '12px 14px', background: 'rgba(255,255,255,0.03)', borderRadius: '10px' }}>
            💡 {device.description}
          </div>
        )}
      </div>

      {/* Connection Status + Actions */}
      <div className="glass-panel" style={{ background: 'rgba(10, 16, 30, 0.85)', padding: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            {/* Status Icon */}
            <div style={{
              width: '56px', height: '56px', borderRadius: '50%',
              background: connected ? 'rgba(0,229,255,0.1)' : 'rgba(255,255,255,0.04)',
              border: `2px solid ${connected ? '#00e5ff' : 'rgba(255,255,255,0.08)'}`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: connected ? '0 0 20px rgba(0,229,255,0.3)' : 'none',
            }}>
              {connected ? <BluetoothConnected size={24} color="#00e5ff" /> : <Bluetooth size={24} color="#64748b" />}
            </div>
            <div>
              <div style={{ fontSize: '17px', fontWeight: '700', color: '#f8fafc' }}>
                Google Fit {connected ? 'Connected ✓' : 'Not Connected'}
              </div>
              <div style={{ fontSize: '12px', color: connected ? '#10b981' : '#64748b', marginTop: '2px' }}>
                {connected ? `Last synced: ${syncedAt || 'not yet'}` : 'Authorize FitWave to read your health data'}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            {!connected ? (
              <button
                className="btn-cyan"
                onClick={handleConnectGoogleFit}
                disabled={authLoading}
                style={{ padding: '10px 20px' }}
              >
                <ExternalLink size={15} />
                <span>{authLoading ? 'Redirecting...' : 'Connect Google Fit'}</span>
              </button>
            ) : (
              <>
                <button
                  className="btn-cyan"
                  onClick={handleSync}
                  disabled={syncing}
                  style={{ padding: '10px 20px' }}
                >
                  <RefreshCw size={15} style={{ animation: syncing ? 'spin 1s linear infinite' : 'none' }} />
                  <span>{syncing ? 'Syncing...' : 'Sync Now'}</span>
                </button>
                <button
                  className="btn-secondary"
                  onClick={handleDisconnect}
                  style={{ padding: '10px 20px' }}
                >
                  <XCircle size={15} />
                  <span>Disconnect</span>
                </button>
              </>
            )}
          </div>
        </div>

        {syncError && (
          <div style={{ marginTop: '14px', padding: '12px 16px', borderRadius: '10px', background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', color: '#fca5a5', fontSize: '13px', display: 'flex', gap: '8px', alignItems: 'flex-start' }}>
            <XCircle size={15} style={{ flexShrink: 0, marginTop: '2px' }} />
            {syncError}
          </div>
        )}
      </div>

      {/* Synced Data Preview */}
      {syncData && (
        <div className="glass-panel" style={{ background: 'rgba(10, 16, 30, 0.85)', padding: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px' }}>
            <CheckCircle2 size={18} color="#10b981" />
            <h3 style={{ fontSize: '16px', fontWeight: '700', color: '#f8fafc' }}>
              Live Data from Your Watch
            </h3>
            <span style={{ fontSize: '11px', color: '#64748b', marginLeft: 'auto' }}>Synced at {syncedAt}</span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: '14px' }}>
            <div style={{ padding: '18px', borderRadius: '14px', background: 'rgba(0,229,255,0.06)', border: '1px solid rgba(0,229,255,0.15)', textAlign: 'center' }}>
              <Footprints size={22} color="#00e5ff" style={{ margin: '0 auto 8px' }} />
              <div style={{ fontSize: '26px', fontWeight: '800', color: '#f8fafc' }}>{(syncData.steps || 0).toLocaleString()}</div>
              <div style={{ fontSize: '12px', color: '#64748b', marginTop: '4px' }}>Steps Today</div>
            </div>
            <div style={{ padding: '18px', borderRadius: '14px', background: 'rgba(16,185,129,0.06)', border: '1px solid rgba(16,185,129,0.15)', textAlign: 'center' }}>
              <Flame size={22} color="#10b981" style={{ margin: '0 auto 8px' }} />
              <div style={{ fontSize: '26px', fontWeight: '800', color: '#f8fafc' }}>{syncData.caloriesBurned || 0}</div>
              <div style={{ fontSize: '12px', color: '#64748b', marginTop: '4px' }}>Calories Burned</div>
            </div>
            <div style={{ padding: '18px', borderRadius: '14px', background: 'rgba(239,68,68,0.06)', border: '1px solid rgba(239,68,68,0.15)', textAlign: 'center' }}>
              <Heart size={22} color="#ef4444" style={{ margin: '0 auto 8px' }} />
              <div style={{ fontSize: '26px', fontWeight: '800', color: '#f8fafc' }}>{syncData.heartRate || '--'}</div>
              <div style={{ fontSize: '12px', color: '#64748b', marginTop: '4px' }}>Heart Rate (BPM)</div>
            </div>
          </div>
          <div style={{ marginTop: '14px', fontSize: '12px', color: '#64748b', textAlign: 'center' }}>
            ✅ This data has been saved to your FitWave health dashboard
          </div>
        </div>
      )}

      {/* Setup Guide */}
      <div className="glass-panel" style={{ background: 'rgba(10, 16, 30, 0.85)', padding: '24px' }}>
        <h3 style={{ fontSize: '16px', fontWeight: '700', color: '#f8fafc', marginBottom: '18px' }}>
          📋 Setup Guide
        </h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {[
            { step: '1', title: 'Install your watch\'s companion app', desc: 'Fastrack Smart World, Mi Fitness, NoiseFit, Samsung Health, or open the Google Health app for Fitbit. Pair your watch to the app.' },
            { step: '2', title: 'Enable Google Fit sync', desc: 'In your companion app → Settings → Third-party Apps → enable Google Fit sync. For Fitbit: Google Health app → Connections → enable Google Fit.' },
            { step: '3', title: 'Authorize FitWave', desc: 'Click "Connect Google Fit" above and sign in with the same Google account used by your watch app.' },
            { step: '4', title: 'Sync Anytime', desc: 'Click "Sync Now" in FitWave whenever you want to pull fresh steps, calories, and heart rate data from your watch into your dashboard.' },
          ].map((item) => (
            <div key={item.step} style={{ display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
              <div style={{
                width: '30px', height: '30px', borderRadius: '50%', flexShrink: 0,
                background: 'rgba(0,229,255,0.12)', border: '1.5px solid rgba(0,229,255,0.3)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '13px', fontWeight: '800', color: '#00e5ff',
              }}>{item.step}</div>
              <div>
                <div style={{ fontSize: '14px', fontWeight: '700', color: '#f8fafc' }}>{item.title}</div>
                <div style={{ fontSize: '12.5px', color: '#94a3b8', marginTop: '2px' }}>{item.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <style>{`
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}
