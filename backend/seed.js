import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import User from './models/User.js';
import Workout from './models/Workout.js';
import HealthLog from './models/HealthLog.js';
import DietLog from './models/DietLog.js';
import AiChat from './models/AiChat.js';
import Exercise from './models/Exercise.js';
import Analytics from './models/Analytics.js';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/fitwave';

const seed = async () => {
  try {
    console.log('Connecting to database for seeding...');
    await mongoose.connect(MONGODB_URI);
    console.log('Connected.');

    // Clear existing data
    console.log('Clearing existing collections...');
    await User.deleteMany({});
    await Workout.deleteMany({});
    await HealthLog.deleteMany({});
    await DietLog.deleteMany({});
    await AiChat.deleteMany({});
    await Exercise.deleteMany({});
    await Analytics.deleteMany({});

    // Create Demo User matching the screenshot ("Harsha Nallabothula")
    console.log('Creating demo user...');
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('password123', salt);

    const user = new User({
      name: 'Harsha Nallabothula',
      email: 'demo@fitwave.com',
      password: hashedPassword,
      age: 24,
      gender: 'Male',
      weight: 78,
      height: 180,
      fitnessGoal: 'build_muscle',
      activityLevel: 'moderately_active',
      dailyStepGoal: 10000,
      dailyCalorieGoal: 2650,
      dailyWaterGoal: 3200,
      bodyFat: 14.5,
      targetWeight: 80,
      macroGoals: {
        protein: 175,
        carbs: 260,
        fats: 65
      },
      connectedDevices: {
        appleWatch: true,
        garmin: true,
        whoop: false,
        fitbit: false,
        googleFit: false
      },
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200'
    });

    await user.save();
    console.log('User created: Harsha Nallabothula (demo@fitwave.com / password123)');

    // Seed Exercise Library
    console.log('Seeding Exercise Library...');
    const exercises = [
      {
        name: 'Barbell Bench Press',
        category: 'chest',
        targetMuscle: 'Pectoralis Major',
        secondaryMuscles: ['Triceps Brachii', 'Anterior Deltoids'],
        equipment: 'barbell',
        difficulty: 'intermediate',
        defaultSets: 4,
        defaultReps: '8-10',
        restSeconds: 90,
        instructions: [
          'Lie flat on the bench with feet firmly planted on the floor.',
          'Grip the bar slightly wider than shoulder-width with wrists straight.',
          'Retract your scapula and lower the bar in a controlled path to mid-chest.',
          'Press the bar explosively back up to the lockout position while maintaining foot drive.'
        ],
        formTips: ['Keep elbows tucked at a ~45-degree angle to protect shoulders.', 'Maintain a subtle natural arch in the lower back.'],
        commonMistakes: ['Bouncing the bar off ribs', 'Flaring elbows out to 90 degrees', 'Lifting hips off the bench'],
        demoAnimation: 'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?auto=format&fit=crop&q=80&w=600'
      },
      {
        name: 'Incline Dumbbell Press',
        category: 'chest',
        targetMuscle: 'Clavicular Head (Upper Chest)',
        secondaryMuscles: ['Anterior Deltoid', 'Triceps'],
        equipment: 'dumbbell',
        difficulty: 'beginner',
        defaultSets: 3,
        defaultReps: '10-12',
        restSeconds: 75,
        instructions: [
          'Set an adjustable bench to a 30-degree incline.',
          'Kick dumbbells up onto knees and lean back into position.',
          'Press dumbbells upward with palms facing slightly inward.',
          'Lower smoothly until your elbows reach just below 90 degrees.'
        ],
        formTips: ['Do not set incline too steep (above 45 degrees shifts work to shoulders).', 'Squeeze upper chest at top peak.'],
        commonMistakes: ['Allowing dumbbells to drift too far out', 'Collapsing shoulder blades'],
        demoAnimation: 'https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?auto=format&fit=crop&q=80&w=600'
      },
      {
        name: 'Barbell Back Squat',
        category: 'legs',
        targetMuscle: 'Quadriceps & Gluteus Maximus',
        secondaryMuscles: ['Hamstrings', 'Core Stabilizers', 'Adductors'],
        equipment: 'barbell',
        difficulty: 'intermediate',
        defaultSets: 4,
        defaultReps: '6-8',
        restSeconds: 120,
        instructions: [
          'Rest the barbell across your upper traps and unrack with a solid stance.',
          'Stand with feet shoulder-width apart, toes angled slightly outward (15-30 degrees).',
          'Inhale deep into your diaphragm and initiate the movement by breaking at hips and knees simultaneously.',
          'Descend until thighs are parallel or below parallel to the floor.',
          'Drive forcefully through the midfoot to return to the starting standing position.'
        ],
        formTips: ['Keep chest proud and knees tracking in line with toes.', 'Brace your abdominal wall throughout the rep.'],
        commonMistakes: ['Knees caving inward (valgus collapse)', 'Rounding the lower spine', 'Heels lifting off ground'],
        demoAnimation: 'https://images.unsplash.com/photo-1574680096145-d05b474e2155?auto=format&fit=crop&q=80&w=600'
      },
      {
        name: 'Romanian Deadlift (RDL)',
        category: 'legs',
        targetMuscle: 'Hamstrings & Glutes',
        secondaryMuscles: ['Erector Spinae', 'Forearm Grip'],
        equipment: 'barbell',
        difficulty: 'intermediate',
        defaultSets: 3,
        defaultReps: '8-10',
        restSeconds: 90,
        instructions: [
          'Hold barbell with an overhand grip at hip height.',
          'Keep a soft bend in the knees while pushing your hips straight back toward the rear wall.',
          'Lower the bar along the shins until a deep stretch is felt in the hamstrings.',
          'Contract your glutes and push hips forward to lock out at the top.'
        ],
        formTips: ['Think of closing a car door with your butt.', 'Keep the barbell in direct contact with your legs.'],
        commonMistakes: ['Squatting the weight instead of hinging', 'Excessive neck hyperextension'],
        demoAnimation: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&q=80&w=600'
      },
      {
        name: 'Wide-Grip Lat Pulldown',
        category: 'back',
        targetMuscle: 'Latissimus Dorsi',
        secondaryMuscles: ['Biceps Brachii', 'Rhomboids', 'Teres Major'],
        equipment: 'cable',
        difficulty: 'beginner',
        defaultSets: 4,
        defaultReps: '10-12',
        restSeconds: 75,
        instructions: [
          'Grasp the wide pulldown bar with an overhand grip and anchor thighs under pads.',
          'Lean back very slightly (10-15 degrees) and draw your shoulder blades down and back.',
          'Pull the bar down toward upper chest by driving elbows toward your back pockets.',
          'Control the ascent to allow a full lat stretch at the top without shrugging.'
        ],
        formTips: ['Drive through elbows rather than pulling with wrists/biceps.', 'Keep chest open and elevated.'],
        commonMistakes: ['Pulling behind the neck', 'Excessive momentum swinging back and forth'],
        demoAnimation: 'https://images.unsplash.com/photo-1605296867304-46d5465a13f1?auto=format&fit=crop&q=80&w=600'
      },
      {
        name: 'Barbell Bent-Over Row',
        category: 'back',
        targetMuscle: 'Mid-Back & Rhomboids',
        secondaryMuscles: ['Lats', 'Rear Delts', 'Biceps'],
        equipment: 'barbell',
        difficulty: 'intermediate',
        defaultSets: 4,
        defaultReps: '8-10',
        restSeconds: 90,
        instructions: [
          'Hinge at hips at a 45-degree angle with back straight and core tight.',
          'Hold the barbell with a shoulder-width overhand grip.',
          'Pull the barbell smoothly into the lower ribcage / belly button.',
          'Squeeze shoulder blades together at peak contraction and lower with control.'
        ],
        formTips: ['Keep spine neutral; avoid rounding lumbar.', 'Do not bounce torso upright to jerk weight.'],
        commonMistakes: ['Standing too upright', 'Jerking with lower back'],
        demoAnimation: 'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?auto=format&fit=crop&q=80&w=600'
      },
      {
        name: 'Overhead Dumbbell Shoulder Press',
        category: 'shoulders',
        targetMuscle: 'Anterior & Medial Deltoid',
        secondaryMuscles: ['Triceps', 'Upper Trapezius', 'Core'],
        equipment: 'dumbbell',
        difficulty: 'beginner',
        defaultSets: 3,
        defaultReps: '10-12',
        restSeconds: 60,
        instructions: [
          'Sit on a bench with upright support, holding dumbbells at shoulder height.',
          'Angle elbows slightly forward into the scapular plane (~30 degrees).',
          'Press both dumbbells overhead in an arc until arms are extended overhead.',
          'Lower smoothly to ear level before repeating.'
        ],
        formTips: ['Do not arch lower back away from bench.', 'Keep wrists stacked directly over elbows.'],
        commonMistakes: ['Flaring elbows straight out to sides', 'Locking out aggressively with hyperextended back'],
        demoAnimation: 'https://images.unsplash.com/photo-1541534741688-6078c6bfb5c5?auto=format&fit=crop&q=80&w=600'
      },
      {
        name: 'Cable Lateral Raise',
        category: 'shoulders',
        targetMuscle: 'Lateral Deltoid (Shoulder Cap)',
        secondaryMuscles: ['Supraspinatus', 'Traps'],
        equipment: 'cable',
        difficulty: 'beginner',
        defaultSets: 4,
        defaultReps: '12-15',
        restSeconds: 45,
        instructions: [
          'Set cable pulley to hip or ankle height with single handle.',
          'Stand tall and raise handle out to the side until arm is parallel to floor.',
          'Keep a slight bend in elbow and lead with the elbow.',
          'Pause for a fraction of a second at peak before lowering under tension.'
        ],
        formTips: ['Pouring a pitcher of water angle at the top.', 'Constant cable tension builds 3D shoulders.'],
        commonMistakes: ['Shrugging traps to heave weight', 'Swinging torso'],
        demoAnimation: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&q=80&w=600'
      },
      {
        name: 'Incline Dumbbell Bicep Curl',
        category: 'arms',
        targetMuscle: 'Biceps Brachii (Long Head)',
        secondaryMuscles: ['Brachialis', 'Forearms'],
        equipment: 'dumbbell',
        difficulty: 'beginner',
        defaultSets: 3,
        defaultReps: '10-12',
        restSeconds: 60,
        instructions: [
          'Sit back on a 45-60 degree incline bench with dumbbells hanging at sides.',
          'Supinate wrists as you curl the dumbbells toward shoulders.',
          'Keep upper arms stationary and vertical throughout movement.',
          'Lower dumbbells slowly to feel maximum stretch in the bicep long head.'
        ],
        formTips: ['Keep elbows pointed straight down.', 'Emphasize the stretch at the bottom.'],
        commonMistakes: ['Swinging elbows forward', 'Using momentum'],
        demoAnimation: 'https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?auto=format&fit=crop&q=80&w=600'
      },
      {
        name: 'Triceps Rope Pushdown',
        category: 'arms',
        targetMuscle: 'Triceps (Lateral & Medial Heads)',
        secondaryMuscles: ['Anconeus'],
        equipment: 'cable',
        difficulty: 'beginner',
        defaultSets: 4,
        defaultReps: '12-15',
        restSeconds: 45,
        instructions: [
          'Attach rope to high pulley, grasp ends with neutral grip.',
          'Tuck elbows tight against your ribs and lean slightly forward.',
          'Push rope downward until elbows are fully locked, spreading rope ends apart at bottom.',
          'Slowly allow hands to rise back to elbow level while keeping elbows pinned.'
        ],
        formTips: ['Squeeze triceps hard at bottom spread.', 'Do not let upper arms drift forward.'],
        commonMistakes: ['Flaring elbows out', 'Using bodyweight to lean down on the cable'],
        demoAnimation: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&q=80&w=600'
      },
      {
        name: 'Hanging Leg Raise',
        category: 'core',
        targetMuscle: 'Rectus Abdominis & Hip Flexors',
        secondaryMuscles: ['Obliques', 'Forearm Grip'],
        equipment: 'bodyweight',
        difficulty: 'intermediate',
        defaultSets: 3,
        defaultReps: '12-15',
        restSeconds: 60,
        instructions: [
          'Hang from a pull-up bar with overhand grip and arms fully extended.',
          'Engage core and tilt pelvis upward as you raise legs to parallel or chest height.',
          'Avoid swinging or using momentum; curl pelvis up toward ribs.',
          'Lower legs smoothly back to starting position.'
        ],
        formTips: ['Focus on curling pelvis up rather than just lifting legs.', 'Bend knees if needed for regression.'],
        commonMistakes: ['Swinging like a pendulum', 'Arching lower back on descent'],
        demoAnimation: 'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?auto=format&fit=crop&q=80&w=600'
      }
    ];

    await Exercise.insertMany(exercises);
    console.log(`Seeded ${exercises.length} exercises.`);

    // Create Today's Date String
    const today = new Date().toISOString().split('T')[0];

    // Create Health Logs
    console.log('Creating health logs...');
    const healthLogToday = new HealthLog({
      userId: user._id,
      date: today,
      steps: 8640,
      caloriesBurned: 580,
      waterIntake: 2400,
      heartRate: 72,
      sleepHours: 7.8,
      spo2: 99,
      stressLevel: 24,
      recoveryScore: 94,
      sleepStages: { deep: 2.3, rem: 1.9, light: 3.2, awake: 0.4 },
      hourlySteps: [
        { hour: 6, steps: 400 }, { hour: 8, steps: 1400 }, { hour: 10, steps: 2300 },
        { hour: 12, steps: 3600 }, { hour: 14, steps: 5100 }, { hour: 16, steps: 6600 },
        { hour: 18, steps: 8100 }, { hour: 20, steps: 8640 }
      ]
    });
    await healthLogToday.save();

    // Create Diet Logs
    console.log('Creating diet logs...');
    const dietLogToday = new DietLog({
      userId: user._id,
      date: today,
      meals: [
        { name: 'Oatmeal with Blueberries & Whey', calories: 460, protein: 36, carbs: 60, fats: 8, time: '08:15' },
        { name: 'Grilled Chicken Breast & Quinoa Bowl', calories: 680, protein: 54, carbs: 75, fats: 12, time: '13:00' },
        { name: 'Greek Yogurt & Almond Butter', calories: 310, protein: 24, carbs: 22, fats: 14, time: '16:45' },
        { name: 'Baked Salmon, Sweet Potato & Asparagus', calories: 640, protein: 46, carbs: 55, fats: 20, time: '20:00' }
      ]
    });
    await dietLogToday.save();

    // Seed Workouts
    console.log('Creating sample workouts...');
    const workout1 = new Workout({
      userId: user._id,
      name: 'Push Hypertrophy Day',
      date: new Date(),
      duration: 52,
      caloriesBurned: 420,
      exercises: [
        {
          name: 'Barbell Bench Press',
          sets: [
            { reps: 10, weight: 80, completed: true },
            { reps: 8, weight: 85, completed: true },
            { reps: 8, weight: 90, completed: true },
            { reps: 6, weight: 90, completed: true }
          ]
        },
        {
          name: 'Incline Dumbbell Press',
          sets: [
            { reps: 12, weight: 28, completed: true },
            { reps: 10, weight: 32, completed: true },
            { reps: 10, weight: 32, completed: true }
          ]
        },
        {
          name: 'Cable Lateral Raise',
          sets: [
            { reps: 15, weight: 12, completed: true },
            { reps: 15, weight: 12, completed: true },
            { reps: 15, weight: 14, completed: true }
          ]
        },
        {
          name: 'Triceps Rope Pushdown',
          sets: [
            { reps: 12, weight: 25, completed: true },
            { reps: 12, weight: 28, completed: true },
            { reps: 10, weight: 30, completed: true }
          ]
        }
      ],
      notes: 'Felt strong on bench press! Increased weight to 90kg smoothly.'
    });
    await workout1.save();

    // Seed Analytics
    console.log('Creating analytics data...');
    const analytics = new Analytics({
      userId: user._id,
      weightLogs: [
        { date: '2026-08-01', weight: 80.5, bodyFat: 15.6 },
        { date: '2026-08-06', weight: 80.0, bodyFat: 15.3 },
        { date: '2026-08-11', weight: 79.4, bodyFat: 15.0 },
        { date: '2026-08-16', weight: 78.8, bodyFat: 14.8 },
        { date: '2026-08-21', weight: 78.2, bodyFat: 14.6 },
        { date: today, weight: 78.0, bodyFat: 14.5 }
      ],
      oneRepMaxes: [
        { exercise: 'Bench Press', weight: 110, estimatedDate: new Date() },
        { exercise: 'Squat', weight: 150, estimatedDate: new Date() },
        { exercise: 'Deadlift', weight: 185, estimatedDate: new Date() },
        { exercise: 'Overhead Press', weight: 70, estimatedDate: new Date() },
        { exercise: 'Barbell Row', weight: 95, estimatedDate: new Date() }
      ],
      weeklyVolume: [
        { muscleGroup: 'Chest', setsCount: 16, totalTonnage: 12800 },
        { muscleGroup: 'Back', setsCount: 18, totalTonnage: 15200 },
        { muscleGroup: 'Legs', setsCount: 20, totalTonnage: 22400 },
        { muscleGroup: 'Shoulders', setsCount: 14, totalTonnage: 9200 },
        { muscleGroup: 'Arms', setsCount: 12, totalTonnage: 6800 },
        { muscleGroup: 'Core', setsCount: 10, totalTonnage: 3400 }
      ],
      analysisSessions: [
        { exercise: 'Barbell Squat', repsCompleted: 10, averageFormScore: 97, durationSeconds: 58, feedbackNotes: ['Depth below parallel', 'Spine neutral'] },
        { exercise: 'Barbell Bench Press', repsCompleted: 8, averageFormScore: 95, durationSeconds: 45, feedbackNotes: ['Good bar path', 'Controlled descent'] }
      ]
    });
    await analytics.save();

    console.log('Seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error);
    process.exit(1);
  }
};

seed();
