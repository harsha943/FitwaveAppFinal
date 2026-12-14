import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator
} from 'react-native';
import { Sparkles, Dumbbell, Calendar, Clock, Flame, Zap, Check } from 'lucide-react-native';
import axios from 'axios';

export default function PlannerScreen() {
  const [goal, setGoal] = useState('hypertrophy');
  const [level, setLevel] = useState('Beginner');
  const [days, setDays] = useState('3');
  const [loading, setLoading] = useState(false);
  const [plan, setPlan] = useState<any>(null);

  const handleGenerate = async () => {
    setLoading(true);
    try {
      const res = await axios.post('http://172.18.106.169:5000/api/planner/generate', {
        goal,
        experienceLevel: level.toLowerCase(),
        daysPerWeek: days
      });
      if (res.data.success) {
        setPlan(res.data.data);
      }
    } catch (e) {
      console.log('Error generating routine on mobile:', e);
    } finally {
      setLoading(false);
    }
  };

  return (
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
            <TouchableOpacity
              key={g}
              onPress={() => setGoal(g)}
              style={[styles.pillBtn, goal === g && styles.pillBtnActive]}
            >
              <Text style={[styles.pillText, goal === g && styles.pillTextActive]}>
                {g === 'hypertrophy' ? 'Muscle Gain' : g === 'fat_loss' ? 'Fat Loss' : 'Strength'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={[styles.sectionLabel, { marginTop: 14 }]}>Experience Level</Text>
        <View style={styles.buttonRow}>
          {['Beginner', 'Advanced'].map((lvl) => (
            <TouchableOpacity
              key={lvl}
              onPress={() => setLevel(lvl)}
              style={[styles.pillBtn, level === lvl && styles.pillBtnActive]}
            >
              <Text style={[styles.pillText, level === lvl && styles.pillTextActive]}>{lvl}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={[styles.sectionLabel, { marginTop: 14 }]}>Days Per Week</Text>
        <View style={styles.buttonRow}>
          {['3', '4', '5'].map((d) => (
            <TouchableOpacity
              key={d}
              onPress={() => setDays(d)}
              style={[styles.pillBtn, days === d && styles.pillBtnActive]}
            >
              <Text style={[styles.pillText, days === d && styles.pillTextActive]}>{d} Days</Text>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity
          onPress={handleGenerate}
          disabled={loading}
          style={styles.generateBtn}
        >
          {loading ? (
            <ActivityIndicator color="#030712" />
          ) : (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Zap size={18} color="#030712" fill="#030712" />
              <Text style={styles.generateBtnText}>Generate AI Routine</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      {/* Routine Display */}
      {plan && (
        <View style={{ marginTop: 20 }}>
          <Text style={[styles.title, { fontSize: 18, marginBottom: 12 }]}>{plan.title}</Text>
          {plan.routines?.map((routine: any, idx: number) => (
            <View key={idx} style={[styles.card, { marginBottom: 12 }]}>
              <Text style={{ fontSize: 15, fontWeight: '700', color: '#f8fafc', marginBottom: 4 }}>
                {routine.dayName}
              </Text>
              <Text style={{ fontSize: 12, color: '#00e5ff', marginBottom: 10 }}>
                {routine.estimatedDuration} • {routine.intensity}
              </Text>

              {routine.exercises?.map((ex: any, i: number) => (
                <View key={i} style={styles.exerciseItem}>
                  <Text style={{ color: '#f8fafc', fontWeight: '600', fontSize: 13 }}>{ex.name}</Text>
                  <Text style={{ color: '#00e5ff', fontWeight: '700', fontSize: 12 }}>
                    {ex.sets} sets × {ex.reps}
                  </Text>
                </View>
              ))}
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#070b16',
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: '#f8fafc',
  },
  subtitle: {
    fontSize: 13,
    color: '#94a3b8',
    marginTop: 2,
  },
  card: {
    backgroundColor: 'rgba(14, 21, 38, 0.85)',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(0, 229, 255, 0.15)',
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#64748b',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 8,
  },
  pillBtn: {
    flex: 1,
    paddingVertical: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    borderRadius: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  pillBtnActive: {
    backgroundColor: 'rgba(0, 229, 255, 0.15)',
    borderColor: '#00e5ff',
  },
  pillText: {
    color: '#94a3b8',
    fontSize: 12,
    fontWeight: '600',
  },
  pillTextActive: {
    color: '#00e5ff',
    fontWeight: '700',
  },
  generateBtn: {
    backgroundColor: '#00e5ff',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 16,
  },
  generateBtnText: {
    color: '#030712',
    fontWeight: '800',
    fontSize: 14,
  },
  exerciseItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.04)',
  },
});
