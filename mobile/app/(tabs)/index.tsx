import React from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, SafeAreaView, StatusBar } from 'react-native';
import { useApp } from '../../components/AppContext';
import { Flame, Droplet, Activity, Moon, Footprints, LogOut, RefreshCw } from 'lucide-react-native';

export default function DashboardScreen() {
  const { user, healthData, syncStatus, updateHealth, logout } = useApp();

  const steps = healthData.steps || 0;
  const stepGoal = user?.dailyStepGoal || 10000;
  const stepPercentage = Math.round(Math.min((steps / stepGoal) * 100, 100));

  const water = healthData.waterIntake || 0;
  const waterGoal = user?.dailyWaterGoal || 3000;
  const waterPercentage = Math.round(Math.min((water / waterGoal) * 100, 100));

  const caloriesBurned = healthData.caloriesBurned || 0;
  const caloriesGoal = user?.dailyCalorieGoal || 2500;
  const caloriePercentage = Math.min((caloriesBurned / caloriesGoal) * 100, 100);

  const quickAddSteps = (amount: number) => {
    updateHealth({
      steps: steps + amount,
      caloriesBurned: caloriesBurned + Math.round(amount * 0.05)
    });
  };

  const quickAddWater = (amount: number) => {
    updateHealth({ waterIntake: water + amount });
  };

  const simulateHeartRate = () => {
    const rates = [70, 74, 80, 88, 115, 122, 92, 76];
    const nextRate = rates[Math.floor(Math.random() * rates.length)];
    updateHealth({ heartRate: nextRate });
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" />
      <ScrollView contentContainerStyle={styles.container}>
        
        {/* Header Section */}
        <View style={styles.header}>
          <View>
            <Text style={styles.welcomeText}>Welcome back,</Text>
            <Text style={styles.nameText}>{user?.name || 'Alex Fit'}</Text>
          </View>
          <TouchableOpacity style={styles.logoutButton} onPress={logout}>
            <LogOut size={16} color="#ff3366" />
          </TouchableOpacity>
        </View>

        {/* Sync Pill */}
        <View style={styles.syncContainer}>
          <View style={[
            styles.syncDot,
            { backgroundColor: syncStatus === 'synced' ? '#00ff87' : '#ffaa00' }
          ]} />
          <Text style={styles.syncText}>
            {syncStatus === 'synced' ? 'Real-Time Synchronized' : 'Offline / Reconnecting'}
          </Text>
        </View>

        {/* Key Ring Stats */}
        <View style={styles.statsGrid}>
          
          {/* Steps Card */}
          <View style={styles.statCard}>
            <View style={styles.cardHeader}>
              <Footprints size={18} color="#00f2fe" />
              <Text style={styles.cardTitle}>Steps</Text>
            </View>
            <Text style={styles.cardValue}>{steps.toLocaleString()}</Text>
            <Text style={styles.cardSubvalue}>Goal: {stepGoal.toLocaleString()}</Text>
            <Text style={styles.cardPercent}>{stepPercentage}% met</Text>
            <TouchableOpacity style={styles.quickAddBtn} onPress={() => quickAddSteps(1000)}>
              <Text style={styles.quickAddText}>+1,000 Steps</Text>
            </TouchableOpacity>
          </View>

          {/* Water Card */}
          <View style={styles.statCard}>
            <View style={styles.cardHeader}>
              <Droplet size={18} color="#4facfe" />
              <Text style={styles.cardTitle}>Water</Text>
            </View>
            <Text style={styles.cardValue}>{water} ml</Text>
            <Text style={styles.cardSubvalue}>Goal: {waterGoal} ml</Text>
            <Text style={styles.cardPercent}>{waterPercentage}% met</Text>
            <TouchableOpacity style={[styles.quickAddBtn, { borderColor: 'rgba(79, 172, 254, 0.3)' }]} onPress={() => quickAddWater(250)}>
              <Text style={[styles.quickAddText, { color: '#4facfe' }]}>+250 ml</Text>
            </TouchableOpacity>
          </View>

        </View>

        {/* Heart Rate Section */}
        <View style={styles.fullWidthCard}>
          <View style={styles.fullCardHeader}>
            <View style={styles.row}>
              <Activity size={20} color="#ff3366" />
              <Text style={styles.fullCardTitle}>Live Heart Rate</Text>
            </View>
            <TouchableOpacity style={styles.testBtn} onPress={simulateHeartRate}>
              <RefreshCw size={12} color="#8e9bb4" />
              <Text style={styles.testBtnText}>Test</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.pulseContainer}>
            <Text style={styles.pulseValue}>
              {healthData.heartRate || 72} <Text style={styles.pulseUnit}>BPM</Text>
            </Text>
            <Text style={styles.pulseSub}>Continuous bluetooth simulated feed</Text>
          </View>
        </View>

        {/* Energy Burn Section */}
        <View style={styles.fullWidthCard}>
          <View style={styles.row}>
            <Flame size={20} color="#00ff87" />
            <Text style={styles.fullCardTitle}>Active Energy</Text>
          </View>
          <Text style={styles.caloriesValue}>
            {caloriesBurned} <Text style={styles.pulseUnit}>kcal burned</Text>
          </Text>
          <View style={styles.progressBarBg}>
            <View style={[styles.progressBarFill, { width: `${caloriePercentage}%` }]} />
          </View>
          <Text style={styles.progressText}>{Math.round(caloriePercentage)}% of daily burn target</Text>
        </View>

        {/* Sleep Tracker */}
        <View style={styles.fullWidthCard}>
          <View style={styles.row}>
            <Moon size={20} color="#a154f2" />
            <Text style={styles.fullCardTitle}>Sleep Tracker</Text>
          </View>
          <View style={styles.sleepRow}>
            <Text style={styles.caloriesValue}>
              {healthData.sleepHours || 0} <Text style={styles.pulseUnit}>hours</Text>
            </Text>
            <View style={styles.sleepActions}>
              <TouchableOpacity style={styles.sleepBtn} onPress={() => updateHealth({ sleepHours: Math.max(0, (healthData.sleepHours || 0) - 0.5) })}>
                <Text style={styles.sleepBtnText}>-0.5h</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.sleepBtn} onPress={() => updateHealth({ sleepHours: Math.min(24, (healthData.sleepHours || 0) + 0.5) })}>
                <Text style={styles.sleepBtnText}>+0.5h</Text>
              </TouchableOpacity>
            </View>
          </View>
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
    marginBottom: 4,
  },
  welcomeText: {
    color: '#8e9bb4',
    fontSize: 14,
  },
  nameText: {
    color: '#ffffff',
    fontSize: 22,
    fontWeight: '800',
  },
  logoutButton: {
    padding: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 51, 102, 0.1)',
    backgroundColor: 'rgba(255, 51, 102, 0.05)',
  },
  syncContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.07)',
    borderRadius: 50,
    paddingVertical: 5,
    paddingHorizontal: 12,
    marginBottom: 8,
  },
  syncDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 6,
  },
  syncText: {
    color: '#f3f4f6',
    fontSize: 11,
    fontWeight: '500',
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: 'rgba(22, 25, 37, 0.65)',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.07)',
    padding: 16,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 10,
  },
  cardTitle: {
    color: '#8e9bb4',
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  cardValue: {
    color: '#ffffff',
    fontSize: 22,
    fontWeight: '800',
  },
  cardSubvalue: {
    color: '#8e9bb4',
    fontSize: 11,
    marginTop: 2,
  },
  cardPercent: {
    fontSize: 11,
    color: '#00ff87',
    marginTop: 4,
    fontWeight: '500',
  },
  quickAddBtn: {
    borderWidth: 1,
    borderColor: 'rgba(0, 242, 254, 0.3)',
    borderRadius: 8,
    paddingVertical: 6,
    alignItems: 'center',
    marginTop: 12,
  },
  quickAddText: {
    color: '#00f2fe',
    fontSize: 11,
    fontWeight: '600',
  },
  fullWidthCard: {
    backgroundColor: 'rgba(22, 25, 37, 0.65)',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.07)',
    padding: 16,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  fullCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  fullCardTitle: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '700',
  },
  testBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 8,
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  testBtnText: {
    color: '#8e9bb4',
    fontSize: 11,
  },
  pulseContainer: {
    marginTop: 4,
  },
  pulseValue: {
    color: '#ffffff',
    fontSize: 26,
    fontWeight: '800',
  },
  pulseUnit: {
    fontSize: 14,
    fontWeight: '400',
    color: '#8e9bb4',
  },
  pulseSub: {
    color: '#8e9bb4',
    fontSize: 11,
    marginTop: 4,
  },
  caloriesValue: {
    color: '#ffffff',
    fontSize: 24,
    fontWeight: '800',
    marginVertical: 4,
  },
  progressBarBg: {
    height: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 3,
    marginTop: 8,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#00ff87',
    borderRadius: 3,
  },
  progressText: {
    color: '#8e9bb4',
    fontSize: 11,
    marginTop: 6,
  },
  sleepRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sleepActions: {
    flexDirection: 'row',
    gap: 8,
  },
  sleepBtn: {
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 8,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  sleepBtnText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '600',
  },
});
