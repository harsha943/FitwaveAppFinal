import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true
  },
  password: {
    type: String,
    required: true
  },
  age: {
    type: Number,
    default: null
  },
  gender: {
    type: String,
    enum: ['Male', 'Female', 'Other'],
    default: 'Male'
  },
  weight: {
    type: Number,
    default: null
  },
  height: {
    type: Number,
    default: null
  },
  fitnessGoal: {
    type: String,
    enum: ['lose_weight', 'build_muscle', 'get_fit', 'maintain_weight'],
    default: 'get_fit'
  },
  activityLevel: {
    type: String,
    enum: ['sedentary', 'lightly_active', 'moderately_active', 'very_active'],
    default: 'moderately_active'
  },
  dailyStepGoal: {
    type: Number,
    default: 10000
  },
  dailyCalorieGoal: {
    type: Number,
    default: null
  },
  dailyWaterGoal: {
    type: Number,
    default: null
  },
  bodyFat: {
    type: Number,
    default: null
  },
  targetWeight: {
    type: Number,
    default: null
  },
  macroGoals: {
    protein: { type: Number, default: null },
    carbs:   { type: Number, default: null },
    fats:    { type: Number, default: null }
  },
  connectedDevices: {
    appleWatch: { type: Boolean, default: true },
    garmin:     { type: Boolean, default: false },
    whoop:      { type: Boolean, default: false },
    fitbit:     { type: Boolean, default: false },
    googleFit:  { type: Boolean, default: false }
  },
  avatar: {
    type: String,
    default: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200'
  },
  profileCompleted: {
    type: Boolean,
    default: false
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

const User = mongoose.model('User', userSchema);
export default User;
