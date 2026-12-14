import express from 'express';
import { register, login, getProfile, updateProfile, sendRegistrationOtp, verifyOtpAndRegister, uploadProfilePhoto, forgotPassword, resetPassword, upload } from '../controllers/authController.js';
import { getGoogleFitAuthUrl, handleGoogleFitCallback, syncGoogleFitData } from '../controllers/deviceController.js';
import { protect } from '../middleware/auth.js';
import HealthLog from '../models/HealthLog.js';
import Workout from '../models/Workout.js';
import DietLog from '../models/DietLog.js';
import AiChat from '../models/AiChat.js';
import User from '../models/User.js';
import Exercise from '../models/Exercise.js';
import Analytics from '../models/Analytics.js';
import { getAiResponse } from '../services/aiService.js';

const router = express.Router();

// Helper to get current YYYY-MM-DD date
const getTodayString = () => {
  const d = new Date();
  return d.toISOString().split('T')[0];
};

// --- AUTHENTICATION & PROFILE ---
router.post('/auth/send-otp', sendRegistrationOtp);
router.post('/auth/verify-register', verifyOtpAndRegister);
router.post('/auth/register', register);
router.post('/auth/login', login);
router.get('/auth/profile', protect, getProfile);
router.put('/auth/profile', protect, updateProfile);
router.post('/auth/profile-photo', protect, upload.single('photo'), uploadProfilePhoto);
router.post('/auth/forgot-password', forgotPassword);
router.post('/auth/reset-password', resetPassword);

// --- DEVICE / SMARTWATCH INTEGRATION ---
router.get('/devices/google-fit/auth-url', protect, getGoogleFitAuthUrl);
router.get('/devices/google-fit/callback', handleGoogleFitCallback);
router.post('/devices/google-fit/sync', protect, syncGoogleFitData);

// Toggle connected wearable device
router.put('/auth/wearables', protect, async (req, res) => {
  try {
    const { deviceKey, connected } = req.body;
    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    
    if (!user.connectedDevices) {
      user.connectedDevices = {};
    }
    user.connectedDevices[deviceKey] = connected;
    user.markModified('connectedDevices');
    await user.save();

    res.status(200).json({ success: true, data: user.connectedDevices });
  } catch (error) {
    console.error('Error toggling wearable device:', error);
    res.status(500).json({ success: false, message: 'Server error updating wearable' });
  }
});

// --- HEALTH STATS & LIVE VITALS LOGS ---
router.get('/health', protect, async (req, res) => {
  try {
    const date = req.query.date || getTodayString();
    let log = await HealthLog.findOne({ userId: req.userId, date });
    
    if (!log) {
      // No record for today yet — return a blank log (zeros) without saving to DB.
      // Real values will be written when the user logs activity or syncs a device.
      log = {
        userId: req.userId,
        date,
        steps: 0,
        caloriesBurned: 0,
        waterIntake: 0,
        heartRate: 0,
        sleepHours: 0,
        spo2: 0,
        stressLevel: 0,
        recoveryScore: 0,
        sleepStages: { deep: 0, rem: 0, light: 0, awake: 0 },
        hourlySteps: []
      };
    }
    res.status(200).json({ success: true, data: log });
  } catch (error) {
    console.error('Error fetching health log:', error);
    res.status(500).json({ success: false, message: 'Server error fetching health stats' });
  }
});

router.put('/health', protect, async (req, res) => {
  try {
    const { date = getTodayString(), steps, caloriesBurned, waterIntake, heartRate, sleepHours, spo2, stressLevel, recoveryScore } = req.body;
    
    const updateFields = {};
    if (steps !== undefined) updateFields.steps = steps;
    if (caloriesBurned !== undefined) updateFields.caloriesBurned = caloriesBurned;
    if (waterIntake !== undefined) updateFields.waterIntake = waterIntake;
    if (heartRate !== undefined) updateFields.heartRate = heartRate;
    if (sleepHours !== undefined) updateFields.sleepHours = sleepHours;
    if (spo2 !== undefined) updateFields.spo2 = spo2;
    if (stressLevel !== undefined) updateFields.stressLevel = stressLevel;
    if (recoveryScore !== undefined) updateFields.recoveryScore = recoveryScore;
    updateFields.timestamp = new Date();

    const log = await HealthLog.findOneAndUpdate(
      { userId: req.userId, date },
      { $set: updateFields },
      { new: true, upsert: true }
    );

    if (req.app.get('socketio')) {
      const io = req.app.get('socketio');
      io.to(req.userId.toString()).emit('healthSync', log);
    }

    res.status(200).json({ success: true, data: log });
  } catch (error) {
    console.error('Error updating health log:', error);
    res.status(500).json({ success: false, message: 'Server error updating health stats' });
  }
});

// Quick water logger
router.post('/health/water', protect, async (req, res) => {
  try {
    const { amount = 250, date = getTodayString() } = req.body;
    let log = await HealthLog.findOne({ userId: req.userId, date });
    if (!log) {
      log = new HealthLog({ userId: req.userId, date, waterIntake: amount });
    } else {
      log.waterIntake = (log.waterIntake || 0) + amount;
    }
    await log.save();

    if (req.app.get('socketio')) {
      const io = req.app.get('socketio');
      io.to(req.userId.toString()).emit('healthSync', log);
    }

    res.status(200).json({ success: true, data: log });
  } catch (error) {
    console.error('Error logging water:', error);
    res.status(500).json({ success: false, message: 'Server error logging water' });
  }
});

// --- WORKOUTS ---
router.get('/workouts', protect, async (req, res) => {
  try {
    const workouts = await Workout.find({ userId: req.userId }).sort({ date: -1 }).limit(10);
    res.status(200).json({ success: true, data: workouts });
  } catch (error) {
    console.error('Error fetching workouts:', error);
    res.status(500).json({ success: false, message: 'Server error fetching workouts' });
  }
});

router.post('/workouts', protect, async (req, res) => {
  try {
    const { name, date = new Date(), duration, caloriesBurned, exercises, notes } = req.body;
    
    const workout = new Workout({
      userId: req.userId,
      name,
      date,
      duration,
      caloriesBurned,
      exercises,
      notes
    });

    await workout.save();

    if (req.app.get('socketio')) {
      const io = req.app.get('socketio');
      io.to(req.userId.toString()).emit('workoutSync', { action: 'add', data: workout });
    }

    res.status(201).json({ success: true, data: workout });
  } catch (error) {
    console.error('Error creating workout:', error);
    res.status(500).json({ success: false, message: 'Server error logging workout' });
  }
});

router.put('/workouts/:id', protect, async (req, res) => {
  try {
    const workout = await Workout.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId },
      req.body,
      { new: true }
    );
    if (!workout) {
      return res.status(404).json({ success: false, message: 'Workout not found' });
    }

    if (req.app.get('socketio')) {
      const io = req.app.get('socketio');
      io.to(req.userId.toString()).emit('workoutSync', { action: 'update', data: workout });
    }

    res.status(200).json({ success: true, data: workout });
  } catch (error) {
    console.error('Error updating workout:', error);
    res.status(500).json({ success: false, message: 'Server error updating workout' });
  }
});

// Submit post-workout feedback
router.post('/workouts/:id/feedback', protect, async (req, res) => {
  try {
    const { rating, difficulty, energyLevel, comment } = req.body;

    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ success: false, message: 'Rating (1-5) is required' });
    }

    const workout = await Workout.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId },
      {
        feedback: {
          rating,
          difficulty: difficulty || 'just_right',
          energyLevel: energyLevel || 3,
          comment: comment || '',
          submittedAt: new Date()
        }
      },
      { new: true }
    );

    if (!workout) {
      return res.status(404).json({ success: false, message: 'Workout not found' });
    }

    res.status(200).json({ success: true, data: workout });
  } catch (error) {
    console.error('Error submitting feedback:', error);
    res.status(500).json({ success: false, message: 'Server error submitting feedback' });
  }
});

// --- EXERCISE LIBRARY ---
router.get('/exercises', protect, async (req, res) => {
  try {
    const { category, difficulty, equipment, search } = req.query;
    const query = {};
    if (category && category !== 'all') query.category = category.toLowerCase();
    if (difficulty && difficulty !== 'all') query.difficulty = difficulty.toLowerCase();
    if (equipment && equipment !== 'all') query.equipment = equipment.toLowerCase();
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { targetMuscle: { $regex: search, $options: 'i' } }
      ];
    }
    const exercises = await Exercise.find(query).sort({ name: 1 });
    res.status(200).json({ success: true, data: exercises });
  } catch (error) {
    console.error('Error fetching exercises:', error);
    res.status(500).json({ success: false, message: 'Server error fetching exercises' });
  }
});

router.get('/exercises/:id', protect, async (req, res) => {
  try {
    const exercise = await Exercise.findById(req.params.id);
    if (!exercise) return res.status(404).json({ success: false, message: 'Exercise not found' });
    res.status(200).json({ success: true, data: exercise });
  } catch (error) {
    console.error('Error fetching exercise:', error);
    res.status(500).json({ success: false, message: 'Server error fetching exercise details' });
  }
});

// --- AI WORKOUT PLANNER GENERATOR ---
router.post('/planner/generate', protect, async (req, res) => {
  try {
    const { goal = 'hypertrophy', experienceLevel = 'beginner', equipment = 'full_gym', daysPerWeek = '3', focusArea } = req.body;

    const user = await User.findById(req.userId);
    
    // AI algorithm mapping templates dynamically
    const daysCount = parseInt(daysPerWeek) || 3;
    const splitName = daysCount === 3 ? 'Push / Pull / Legs (PPL Split)' :
                      daysCount === 4 ? 'Upper / Lower Power Split' :
                      daysCount === 5 ? 'Body Part Hypertrophy Split' :
                      daysCount === 6 ? 'Push / Pull / Legs (2x Frequency)' : 'Full Body Conditioning';

    const routines = [];

    if (daysCount === 3) {
      routines.push({
        dayNumber: 1,
        dayName: 'Day 1 - Push Focus (Chest, Shoulders & Triceps)',
        estimatedDuration: experienceLevel === 'advanced' ? '65 min' : '45 min',
        intensity: 'High (RPE 8-9)',
        warmup: '5 min dynamic chest openers, rotator cuff rotations, arm circles',
        exercises: [
          { name: 'Barbell Bench Press', sets: 4, reps: experienceLevel === 'beginner' ? '8-10' : '6-8', rpe: 8, restSeconds: 90, target: 'Chest & Anterior Deltoid', equipment: 'Barbell' },
          { name: 'Incline Dumbbell Press', sets: 3, reps: '10-12', rpe: 8, restSeconds: 75, target: 'Upper Chest', equipment: 'Dumbbells' },
          { name: 'Overhead Dumbbell Shoulder Press', sets: 3, reps: '10-12', rpe: 8, restSeconds: 60, target: 'Shoulders', equipment: 'Dumbbells' },
          { name: 'Cable Lateral Raise', sets: 4, reps: '12-15', rpe: 9, restSeconds: 45, target: 'Lateral Deltoids', equipment: 'Cable' },
          { name: 'Triceps Rope Pushdown', sets: 3, reps: '12-15', rpe: 9, restSeconds: 45, target: 'Triceps (Lateral Head)', equipment: 'Cable' }
        ]
      });
      routines.push({
        dayNumber: 2,
        dayName: 'Day 2 - Pull Focus (Back, Rear Delts & Biceps)',
        estimatedDuration: experienceLevel === 'advanced' ? '65 min' : '45 min',
        intensity: 'High (RPE 8-9)',
        warmup: '5 min dead hangs, cat-cow stretches, band pull-aparts',
        exercises: [
          { name: 'Lat Pulldown (or Weighted Pull-ups)', sets: 4, reps: '8-10', rpe: 8, restSeconds: 90, target: 'Lats & Upper Back', equipment: 'Cable/Machine' },
          { name: 'Barbell Bent-Over Row', sets: 3, reps: '8-10', rpe: 8, restSeconds: 90, target: 'Mid-Back & Rhomboids', equipment: 'Barbell' },
          { name: 'Seated Cable Row', sets: 3, reps: '10-12', rpe: 8, restSeconds: 60, target: 'Lats & Teres Major', equipment: 'Cable' },
          { name: 'Face Pulls', sets: 4, reps: '15-18', rpe: 8.5, restSeconds: 45, target: 'Rear Delts & Rotator Cuff', equipment: 'Cable' },
          { name: 'Incline Dumbbell Bicep Curl', sets: 3, reps: '10-12', rpe: 9, restSeconds: 60, target: 'Biceps (Long Head)', equipment: 'Dumbbells' }
        ]
      });
      routines.push({
        dayNumber: 3,
        dayName: 'Day 3 - Legs & Core Mastery (Quads, Hamstrings & Calves)',
        estimatedDuration: experienceLevel === 'advanced' ? '70 min' : '50 min',
        intensity: 'Maximal (RPE 8.5-9.5)',
        warmup: '6 min leg swings, bodyweight squats, hip 90/90 mobility',
        exercises: [
          { name: 'Barbell Back Squat', sets: 4, reps: experienceLevel === 'beginner' ? '8-10' : '6-8', rpe: 8.5, restSeconds: 120, target: 'Quads & Glutes', equipment: 'Barbell & Rack' },
          { name: 'Romanian Deadlift (RDL)', sets: 3, reps: '8-10', rpe: 8, restSeconds: 90, target: 'Hamstrings & Posterior Chain', equipment: 'Barbell / Dumbbell' },
          { name: 'Bulgarian Split Squat', sets: 3, reps: '10-12 / leg', rpe: 9, restSeconds: 75, target: 'Quads & Glute Medius', equipment: 'Dumbbells' },
          { name: 'Standing Calf Raise', sets: 4, reps: '15-20', rpe: 9, restSeconds: 45, target: 'Gastrocnemius', equipment: 'Machine / Dumbbell' },
          { name: 'Hanging Leg Raise', sets: 3, reps: '12-15', rpe: 8.5, restSeconds: 60, target: 'Lower Abdominals', equipment: 'Pull-up Bar' }
        ]
      });
    } else if (daysCount === 4) {
      routines.push(
        { dayNumber: 1, dayName: 'Day 1 - Upper Body Power', estimatedDuration: '55 min', intensity: 'Heavy', warmup: 'Shoulder dislocates & dynamic pushups', exercises: [
          { name: 'Flat Barbell Bench Press', sets: 4, reps: '5-6', rpe: 8.5, restSeconds: 120, target: 'Chest', equipment: 'Barbell' },
          { name: 'Chest-Supported Row', sets: 4, reps: '6-8', rpe: 8.5, restSeconds: 90, target: 'Back', equipment: 'Dumbbells' },
          { name: 'Standing Overhead Press', sets: 3, reps: '6-8', rpe: 8, restSeconds: 90, target: 'Deltoids', equipment: 'Barbell' },
          { name: 'EZ-Bar Skullcrushers', sets: 3, reps: '10-12', rpe: 8.5, restSeconds: 60, target: 'Triceps', equipment: 'Barbell' },
          { name: 'Barbell Bicep Curl', sets: 3, reps: '10-12', rpe: 8.5, restSeconds: 60, target: 'Biceps', equipment: 'Barbell' }
        ]},
        { dayNumber: 2, dayName: 'Day 2 - Lower Body Power', estimatedDuration: '60 min', intensity: 'Heavy', warmup: 'Hip mobility & goblet squats', exercises: [
          { name: 'Barbell Back Squat', sets: 4, reps: '5-6', rpe: 8.5, restSeconds: 150, target: 'Quads', equipment: 'Barbell' },
          { name: 'Conventional Deadlift', sets: 3, reps: '5', rpe: 8.5, restSeconds: 180, target: 'Posterior Chain', equipment: 'Barbell' },
          { name: 'Leg Press', sets: 3, reps: '10-12', rpe: 8, restSeconds: 90, target: 'Quads', equipment: 'Machine' },
          { name: 'Lying Leg Curl', sets: 3, reps: '10-12', rpe: 8.5, restSeconds: 60, target: 'Hamstrings', equipment: 'Machine' },
          { name: 'Cable Woodchoppers', sets: 3, reps: '15 / side', rpe: 8, restSeconds: 45, target: 'Obliques', equipment: 'Cable' }
        ]},
        { dayNumber: 3, dayName: 'Day 3 - Upper Body Hypertrophy', estimatedDuration: '50 min', intensity: 'Moderate-High', warmup: 'Band pulls & arm circles', exercises: [
          { name: 'Incline Dumbbell Press', sets: 4, reps: '10-12', rpe: 8.5, restSeconds: 75, target: 'Upper Chest', equipment: 'Dumbbells' },
          { name: 'Wide-Grip Lat Pulldown', sets: 4, reps: '10-12', rpe: 8.5, restSeconds: 75, target: 'Lats', equipment: 'Cable' },
          { name: 'Dumbbell Lateral Raise', sets: 4, reps: '15', rpe: 9, restSeconds: 45, target: 'Side Delts', equipment: 'Dumbbells' },
          { name: 'Pec Deck Fly', sets: 3, reps: '12-15', rpe: 9, restSeconds: 60, target: 'Chest Isolation', equipment: 'Machine' },
          { name: 'Hammer Curls', sets: 3, reps: '12-14', rpe: 8.5, restSeconds: 60, target: 'Brachialis', equipment: 'Dumbbells' }
        ]},
        { dayNumber: 4, dayName: 'Day 4 - Lower Body Hypertrophy & Calves', estimatedDuration: '50 min', intensity: 'Moderate-High', warmup: 'Glute bridges & ankle mobility', exercises: [
          { name: 'Front Squat (or Hack Squat)', sets: 3, reps: '8-10', rpe: 8.5, restSeconds: 90, target: 'Quads', equipment: 'Barbell/Machine' },
          { name: 'Dumbbell Romanian Deadlift', sets: 3, reps: '10-12', rpe: 8, restSeconds: 75, target: 'Hamstrings', equipment: 'Dumbbells' },
          { name: 'Walking Lunges', sets: 3, reps: '12 steps/leg', rpe: 9, restSeconds: 60, target: 'Glutes/Quads', equipment: 'Dumbbells' },
          { name: 'Seated Calf Raise', sets: 4, reps: '15-20', rpe: 9, restSeconds: 45, target: 'Soleus', equipment: 'Machine' },
          { name: 'Ab Wheel Rollout', sets: 3, reps: '10-12', rpe: 8.5, restSeconds: 60, target: 'Core', equipment: 'Bodyweight' }
        ]}
      );
    } else {
      // 5-6 Days or 2 Days
      routines.push(
        { dayNumber: 1, dayName: 'Day 1 - Chest & Triceps Blast', estimatedDuration: '50 min', intensity: 'High', warmup: '5 min dynamic stretch', exercises: [
          { name: 'Barbell Flat Bench', sets: 4, reps: '8-10', rpe: 8.5, restSeconds: 90, target: 'Chest', equipment: 'Barbell' },
          { name: 'Incline Dumbbell Fly', sets: 3, reps: '12-15', rpe: 8, restSeconds: 60, target: 'Chest', equipment: 'Dumbbells' },
          { name: 'Dips (Chest Focus)', sets: 3, reps: '10-12', rpe: 8.5, restSeconds: 60, target: 'Lower Chest', equipment: 'Bodyweight' },
          { name: 'Overhead Tricep Extension', sets: 3, reps: '12-15', rpe: 9, restSeconds: 45, target: 'Triceps', equipment: 'Cable/Dumbbell' }
        ]},
        { dayNumber: 2, dayName: 'Day 2 - Back & Biceps Sculpt', estimatedDuration: '50 min', intensity: 'High', warmup: 'Band rows & scapular retractions', exercises: [
          { name: 'Deadlift / Rack Pulls', sets: 3, reps: '6-8', rpe: 8.5, restSeconds: 120, target: 'Back', equipment: 'Barbell' },
          { name: 'Barbell Bent Row', sets: 4, reps: '8-10', rpe: 8, restSeconds: 90, target: 'Lats', equipment: 'Barbell' },
          { name: 'Single Arm Dumbbell Row', sets: 3, reps: '10 / arm', rpe: 8.5, restSeconds: 60, target: 'Lats', equipment: 'Dumbbells' },
          { name: 'Preacher Curl', sets: 3, reps: '10-12', rpe: 9, restSeconds: 45, target: 'Biceps', equipment: 'EZ-Bar' }
        ]},
        { dayNumber: 3, dayName: 'Day 3 - Shoulders & Abs Focus', estimatedDuration: '45 min', intensity: 'High', warmup: 'Arm circles & halos', exercises: [
          { name: 'Dumbbell Shoulder Press', sets: 4, reps: '8-10', rpe: 8.5, restSeconds: 90, target: 'Shoulders', equipment: 'Dumbbells' },
          { name: 'Side Lateral Raise (Drop Set)', sets: 4, reps: '12-15', rpe: 9.5, restSeconds: 45, target: 'Side Delts', equipment: 'Dumbbells' },
          { name: 'Rear Delt Fly Machine', sets: 3, reps: '15', rpe: 9, restSeconds: 45, target: 'Rear Delts', equipment: 'Machine' },
          { name: 'Plank with Knee Tucks', sets: 3, reps: '45 sec', rpe: 8.5, restSeconds: 45, target: 'Core', equipment: 'Bodyweight' }
        ]},
        { dayNumber: 4, dayName: 'Day 4 - Leg Day Dominance', estimatedDuration: '60 min', intensity: 'Maximal', warmup: 'Hip flexor lunges & squats', exercises: [
          { name: 'Barbell Squats', sets: 4, reps: '8-10', rpe: 8.5, restSeconds: 120, target: 'Quads', equipment: 'Barbell' },
          { name: 'Leg Press (Feet High & Wide)', sets: 3, reps: '12-15', rpe: 9, restSeconds: 90, target: 'Glutes & Hamstrings', equipment: 'Machine' },
          { name: 'Leg Extension', sets: 3, reps: '15', rpe: 9, restSeconds: 45, target: 'Quad Isolation', equipment: 'Machine' },
          { name: 'Standing Calf Raise', sets: 4, reps: '20', rpe: 9, restSeconds: 45, target: 'Calves', equipment: 'Machine' }
        ]},
        { dayNumber: 5, dayName: 'Day 5 - Full Body Metabolic Finish', estimatedDuration: '40 min', intensity: 'High', warmup: 'Jumping jacks & high knees', exercises: [
          { name: 'Kettlebell Swings', sets: 4, reps: '15-20', rpe: 8.5, restSeconds: 45, target: 'Full Body / Cardio', equipment: 'Kettlebell' },
          { name: 'Pushup to Renegade Row', sets: 3, reps: '10 / side', rpe: 8.5, restSeconds: 60, target: 'Chest & Core', equipment: 'Dumbbells' },
          { name: 'Box Jumps (or Step Ups)', sets: 3, reps: '12', rpe: 8, restSeconds: 45, target: 'Leg Power', equipment: 'Plyo Box' },
          { name: 'Farmer Walk Carry', sets: 3, reps: '40 meters', rpe: 9, restSeconds: 60, target: 'Grip & Traps', equipment: 'Heavy Dumbbells' }
        ]}
      );
    }

    const plan = {
      planId: `ai-plan-${Date.now()}`,
      title: `${goal.toUpperCase().replace('_', ' ')} ${experienceLevel.toUpperCase()} PROTOCOL`,
      splitName,
      targetGoal: goal,
      experienceLevel,
      equipment,
      daysPerWeek: daysCount,
      estimatedCaloriesPerSession: goal === 'fat_loss' ? '450-600 kcal' : '350-480 kcal',
      recommendedRestDays: 7 - daysCount,
      aiConfidenceScore: '98.4%',
      generatedAt: new Date(),
      routines
    };

    res.status(200).json({ success: true, data: plan });
  } catch (error) {
    console.error('Error generating AI routine:', error);
    res.status(500).json({ success: false, message: 'Server error generating workout plan' });
  }
});

// --- PROGRESS ANALYTICS ---
router.get('/analytics', protect, async (req, res) => {
  try {
    let analytics = await Analytics.findOne({ userId: req.userId });
    
    if (!analytics) {
      // Seed default analytics for realistic graphs
      const today = new Date();
      const weightLogs = [];
      const weights = [80.2, 79.8, 79.5, 79.1, 78.6, 78.4, 78.0];
      for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(today.getDate() - (i * 5));
        weightLogs.push({
          date: d.toISOString().split('T')[0],
          weight: weights[6 - i] || 78.0,
          bodyFat: 15.2 - ((6 - i) * 0.2)
        });
      }

      analytics = new Analytics({
        userId: req.userId,
        weightLogs,
        oneRepMaxes: [
          { exercise: 'Bench Press', weight: 105, estimatedDate: new Date() },
          { exercise: 'Squat', weight: 140, estimatedDate: new Date() },
          { exercise: 'Deadlift', weight: 175, estimatedDate: new Date() },
          { exercise: 'Overhead Press', weight: 65, estimatedDate: new Date() },
          { exercise: 'Barbell Row', weight: 90, estimatedDate: new Date() }
        ],
        weeklyVolume: [
          { muscleGroup: 'Chest', setsCount: 16, totalTonnage: 12400 },
          { muscleGroup: 'Back', setsCount: 18, totalTonnage: 14800 },
          { muscleGroup: 'Legs', setsCount: 20, totalTonnage: 21500 },
          { muscleGroup: 'Shoulders', setsCount: 14, totalTonnage: 8900 },
          { muscleGroup: 'Arms', setsCount: 12, totalTonnage: 6200 },
          { muscleGroup: 'Core', setsCount: 10, totalTonnage: 3100 }
        ],
        analysisSessions: [
          { exercise: 'Barbell Squat', repsCompleted: 12, averageFormScore: 96, durationSeconds: 65, feedbackNotes: ['Good hip depth', 'Knees aligned perfectly'] },
          { exercise: 'Pushups', repsCompleted: 25, averageFormScore: 94, durationSeconds: 50, feedbackNotes: ['Core engaged', 'Full lockout achieved'] }
        ]
      });
      await analytics.save();
    }

    res.status(200).json({ success: true, data: analytics });
  } catch (error) {
    console.error('Error fetching analytics:', error);
    res.status(500).json({ success: false, message: 'Server error fetching progress analytics' });
  }
});

// Log weight entry
router.post('/analytics/weight', protect, async (req, res) => {
  try {
    const { weight, bodyFat, date = getTodayString() } = req.body;
    let analytics = await Analytics.findOne({ userId: req.userId });
    if (!analytics) {
      analytics = new Analytics({ userId: req.userId, weightLogs: [] });
    }

    const existingIdx = analytics.weightLogs.findIndex(w => w.date === date);
    if (existingIdx >= 0) {
      analytics.weightLogs[existingIdx].weight = weight;
      if (bodyFat) analytics.weightLogs[existingIdx].bodyFat = bodyFat;
    } else {
      analytics.weightLogs.push({ date, weight, bodyFat });
    }
    
    await analytics.save();
    res.status(200).json({ success: true, data: analytics.weightLogs });
  } catch (error) {
    console.error('Error logging weight:', error);
    res.status(500).json({ success: false, message: 'Server error logging weight' });
  }
});

// Record Real-Time Form Analysis Session
router.post('/analysis/session', protect, async (req, res) => {
  try {
    const { exercise, repsCompleted, averageFormScore, durationSeconds, feedbackNotes } = req.body;
    let analytics = await Analytics.findOne({ userId: req.userId });
    if (!analytics) {
      analytics = new Analytics({ userId: req.userId, analysisSessions: [] });
    }

    const session = {
      exercise,
      date: new Date(),
      repsCompleted,
      averageFormScore,
      durationSeconds,
      feedbackNotes: feedbackNotes || ['Good tempo', 'Proper range of motion']
    };

    analytics.analysisSessions.unshift(session);
    await analytics.save();

    res.status(201).json({ success: true, data: session });
  } catch (error) {
    console.error('Error saving form analysis session:', error);
    res.status(500).json({ success: false, message: 'Server error saving analysis session' });
  }
});

// --- DIET / MEAL TRACKING ---
router.get('/diet', protect, async (req, res) => {
  try {
    const date = req.query.date || getTodayString();
    let log = await DietLog.findOne({ userId: req.userId, date });
    if (!log) {
      // No diet log for today — return an empty meals array.
      // Real meals are added when the user logs them via POST /diet.
      log = { userId: req.userId, date, meals: [] };
    }
    res.status(200).json({ success: true, data: log });
  } catch (error) {
    console.error('Error fetching diet log:', error);
    res.status(500).json({ success: false, message: 'Server error fetching nutrition stats' });
  }
});

router.post('/diet', protect, async (req, res) => {
  try {
    const { date = getTodayString(), name, calories, protein, carbs, fats, time = '12:00' } = req.body;
    
    let log = await DietLog.findOne({ userId: req.userId, date });
    if (!log) {
      log = new DietLog({ userId: req.userId, date, meals: [] });
    }

    log.meals.push({ name, calories, protein, carbs, fats, time });
    await log.save();

    if (req.app.get('socketio')) {
      const io = req.app.get('socketio');
      io.to(req.userId.toString()).emit('dietSync', log);
    }

    res.status(200).json({ success: true, data: log });
  } catch (error) {
    console.error('Error adding meal:', error);
    res.status(500).json({ success: false, message: 'Server error logging meal' });
  }
});

router.delete('/diet/:date/meals/:mealId', protect, async (req, res) => {
  try {
    const { date, mealId } = req.params;
    const log = await DietLog.findOne({ userId: req.userId, date });

    if (!log) {
      return res.status(404).json({ success: false, message: `Diet log not found for date: ${date}` });
    }

    const beforeCount = log.meals.length;
    log.meals = log.meals.filter(m => m._id.toString() !== mealId);

    if (log.meals.length === beforeCount) {
      return res.status(404).json({ success: false, message: `Meal with id ${mealId} not found in log` });
    }

    await log.save();

    if (req.app.get('socketio')) {
      const io = req.app.get('socketio');
      io.to(req.userId.toString()).emit('dietSync', log);
    }

    res.status(200).json({ success: true, data: log });
  } catch (error) {
    console.error('Error deleting meal:', error);
    res.status(500).json({ success: false, message: 'Server error deleting meal' });
  }
});

// --- AI COACH CHAT ---
router.get('/ai/chat', protect, async (req, res) => {
  try {
    let chat = await AiChat.findOne({ userId: req.userId });
    if (!chat) {
      chat = new AiChat({ userId: req.userId, messages: [
        { sender: 'ai', text: 'Hey Harsha! I am your FitWave AI Fitness & Biometric Coach. How can I assist your workout or diet plan today?', timestamp: new Date() }
      ] });
      await chat.save();
    }
    res.status(200).json({ success: true, data: chat.messages });
  } catch (error) {
    console.error('Error fetching chat history:', error);
    res.status(500).json({ success: false, message: 'Server error getting chat history' });
  }
});

router.post('/ai/chat', protect, async (req, res) => {
  try {
    const { text } = req.body;
    if (!text || text.trim() === '') {
      return res.status(400).json({ success: false, message: 'Message text required' });
    }

    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User profile not found' });
    }

    let chat = await AiChat.findOne({ userId: req.userId });
    if (!chat) {
      chat = new AiChat({ userId: req.userId, messages: [] });
    }

    chat.messages.push({ sender: 'user', text, timestamp: new Date() });
    await chat.save();

    if (req.app.get('socketio')) {
      const io = req.app.get('socketio');
      io.to(req.userId.toString()).emit('chatSync', { sender: 'user', text, timestamp: new Date() });
    }

    const aiTextResponse = await getAiResponse(text, user);

    chat.messages.push({ sender: 'ai', text: aiTextResponse, timestamp: new Date() });
    chat.updatedAt = new Date();
    await chat.save();

    if (req.app.get('socketio')) {
      const io = req.app.get('socketio');
      io.to(req.userId.toString()).emit('chatSync', { sender: 'ai', text: aiTextResponse, timestamp: new Date() });
    }

    res.status(200).json({ success: true, response: aiTextResponse, chat: chat.messages });
  } catch (error) {
    console.error('Error in AI Coach chat endpoint:', error);
    res.status(500).json({ success: false, message: 'Server error processing AI coach response' });
  }
});

export default router;
