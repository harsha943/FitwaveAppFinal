import React, { useState } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, TextInput, SafeAreaView } from 'react-native';
import { useApp, Meal } from '../../components/AppContext';
import { Plus, Trash2 } from 'lucide-react-native';

export default function NutritionScreen() {
  const { user, dietData, addMeal, deleteMeal } = useApp();
  const [showForm, setShowForm] = useState<boolean>(false);
  const [foodName, setFoodName] = useState<string>('');
  const [calories, setCalories] = useState<string>('');
  const [protein, setProtein] = useState<string>('');
  const [carbs, setCarbs] = useState<string>('');
  const [fats, setFats] = useState<string>('');

  const meals: Meal[] = dietData.meals || [];
  
  // Totals
  const totalCalories = meals.reduce((sum: number, m: Meal) => sum + (m.calories || 0), 0);
  const totalProtein = meals.reduce((sum: number, m: Meal) => sum + (m.protein || 0), 0);
  const totalCarbs = meals.reduce((sum: number, m: Meal) => sum + (m.carbs || 0), 0);
  const totalFats = meals.reduce((sum: number, m: Meal) => sum + (m.fats || 0), 0);

  const calorieGoal = user?.dailyCalorieGoal || 2200;
  const proteinGoal = Math.round((user?.weight || 75) * 2);
  const carbsGoal = 320;
  const fatsGoal = 75;

  const presets: Partial<Meal>[] = [
    { name: '🥤 Protein Shake', calories: 250, protein: 30, carbs: 5, fats: 2 },
    { name: '🐔 Chicken & Rice', calories: 600, protein: 45, carbs: 65, fats: 10 },
    { name: '🥚 3 Boiled Eggs', calories: 210, protein: 18, carbs: 1, fats: 15 }
  ];

  const handleCustomLog = () => {
    if (!foodName || !calories) return;
    addMeal({
      name: foodName,
      calories: Number(calories),
      protein: Number(protein) || 0,
      carbs: Number(carbs) || 0,
      fats: Number(fats) || 0
    });
    setFoodName('');
    setCalories('');
    setProtein('');
    setCarbs('');
    setFats('');
    setShowForm(false);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>Nutrition Tracker</Text>
            <Text style={styles.subtitle}>Daily food logging and macro goals</Text>
          </View>
          <TouchableOpacity style={styles.addBtn} onPress={() => setShowForm(!showForm)}>
            <Plus size={16} color="black" />
          </TouchableOpacity>
        </View>

        {/* Goals Progress */}
        <View style={styles.card}>
          <Text style={styles.cardHeader}>Calories</Text>
          <Text style={styles.caloriesText}>
            {totalCalories} <Text style={styles.goalText}>/ {calorieGoal} kcal</Text>
          </Text>
          <View style={styles.progressBarBg}>
            <View style={[styles.progressBarFill, { width: `${Math.min((totalCalories / calorieGoal) * 100, 100)}%` }]} />
          </View>
        </View>

        {/* Macros Breakdown */}
        <View style={styles.card}>
          <Text style={styles.cardHeader}>Macronutrients</Text>
          
          <View style={styles.macroRow}>
            <View style={styles.macroInfo}>
              <Text style={[styles.macroLabel, { color: '#ff7300' }]}>Protein</Text>
              <Text style={styles.macroVal}>{totalProtein}g / {proteinGoal}g</Text>
            </View>
            <View style={styles.macroProgressBg}>
              <View style={[styles.macroProgressFill, { width: `${Math.min((totalProtein / proteinGoal) * 100, 100)}%`, backgroundColor: '#ff7300' }]} />
            </View>
          </View>

          <View style={styles.macroRow}>
            <View style={styles.macroInfo}>
              <Text style={[styles.macroLabel, { color: '#00f2fe' }]}>Carbs</Text>
              <Text style={styles.macroVal}>{totalCarbs}g / {carbsGoal}g</Text>
            </View>
            <View style={styles.macroProgressBg}>
              <View style={[styles.macroProgressFill, { width: `${Math.min((totalCarbs / carbsGoal) * 100, 100)}%`, backgroundColor: '#00f2fe' }]} />
            </View>
          </View>

          <View style={styles.macroRow}>
            <View style={styles.macroInfo}>
              <Text style={[styles.macroLabel, { color: '#a154f2' }]}>Fats</Text>
              <Text style={styles.macroVal}>{totalFats}g / {fatsGoal}g</Text>
            </View>
            <View style={styles.macroProgressBg}>
              <View style={[styles.macroProgressFill, { width: `${Math.min((totalFats / fatsGoal) * 100, 100)}%`, backgroundColor: '#a154f2' }]} />
            </View>
          </View>
        </View>

        {/* Custom Log Form */}
        {showForm && (
          <View style={styles.formCard}>
            <Text style={styles.formTitle}>Record Food Entry</Text>
            
            <TextInput
              placeholder="Food Name (e.g. Greek Yogurt)"
              placeholderTextColor="#8e9bb4"
              style={styles.input}
              value={foodName}
              onChangeText={setFoodName}
            />

            <View style={styles.inputGrid}>
              <TextInput
                placeholder="Calories"
                placeholderTextColor="#8e9bb4"
                keyboardType="numeric"
                style={[styles.input, { flex: 1 }]}
                value={calories}
                onChangeText={setCalories}
              />
              <TextInput
                placeholder="Protein (g)"
                placeholderTextColor="#8e9bb4"
                keyboardType="numeric"
                style={[styles.input, { flex: 1 }]}
                value={protein}
                onChangeText={setProtein}
              />
            </View>
            
            <View style={styles.inputGrid}>
              <TextInput
                placeholder="Carbs (g)"
                placeholderTextColor="#8e9bb4"
                keyboardType="numeric"
                style={[styles.input, { flex: 1 }]}
                value={carbs}
                onChangeText={setCarbs}
              />
              <TextInput
                placeholder="Fats (g)"
                placeholderTextColor="#8e9bb4"
                keyboardType="numeric"
                style={[styles.input, { flex: 1 }]}
                value={fats}
                onChangeText={setFats}
              />
            </View>

            <TouchableOpacity style={styles.submitBtn} onPress={handleCustomLog}>
              <Text style={styles.submitBtnText}>Add Meal Log</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Presets Quick Log */}
        <View style={styles.card}>
          <Text style={styles.cardHeader}>Quick Log Presets</Text>
          <View style={styles.presetsGrid}>
            {presets.map((p, idx) => (
              <TouchableOpacity key={idx} style={styles.presetButton} onPress={() => addMeal(p)}>
                <Text style={styles.presetText}>{p.name}</Text>
                <Text style={styles.presetCal}>{p.calories} kcal</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Eaten Meals List */}
        <View style={styles.card}>
          <Text style={styles.cardHeader}>Logged Foods</Text>
          {meals.length === 0 ? (
            <Text style={styles.emptyText}>No food entries logged today.</Text>
          ) : (
            <View style={styles.mealsList}>
              {meals.map((m: Meal) => (
                <View key={m._id} style={styles.mealItem}>
                  <View style={styles.mealDetails}>
                    <Text style={styles.mealName}>{m.name}</Text>
                    <Text style={styles.mealMacros}>P: {m.protein}g | C: {m.carbs}g | F: {m.fats}g</Text>
                  </View>
                  <View style={styles.mealRight}>
                    <Text style={styles.mealCals}>+{m.calories} cal</Text>
                    {m._id && (
                      <TouchableOpacity onPress={() => deleteMeal(m._id!)} style={styles.deleteBtn}>
                        <Trash2 size={14} color="#ff3366" />
                      </TouchableOpacity>
                    )}
                  </View>
                </View>
              ))}
            </View>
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
  card: {
    backgroundColor: 'rgba(22, 25, 37, 0.65)',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.07)',
    padding: 16,
  },
  cardHeader: {
    color: '#8e9bb4',
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    marginBottom: 10,
  },
  caloriesText: {
    fontSize: 26,
    fontWeight: '800',
    color: '#4facfe',
  },
  goalText: {
    fontSize: 14,
    color: '#8e9bb4',
    fontWeight: '400',
  },
  progressBarBg: {
    height: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 3,
    marginTop: 10,
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#4facfe',
    borderRadius: 3,
  },
  macroRow: {
    marginBottom: 12,
  },
  macroInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  macroLabel: {
    fontSize: 13,
    fontWeight: '600',
  },
  macroVal: {
    fontSize: 12,
    color: '#ffffff',
  },
  macroProgressBg: {
    height: 5,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 3,
  },
  macroProgressFill: {
    height: '100%',
    borderRadius: 3,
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
  inputGrid: {
    flexDirection: 'row',
    gap: 10,
  },
  submitBtn: {
    backgroundColor: '#4facfe',
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center',
    marginTop: 4,
  },
  submitBtnText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  presetsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  presetButton: {
    flex: 1,
    minWidth: '45%',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    backgroundColor: 'rgba(255, 255, 255, 0.02)',
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 14,
    alignItems: 'center',
  },
  presetText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '600',
  },
  presetCal: {
    color: '#8e9bb4',
    fontSize: 10,
    marginTop: 2,
  },
  emptyText: {
    color: '#8e9bb4',
    fontSize: 13,
    textAlign: 'center',
    paddingVertical: 10,
  },
  mealsList: {
    gap: 10,
  },
  mealItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.02)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.06)',
    borderRadius: 10,
    padding: 12,
  },
  mealDetails: {},
  mealName: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '600',
  },
  mealMacros: {
    color: '#8e9bb4',
    fontSize: 11,
    marginTop: 2,
  },
  mealRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  mealCals: {
    color: '#4facfe',
    fontSize: 14,
    fontWeight: '700',
  },
  deleteBtn: {
    padding: 4,
  },
});
