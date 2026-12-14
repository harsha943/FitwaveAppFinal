import mongoose from 'mongoose';

const exerciseSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  category: {
    type: String,
    enum: ['chest', 'back', 'legs', 'shoulders', 'arms', 'core', 'cardio', 'full_body'],
    required: true
  },
  targetMuscle: {
    type: String,
    required: true
  },
  secondaryMuscles: [String],
  equipment: {
    type: String,
    enum: ['barbell', 'dumbbell', 'cable', 'machine', 'bodyweight', 'kettlebell', 'bands'],
    default: 'bodyweight'
  },
  difficulty: {
    type: String,
    enum: ['beginner', 'intermediate', 'advanced'],
    default: 'beginner'
  },
  instructions: [String],
  formTips: [String],
  commonMistakes: [String],
  demoAnimation: String,
  defaultSets: {
    type: Number,
    default: 3
  },
  defaultReps: {
    type: String,
    default: '8-12'
  },
  restSeconds: {
    type: Number,
    default: 60
  }
}, { timestamps: true });

export default mongoose.model('Exercise', exerciseSchema);
