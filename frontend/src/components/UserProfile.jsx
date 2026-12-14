import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import {
  User as UserIcon,
  Shield,
  Save,
  CheckCircle2,
  Watch,
  Flame,
  Droplet,
  Dumbbell,
  Target,
  Sparkles,
  Activity,
  Camera,
  Upload,
  RefreshCw,
  Zap,
  TrendingUp,
  Scale,
  Heart,
  Image as ImageIcon,
  Mail
} from 'lucide-react';

export default function UserProfile({ user, onUpdateProfile }) {
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    age: user?.age ?? '',
    gender: user?.gender || 'Male',
    weight: user?.weight ?? '',
    height: user?.height ?? '',
    bodyFat: user?.bodyFat ?? '',
    targetWeight: user?.targetWeight ?? '',
    fitnessGoal: user?.fitnessGoal || 'get_fit',
    activityLevel: user?.activityLevel || 'moderately_active',
    dailyCalorieGoal: user?.dailyCalorieGoal ?? '',
    dailyWaterGoal: user?.dailyWaterGoal ?? '',
    proteinGoal: user?.macroGoals?.protein ?? '',
    carbsGoal: user?.macroGoals?.carbs ?? '',
    fatsGoal: user?.macroGoals?.fats ?? '',
    avatar: user?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200'
  });

  // Re-sync local formData when user prop changes from backend/parent
  useEffect(() => {
    if (user) {
      setFormData(prev => ({
        ...prev,
        name: user.name || prev.name,
        email: user.email || prev.email,
        age: user.age ?? prev.age,
        gender: user.gender || prev.gender,
        weight: user.weight ?? prev.weight,
        height: user.height ?? prev.height,
        bodyFat: user.bodyFat ?? prev.bodyFat,
        targetWeight: user.targetWeight ?? prev.targetWeight,
        fitnessGoal: user.fitnessGoal || prev.fitnessGoal,
        activityLevel: user.activityLevel || prev.activityLevel,
        dailyCalorieGoal: user.dailyCalorieGoal ?? prev.dailyCalorieGoal,
        dailyWaterGoal: user.dailyWaterGoal ?? prev.dailyWaterGoal,
        proteinGoal: user.macroGoals?.protein ?? prev.proteinGoal,
        carbsGoal: user.macroGoals?.carbs ?? prev.carbsGoal,
        fatsGoal: user.macroGoals?.fats ?? prev.fatsGoal,
        avatar: user.avatar || prev.avatar
      }));
    }
  }, [user]);

  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [showAvatarPicker, setShowAvatarPicker] = useState(false);
  const [uploadMessage, setUploadMessage] = useState('');

  const fileInputRef = useRef(null);

  const avatarOptions = [
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200',
    'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=200',
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200',
    'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&q=80&w=200',
    'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=200',
    'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=200'
  ];

  // Handle local photo upload from device
  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // 1. Instant local object preview (works on 100% of files without FileReader delay)
    try {
      const objectUrl = URL.createObjectURL(file);
      setFormData(prev => ({ ...prev, avatar: objectUrl }));
      const immediateUser = { ...(user || {}), ...formData, avatar: objectUrl };
      if (onUpdateProfile) onUpdateProfile(immediateUser);
      localStorage.setItem('fitwave_user', JSON.stringify(immediateUser));
      setUploadMessage('Photo updated!');
    } catch (objErr) {
      console.warn('Object URL error:', objErr);
    }

    // 2. Upload to backend
    const uploadData = new FormData();
    uploadData.append('photo', file);

    const token = localStorage.getItem('fitwave_token');
    
    fetch(`${import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000'}/api/auth/profile-photo`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`
      },
      body: uploadData
    })
    .then(async (res) => {
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.message || 'Network response was not ok');
      }
      return data;
    })
    .then(data => {
      if (data.success && onUpdateProfile) {
        onUpdateProfile(data.data);
        localStorage.setItem('fitwave_user', JSON.stringify(data.data));
        setFormData(prev => ({ ...prev, avatar: data.avatarUrl }));
      }
      setUploadMessage('Photo saved to profile!');
      setTimeout(() => setUploadMessage(''), 3000);
    })
    .catch(err => {
      console.error('Backend avatar upload failed details:', err);
      setUploadMessage(`Upload failed: ${err.message}`);
      setTimeout(() => setUploadMessage(''), 5000);
    });

    e.target.value = ''; // Allow re-uploading the same file if needed
  };

  // Calculate BMR (Mifflin-St Jeor equation)
  const calculateBMR = () => {
    const w = parseFloat(formData.weight) || 0;
    const h = parseFloat(formData.height) || 0;
    const a = parseFloat(formData.age) || 0;
    if (w === 0 || h === 0 || a === 0) return 0;
    if (formData.gender === 'Female') {
      return Math.round(10 * w + 6.25 * h - 5 * a - 161);
    }
    return Math.round(10 * w + 6.25 * h - 5 * a + 5);
  };

  const bmr = calculateBMR();
  
  // Activity multiplier
  const activityMultipliers = {
    sedentary: 1.2,
    lightly_active: 1.375,
    moderately_active: 1.55,
    very_active: 1.725
  };
  const multiplier = activityMultipliers[formData.activityLevel] || 1.55;
  const tdee = Math.round(bmr * multiplier);

  // Auto-calculate optimal macros based on goal
  const handleAutoCalculateMacros = () => {
    const w = parseFloat(formData.weight) || 75;
    let targetCals = tdee;
    let protein = Math.round(w * 2.2); // 2.2g per kg bodyweight
    let fats = Math.round(w * 0.9); // ~0.9g per kg
    
    if (formData.fitnessGoal === 'build_muscle') {
      targetCals = Math.round(tdee * 1.12); // +12% surplus
    } else if (formData.fitnessGoal === 'lose_weight') {
      targetCals = Math.round(tdee * 0.82); // -18% deficit
      protein = Math.round(w * 2.4); // higher protein on cut
    }

    const proteinCals = protein * 4;
    const fatCals = fats * 9;
    const remainingCals = Math.max(0, targetCals - proteinCals - fatCals);
    const carbs = Math.round(remainingCals / 4);
    const water = Math.round(w * 40); // 40ml per kg

    setFormData(prev => ({
      ...prev,
      dailyCalorieGoal: targetCals,
      proteinGoal: protein,
      fatsGoal: fats,
      carbsGoal: carbs,
      dailyWaterGoal: water
    }));
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        name: formData.name,
        email: formData.email,
        age: Number(formData.age),
        gender: formData.gender,
        weight: Number(formData.weight),
        height: Number(formData.height),
        bodyFat: Number(formData.bodyFat),
        targetWeight: Number(formData.targetWeight),
        fitnessGoal: formData.fitnessGoal,
        activityLevel: formData.activityLevel,
        dailyCalorieGoal: Number(formData.dailyCalorieGoal),
        dailyWaterGoal: Number(formData.dailyWaterGoal),
        macroGoals: {
          protein: Number(formData.proteinGoal),
          carbs: Number(formData.carbsGoal),
          fats: Number(formData.fatsGoal)
        },
        avatar: formData.avatar
      };

      const res = await axios.put('/api/auth/profile', payload);
      if (res.data.success) {
        setSaveSuccess(true);
        if (onUpdateProfile) onUpdateProfile(res.data.data);
        localStorage.setItem('fitwave_user', JSON.stringify(res.data.data));
        setTimeout(() => setSaveSuccess(false), 3000);
      }
    } catch (err) {
      console.error('Error saving profile:', err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Hidden File Input for Device Photo Upload */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handlePhotoUpload}
        accept="image/*"
        style={{ display: 'none' }}
      />

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <h1 style={{ fontSize: '28px', fontWeight: '800', fontFamily: 'Outfit', letterSpacing: '-0.5px' }}>
              User Biometric Profile
            </h1>
            <span className="badge-cyan">Athlete ID #FW-8842</span>
          </div>
          <p style={{ color: '#94a3b8', fontSize: '14px', marginTop: '4px' }}>
            Manage your personal profile, email, profile photo, metabolic calculations, and macronutrient targets.
          </p>
        </div>

        <button
          onClick={handleAutoCalculateMacros}
          className="btn-secondary"
          style={{ padding: '8px 16px', fontSize: '13px' }}
          title="Auto calculate based on BMR & TDEE"
        >
          <Sparkles size={15} color="#00e5ff" />
          <span>Auto-Calculate Optimal Macros</span>
        </button>
      </div>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        {/* Profile Card & Avatar Row */}
        <div className="glass-panel" style={{
          background: 'rgba(10, 16, 30, 0.85)',
          padding: '24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '20px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
            {/* Avatar with click-to-upload button */}
            <div style={{ position: 'relative' }}>
              <img
                src={formData.avatar}
                alt="Avatar"
                onError={(e) => {
                  e.target.src = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200';
                }}
                style={{
                  width: '92px',
                  height: '92px',
                  borderRadius: '50%',
                  objectFit: 'cover',
                  border: '3px solid #00e5ff',
                  boxShadow: '0 0 25px rgba(0, 229, 255, 0.45)'
                }}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                style={{
                  position: 'absolute',
                  bottom: '0px',
                  right: '0px',
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  background: '#00e5ff',
                  color: '#030712',
                  border: '2.5px solid #080c18',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  boxShadow: '0 0 10px rgba(0, 229, 255, 0.6)'
                }}
                title="Upload Photo from Device"
              >
                <Camera size={16} strokeWidth={2.5} />
              </button>
            </div>

            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <h2 style={{ fontSize: '22px', fontWeight: '800', color: '#f8fafc', fontFamily: 'Outfit' }}>
                  {formData.name}
                </h2>
              </div>
              
              {/* Prominent Display of Email ID */}
              <div style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                background: 'rgba(0, 229, 255, 0.1)',
                border: '1px solid rgba(0, 229, 255, 0.25)',
                padding: '3px 10px',
                borderRadius: '6px',
                marginTop: '6px',
                marginBottom: '4px'
              }}>
                <Mail size={13} color="#00e5ff" />
                <span style={{ fontSize: '13px', color: '#00e5ff', fontWeight: '700' }}>
                  {formData.email || 'harsha.nallabothula@example.com'}
                </span>
              </div>

              <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '2px' }}>
                Goal: <strong style={{ color: '#f8fafc' }}>{formData.fitnessGoal ? formData.fitnessGoal.replace('_', ' ').toUpperCase() : 'BUILD MUSCLE'}</strong>
              </div>
              
              {/* Photo Actions Row */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '10px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="btn-cyan"
                  style={{ padding: '6px 14px', fontSize: '12px' }}
                >
                  <Upload size={13} /> Change Photo
                </button>

                <button
                  type="button"
                  onClick={() => setShowAvatarPicker(!showAvatarPicker)}
                  className="btn-secondary"
                  style={{ padding: '6px 12px', fontSize: '12px' }}
                >
                  <ImageIcon size={13} /> Choose Avatar Preset
                </button>

                {uploadMessage && (
                  <span style={{ fontSize: '12px', color: '#10b981', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <CheckCircle2 size={14} /> {uploadMessage}
                  </span>
                )}
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="btn-cyan"
            style={{ padding: '12px 24px' }}
          >
            {saveSuccess ? <CheckCircle2 size={16} /> : <Save size={16} />}
            <span>{saving ? 'Saving...' : saveSuccess ? 'Saved Changes!' : 'Update Profile & Biometrics'}</span>
          </button>
        </div>

        {/* Avatar Preset Gallery (Collapsible) */}
        {showAvatarPicker && (
          <div className="glass-panel" style={{ background: 'rgba(14, 21, 38, 0.95)', padding: '18px' }}>
            <h4 style={{ fontSize: '13px', color: '#94a3b8', fontWeight: '700', textTransform: 'uppercase', marginBottom: '12px' }}>
              Or Choose an Athletic Avatar Preset:
            </h4>
            <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap' }}>
              {avatarOptions.map((av, idx) => (
                <img
                  key={idx}
                  src={av}
                  alt={`Option ${idx}`}
                  onClick={() => {
                    handleChange('avatar', av);
                    setShowAvatarPicker(false);
                    const updated = { ...(user || {}), ...formData, avatar: av };
                    if (onUpdateProfile) onUpdateProfile(updated);
                    localStorage.setItem('fitwave_user', JSON.stringify(updated));
                    axios.put('/api/auth/profile', { avatar: av });
                  }}
                  style={{
                    width: '54px',
                    height: '54px',
                    borderRadius: '50%',
                    objectFit: 'cover',
                    cursor: 'pointer',
                    border: formData.avatar === av ? '2.5px solid #00e5ff' : '2px solid rgba(255, 255, 255, 0.1)',
                    boxShadow: formData.avatar === av ? '0 0 15px rgba(0, 229, 255, 0.5)' : 'none',
                    transition: 'all 0.2s ease'
                  }}
                />
              ))}
            </div>
          </div>
        )}

        {/* Metabolic Calculations Banner */}
        <div className="grid-responsive-3">
          <div className="glass-panel" style={{ background: 'rgba(14, 21, 38, 0.7)', textAlign: 'center' }}>
            <div style={{ fontSize: '11px', color: '#64748b', fontWeight: '700', textTransform: 'uppercase' }}>
              Basal Metabolic Rate (BMR)
            </div>
            <div style={{ fontSize: '32px', fontWeight: '800', fontFamily: 'Outfit', color: '#00e5ff', margin: '4px 0' }}>
              {bmr} <span style={{ fontSize: '14px', color: '#f8fafc' }}>kcal</span>
            </div>
            <div style={{ fontSize: '11px', color: '#94a3b8' }}>
              Mifflin-St Jeor resting burn
            </div>
          </div>

          <div className="glass-panel" style={{ background: 'rgba(14, 21, 38, 0.7)', textAlign: 'center' }}>
            <div style={{ fontSize: '11px', color: '#64748b', fontWeight: '700', textTransform: 'uppercase' }}>
              Total Daily Expenditure (TDEE)
            </div>
            <div style={{ fontSize: '32px', fontWeight: '800', fontFamily: 'Outfit', color: '#10b981', margin: '4px 0' }}>
              {tdee} <span style={{ fontSize: '14px', color: '#f8fafc' }}>kcal</span>
            </div>
            <div style={{ fontSize: '11px', color: '#94a3b8' }}>
              Maintenance energy requirement
            </div>
          </div>

          <div className="glass-panel" style={{ background: 'rgba(14, 21, 38, 0.7)', textAlign: 'center' }}>
            <div style={{ fontSize: '11px', color: '#64748b', fontWeight: '700', textTransform: 'uppercase' }}>
              Daily Calorie Target
            </div>
            <div style={{ fontSize: '32px', fontWeight: '800', fontFamily: 'Outfit', color: '#8b5cf6', margin: '4px 0' }}>
              {formData.dailyCalorieGoal} <span style={{ fontSize: '14px', color: '#f8fafc' }}>kcal</span>
            </div>
            <div style={{ fontSize: '11px', color: '#94a3b8' }}>
              {formData.fitnessGoal === 'build_muscle' ? '+Surplus for lean tissue' : formData.fitnessGoal === 'lose_weight' ? '-Deficit for fat loss' : 'Maintenance balance'}
            </div>
          </div>
        </div>

        {/* Biometrics & Personal Info Form */}
        <div className="grid-responsive-2">
          <div className="glass-panel" style={{ background: 'rgba(10, 16, 30, 0.85)', padding: '24px' }}>
            <h3 style={{ fontSize: '17px', fontWeight: '700', color: '#f8fafc', marginBottom: '16px' }}>
              Account & Physiological Metrics
            </h3>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
              <div>
                <label style={{ fontSize: '11px', color: '#64748b', fontWeight: '700', textTransform: 'uppercase' }}>
                  Full Name
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => handleChange('name', e.target.value)}
                  className="input-control"
                  style={{ marginTop: '4px' }}
                  required
                />
              </div>

              <div>
                <label style={{ fontSize: '11px', color: '#00e5ff', fontWeight: '700', textTransform: 'uppercase' }}>
                  Email Address
                </label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleChange('email', e.target.value)}
                  className="input-control"
                  style={{ marginTop: '4px' }}
                  required
                />
              </div>

              <div>
                <label style={{ fontSize: '11px', color: '#64748b', fontWeight: '700', textTransform: 'uppercase' }}>
                  Age (Years)
                </label>
                <input
                  type="number"
                  value={formData.age}
                  onChange={(e) => handleChange('age', e.target.value)}
                  className="input-control"
                  style={{ marginTop: '4px' }}
                />
              </div>

              <div>
                <label style={{ fontSize: '11px', color: '#64748b', fontWeight: '700', textTransform: 'uppercase' }}>
                  Current Weight (kg)
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={formData.weight}
                  onChange={(e) => handleChange('weight', e.target.value)}
                  className="input-control"
                  style={{ marginTop: '4px' }}
                />
              </div>

              <div>
                <label style={{ fontSize: '11px', color: '#64748b', fontWeight: '700', textTransform: 'uppercase' }}>
                  Target Goal Weight (kg)
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={formData.targetWeight}
                  onChange={(e) => handleChange('targetWeight', e.target.value)}
                  className="input-control"
                  style={{ marginTop: '4px' }}
                />
              </div>

              <div>
                <label style={{ fontSize: '11px', color: '#64748b', fontWeight: '700', textTransform: 'uppercase' }}>
                  Height (cm)
                </label>
                <input
                  type="number"
                  value={formData.height}
                  onChange={(e) => handleChange('height', e.target.value)}
                  className="input-control"
                  style={{ marginTop: '4px' }}
                />
              </div>

              <div>
                <label style={{ fontSize: '11px', color: '#64748b', fontWeight: '700', textTransform: 'uppercase' }}>
                  Body Fat %
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={formData.bodyFat}
                  onChange={(e) => handleChange('bodyFat', e.target.value)}
                  className="input-control"
                  style={{ marginTop: '4px' }}
                />
              </div>

              <div>
                <label style={{ fontSize: '11px', color: '#64748b', fontWeight: '700', textTransform: 'uppercase' }}>
                  Fitness Goal
                </label>
                <select
                  value={formData.fitnessGoal}
                  onChange={(e) => handleChange('fitnessGoal', e.target.value)}
                  className="select-control"
                  style={{ marginTop: '4px' }}
                >
                  <option value="build_muscle">Build Muscle (Hypertrophy)</option>
                  <option value="lose_weight">Lose Fat (Cutting)</option>
                  <option value="get_fit">General Athletic Fitness</option>
                  <option value="maintain_weight">Maintain Weight</option>
                </select>
              </div>

              <div>
                <label style={{ fontSize: '11px', color: '#64748b', fontWeight: '700', textTransform: 'uppercase' }}>
                  Activity Level
                </label>
                <select
                  value={formData.activityLevel}
                  onChange={(e) => handleChange('activityLevel', e.target.value)}
                  className="select-control"
                  style={{ marginTop: '4px' }}
                >
                  <option value="sedentary">Sedentary (Desk Job)</option>
                  <option value="lightly_active">Lightly Active (1-3 days/wk)</option>
                  <option value="moderately_active">Moderately Active (3-5 days/wk)</option>
                  <option value="very_active">Very Active (6-7 days/wk)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Daily Nutrition & Hydration Goals */}
          <div className="glass-panel" style={{ background: 'rgba(10, 16, 30, 0.85)', padding: '24px' }}>
            <h3 style={{ fontSize: '17px', fontWeight: '700', color: '#f8fafc', marginBottom: '16px' }}>
              Daily Macro & Hydration Distribution
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={{ fontSize: '11px', color: '#64748b', fontWeight: '700', textTransform: 'uppercase' }}>
                  Daily Calorie Target (kcal)
                </label>
                <input
                  type="number"
                  value={formData.dailyCalorieGoal}
                  onChange={(e) => handleChange('dailyCalorieGoal', e.target.value)}
                  className="input-control"
                  style={{ marginTop: '4px' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' }}>
                <div>
                  <label style={{ fontSize: '11px', color: '#00e5ff', fontWeight: '700', textTransform: 'uppercase' }}>
                    Protein (g)
                  </label>
                  <input
                    type="number"
                    value={formData.proteinGoal}
                    onChange={(e) => handleChange('proteinGoal', e.target.value)}
                    className="input-control"
                    style={{ marginTop: '4px' }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: '11px', color: '#8b5cf6', fontWeight: '700', textTransform: 'uppercase' }}>
                    Carbs (g)
                  </label>
                  <input
                    type="number"
                    value={formData.carbsGoal}
                    onChange={(e) => handleChange('carbsGoal', e.target.value)}
                    className="input-control"
                    style={{ marginTop: '4px' }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: '11px', color: '#f59e0b', fontWeight: '700', textTransform: 'uppercase' }}>
                    Fats (g)
                  </label>
                  <input
                    type="number"
                    value={formData.fatsGoal}
                    onChange={(e) => handleChange('fatsGoal', e.target.value)}
                    className="input-control"
                    style={{ marginTop: '4px' }}
                  />
                </div>
              </div>

              <div>
                <label style={{ fontSize: '11px', color: '#64748b', fontWeight: '700', textTransform: 'uppercase' }}>
                  Daily Hydration Target (ml)
                </label>
                <input
                  type="number"
                  value={formData.dailyWaterGoal}
                  onChange={(e) => handleChange('dailyWaterGoal', e.target.value)}
                  className="input-control"
                  style={{ marginTop: '4px' }}
                />
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
