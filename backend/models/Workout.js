import mongoose from 'mongoose';

const setSchema = new mongoose.Schema({
  reps: {
    type: Number,
    required: true
  },
  weight: {
    type: Number, // in kg
    required: true
  },
  completed: {
    type: Boolean,
    default: false
  }
});

const exerciseSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  sets: [setSchema]
});

const workoutSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  name: {
    type: String,
    required: true
  },
  date: {
    type: Date,
    default: Date.now
  },
  duration: {
    type: Number, // in minutes
    default: 45
  },
  caloriesBurned: {
    type: Number,
    default: 0
  },
  exercises: [exerciseSchema],
  notes: {
    type: String
  },
  feedback: {
    rating: { type: Number, min: 1, max: 5, default: null },
    difficulty: { type: String, enum: ['too_easy', 'just_right', 'challenging', 'too_hard'], default: null },
    energyLevel: { type: Number, min: 1, max: 5, default: null },
    comment: { type: String, default: '' },
    submittedAt: { type: Date, default: null }
  }
});

const Workout = mongoose.model('Workout', workoutSchema);
export default Workout;
