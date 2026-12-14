import mongoose from 'mongoose';

const healthLogSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  date: {
    type: String, // format YYYY-MM-DD
    required: true
  },
  steps: {
    type: Number,
    default: 0
  },
  caloriesBurned: {
    type: Number,
    default: 0
  },
  waterIntake: {
    type: Number, // in ml
    default: 0
  },
  heartRate: {
    type: Number, // current/average bpm
    default: 72
  },
  sleepHours: {
    type: Number, // hours slept
    default: 0
  },
  spo2: {
    type: Number,
    default: 98
  },
  stressLevel: {
    type: Number, // 1-100
    default: 28
  },
  recoveryScore: {
    type: Number, // 1-100%
    default: 91
  },
  sleepStages: {
    deep: { type: Number, default: 2.1 },
    rem: { type: Number, default: 1.8 },
    light: { type: Number, default: 3.6 },
    awake: { type: Number, default: 0.4 }
  },
  hourlySteps: [{
    hour: Number,
    steps: Number
  }],
  timestamp: {
    type: Date,
    default: Date.now
  }
});

// Compound index so that we only have one log per user per day
healthLogSchema.index({ userId: 1, date: 1 }, { unique: true });

const HealthLog = mongoose.model('HealthLog', healthLogSchema);
export default HealthLog;
