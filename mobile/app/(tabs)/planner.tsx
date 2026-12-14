import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Modal,
  TextInput,
  Alert
} from 'react-native';
import { Zap, Save, Star, ThumbsUp, X } from 'lucide-react-native';
import axios from 'axios';
import { useApp } from '../../components/AppContext';

export default function PlannerScreen() {
  const { logWorkout } = useApp();

  const [goal, setGoal] = useState('hypertrophy');
  const [level, setLevel] = useState('Beginner');
  const [days, setDays] = useState('3');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [plan, setPlan] = useState<any>(null);
  const [savedWorkoutId, setSavedWorkoutId] = useState<string | null>(null);

  // Feedback modal state
  const [showFeedback, setShowFeedback] = useState(false);
  const [fbRating, setFbRating] = useState(0);
  const [fbDifficulty, setFbDifficulty] = useState('just_right');
  const [fbEnergy, setFbEnergy] = useState(3);
  const [fbComment, setFbComment] = useState('');
  const [fbSubmitting, setFbSubmitting] = useState(false);
  const [fbDone, setFbDone] = useState(false);

  const handleGenerate = async () => {
    setLoading(true);
    setPlan(null);
    setSavedWorkoutId(null);
    try {
      const res = await axios.post('/api/planner/generate', {
        goal,
        experienceLevel: level.toLowerCase(),
        daysPerWeek: days
      });
      if (res.data.success) {
        setPlan(res.data.data);
      }
    } catch (e) {
      console.log('Error generating routine on mobile:', e);
      Alert.alert('Error', 'Could not generate workout plan. Try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveAllDays = async () => {
    if (!plan) return;
    setSaving(true);
    try {
      let lastId: string | null = null;
      for (const routine of plan.routines) {
        const formattedExercises = routine.exercises.map((ex: any) => ({
          name: ex.name,
          sets: Array.from({ length: ex.sets || 3 }).map(() => ({
            reps: typeof ex.reps === 'number' ? ex.reps : parseInt(ex.reps) || 10,
            weight: 0,
            completed: false
          }))
        }));
        const result = await logWorkout({
          name: routine.dayName,
          duration: parseInt(routine.estimatedDuration) || 45,
          caloriesBurned: 420,
          exercises: formattedExercises,
          notes: `AI Plan: ${plan.title}`
        });
        if (result?._id) lastId = result._id;
      }
      setSavedWorkoutId(lastId);
      // Show feedback modal
      setTimeout(() => {
        setFbRating(0);
        setFbDifficulty('just_right');
        setFbEnergy(3);
        setFbComment('');
        setFbDone(false);
        setShowFeedback(true);
      }, 400);
    } catch (e) {
      console.error('Error saving plan:', e);
      Alert.alert('Error', 'Could not save workout plan.');
    } finally {
      setSaving(false);
    }
  };

  const handleSubmitFeedback = async () => {
    if (fbRating === 0) return;
    setFbSubmitting(true);
    try {
      if (savedWorkoutId) {
        await axios.post(`/api/workouts/${savedWorkoutId}/feedback`, {
          rating: fbRating,
          difficulty: fbDifficulty,
          energyLevel: fbEnergy,
          comment: fbComment
        });
      }
      setFbDone(true);
    } catch (err) {
      console.error('Feedback error:', err);
      setFbDone(true);
    } finally {
      setFbSubmitting(false);
    }
  };

  const difficultyOptions = [
    { value: 'too_easy', label: '😴 Too Easy' },
    { value: 'just_right', label: '✅ Just Right' },
    { value: 'challenging', label: '💪 Challenging' },
    { value: 'too_hard', label: '🔥 Too Hard' }
  ];

  const energyLabels = ['', '🪫 Drained', '😓 Low', '😊 Moderate', '⚡ High', '🚀 Peak'];

  return (
    <>
      <ScrollView style={styles.container} contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
        {/* Title */}
        <View style={{ marginBottom: 16 }}>
          <Text style={styles.title}>AI Workout Planner</Text>
          <Text style={styles.subtitle}>Generate custom regimens based on your biometrics.</Text>
        </View>

        {/* Parameter Box */}
        <View style={styles.card}>
          <Text style={styles.sectionLabel}>Training Goal</Text>
          <View style={styles.buttonRow}>
            {['hypertrophy', 'fat_loss', 'strength'].map((g) => (
              <TouchableOpacity key={g} onPress={() => setGoal(g)}
                style={[styles.pillBtn, goal === g && styles.pillBtnActive]}>
                <Text style={[styles.pillText, goal === g && styles.pillTextActive]}>
                  {g === 'hypertrophy' ? 'Muscle Gain' : g === 'fat_loss' ? 'Fat Loss' : 'Strength'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={[styles.sectionLabel, { marginTop: 14 }]}>Experience Level</Text>
          <View style={styles.buttonRow}>
            {['Beginner', 'Advanced'].map((lvl) => (
              <TouchableOpacity key={lvl} onPress={() => setLevel(lvl)}
                style={[styles.pillBtn, level === lvl && styles.pillBtnActive]}>
                <Text style={[styles.pillText, level === lvl && styles.pillTextActive]}>{lvl}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={[styles.sectionLabel, { marginTop: 14 }]}>Days Per Week</Text>
          <View style={styles.buttonRow}>
            {['3', '4', '5'].map((d) => (
              <TouchableOpacity key={d} onPress={() => setDays(d)}
                style={[styles.pillBtn, days === d && styles.pillBtnActive]}>
                <Text style={[styles.pillText, days === d && styles.pillTextActive]}>{d} Days</Text>
              </TouchableOpacity>
            ))}
          </View>

          <TouchableOpacity onPress={handleGenerate} disabled={loading} style={styles.generateBtn}>
            {loading
              ? <ActivityIndicator color="#030712" />
              : <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <Zap size={18} color="#030712" fill="#030712" />
                  <Text style={styles.generateBtnText}>Generate AI Routine</Text>
                </View>
            }
          </TouchableOpacity>
        </View>

        {/* Routine Display */}
        {plan && (
          <View style={{ marginTop: 20, gap: 12 }}>
            <Text style={[styles.title, { fontSize: 18 }]}>{plan.title}</Text>

            {plan.routines?.map((routine: any, idx: number) => (
              <View key={idx} style={styles.card}>
                <Text style={styles.routineName}>{routine.dayName}</Text>
                <Text style={styles.routineMeta}>
                  {routine.estimatedDuration} • {routine.intensity}
                </Text>
                {routine.exercises?.map((ex: any, i: number) => (
                  <View key={i} style={styles.exerciseItem}>
                    <Text style={styles.exerciseName}>{ex.name}</Text>
                    <Text style={styles.exerciseSets}>{ex.sets} × {ex.reps}</Text>
                  </View>
                ))}
              </View>
            ))}

            {/* Save & Feedback CTA */}
            <TouchableOpacity
              onPress={handleSaveAllDays}
              disabled={saving}
              style={[styles.saveBtn, saving && { opacity: 0.6 }]}
            >
              {saving
                ? <ActivityIndicator color="#030712" />
                : <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <Save size={18} color="#030712" />
                    <Text style={styles.saveBtnText}>Save Plan & Give Feedback</Text>
                  </View>
              }
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>

      {/* Feedback Modal */}
      <Modal visible={showFeedback} transparent animationType="slide" onRequestClose={() => setShowFeedback(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            {fbDone ? (
              /* Thank-you screen */
              <View style={{ alignItems: 'center', gap: 16, paddingVertical: 12 }}>
                <View style={styles.thankYouIcon}>
                  <ThumbsUp size={32} color="#00e5ff" />
                </View>
                <Text style={styles.modalTitle}>Thanks for the feedback!</Text>
                <Text style={styles.modalSubtitle}>
                  Your input helps us improve future AI-generated plans.
                </Text>
                <TouchableOpacity onPress={() => setShowFeedback(false)} style={styles.submitBtn}>
                  <Text style={styles.submitBtnText}>Close</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <>
                {/* Header */}
                <View style={styles.modalHeader}>
                  <View>
                    <Text style={styles.modalTitle}>How was your workout?</Text>
                    <Text style={styles.modalSubtitle}>Rate your session to personalise future plans.</Text>
                  </View>
                  <TouchableOpacity onPress={() => setShowFeedback(false)} style={{ padding: 4 }}>
                    <X size={20} color="#64748b" />
                  </TouchableOpacity>
                </View>

                {/* Stars */}
                <View style={{ gap: 8 }}>
                  <Text style={styles.fieldLabel}>OVERALL RATING</Text>
                  <View style={{ flexDirection: 'row', gap: 10 }}>
                    {[1, 2, 3, 4, 5].map(star => (
                      <TouchableOpacity key={star} onPress={() => setFbRating(star)}>
                        <Star
                          size={36}
                          fill={fbRating >= star ? '#facc15' : 'transparent'}
                          color={fbRating >= star ? '#facc15' : '#334155'}
                          strokeWidth={1.5}
                        />
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>

                {/* Difficulty */}
                <View style={{ gap: 8 }}>
                  <Text style={styles.fieldLabel}>DIFFICULTY</Text>
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                    {difficultyOptions.map(opt => (
                      <TouchableOpacity key={opt.value} onPress={() => setFbDifficulty(opt.value)}
                        style={[styles.diffBtn, fbDifficulty === opt.value && styles.diffBtnActive]}>
                        <Text style={[styles.diffText, fbDifficulty === opt.value && styles.diffTextActive]}>
                          {opt.label}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>

                {/* Energy Level */}
                <View style={{ gap: 8 }}>
                  <Text style={styles.fieldLabel}>ENERGY LEVEL: {energyLabels[fbEnergy]}</Text>
                  <View style={{ flexDirection: 'row', gap: 6 }}>
                    {[1, 2, 3, 4, 5].map(n => (
                      <TouchableOpacity key={n} onPress={() => setFbEnergy(n)}
                        style={[styles.energyDot, fbEnergy >= n && styles.energyDotActive]}>
                        <Text style={{ color: fbEnergy >= n ? '#030712' : '#475569', fontSize: 12, fontWeight: '700' }}>
                          {n}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>

                {/* Comment */}
                <View style={{ gap: 8 }}>
                  <Text style={styles.fieldLabel}>COMMENTS (OPTIONAL)</Text>
                  <TextInput
                    multiline
                    numberOfLines={3}
                    placeholder="What went well? What could improve?"
                    placeholderTextColor="#475569"
                    value={fbComment}
                    onChangeText={setFbComment}
                    style={styles.commentInput}
                  />
                </View>

                {/* Submit */}
                <TouchableOpacity
                  onPress={handleSubmitFeedback}
                  disabled={fbRating === 0 || fbSubmitting}
                  style={[styles.submitBtn, (fbRating === 0 || fbSubmitting) && { opacity: 0.4 }]}
                >
                  {fbSubmitting
                    ? <ActivityIndicator color="#030712" />
                    : <Text style={styles.submitBtnText}>Submit Feedback</Text>
                  }
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#070b16' },
  title: { fontSize: 22, fontWeight: '800', color: '#f8fafc' },
  subtitle: { fontSize: 13, color: '#94a3b8', marginTop: 2 },
  card: {
    backgroundColor: 'rgba(14, 21, 38, 0.85)', borderRadius: 16,
    padding: 16, borderWidth: 1, borderColor: 'rgba(0, 229, 255, 0.15)'
  },
  sectionLabel: {
    fontSize: 11, fontWeight: '700', color: '#64748b',
    textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 6
  },
  buttonRow: { flexDirection: 'row', gap: 8 },
  pillBtn: {
    flex: 1, paddingVertical: 10, backgroundColor: 'rgba(255,255,255,0.04)',
    borderRadius: 10, alignItems: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)'
  },
  pillBtnActive: { backgroundColor: 'rgba(0,229,255,0.15)', borderColor: '#00e5ff' },
  pillText: { color: '#94a3b8', fontSize: 12, fontWeight: '600' },
  pillTextActive: { color: '#00e5ff', fontWeight: '700' },
  generateBtn: {
    backgroundColor: '#00e5ff', borderRadius: 12,
    paddingVertical: 14, alignItems: 'center', justifyContent: 'center', marginTop: 16
  },
  generateBtnText: { color: '#030712', fontWeight: '800', fontSize: 14 },
  routineName: { fontSize: 15, fontWeight: '700', color: '#f8fafc', marginBottom: 4 },
  routineMeta: { fontSize: 12, color: '#00e5ff', marginBottom: 10 },
  exerciseItem: {
    flexDirection: 'row', justifyContent: 'space-between',
    paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.04)'
  },
  exerciseName: { color: '#f8fafc', fontWeight: '600', fontSize: 13, flex: 1 },
  exerciseSets: { color: '#00e5ff', fontWeight: '700', fontSize: 12 },
  saveBtn: {
    backgroundColor: '#00e5ff', borderRadius: 14,
    paddingVertical: 16, alignItems: 'center', justifyContent: 'center', marginTop: 4
  },
  saveBtnText: { color: '#030712', fontWeight: '800', fontSize: 15 },

  // Modal
  modalOverlay: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.75)',
    justifyContent: 'flex-end'
  },
  modalCard: {
    backgroundColor: '#0d1526', borderTopLeftRadius: 24, borderTopRightRadius: 24,
    padding: 24, gap: 20,
    borderTopWidth: 1, borderColor: 'rgba(0,229,255,0.2)'
  },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  modalTitle: { fontSize: 20, fontWeight: '800', color: '#f8fafc' },
  modalSubtitle: { fontSize: 13, color: '#64748b', marginTop: 4 },
  fieldLabel: {
    fontSize: 11, fontWeight: '700', color: '#64748b',
    textTransform: 'uppercase', letterSpacing: 0.8
  },
  diffBtn: {
    paddingVertical: 10, paddingHorizontal: 14, borderRadius: 12,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)',
    backgroundColor: 'rgba(255,255,255,0.03)'
  },
  diffBtnActive: { backgroundColor: 'rgba(0,229,255,0.15)', borderColor: '#00e5ff' },
  diffText: { color: '#94a3b8', fontSize: 13, fontWeight: '600' },
  diffTextActive: { color: '#00e5ff', fontWeight: '700' },
  energyDot: {
    flex: 1, aspectRatio: 1, borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center', justifyContent: 'center'
  },
  energyDotActive: { backgroundColor: '#00e5ff', borderColor: '#00e5ff' },
  commentInput: {
    backgroundColor: 'rgba(255,255,255,0.03)', borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)', borderRadius: 12,
    color: '#f8fafc', padding: 12, fontSize: 14,
    textAlignVertical: 'top', minHeight: 72
  },
  submitBtn: {
    backgroundColor: '#00e5ff', borderRadius: 12,
    paddingVertical: 14, alignItems: 'center'
  },
  submitBtnText: { color: '#030712', fontWeight: '800', fontSize: 14 },
  thankYouIcon: {
    width: 72, height: 72, borderRadius: 36,
    backgroundColor: 'rgba(0,229,255,0.1)',
    borderWidth: 2, borderColor: '#00e5ff',
    alignItems: 'center', justifyContent: 'center'
  }
});
