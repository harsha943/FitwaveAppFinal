import mongoose from 'mongoose';

const mealSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  calories: {
    type: Number,
    required: true
  },
  protein: {
    type: Number, // in g
    default: 0
  },
  carbs: {
    type: Number, // in g
    default: 0
  },
  fats: {
    type: Number, // in g
    default: 0
  },
  time: {
    type: String, // HH:MM
    default: () => {
      const now = new Date();
      return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    }
  }
});

const dietLogSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  date: {
    type: String, // format YYYY-MM-DD
    required: true
  },
  meals: [mealSchema],
  timestamp: {
    type: Date,
    default: Date.now
  }
});

dietLogSchema.index({ userId: 1, date: 1 }, { unique: true });

const DietLog = mongoose.model('DietLog', dietLogSchema);
export default DietLog;
