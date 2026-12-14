import mongoose from 'mongoose';

const analyticsSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  weightLogs: [{
    date: {
      type: String,
      required: true
    },
    weight: {
      type: Number,
      required: true
    },
    bodyFat: Number
  }],
  oneRepMaxes: [{
    exercise: {
      type: String,
      required: true
    },
    weight: {
      type: Number,
      required: true
    },
    estimatedDate: {
      type: Date,
      default: Date.now
    }
  }],
  weeklyVolume: [{
    muscleGroup: String,
    setsCount: Number,
    totalTonnage: Number,
    weekStartDate: String
  }],
  analysisSessions: [{
    exercise: String,
    date: {
      type: Date,
      default: Date.now
    },
    repsCompleted: Number,
    averageFormScore: Number,
    durationSeconds: Number,
    feedbackNotes: [String]
  }]
}, { timestamps: true });

export default mongoose.model('Analytics', analyticsSchema);
