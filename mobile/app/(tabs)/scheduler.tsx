import React, { useState } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity } from 'react-native';
import { Calendar, Clock, AlertCircle, ChevronLeft, ChevronRight } from 'lucide-react-native';

export default function SchedulerScreen() {
  const [currentWeek, setCurrentWeek] = useState(new Date());

  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
      <View style={{ marginBottom: 16 }}>
        <Text style={styles.title}>Smart Scheduler</Text>
        <Text style={styles.subtitle}>Automatically schedules workouts based on availability and recovery.</Text>
      </View>

      <View style={styles.card}>
        <View style={styles.headerRow}>
          <Text style={styles.cardTitle}>This Week</Text>
          <View style={styles.arrowRow}>
            <TouchableOpacity style={styles.iconBtn}>
              <ChevronLeft size={16} color="#f8fafc" />
            </TouchableOpacity>
            <TouchableOpacity style={styles.iconBtn}>
              <ChevronRight size={16} color="#f8fafc" />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.grid}>
          {days.map((day, idx) => (
            <View key={day} style={[styles.dayCard, idx === 1 && styles.dayCardActive]}>
              <Text style={[styles.dayName, idx === 1 && styles.dayNameActive]}>{day}</Text>
              {idx % 2 === 0 ? (
                <Text style={styles.restText}>Rest Day</Text>
              ) : (
                <View style={{ alignItems: 'center' }}>
                  <Text style={styles.workoutName}>Push Day</Text>
                  <View style={styles.timeRow}>
                    <Clock size={10} color="#00e5ff" />
                    <Text style={styles.timeText}>18:00</Text>
                  </View>
                </View>
              )}
            </View>
          ))}
        </View>

        <View style={styles.alertBox}>
          <AlertCircle size={20} color="#ffaa00" />
          <View style={{ flex: 1, marginLeft: 10 }}>
            <Text style={styles.alertTitle}>Smart Adjustment</Text>
            <Text style={styles.alertText}>Workout moved to 6 PM because of today's meeting schedule.</Text>
          </View>
        </View>
      </View>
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
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#f8fafc',
  },
  arrowRow: {
    flexDirection: 'row',
    gap: 8,
  },
  iconBtn: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    padding: 6,
    borderRadius: 8,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    justifyContent: 'space-between',
  },
  dayCard: {
    width: '31%',
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
    marginBottom: 8,
  },
  dayCardActive: {
    backgroundColor: 'rgba(0, 229, 255, 0.1)',
    borderColor: 'rgba(0, 229, 255, 0.3)',
  },
  dayName: {
    fontSize: 13,
    fontWeight: '600',
    color: '#94a3b8',
    marginBottom: 6,
  },
  dayNameActive: {
    color: '#00e5ff',
  },
  restText: {
    fontSize: 11,
    color: '#64748b',
  },
  workoutName: {
    fontSize: 12,
    fontWeight: '700',
    color: '#f8fafc',
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  timeText: {
    fontSize: 10,
    color: '#00e5ff',
  },
  alertBox: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255, 170, 0, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255, 170, 0, 0.3)',
    borderRadius: 12,
    padding: 12,
    marginTop: 8,
    alignItems: 'flex-start',
  },
  alertTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#f8fafc',
  },
  alertText: {
    fontSize: 12,
    color: '#94a3b8',
    marginTop: 2,
    lineHeight: 16,
  },
});
