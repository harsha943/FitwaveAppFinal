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
  }
});

const Workout = mongoose.model('Workout', workoutSchema);
export default Workout;
