import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import {
  Activity,
  Heart,
  Moon,
  Watch,
  Zap,
  Play,
  Pause,
  Bluetooth,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  X,
  Radio,
  BluetoothOff,
  Battery,
} from 'lucide-react';

// ─── Standard BLE GATT UUIDs ──────────────────────────────────────────────────
const GATT = {
  HEART_RATE_SERVICE:              '0000180d-0000-1000-8000-00805f9b34fb',
  HEART_RATE_MEASUREMENT:          '00002a37-0000-1000-8000-00805f9b34fb',
  BATTERY_SERVICE:                 '0000180f-0000-1000-8000-00805f9b34fb',
  BATTERY_LEVEL:                   '00002a19-0000-1000-8000-00805f9b34fb',
  DEVICE_INFO_SERVICE:             '0000180a-0000-1000-8000-00805f9b34fb',
  MANUFACTURER_NAME:               '00002a29-0000-1000-8000-00805f9b34fb',
};

// Parse standard BLE Heart Rate Measurement characteristic (Bluetooth spec §3.105)
function parseHeartRate(dataView) {
  const flags = dataView.getUint8(0);
  // Bit 0: HR format — 0 = UINT8, 1 = UINT16
  return (flags & 0x01) === 0
    ? dataView.getUint8(1)
    : dataView.getUint16(1, /*littleEndian=*/true);
}

export default function HealthMonitoring({ healthData, user, onUpdateHealth }) {
  // ── BLE state ────────────────────────────────────────────────────────────────
  const [btDevice, setBtDevice]         = useState(null);
  const [btConnected, setBtConnected]   = useState(false);
  const [btDeviceName, setBtDeviceName] = useState('');
  const [btBattery, setBtBattery]       = useState(null);
  const [btManufacturer, setBtManufacturer] = useState('');
  const [btError, setBtError]           = useState('');
  const [btConnecting, setBtConnecting] = useState(false);
  const [liveBpm, setLiveBpm]           = useState(null); // null = no live reading
  const [bpmHistory, setBpmHistory]     = useState([]);   // last 30 readings for mini graph
  const hrCharRef                       = useRef(null);

  // ── UI state ─────────────────────────────────────────────────────────────────
  const [showPairModal, setShowPairModal] = useState(false);
  const [selectedDeviceGuide, setSelectedDeviceGuide] = useState('garmin');
  const [breathingActive, setBreathingActive] = useState(false);
  const [breathPhase, setBreathPhase]         = useState('Inhale');
  const [breathTimer, setBreathTimer]         = useState(4);

  // ── Wearable toggle (soft flags saved in user profile) ───────────────────────
  const [wearables, setWearables] = useState(user?.connectedDevices || {});

  // ── Guided 4-7-8 breathing cycle ─────────────────────────────────────────────
  useEffect(() => {
    if (!breathingActive) return;
    const interval = setInterval(() => {
      setBreathTimer(prev => {
        if (prev <= 1) {
          setBreathPhase(p => {
            if (p === 'Inhale') { setBreathTimer(7); return 'Hold'; }
            if (p === 'Hold')   { setBreathTimer(8); return 'Exhale'; }
            setBreathTimer(4); return 'Inhale';
          });
          return prev; // will be overwritten immediately above
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [breathingActive]);

  // ── Auto-disconnect cleanup on unmount ───────────────────────────────────────
  useEffect(() => {
    return () => {
      if (btDevice && btDevice.gatt.connected) {
        btDevice.gatt.disconnect();
      }
    };
  }, [btDevice]);

  // ── Web Bluetooth: connect ────────────────────────────────────────────────────
  const connectBluetooth = async () => {
    setBtError('');
    setBtConnecting(true);

    if (!navigator.bluetooth) {
      setBtError(
        'Web Bluetooth is not available. Please open FitWave in Google Chrome or Microsoft Edge on a desktop/Android. ' +
        'Safari and Firefox do not support Web Bluetooth.'
      );
      setBtConnecting(false);
      return;
    }

    try {
      // Request a device that advertises the standard Heart Rate service.
      // This covers Garmin, Polar, Wahoo, Whoop, Mi Band 7+, Samsung Galaxy Watch, and most BLE HR straps.
      const device = await navigator.bluetooth.requestDevice({
        filters: [{ services: [GATT.HEART_RATE_SERVICE] }],
        optionalServices: [GATT.BATTERY_SERVICE, GATT.DEVICE_INFO_SERVICE]
      });

      device.addEventListener('gattserverdisconnected', () => {
        setBtConnected(false);
        setLiveBpm(null);
        setBtDeviceName('');
        setBtBattery(null);
        setBtManufacturer('');
        setBtError('Device disconnected. Click "Connect Smartwatch" to reconnect.');
      });

      const server = await device.gatt.connect();
      setBtDevice(device);
      setBtDeviceName(device.name || 'BLE Heart Rate Monitor');

      // ── Heart Rate notifications ──────────────────────────────────────────
      const hrService  = await server.getPrimaryService(GATT.HEART_RATE_SERVICE);
      const hrChar     = await hrService.getCharacteristic(GATT.HEART_RATE_MEASUREMENT);
      hrCharRef.current = hrChar;
      await hrChar.startNotifications();
      hrChar.addEventListener('characteristicvaluechanged', (e) => {
        const bpm = parseHeartRate(e.target.value);
        if (bpm > 0 && bpm < 250) {
          setLiveBpm(bpm);
          setBpmHistory(prev => [...prev.slice(-29), bpm]);
          if (onUpdateHealth) onUpdateHealth({ heartRate: bpm });
        }
      });

      // ── Battery level (optional) ──────────────────────────────────────────
      try {
        const batService = await server.getPrimaryService(GATT.BATTERY_SERVICE);
        const batChar    = await batService.getCharacteristic(GATT.BATTERY_LEVEL);
        const batVal     = await batChar.readValue();
        setBtBattery(batVal.getUint8(0));
      } catch (_) { /* device doesn't advertise battery — that's fine */ }

      // ── Manufacturer name (optional) ──────────────────────────────────────
      try {
        const infoService  = await server.getPrimaryService(GATT.DEVICE_INFO_SERVICE);
        const mfgChar      = await infoService.getCharacteristic(GATT.MANUFACTURER_NAME);
        const mfgVal       = await mfgChar.readValue();
        setBtManufacturer(new TextDecoder().decode(mfgVal));
      } catch (_) { /* optional */ }

      setBtConnected(true);
      setBtConnecting(false);
      setShowPairModal(false);

    } catch (err) {
      setBtConnecting(false);
      if (err.name === 'NotFoundError') {
        // User cancelled the picker — not an error
        return;
      }
      if (err.name === 'SecurityError') {
        setBtError('Bluetooth requires a secure (HTTPS) connection or localhost.');
      } else if (err.name === 'NotSupportedError') {
        setBtError('This browser/OS does not support Web Bluetooth. Use Chrome or Edge.');
      } else {
        setBtError(err.message || 'Could not connect. Ensure Heart Rate Broadcast is ON on your watch.');
      }
    }
  };

  // ── Web Bluetooth: disconnect ─────────────────────────────────────────────────
  const disconnectBluetooth = async () => {
    try {
      if (hrCharRef.current) {
        await hrCharRef.current.stopNotifications().catch(() => {});
      }
      if (btDevice && btDevice.gatt.connected) {
        btDevice.gatt.disconnect();
      }
    } catch (_) {}
    setBtConnected(false);
    setBtDevice(null);
    setLiveBpm(null);
    setBtDeviceName('');
    setBtBattery(null);
    setBtManufacturer('');
    setBtError('');
    setBpmHistory([]);
  };

  const toggleWearable = async (deviceKey) => {
    const nextState = !wearables[deviceKey];
    setWearables(prev => ({ ...prev, [deviceKey]: nextState }));
    try {
      await axios.put('/api/auth/wearables', { deviceKey, connected: nextState });
    } catch (err) {
      console.error('Error updating wearable:', err);
    }
  };

  // ── Derived display values from real healthData ───────────────────────────────
  const displayBpm      = liveBpm ?? (healthData?.heartRate || null);
  const displaySpo2     = healthData?.spo2     || null;
  const displaySleep    = healthData?.sleepHours ?? null;
  const displayRecovery = healthData?.recoveryScore ?? null;
  const displayStress   = healthData?.stressLevel ?? null;

  const sleepStages = healthData?.sleepStages;
  const totalSleepMins = sleepStages
    ? (sleepStages.deep + sleepStages.rem + sleepStages.light + sleepStages.awake) * 60
    : null;

  // Mini BPM sparkline from live readings
  const maxBpm = bpmHistory.length ? Math.max(...bpmHistory) : 1;
  const minBpm = bpmHistory.length ? Math.min(...bpmHistory) : 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>

      {/* ── Header ───────────────────────────────────────────────────────────── */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <h1 style={{ fontSize: '28px', fontWeight: '800', fontFamily: 'Outfit', letterSpacing: '-0.5px' }}>
              Health & Biometric Telemetry
            </h1>
            <span style={{
              display: 'inline-flex', alignItems: 'center', gap: '4px',
              padding: '3px 10px', borderRadius: '9999px', fontSize: '11px', fontWeight: '700',
              background: btConnected ? 'rgba(16, 185, 129, 0.15)' : 'rgba(100, 116, 139, 0.15)',
              color: btConnected ? '#10b981' : '#94a3b8',
              border: `1px solid ${btConnected ? 'rgba(16,185,129,0.4)' : 'rgba(100,116,139,0.2)'}`
            }}>
              <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: btConnected ? '#10b981' : '#64748b',
                boxShadow: btConnected ? '0 0 6px #10b981' : 'none' }} />
              {btConnected ? `BLE Live · ${btDeviceName}` : 'No Device Connected'}
            </span>
          </div>
          <p style={{ color: '#94a3b8', fontSize: '14px', marginTop: '4px' }}>
            Cardiac monitoring, SpO₂ saturation, sleep architecture, and real-time BLE smartwatch pairing.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          {btConnected ? (
            <button onClick={disconnectBluetooth} className="btn-secondary" style={{ padding: '8px 18px', fontSize: '13px' }}>
              <BluetoothOff size={15} /> Disconnect
            </button>
          ) : (
            <button
              onClick={() => setShowPairModal(true)}
              className="btn-cyan"
              style={{ padding: '8px 18px', fontSize: '13px' }}
              disabled={btConnecting}
            >
              <Bluetooth size={15} />
              {btConnecting ? 'Connecting...' : 'Connect Smartwatch'}
            </button>
          )}
        </div>
      </div>

      {/* ── BLE error banner ──────────────────────────────────────────────────── */}
      {btError && (
        <div style={{
          padding: '12px 16px', borderRadius: '12px',
          background: 'rgba(244, 63, 94, 0.1)', border: '1px solid rgba(244, 63, 94, 0.35)',
          color: '#fca5a5', fontSize: '13px', display: 'flex', gap: '10px', alignItems: 'flex-start'
        }}>
          <AlertCircle size={16} style={{ flexShrink: 0, marginTop: '1px', color: '#f43f5e' }} />
          <span>{btError}</span>
          <button onClick={() => setBtError('')} style={{ marginLeft: 'auto', background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer' }}>
            <X size={14} />
          </button>
        </div>
      )}

      {/* ── 4 Core Vitals Cards ───────────────────────────────────────────────── */}
      <div className="grid-responsive-4">

        {/* Heart Rate */}
        <div className="glass-panel" style={{ background: 'rgba(14, 21, 38, 0.8)', border: '1px solid rgba(244, 63, 94, 0.25)', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '12px', fontWeight: '700', color: '#94a3b8', textTransform: 'uppercase' }}>
              Heart Rate {btConnected ? <span style={{ color: '#10b981', fontSize: '10px' }}>● LIVE BLE</span> : ''}
            </span>
            <div style={{ width: '32px', height: '32px', borderRadius: '10px', background: 'rgba(244,63,94,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#f43f5e' }}>
              <Heart size={18} fill="#f43f5e" />
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
            <span style={{ fontSize: '36px', fontWeight: '800', fontFamily: 'Outfit', color: displayBpm ? '#f8fafc' : '#334155' }}>
              {displayBpm ?? '--'}
            </span>
            <span style={{ fontSize: '14px', color: '#f43f5e', fontWeight: '600' }}>BPM</span>
          </div>

          {/* Mini sparkline for live BLE readings */}
          {bpmHistory.length > 1 ? (
            <svg width="100%" height="28" style={{ overflow: 'visible' }}>
              <polyline
                points={bpmHistory.map((v, i) => {
                  const y = 24 - ((v - minBpm) / Math.max(maxBpm - minBpm, 1)) * 20;
                  return `${(i / (bpmHistory.length - 1)) * 200},${y}`;
                }).join(' ')}
                fill="none"
                stroke="#f43f5e"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          ) : (
            <div style={{ fontSize: '12px', color: btConnected ? '#f43f5e' : '#64748b' }}>
              {btConnected ? 'Waiting for first reading...' : 'Connect BLE watch for live data'}
            </div>
          )}
        </div>

        {/* SpO2 */}
        <div className="glass-panel" style={{ background: 'rgba(14, 21, 38, 0.8)', border: '1px solid rgba(0, 229, 255, 0.25)', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '12px', fontWeight: '700', color: '#94a3b8', textTransform: 'uppercase' }}>Blood Oxygen SpO₂</span>
            <div style={{ width: '32px', height: '32px', borderRadius: '10px', background: 'rgba(0,229,255,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#00e5ff' }}>
              <Activity size={18} />
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
            <span style={{ fontSize: '36px', fontWeight: '800', fontFamily: 'Outfit', color: displaySpo2 ? '#f8fafc' : '#334155' }}>
              {displaySpo2 ?? '--'}
            </span>
            <span style={{ fontSize: '14px', color: '#00e5ff', fontWeight: '600' }}>% SpO₂</span>
          </div>
          <div style={{ fontSize: '12px', color: displaySpo2 ? (displaySpo2 >= 95 ? '#10b981' : '#f59e0b') : '#64748b' }}>
            {displaySpo2
              ? displaySpo2 >= 95 ? 'Normal arterial saturation' : 'Low — consult a physician'
              : 'Sync device to see SpO₂'}
          </div>
        </div>

        {/* Sleep */}
        <div className="glass-panel" style={{ background: 'rgba(14, 21, 38, 0.8)', border: '1px solid rgba(139, 92, 246, 0.25)', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '12px', fontWeight: '700', color: '#94a3b8', textTransform: 'uppercase' }}>Sleep Duration</span>
            <div style={{ width: '32px', height: '32px', borderRadius: '10px', background: 'rgba(139,92,246,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#8b5cf6' }}>
              <Moon size={18} fill="#8b5cf6" />
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
            <span style={{ fontSize: '36px', fontWeight: '800', fontFamily: 'Outfit', color: displaySleep ? '#f8fafc' : '#334155' }}>
              {displaySleep ?? '--'}
            </span>
            <span style={{ fontSize: '14px', color: '#8b5cf6', fontWeight: '600' }}>hrs</span>
          </div>
          <div style={{ fontSize: '12px', color: displaySleep ? (displaySleep >= 7 ? '#10b981' : '#f59e0b') : '#64748b' }}>
            {displaySleep
              ? displaySleep >= 7 ? 'Adequate recovery sleep' : 'Below recommended 7-9 hrs'
              : 'Log sleep or sync device'}
          </div>
        </div>

        {/* Recovery */}
        <div className="glass-panel" style={{ background: 'rgba(14, 21, 38, 0.8)', border: '1px solid rgba(16, 185, 129, 0.25)', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '12px', fontWeight: '700', color: '#94a3b8', textTransform: 'uppercase' }}>Recovery Index</span>
            <div style={{ width: '32px', height: '32px', borderRadius: '10px', background: 'rgba(16,185,129,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#10b981' }}>
              <Zap size={18} />
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
            <span style={{ fontSize: '36px', fontWeight: '800', fontFamily: 'Outfit', color: displayRecovery ? '#10b981' : '#334155' }}>
              {displayRecovery != null ? `${displayRecovery}%` : '--'}
            </span>
          </div>
          <div style={{ fontSize: '12px', color: displayRecovery ? (displayRecovery >= 75 ? '#10b981' : '#f59e0b') : '#64748b' }}>
            {displayRecovery != null
              ? displayRecovery >= 75 ? 'Ready for heavy training' : 'Moderate — consider light session'
              : 'Sync device to measure recovery'}
          </div>
        </div>
      </div>

      {/* ── Sleep Architecture ────────────────────────────────────────────────── */}
      <div className="glass-panel" style={{ background: 'rgba(10, 16, 30, 0.85)', padding: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
          <h3 style={{ fontSize: '17px', fontWeight: '700', color: '#f8fafc' }}>Sleep Architecture Breakdown</h3>
          {sleepStages && totalSleepMins ? (
            <span style={{ fontSize: '13px', color: '#8b5cf6', fontWeight: '700' }}>
              {Math.floor(totalSleepMins / 60)}h {Math.round(totalSleepMins % 60)}m Total
            </span>
          ) : null}
        </div>

        {sleepStages && (sleepStages.deep > 0 || sleepStages.rem > 0 || sleepStages.light > 0) ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {[
              { label: 'Deep Sleep (Physical Restoration)', value: sleepStages.deep, total: displaySleep || 1, color: '#00e5ff' },
              { label: 'REM Sleep (Cognitive & Neural)',    value: sleepStages.rem,  total: displaySleep || 1, color: '#8b5cf6' },
              { label: 'Light Sleep',                       value: sleepStages.light,total: displaySleep || 1, color: '#94a3b8' },
              { label: 'Awake',                             value: sleepStages.awake,total: displaySleep || 1, color: '#f59e0b' },
            ].map(stage => {
              const pct = Math.round((stage.value / stage.total) * 100);
              return (
                <div key={stage.label}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '4px' }}>
                    <span style={{ color: '#f8fafc', fontWeight: '600' }}>{stage.label}</span>
                    <span style={{ color: stage.color, fontWeight: '700' }}>{stage.value.toFixed(1)} hrs ({pct}%)</span>
                  </div>
                  <div style={{ height: '6px', background: 'rgba(255,255,255,0.08)', borderRadius: '3px', overflow: 'hidden' }}>
                    <div style={{ width: `${pct}%`, height: '100%', background: stage.color, transition: 'width 0.6s ease' }} />
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: '32px 0', color: '#64748b' }}>
            <Moon size={36} color="#334155" style={{ margin: '0 auto 12px' }} />
            <p style={{ fontSize: '14px' }}>No sleep stage data yet.</p>
            <p style={{ fontSize: '12px', marginTop: '4px' }}>
              Log your sleep via the <strong style={{ color: '#8b5cf6' }}>Health Monitoring</strong> manual entry below, or sync a device that tracks sleep stages.
            </p>
          </div>
        )}

        {sleepStages && displaySleep && (
          <div style={{ marginTop: '16px', padding: '12px 16px', borderRadius: '12px', background: 'rgba(139,92,246,0.08)', border: '1px solid rgba(139,92,246,0.25)', fontSize: '12.5px', color: '#cbd5e1' }}>
            💡 {sleepStages.deep >= 1.5
              ? 'Good deep sleep — muscle glycogen replenishment is progressing well.'
              : 'Consider improving sleep quality: limit screens 1hr before bed and keep consistent sleep times.'}
          </div>
        )}
      </div>

      {/* ── Manual Vitals Entry + Breathing ──────────────────────────────────── */}
      <div className="grid-responsive-2">

        {/* Manual log form */}
        <div className="glass-panel" style={{ background: 'rgba(10, 16, 30, 0.85)', padding: '24px' }}>
          <h3 style={{ fontSize: '17px', fontWeight: '700', color: '#f8fafc', marginBottom: '16px' }}>
            Log Today's Vitals Manually
          </h3>
          <ManualVitalsForm healthData={healthData} onUpdateHealth={onUpdateHealth} />
        </div>

        {/* 4-7-8 Breathing */}
        <div className="glass-panel" style={{ background: 'rgba(10, 16, 30, 0.85)', padding: '24px', textAlign: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
            <h3 style={{ fontSize: '17px', fontWeight: '700', color: '#f8fafc' }}>
              4-7-8 Autonomic Relaxation
            </h3>
            {displayStress != null && (
              <span className="badge-cyan">Stress: {displayStress}/100</span>
            )}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', margin: '20px 0' }}>
            <div style={{
              width: '130px', height: '130px', borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(0,229,255,0.25) 0%, rgba(0,229,255,0.02) 70%)',
              border: '2px solid #00e5ff',
              boxShadow: '0 0 30px rgba(0,229,255,0.3)',
              display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
              transform: breathingActive
                ? (breathPhase === 'Exhale' ? 'scale(0.95)' : 'scale(1.2)')
                : 'scale(1)',
              transition: 'transform 3s ease-in-out'
            }}>
              <div style={{ fontSize: '18px', fontWeight: '800', color: '#00e5ff', fontFamily: 'Outfit' }}>
                {breathingActive ? breathPhase : 'Ready'}
              </div>
              {breathingActive && (
                <div style={{ fontSize: '20px', fontWeight: '700', color: '#f8fafc' }}>{breathTimer}s</div>
              )}
            </div>
          </div>
          <button
            onClick={() => { setBreathingActive(a => !a); setBreathPhase('Inhale'); setBreathTimer(4); }}
            className="btn-cyan"
            style={{ padding: '10px 24px' }}
          >
            {breathingActive ? <><Pause size={16} /> Pause Session</> : <><Play size={16} /> Start 2-Min Reset</>}
          </button>
        </div>
      </div>

      {/* ── Connected Wearables ───────────────────────────────────────────────── */}
      <div className="glass-panel" style={{ background: 'rgba(10, 16, 30, 0.85)', padding: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
          <h3 style={{ fontSize: '17px', fontWeight: '700', color: '#f8fafc' }}>Connected Biometric Hardware</h3>
          <button
            onClick={() => setShowPairModal(true)}
            style={{ background: 'none', border: 'none', color: '#00e5ff', fontSize: '12.5px', fontWeight: '700', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
          >
            <HelpCircle size={14} /> How to Connect
          </button>
        </div>

        {/* Live BLE device card when connected */}
        {btConnected && (
          <div style={{
            marginBottom: '12px', padding: '14px 18px', borderRadius: '14px',
            background: 'rgba(0,229,255,0.06)', border: '1px solid rgba(0,229,255,0.4)',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'rgba(0,229,255,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Bluetooth size={20} color="#00e5ff" />
              </div>
              <div>
                <div style={{ fontSize: '14px', fontWeight: '700', color: '#f8fafc' }}>{btDeviceName}</div>
                <div style={{ fontSize: '11.5px', color: '#94a3b8', marginTop: '2px' }}>
                  {btManufacturer && <span>{btManufacturer} · </span>}
                  Live BLE · Heart Rate Service (0x180D)
                  {btBattery != null && <span style={{ marginLeft: '8px', color: btBattery < 20 ? '#f43f5e' : '#10b981' }}>
                    <Battery size={11} style={{ display: 'inline', marginRight: '2px' }} />{btBattery}%
                  </span>}
                </div>
              </div>
            </div>
            <span style={{ fontSize: '12px', color: '#00e5ff', fontWeight: '700', background: 'rgba(0,229,255,0.1)', padding: '4px 10px', borderRadius: '6px' }}>
              ● Streaming
            </span>
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {[
            { key: 'appleWatch',  name: 'Apple Watch',              type: 'HealthKit sync via mobile app' },
            { key: 'garmin',      name: 'Garmin Watch',             type: 'BLE HR broadcast → Web Bluetooth' },
            { key: 'samsung',     name: 'Samsung Galaxy Watch',     type: 'Health Connect / Google Fit sync' },
            { key: 'fitbit',      name: 'Fitbit Charge 6 / Pixel Watch', type: 'BLE HR broadcast via Google Health app' },
            { key: 'fireboltt',   name: 'Fire-Boltt Quantum / Series', type: 'Manual sync via FireBoltt Fit app' },
            { key: 'miBand',      name: 'Mi Band / Redmi Watch',    type: 'Google Fit sync via Mi Fitness app' },
            { key: 'noise',       name: 'Noise / boAt / Fastrack',  type: 'Google Fit sync via companion app' },
          ].map(device => {
            const isConnected = !!wearables[device.key];
            return (
              <div key={device.key} style={{
                background: 'rgba(14, 21, 38, 0.7)',
                border: isConnected ? '1px solid rgba(0,229,255,0.3)' : '1px solid rgba(255,255,255,0.06)',
                borderRadius: '14px', padding: '12px 16px',
                display: 'flex', alignItems: 'center', justifyContent: 'space-between'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <Watch size={18} color={isConnected ? '#00e5ff' : '#64748b'} />
                  <div>
                    <div style={{ fontSize: '14px', fontWeight: '700', color: '#f8fafc' }}>{device.name}</div>
                    <div style={{ fontSize: '11.5px', color: '#94a3b8' }}>{device.type}</div>
                  </div>
                </div>
                <button
                  onClick={() => toggleWearable(device.key)}
                  style={{
                    background: isConnected ? 'rgba(0,229,255,0.15)' : 'rgba(255,255,255,0.05)',
                    border: isConnected ? '1px solid #00e5ff' : '1px solid rgba(255,255,255,0.1)',
                    color: isConnected ? '#00e5ff' : '#94a3b8',
                    padding: '6px 14px', borderRadius: '8px', fontSize: '12px', fontWeight: '700', cursor: 'pointer'
                  }}
                >
                  {isConnected ? 'Paired ✓' : 'Mark Paired'}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* ── Bluetooth Pairing Modal ───────────────────────────────────────────── */}
      {showPairModal && (
        <div style={{
          position: 'fixed', inset: 0,
          background: 'rgba(3, 7, 18, 0.85)', backdropFilter: 'blur(12px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 150, padding: '20px'
        }}>
          <div className="glass-panel" style={{
            maxWidth: '680px', width: '100%', maxHeight: '90vh', overflowY: 'auto',
            background: 'rgba(10, 16, 30, 0.98)',
            border: '1px solid rgba(0, 229, 255, 0.35)', borderRadius: '24px',
            padding: '28px', display: 'flex', flexDirection: 'column', gap: '20px',
            boxShadow: '0 25px 70px rgba(0,0,0,0.9), 0 0 35px rgba(0,229,255,0.2)'
          }}>
            {/* Modal header */}
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Bluetooth size={20} color="#00e5ff" />
                  <h2 style={{ fontSize: '22px', fontWeight: '800', fontFamily: 'Outfit', color: '#f8fafc' }}>
                    Connect Smartwatch via Web Bluetooth
                  </h2>
                </div>
                <p style={{ fontSize: '13px', color: '#94a3b8', marginTop: '4px' }}>
                  Stream live heart rate directly from your watch to your browser — no app needed.
                </p>
              </div>
              <button onClick={() => setShowPairModal(false)} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>

            {/* Supported browsers notice */}
            <div style={{ padding: '12px 16px', borderRadius: '12px', background: 'rgba(0,229,255,0.06)', border: '1px solid rgba(0,229,255,0.2)', fontSize: '12.5px', color: '#cbd5e1' }}>
              ⚠️ Web Bluetooth works in <strong style={{ color: '#00e5ff' }}>Google Chrome</strong> and <strong style={{ color: '#00e5ff' }}>Microsoft Edge</strong> on Windows, Mac, Android, and ChromeOS.
              It does <strong>not</strong> work in Safari or Firefox.
            </div>

            {/* Connect button */}
            <div style={{ background: 'linear-gradient(135deg, rgba(0,229,255,0.1) 0%, rgba(59,130,246,0.08) 100%)', border: '1px solid rgba(0,229,255,0.3)', borderRadius: '16px', padding: '18px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
              <div>
                <div style={{ fontSize: '15px', fontWeight: '700', color: '#f8fafc', marginBottom: '4px' }}>
                  Direct BLE Pairing — Works with any BLE HR watch
                </div>
                <p style={{ fontSize: '12.5px', color: '#94a3b8' }}>
                  Garmin, Polar, Wahoo, Mi Band 7+, Samsung Galaxy Watch, Whoop, and most ANT+/BLE straps.
                </p>
              </div>
              <button
                onClick={() => { connectBluetooth(); setShowPairModal(false); }}
                className="btn-cyan"
                style={{ padding: '10px 22px' }}
                disabled={btConnecting}
              >
                <Radio size={16} /> {btConnecting ? 'Scanning...' : 'Scan & Pair Now'}
              </button>
            </div>

            {btError && (
              <div style={{ background: 'rgba(244,63,94,0.1)', border: '1px solid rgba(244,63,94,0.3)', borderRadius: '10px', padding: '12px', color: '#fca5a5', fontSize: '12.5px' }}>
                {btError}
              </div>
            )}

            {/* Device guide tabs */}
            <div>
              <h4 style={{ fontSize: '14px', fontWeight: '700', color: '#f8fafc', marginBottom: '10px' }}>
                Step-by-step guide for your watch:
              </h4>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px', marginBottom: '16px' }}>
                {[
                  { id: 'garmin',     label: 'Garmin' },
                  { id: 'samsung',    label: 'Samsung / WearOS' },
                  { id: 'polar',      label: 'Polar / Wahoo' },
                  { id: 'fitbit',     label: 'Fitbit' },
                  { id: 'fireboltt',  label: 'Fire-Boltt' },
                  { id: 'miband',     label: 'Mi Band / Noise' },
                ].map(tab => (
                  <button key={tab.id} onClick={() => setSelectedDeviceGuide(tab.id)}
                    style={{
                      padding: '10px 6px', borderRadius: '10px', fontSize: '12px', fontWeight: '600', cursor: 'pointer', textAlign: 'center',
                      border: selectedDeviceGuide === tab.id ? '1px solid #00e5ff' : '1px solid rgba(255,255,255,0.08)',
                      background: selectedDeviceGuide === tab.id ? 'rgba(0,229,255,0.12)' : 'rgba(255,255,255,0.02)',
                      color: selectedDeviceGuide === tab.id ? '#00e5ff' : '#94a3b8',
                    }}>
                    {tab.label}
                  </button>
                ))}
              </div>

              <div style={{ background: 'rgba(14,21,38,0.8)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '14px', padding: '18px' }}>
                {selectedDeviceGuide === 'garmin' && (
                  <ol style={{ paddingLeft: '20px', color: '#cbd5e1', fontSize: '13px', display: 'flex', flexDirection: 'column', gap: '10px', lineHeight: '1.6' }}>
                    <li>On your Garmin watch, go to <strong>Settings → Sensors & Accessories → Wrist Heart Rate</strong>.</li>
                    <li>Enable <strong>"Broadcast Heart Rate"</strong> (some models: start a workout first, then enable broadcasting).</li>
                    <li>Click <strong>"Scan & Pair Now"</strong> above. Your browser will show a device picker.</li>
                    <li>Select your Garmin from the list and click <strong>Pair</strong>. Live BPM will stream in seconds.</li>
                  </ol>
                )}
                {selectedDeviceGuide === 'samsung' && (
                  <ol style={{ paddingLeft: '20px', color: '#cbd5e1', fontSize: '13px', display: 'flex', flexDirection: 'column', gap: '10px', lineHeight: '1.6' }}>
                    <li>Install <strong>Heart Rate Monitor</strong> or <strong>HR to BLE</strong> from Galaxy Store on your Samsung watch.</li>
                    <li>Open the app on your watch to begin broadcasting the HR service over BLE.</li>
                    <li>Click <strong>"Scan & Pair Now"</strong> above in Chrome/Edge.</li>
                    <li>Alternatively, use the <strong>Connect Smartwatch</strong> page to link via Google Fit / Health Connect for steps + calories.</li>
                  </ol>
                )}
                {selectedDeviceGuide === 'polar' && (
                  <ol style={{ paddingLeft: '20px', color: '#cbd5e1', fontSize: '13px', display: 'flex', flexDirection: 'column', gap: '10px', lineHeight: '1.6' }}>
                    <li>Polar and Wahoo heart rate monitors broadcast standard BLE GATT Heart Rate service natively — no setup needed.</li>
                    <li>Power on your Polar H10 / Verity Sense / OH1 or your Wahoo TICKR.</li>
                    <li>Click <strong>"Scan & Pair Now"</strong> — your device will appear in the browser picker immediately.</li>
                    <li>These sensors are the most reliable with Web Bluetooth. Live BPM starts within 5 seconds.</li>
                  </ol>
                )}
                {selectedDeviceGuide === 'fitbit' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <h4 style={{ fontSize: '15px', fontWeight: '700', color: '#00e5ff' }}>
                      Fitbit — Charge 6 / Pixel Watch / Fitbit Air
                    </h4>
                    <div style={{ padding: '10px 14px', borderRadius: '10px', background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.3)', fontSize: '12.5px', color: '#fcd34d' }}>
                      ⚠️ <strong>Older Fitbits</strong> (Versa, Sense, Inspire, Luxe) do <strong>not</strong> broadcast a standard BLE Heart Rate signal and cannot connect via Web Bluetooth. Use the <strong>Connect Smartwatch</strong> page instead to sync via Google Fit.
                    </div>
                    <div style={{ fontSize: '13px', fontWeight: '700', color: '#10b981', marginTop: '4px' }}>
                      For Fitbit Charge 6, Pixel Watch 2/3/4, and Fitbit Air (BLE HR broadcast supported):
                    </div>
                    <ol style={{ paddingLeft: '20px', color: '#cbd5e1', fontSize: '13px', display: 'flex', flexDirection: 'column', gap: '10px', lineHeight: '1.6' }}>
                      <li>Open the <strong>Google Health</strong> app on your phone (previously Google Fit).</li>
                      <li>Go to <strong>Connections → Share Heart Rate</strong> and tap <strong>Start Sharing</strong>.</li>
                      <li>Your Fitbit will now broadcast its live heart rate as a standard BLE signal.</li>
                      <li>Click <strong>"Scan & Pair Now"</strong> above in Chrome/Edge — select your Fitbit from the picker.</li>
                      <li>For <strong>steps and calories history</strong>, use the <strong>Connect Smartwatch</strong> page in the sidebar to sync via Google Fit.</li>
                    </ol>
                    <div style={{ padding: '10px 14px', borderRadius: '10px', background: 'rgba(0,229,255,0.06)', border: '1px solid rgba(0,229,255,0.15)', fontSize: '12px', color: '#94a3b8' }}>
                      ℹ️ The Fitbit Web API is shutting down in September 2026. FitWave uses Google Fit / Google Health API for all Fitbit data — no Fitbit developer account needed.
                    </div>
                  </div>
                )}

                {selectedDeviceGuide === 'fireboltt' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    <h4 style={{ fontSize: '15px', fontWeight: '700', color: '#00e5ff' }}>
                      🔥 Fire-Boltt Quantum / Ring / Ninja / Jaguar Series
                    </h4>

                    {/* Honest limitation notice */}
                    <div style={{ padding: '12px 14px', borderRadius: '10px', background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.3)', fontSize: '12.5px', color: '#fcd34d', lineHeight: '1.6' }}>
                      ⚠️ <strong>Web Bluetooth not supported.</strong> Fire-Boltt watches use a proprietary Bluetooth protocol — they do not broadcast a standard BLE Heart Rate signal that browsers can read. The "Scan & Pair Now" button above will not find your Fire-Boltt watch.
                    </div>

                    <div style={{ fontSize: '13px', fontWeight: '700', color: '#10b981' }}>
                      How to get your Fire-Boltt data into FitWave:
                    </div>

                    <ol style={{ paddingLeft: '20px', color: '#cbd5e1', fontSize: '13px', display: 'flex', flexDirection: 'column', gap: '10px', lineHeight: '1.6' }}>
                      <li>
                        Download the <strong style={{ color: '#f8fafc' }}>FireBoltt Fit</strong> app (Play Store / App Store) and pair your Quantum watch.
                        <br /><span style={{ fontSize: '12px', color: '#64748b' }}>Most Fire-Boltt models (Quantum, Ring, Ninja) use FireBoltt Fit. Some older models use Da Fit.</span>
                      </li>
                      <li>
                        Wear your watch throughout the day — it auto-syncs <strong style={{ color: '#f8fafc' }}>steps, heart rate, SpO₂, and sleep</strong> to the app when in Bluetooth range.
                      </li>
                      <li>
                        Note down today's readings from the FireBoltt Fit app (steps, HR, SpO₂, sleep hours).
                      </li>
                      <li>
                        Use the <strong style={{ color: '#00e5ff' }}>Log Today's Vitals Manually</strong> form on this page to enter those values into FitWave — it saves them to your health dashboard.
                      </li>
                    </ol>

                    <div style={{ padding: '12px 14px', borderRadius: '10px', background: 'rgba(0,229,255,0.06)', border: '1px solid rgba(0,229,255,0.15)', fontSize: '12.5px', color: '#94a3b8', lineHeight: '1.6' }}>
                      💡 <strong style={{ color: '#f8fafc' }}>Tip:</strong> Fire-Boltt is India's #1 smartwatch brand but their app ecosystem does not yet support open third-party data access. Manual entry via FitWave's vitals form gives you full control over your health dashboard.
                    </div>
                  </div>
                )}

                {selectedDeviceGuide === 'miband' && (
                  <ol style={{ paddingLeft: '20px', color: '#cbd5e1', fontSize: '13px', display: 'flex', flexDirection: 'column', gap: '10px', lineHeight: '1.6' }}>
                    <li>Mi Band 7 and above, Noise, boAt, and Fastrack watches support Heart Rate BLE broadcast via their companion apps.</li>
                    <li>Open your watch's companion app (Mi Fitness / NoiseFit / Fastrack Smart World) and go to <strong>Settings → Third-party → Google Fit</strong> and enable sync.</li>
                    <li>For direct BLE HR streaming, check if your watch has a <strong>"Broadcast HR"</strong> or <strong>"Heart Rate Sensor"</strong> setting. If yes, enable it and click <strong>"Scan & Pair Now"</strong>.</li>
                    <li>For steps/calories, use the <strong>Connect Smartwatch</strong> page in the sidebar to sync via Google Fit.</li>
                  </ol>
                )}
              </div>
            </div>

            <button onClick={() => setShowPairModal(false)} className="btn-secondary" style={{ width: '100%', padding: '12px' }}>
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Inline manual vitals entry form ──────────────────────────────────────────
function ManualVitalsForm({ healthData, onUpdateHealth }) {
  const [heartRate,   setHeartRate]   = useState(healthData?.heartRate   || '');
  const [spo2,        setSpo2]        = useState(healthData?.spo2        || '');
  const [sleepHours,  setSleepHours]  = useState(healthData?.sleepHours  || '');
  const [stressLevel, setStressLevel] = useState(healthData?.stressLevel || '');
  const [saved, setSaved]             = useState(false);

  const handleSave = async () => {
    const fields = {};
    if (heartRate)   fields.heartRate   = Number(heartRate);
    if (spo2)        fields.spo2        = Number(spo2);
    if (sleepHours)  fields.sleepHours  = Number(sleepHours);
    if (stressLevel) fields.stressLevel = Number(stressLevel);
    if (Object.keys(fields).length === 0) return;
    if (onUpdateHealth) await onUpdateHealth(fields);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
        {[
          { label: 'Heart Rate (BPM)', val: heartRate, set: setHeartRate, min: 30, max: 220, unit: 'bpm', color: '#f43f5e' },
          { label: 'SpO₂ (%)',          val: spo2,      set: setSpo2,      min: 70, max: 100, unit: '%',   color: '#00e5ff' },
          { label: 'Sleep (hours)',      val: sleepHours,set: setSleepHours,min: 0,  max: 24,  unit: 'hrs', color: '#8b5cf6' },
          { label: 'Stress Level (1-100)',val: stressLevel,set: setStressLevel,min:1,max:100, unit: '/100',color: '#f59e0b' },
        ].map(field => (
          <div key={field.label}>
            <label style={{ fontSize: '11px', fontWeight: '700', color: field.color, textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>
              {field.label}
            </label>
            <input
              type="number"
              min={field.min}
              max={field.max}
              value={field.val}
              onChange={e => field.set(e.target.value)}
              placeholder={`${field.min}–${field.max} ${field.unit}`}
              className="input-control"
            />
          </div>
        ))}
      </div>
      <button onClick={handleSave} className="btn-cyan" style={{ padding: '10px' }}>
        {saved ? <><CheckCircle2 size={15} /> Saved!</> : 'Save Vitals'}
      </button>
    </div>
  );
}
