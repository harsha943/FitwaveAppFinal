import React, { useState } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, TextInput, SafeAreaView } from 'react-native';
import { useApp, Workout, Exercise } from '../../components/AppContext';
import { Dumbbell, Plus, Check } from 'lucide-react-native';

export default function WorkoutsScreen() {
  const { workouts, logWorkout, updateWorkout } = useApp();
  const [showAddForm, setShowAddForm] = useState<boolean>(false);
  const [routineName, setRoutineName] = useState<string>('');
  const [duration, setDuration] = useState<string>('45');

  const addPresetWorkout = (name: string, exercises: Exercise[]) => {
    logWorkout({
      name,
      duration: 45,
      caloriesBurned: 350,
      exercises,
      notes: 'Logged via mobile preset templates'
    });
    setShowAddForm(false);
  };

  const handleCreateCustom = () => {
    if (!routineName) return;
    logWorkout({
      name: routineName,
      duration: Number(duration) || 45,
      caloriesBurned: Math.round((Number(duration) || 45) * 7.5),
      exercises: [
        {
          name: 'Barbell Bench Press',
          sets: [
            { reps: 10, weight: 60, completed: false },
            { reps: 8, weight: 70, completed: false }
          ]
        },
        {
          name: 'Bicep Dumbbell Curls',
          sets: [
            { reps: 12, weight: 12, completed: false },
            { reps: 10, weight: 14, completed: false }
          ]
        }
      ],
      notes: 'Quick logged routine'
    });
    setRoutineName('');
    setShowAddForm(false);
  };

  const toggleSetCompleted = (workout: Workout, exerciseIdx: number, setIdx: number) => {
    if (!workout._id) return;
    const updatedExercises = JSON.parse(JSON.stringify(workout.exercises));
    updatedExercises[exerciseIdx].sets[setIdx].completed = !updatedExercises[exerciseIdx].sets[setIdx].completed;
    updateWorkout(workout._id, { exercises: updatedExercises });
  };

  const templates: { name: string; exercises: Exercise[] }[] = [
    {
      name: '🏋️ Push Day Template',
      exercises: [
        { name: 'Incline Dumbbell Press', sets: [{ reps: 10, weight: 24, completed: false }, { reps: 8, weight: 28, completed: false }] },
        { name: 'Overhead Press', sets: [{ reps: 10, weight: 40, completed: false }, { reps: 8, weight: 45, completed: false }] },
        { name: 'Tricep Pushdowns', sets: [{ reps: 12, weight: 20, completed: false }, { reps: 10, weight: 25, completed: false }] }
      ]
    },
    {
      name: '🔥 Pull Day Template',
      exercises: [
        { name: 'Barbell Bent Rows', sets: [{ reps: 10, weight: 50, completed: false }, { reps: 8, weight: 60, completed: false }] },
        { name: 'Lat Pulldowns', sets: [{ reps: 10, weight: 55, completed: false }, { reps: 10, weight: 55, completed: false }] },
        { name: 'Hammer Bicep Curls', sets: [{ reps: 12, weight: 14, completed: false }, { reps: 10, weight: 16, completed: false }] }
      ]
    }
  ];

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>Gym Routines</Text>
            <Text style={styles.subtitle}>Check off sets or log dynamic routines</Text>
          </View>
          <TouchableOpacity style={styles.addBtn} onPress={() => setShowAddForm(!showAddForm)}>
            <Plus size={16} color="black" />
          </TouchableOpacity>
        </View>

        {/* Add Workout Form Overlay Panel */}
        {showAddForm && (
          <View style={styles.formCard}>
            <Text style={styles.formTitle}>Record Gym Session</Text>
            
            <TextInput
              placeholder="Routine Name (e.g. Chest & Tricep)"
              placeholderTextColor="#8e9bb4"
              style={styles.input}
              value={routineName}
              onChangeText={setRoutineName}
            />

            <TextInput
              placeholder="Duration (minutes)"
              placeholderTextColor="#8e9bb4"
              keyboardType="number-pad"
              style={styles.input}
              value={duration}
              onChangeText={setDuration}
            />

            <TouchableOpacity style={styles.submitBtn} onPress={handleCreateCustom}>
              <Text style={styles.submitBtnText}>Create Routine</Text>
            </TouchableOpacity>

            <View style={styles.divider} />
            <Text style={styles.presetTitle}>Or Choose Preset Template</Text>
            <View style={styles.presetsContainer}>
              {templates.map((t, idx) => (
                <TouchableOpacity key={idx} style={styles.presetBtn} onPress={() => addPresetWorkout(t.name, t.exercises)}>
                  <Text style={styles.presetBtnText}>{t.name}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        {/* Workout list */}
        <View style={styles.list}>
          {workouts.length === 0 ? (
            <View style={styles.emptyCard}>
              <Dumbbell size={32} color="#8e9bb4" />
              <Text style={styles.emptyText}>No routines logged yet.</Text>
            </View>
          ) : (
            workouts.map((w) => (
              <View key={w._id} style={styles.workoutCard}>
                <View style={styles.cardHeader}>
                  <Text style={styles.workoutName}>{w.name}</Text>
                  <View style={styles.metaRow}>
                    <Text style={styles.metaText}>🕒 {w.duration}m</Text>
                    <Text style={styles.metaText}>🔥 {w.caloriesBurned} cal</Text>
                  </View>
                </View>
                
                {w.exercises.map((ex: Exercise, exIdx: number) => (
                  <View key={ex._id || exIdx} style={styles.exerciseBox}>
                    <Text style={styles.exerciseName}>{ex.name}</Text>
                    
                    <View style={styles.setsList}>
                      {ex.sets.map((set, setIdx: number) => (
                        <TouchableOpacity
                          key={set._id || setIdx}
                          style={[
                            styles.setRow,
                            set.completed && styles.setRowCompleted
                          ]}
                          onPress={() => toggleSetCompleted(w, exIdx, setIdx)}
                        >
                          <Text style={[
                            styles.setText,
                            set.completed && styles.setTextCompleted
                          ]}>
                            Set {setIdx + 1}: {set.reps} reps x {set.weight} kg
                          </Text>
                          <View style={[
                            styles.checkbox,
                            set.completed && styles.checkboxChecked
                          ]}>
                            {set.completed && <Check size={12} color="black" strokeWidth={3} />}
                          </View>
                        </TouchableOpacity>
                      ))}
                    </View>
                  </View>
                ))}
              </View>
            ))
          )}
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#090a0f',
  },
  container: {
    padding: 20,
    gap: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 8,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: '#ffffff',
  },
  subtitle: {
    fontSize: 13,
    color: '#8e9bb4',
  },
  addBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#00f2fe',
    justifyContent: 'center',
    alignItems: 'center',
  },
  formCard: {
    backgroundColor: 'rgba(22, 25, 37, 0.75)',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(0, 242, 254, 0.2)',
    padding: 16,
    gap: 12,
  },
  formTitle: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 4,
  },
  input: {
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 10,
    color: '#ffffff',
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 14,
  },
  submitBtn: {
    backgroundColor: '#4facfe',
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center',
  },
  submitBtnText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    marginVertical: 4,
  },
  presetTitle: {
    color: '#8e9bb4',
    fontSize: 12,
    fontWeight: '600',
  },
  presetsContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  presetBtn: {
    flex: 1,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 8,
    paddingVertical: 8,
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.02)',
  },
  presetBtnText: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: '500',
  },
  list: {
    gap: 14,
  },
  emptyCard: {
    backgroundColor: 'rgba(22, 25, 37, 0.65)',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.07)',
    padding: 30,
    alignItems: 'center',
    gap: 10,
  },
  emptyText: {
    color: '#8e9bb4',
    fontSize: 13,
  },
  workoutCard: {
    backgroundColor: 'rgba(22, 25, 37, 0.65)',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.07)',
    padding: 16,
    gap: 12,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.08)',
    paddingBottom: 10,
  },
  workoutName: {
    color: '#00f2fe',
    fontSize: 15,
    fontWeight: '700',
  },
  metaRow: {
    flexDirection: 'row',
    gap: 10,
  },
  metaText: {
    color: '#8e9bb4',
    fontSize: 11,
  },
  exerciseBox: {
    backgroundColor: 'rgba(255, 255, 255, 0.02)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 10,
    padding: 12,
  },
  exerciseName: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 8,
  },
  setsList: {
    gap: 6,
  },
  setRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.02)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.06)',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  setRowCompleted: {
    backgroundColor: 'rgba(0, 255, 135, 0.05)',
    borderColor: 'rgba(0, 255, 135, 0.2)',
  },
  setText: {
    color: '#ffffff',
    fontSize: 12,
  },
  setTextCompleted: {
    color: '#00ff87',
    textDecorationLine: 'line-through',
  },
  checkbox: {
    width: 18,
    height: 18,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: '#8e9bb4',
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxChecked: {
    backgroundColor: '#00ff87',
    borderColor: '#00ff87',
  },
});
