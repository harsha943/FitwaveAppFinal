import React, { useState, useRef, useEffect, useCallback } from 'react';
import axios from 'axios';
import {
  Camera, Square, Volume2, VolumeX,
  RefreshCw, CheckCircle2, Zap, Sparkles, Save
} from 'lucide-react';
// TF.js + poseDetection are loaded as window globals via <script> tags in index.html

// ─── MoveNet keypoint indices ─────────────────────────────────────────────────
const KP = {
  NOSE: 0,
  LEFT_EYE: 1,   RIGHT_EYE: 2,
  LEFT_EAR: 3,   RIGHT_EAR: 4,
  LEFT_SHOULDER: 5,  RIGHT_SHOULDER: 6,
  LEFT_ELBOW: 7,     RIGHT_ELBOW: 8,
  LEFT_WRIST: 9,     RIGHT_WRIST: 10,
  LEFT_HIP: 11,      RIGHT_HIP: 12,
  LEFT_KNEE: 13,     RIGHT_KNEE: 14,
  LEFT_ANKLE: 15,    RIGHT_ANKLE: 16,
};

const SKELETON_CONNECTIONS = [
  [KP.LEFT_SHOULDER, KP.RIGHT_SHOULDER],
  [KP.LEFT_SHOULDER, KP.LEFT_ELBOW],   [KP.LEFT_ELBOW, KP.LEFT_WRIST],
  [KP.RIGHT_SHOULDER, KP.RIGHT_ELBOW], [KP.RIGHT_ELBOW, KP.RIGHT_WRIST],
  [KP.LEFT_SHOULDER, KP.LEFT_HIP],     [KP.RIGHT_SHOULDER, KP.RIGHT_HIP],
  [KP.LEFT_HIP, KP.RIGHT_HIP],
  [KP.LEFT_HIP, KP.LEFT_KNEE],         [KP.LEFT_KNEE, KP.LEFT_ANKLE],
  [KP.RIGHT_HIP, KP.RIGHT_KNEE],       [KP.RIGHT_KNEE, KP.RIGHT_ANKLE],
];

// ─── Geometry ─────────────────────────────────────────────────────────────────
function angle3(a, b, c) {
  const ab = { x: a.x - b.x, y: a.y - b.y };
  const cb = { x: c.x - b.x, y: c.y - b.y };
  const dot = ab.x * cb.x + ab.y * cb.y;
  const mag = Math.sqrt((ab.x ** 2 + ab.y ** 2) * (cb.x ** 2 + cb.y ** 2));
  if (mag === 0) return 0;
  return Math.round((Math.acos(Math.min(Math.max(dot / mag, -1), 1)) * 180) / Math.PI);
}

function kp(keypoints, idx) {
  const k = keypoints[idx];
  return { x: k.x, y: k.y, score: k.score };
}

function avg2(a, b) {
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
}

// ─── Exercise configs ─────────────────────────────────────────────────────────
const EXERCISES = {
  'Barbell Squat': {
    target: 'Quads & Glutes',
    getAngle: (kps) => {
      const hip   = avg2(kp(kps, KP.LEFT_HIP), kp(kps, KP.RIGHT_HIP));
      const knee  = avg2(kp(kps, KP.LEFT_KNEE), kp(kps, KP.RIGHT_KNEE));
      const ankle = avg2(kp(kps, KP.LEFT_ANKLE), kp(kps, KP.RIGHT_ANKLE));
      return angle3(hip, knee, ankle);
    },
    angleBadgeKp: KP.RIGHT_KNEE,
    downThreshold: 110,
    upThreshold: 160,
    angleLabel: 'Knee',
    getFormScore: (kps) => {
      let score = 100;
      const lShoulder = kp(kps, KP.LEFT_SHOULDER);
      const lKnee     = kp(kps, KP.LEFT_KNEE);
      const lHip      = kp(kps, KP.LEFT_HIP);
      if (lShoulder.x < lKnee.x - 50) score -= 10;
      const hipAngle = angle3(lShoulder, lHip, lKnee);
      if (hipAngle < 60) score -= 8;
      return Math.max(score, 70);
    },
    cues: ['Drive through your heels!', 'Keep chest up.', 'Knees out over toes.', 'Brace your core.'],
  },
  'Pushups': {
    target: 'Chest & Triceps',
    getAngle: (kps) => {
      const l = angle3(kp(kps, KP.LEFT_SHOULDER), kp(kps, KP.LEFT_ELBOW), kp(kps, KP.LEFT_WRIST));
      const r = angle3(kp(kps, KP.RIGHT_SHOULDER), kp(kps, KP.RIGHT_ELBOW), kp(kps, KP.RIGHT_WRIST));
      return Math.round((l + r) / 2);
    },
    angleBadgeKp: KP.RIGHT_ELBOW,
    downThreshold: 90,
    upThreshold: 155,
    angleLabel: 'Elbow',
    getFormScore: (kps) => {
      let score = 100;
      const lHip      = kp(kps, KP.LEFT_HIP);
      const lShoulder = kp(kps, KP.LEFT_SHOULDER);
      const lAnkle    = kp(kps, KP.LEFT_ANKLE);
      const lineY = lShoulder.y + (lAnkle.y - lShoulder.y) *
        ((lHip.x - lShoulder.x) / (lAnkle.x - lShoulder.x + 0.001));
      if (Math.abs(lHip.y - lineY) > 40) score -= 12;
      return Math.max(score, 70);
    },
    cues: ['Full lockout at top!', 'Chest to floor.', 'Keep core tight.', 'Control the descent.'],
  },
  'Bicep Curls': {
    target: 'Biceps Brachii',
    getAngle: (kps) => {
      const l = angle3(kp(kps, KP.LEFT_SHOULDER), kp(kps, KP.LEFT_ELBOW), kp(kps, KP.LEFT_WRIST));
      const r = angle3(kp(kps, KP.RIGHT_SHOULDER), kp(kps, KP.RIGHT_ELBOW), kp(kps, KP.RIGHT_WRIST));
      return Math.round((l + r) / 2);
    },
    angleBadgeKp: KP.RIGHT_ELBOW,
    downThreshold: 160,
    upThreshold: 55,
    angleLabel: 'Elbow',
    getFormScore: (kps) => {
      let score = 100;
      const lElbow = kp(kps, KP.LEFT_ELBOW);
      const lHip   = kp(kps, KP.LEFT_HIP);
      if (Math.abs(lElbow.x - lHip.x) > 60) score -= 10;
      return Math.max(score, 70);
    },
    cues: ['Squeeze at the top!', 'Elbows pinned.', 'No swinging!', 'Slow on the way down.'],
  },
  'Overhead Press': {
    target: 'Anterior Deltoids',
    getAngle: (kps) => {
      const l = angle3(kp(kps, KP.LEFT_ELBOW), kp(kps, KP.LEFT_SHOULDER), kp(kps, KP.LEFT_HIP));
      const r = angle3(kp(kps, KP.RIGHT_ELBOW), kp(kps, KP.RIGHT_SHOULDER), kp(kps, KP.RIGHT_HIP));
      return Math.round((l + r) / 2);
    },
    angleBadgeKp: KP.RIGHT_SHOULDER,
    downThreshold: 70,
    upThreshold: 155,
    angleLabel: 'Shoulder',
    getFormScore: (kps) => {
      let score = 100;
      const lWrist    = kp(kps, KP.LEFT_WRIST);
      const lShoulder = kp(kps, KP.LEFT_SHOULDER);
      if (lWrist.y > lShoulder.y - 20) score -= 10;
      return Math.max(score, 70);
    },
    cues: ['Full overhead lockout!', 'Squeeze glutes.', 'Head through the window.', 'Core tight throughout.'],
  },
};

// ─── Component ────────────────────────────────────────────────────────────────
export default function RealtimeAnalysis({ onSaveSession }) {
  const [selectedExercise, setSelectedExercise] = useState('Barbell Squat');
  const [cameraActive, setCameraActive]   = useState(false);
  const [analyzing, setAnalyzing]         = useState(false);
  const [repCount, setRepCount]           = useState(0);
  const [formScore, setFormScore]         = useState(96);
  const [liveAngle, setLiveAngle]         = useState(null);
  const [liveFeedback, setLiveFeedback]   = useState('Stand in frame to begin tracking');
  const [voiceCueEnabled, setVoiceCueEnabled] = useState(true);
  const [sessionDuration, setSessionDuration] = useState(0);
  const [isSaved, setIsSaved]             = useState(false);
  const [loading, setLoading]             = useState(false);
  const [errorMsg, setErrorMsg]           = useState('');

  const videoRef      = useRef(null);
  const canvasRef     = useRef(null);
  const streamRef     = useRef(null);
  const detectorRef   = useRef(null);
  const animFrameRef  = useRef(null);
  const repStateRef   = useRef('up');
  const repCountRef   = useRef(0);
  const lastCueRef    = useRef(0);
  const selectedExRef = useRef(selectedExercise);

  useEffect(() => { selectedExRef.current = selectedExercise; }, [selectedExercise]);

  // ── Speech ────────────────────────────────────────────────────────────────
  const speakCue = useCallback((text) => {
    if (!voiceCueEnabled || !('speechSynthesis' in window)) return;
    try { window.speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.rate = 1.1; window.speechSynthesis.speak(u); } catch (_) {}
  }, [voiceCueEnabled]);

  // ── Timer ─────────────────────────────────────────────────────────────────
  useEffect(() => {
    let iv = null;
    if (analyzing) iv = setInterval(() => setSessionDuration(p => p + 1), 1000);
    return () => clearInterval(iv);
  }, [analyzing]);

  // ── Load MoveNet detector ─────────────────────────────────────────────────
  const loadDetector = useCallback(async () => {
    if (detectorRef.current) return true;
    setLoading(true);
    setErrorMsg('');
    try {
      // TF.js and poseDetection are loaded as globals via <script> in index.html
      const tf = window.tf;
      const poseDetection = window.poseDetection;

      if (!tf || !poseDetection) {
        throw new Error('TensorFlow scripts not loaded yet — please wait a moment and try again.');
      }

      await tf.ready();
      const detector = await poseDetection.createDetector(
        poseDetection.SupportedModels.MoveNet,
        {
          modelType: poseDetection.movenet.modelType.SINGLEPOSE_LIGHTNING,
          enableSmoothing: true,
        }
      );
      detectorRef.current = detector;
      setLoading(false);
      return true;
    } catch (err) {
      console.error('MoveNet load error:', err);
      setErrorMsg('Failed to load pose model: ' + (err?.message || err));
      setLoading(false);
      return false;
    }
  }, []);

  // ── Draw skeleton ─────────────────────────────────────────────────────────
  const drawSkeleton = useCallback((keypoints, W, H, ctx, ang, cfg) => {
    ctx.clearRect(0, 0, W, H);

    // Filter to confident keypoints
    const pts = keypoints.map(k => ({
      x: (1 - k.x / W) * W,   // mirror horizontally (video is mirrored)
      y: k.y,
      score: k.score ?? 0,
    }));

    // Bones
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#00e5ff';
    ctx.shadowColor = '#00e5ff';
    ctx.shadowBlur = 10;
    SKELETON_CONNECTIONS.forEach(([a, b]) => {
      if (pts[a].score < 0.3 || pts[b].score < 0.3) return;
      ctx.beginPath();
      ctx.moveTo(pts[a].x, pts[a].y);
      ctx.lineTo(pts[b].x, pts[b].y);
      ctx.stroke();
    });

    // Joints
    ctx.shadowBlur = 6;
    pts.forEach(p => {
      if (p.score < 0.3) return;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 5, 0, 2 * Math.PI);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.strokeStyle = '#00e5ff';
      ctx.lineWidth = 2;
      ctx.stroke();
    });

    // Angle badge
    if (ang !== null && cfg.angleBadgeKp !== undefined) {
      const badge = pts[cfg.angleBadgeKp];
      if (badge.score >= 0.3) {
        const bx = badge.x + 14;
        const by = badge.y - 14;
        ctx.shadowBlur = 0;
        ctx.fillStyle = 'rgba(10,16,30,0.88)';
        ctx.strokeStyle = '#00e5ff';
        ctx.lineWidth = 1;
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(bx, by, 92, 24, 6);
        else ctx.rect(bx, by, 92, 24);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#00e5ff';
        ctx.font = 'bold 12px monospace';
        ctx.fillText(`${ang}° ${cfg.angleLabel}`, bx + 8, by + 16);
      }
    }
  }, []);

  // ── Detection loop ────────────────────────────────────────────────────────
  const runLoop = useCallback(async () => {
    const video    = videoRef.current;
    const canvas   = canvasRef.current;
    const detector = detectorRef.current;
    if (!video || !canvas || !detector || video.readyState < 2) {
      animFrameRef.current = requestAnimationFrame(runLoop);
      return;
    }

    const W = canvas.width;
    const H = canvas.height;
    const ctx = canvas.getContext('2d');
    const cfg = EXERCISES[selectedExRef.current];

    try {
      const poses = await detector.estimatePoses(video, { flipHorizontal: false });
      if (!poses || poses.length === 0) {
        ctx.clearRect(0, 0, W, H);
        setLiveFeedback('No person detected — ensure full body is in frame.');
        animFrameRef.current = requestAnimationFrame(runLoop);
        return;
      }

      const kps = poses[0].keypoints;

      // Check enough keypoints are confident
      const bodyKps = [KP.LEFT_HIP, KP.RIGHT_HIP, KP.LEFT_KNEE, KP.RIGHT_KNEE];
      const visible = bodyKps.filter(i => kps[i].score > 0.4).length;
      if (visible < 2) {
        ctx.clearRect(0, 0, W, H);
        setLiveFeedback('Step back — lower body not visible yet.');
        animFrameRef.current = requestAnimationFrame(runLoop);
        return;
      }

      const ang = cfg.getAngle(kps);
      setLiveAngle(ang);
      drawSkeleton(kps, W, H, ctx, ang, cfg);

      // Rep state machine
      const state = repStateRef.current;
      if (state === 'up' && ang <= cfg.downThreshold) {
        repStateRef.current = 'down';
        setLiveFeedback(`Good depth — ${cfg.angleLabel} ${ang}°. Drive back up!`);
      } else if (state === 'down' && ang >= cfg.upThreshold) {
        repStateRef.current = 'up';
        repCountRef.current += 1;
        setRepCount(repCountRef.current);
        const score = cfg.getFormScore(kps);
        setFormScore(score);
        const now = Date.now();
        if (now - lastCueRef.current > 1500) {
          const cue = cfg.cues[repCountRef.current % cfg.cues.length];
          setLiveFeedback(`Rep ${repCountRef.current} — ${cue}`);
          speakCue(`Rep ${repCountRef.current}. ${cue}`);
          lastCueRef.current = now;
        }
      } else if (state === 'up') {
        setLiveFeedback(`Ready — ${cfg.angleLabel} ${ang}°. Start your ${selectedExRef.current}.`);
      }
    } catch (err) {
      console.error('Estimation error:', err);
    }

    animFrameRef.current = requestAnimationFrame(runLoop);
  }, [drawSkeleton, speakCue]);

  // ── Start camera ──────────────────────────────────────────────────────────
  const startCamera = async () => {
    setErrorMsg('');
    const ok = await loadDetector();
    if (!ok) return;

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: 'user' },
      });
      streamRef.current = stream;
      const video = videoRef.current;
      video.srcObject = stream;
      video.onloadedmetadata = () => {
        // Sync canvas size to video
        canvasRef.current.width  = video.videoWidth  || 640;
        canvasRef.current.height = video.videoHeight || 480;
        video.play();
        setCameraActive(true);
        setAnalyzing(true);
        setLiveFeedback('Pose model ready — step into frame.');
        speakCue('Vision connected. Begin your set.');
        animFrameRef.current = requestAnimationFrame(runLoop);
      };
    } catch (err) {
      console.error('Camera error:', err);
      setErrorMsg('Camera access denied. Please allow webcam access in your browser.');
    }
  };

  // ── Stop ──────────────────────────────────────────────────────────────────
  const stopTracking = useCallback(() => {
    cancelAnimationFrame(animFrameRef.current);
    if (streamRef.current) { streamRef.current.getTracks().forEach(t => t.stop()); streamRef.current = null; }
    if (videoRef.current) videoRef.current.srcObject = null;
    const ctx = canvasRef.current?.getContext('2d');
    if (ctx) ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    setCameraActive(false);
    setAnalyzing(false);
    setLiveAngle(null);
    setLiveFeedback('Stand in frame to begin tracking');
  }, []);

  useEffect(() => () => stopTracking(), [stopTracking]);

  const handleResetSession = () => {
    repCountRef.current = 0;
    repStateRef.current = 'up';
    setRepCount(0);
    setSessionDuration(0);
    setFormScore(96);
    setLiveAngle(null);
    setLiveFeedback('Counter reset — ready for next set.');
  };

  const handleSave = async () => {
    try {
      await axios.post('/api/analysis/session', {
        exercise: selectedExercise,
        repsCompleted: repCount,
        averageFormScore: formScore,
        durationSeconds: sessionDuration,
        feedbackNotes: ['MoveNet real-time tracking', `Avg form: ${formScore}%`],
      });
      setIsSaved(true);
      setTimeout(() => setIsSaved(false), 3000);
      if (onSaveSession) onSaveSession();
    } catch (err) {
      console.error('Save error:', err);
    }
  };

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <h1 style={{ fontSize: '28px', fontWeight: '800', fontFamily: 'Outfit', letterSpacing: '-0.5px' }}>
              Real-Time AI Form Analysis
            </h1>
            <span className="badge-cyan" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <Zap size={13} fill="#00e5ff" /> MoveNet
            </span>
          </div>
          <p style={{ color: '#94a3b8', fontSize: '14px', marginTop: '4px' }}>
            TensorFlow MoveNet — real joint angles, actual rep counting from your body.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <select value={selectedExercise} onChange={e => { setSelectedExercise(e.target.value); handleResetSession(); }} className="select-control" style={{ width: 'auto', minWidth: '180px' }}>
            {Object.keys(EXERCISES).map(ex => <option key={ex} value={ex}>{ex}</option>)}
          </select>
          <button onClick={() => setVoiceCueEnabled(!voiceCueEnabled)} className="btn-secondary" style={{ padding: '10px 14px' }}>
            {voiceCueEnabled ? <Volume2 size={16} color="#00e5ff" /> : <VolumeX size={16} color="#64748b" />}
          </button>
        </div>
      </div>

      {/* Main Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '24px', alignItems: 'start' }} className="planner-grid">

        {/* Video Viewport */}
        <div className="glass-panel" style={{ position: 'relative', height: '520px', padding: '0', overflow: 'hidden', background: '#040711', border: '1px solid rgba(0,229,255,0.25)', borderRadius: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>

          <video ref={videoRef} playsInline muted style={{ width: '100%', height: '100%', objectFit: 'cover', display: cameraActive ? 'block' : 'none', transform: 'scaleX(-1)' }} />

          <canvas ref={canvasRef} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', zIndex: 10, pointerEvents: 'none' }} />

          {/* Idle */}
          {!cameraActive && (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', padding: '30px', gap: '16px', zIndex: 5 }}>
              <div style={{ width: '80px', height: '80px', borderRadius: '24px', background: 'rgba(0,229,255,0.08)', border: '1px solid rgba(0,229,255,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Camera size={40} color="#00e5ff" />
              </div>
              <div>
                <h3 style={{ fontSize: '20px', fontWeight: '700', fontFamily: 'Outfit' }}>Real Pose Tracking</h3>
                <p style={{ color: '#64748b', fontSize: '13.5px', maxWidth: '380px', marginTop: '6px', lineHeight: '1.5' }}>
                  TensorFlow MoveNet detects your body landmarks and counts reps from real joint angles.
                </p>
              </div>
              {errorMsg && (
                <div style={{ background: 'rgba(244,63,94,0.15)', border: '1px solid rgba(244,63,94,0.4)', borderRadius: '10px', padding: '10px 16px', color: '#f43f5e', fontSize: '13px', maxWidth: '380px', textAlign: 'left' }}>
                  ⚠ {errorMsg}
                </div>
              )}
              <button onClick={startCamera} className="btn-cyan" disabled={loading} style={{ minWidth: '180px' }}>
                <Camera size={16} />
                {loading ? 'Loading Model (~5s)…' : 'Start Live Camera'}
              </button>
            </div>
          )}

          {/* Active overlay */}
          {cameraActive && (
            <>
              <div style={{ position: 'absolute', top: '16px', left: '16px', right: '16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', zIndex: 20 }}>
                <div style={{ background: 'rgba(8,12,24,0.85)', backdropFilter: 'blur(10px)', padding: '6px 14px', borderRadius: '10px', border: '1px solid rgba(0,229,255,0.3)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#00ff87', boxShadow: '0 0 8px #00ff87' }} />
                  <span style={{ fontSize: '12px', fontWeight: '700', color: '#f8fafc' }}>TRACKING: {selectedExercise}</span>
                </div>
                <button onClick={stopTracking} className="btn-secondary" style={{ padding: '6px 12px', fontSize: '12px', background: 'rgba(244,63,94,0.2)', borderColor: 'rgba(244,63,94,0.4)', color: '#f43f5e' }}>
                  <Square size={13} /> Stop Tracking
                </button>
              </div>

              <div style={{ position: 'absolute', bottom: '20px', left: '20px', right: '20px', background: 'rgba(10,16,30,0.9)', backdropFilter: 'blur(12px)', border: '1px solid rgba(0,229,255,0.35)', borderRadius: '14px', padding: '12px 18px', display: 'flex', alignItems: 'center', gap: '12px', zIndex: 20 }}>
                <Sparkles size={18} color="#00e5ff" />
                <span style={{ fontSize: '13.5px', fontWeight: '600', color: '#f8fafc' }}>{liveFeedback}</span>
              </div>
            </>
          )}
        </div>

        {/* Telemetry */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

          {/* Rep counter */}
          <div className="glass-panel" style={{ background: 'rgba(10,16,30,0.85)', border: '1px solid rgba(0,229,255,0.2)', borderRadius: '18px', padding: '20px', textAlign: 'center' }}>
            <div style={{ fontSize: '11px', fontWeight: '700', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.8px' }}>Completed Reps</div>
            <div style={{ fontSize: '64px', fontWeight: '800', fontFamily: 'Outfit', color: '#00e5ff', lineHeight: 1.1, textShadow: '0 0 25px rgba(0,229,255,0.5)' }}>{repCount}</div>
            <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '4px' }}>Duration: {Math.floor(sessionDuration / 60)}m {sessionDuration % 60}s</div>
          </div>

          {/* Live angle */}
          {liveAngle !== null && (
            <div className="glass-panel" style={{ background: 'rgba(10,16,30,0.85)', border: '1px solid rgba(0,229,255,0.2)', borderRadius: '18px', padding: '16px 20px', textAlign: 'center' }}>
              <div style={{ fontSize: '11px', fontWeight: '700', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: '4px' }}>{EXERCISES[selectedExercise].angleLabel} Angle</div>
              <div style={{ fontSize: '36px', fontWeight: '800', fontFamily: 'Outfit', color: liveAngle <= EXERCISES[selectedExercise].downThreshold ? '#10b981' : '#00e5ff' }}>{liveAngle}°</div>
              <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>
                Down ≤ {EXERCISES[selectedExercise].downThreshold}° · Up ≥ {EXERCISES[selectedExercise].upThreshold}°
              </div>
            </div>
          )}

          {/* Form score */}
          <div className="glass-panel" style={{ background: 'rgba(10,16,30,0.85)', border: '1px solid rgba(0,229,255,0.2)', borderRadius: '18px', padding: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
              <span style={{ fontSize: '12px', fontWeight: '700', color: '#94a3b8' }}>Form Accuracy</span>
              <span style={{ fontSize: '16px', fontWeight: '800', color: '#10b981' }}>{formScore}%</span>
            </div>
            <div style={{ width: '100%', height: '8px', background: 'rgba(255,255,255,0.08)', borderRadius: '4px', overflow: 'hidden' }}>
              <div style={{ width: `${formScore}%`, height: '100%', background: 'linear-gradient(90deg,#10b981,#00e5ff)', borderRadius: '4px', transition: 'width 0.4s ease' }} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: '#64748b', marginTop: '6px' }}>
              <span>Target: &gt;90%</span>
              <span style={{ color: '#10b981' }}>MoveNet scoring</span>
            </div>
          </div>

          {/* Buttons */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <button onClick={handleSave} disabled={repCount === 0} className="btn-cyan" style={{ width: '100%', padding: '12px' }}>
              {isSaved ? <CheckCircle2 size={16} /> : <Save size={16} />}
              <span>{isSaved ? 'Session Logged!' : 'Save Analysis to History'}</span>
            </button>
            <button onClick={handleResetSession} className="btn-secondary" style={{ width: '100%', padding: '10px', fontSize: '13px' }}>
              <RefreshCw size={14} /> Reset Rep Counter
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
