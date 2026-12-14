import React from 'react';
import { StyleSheet, Text, View, ScrollView } from 'react-native';
import { Activity, Heart, AlertTriangle, TrendingDown } from 'lucide-react-native';

export default function HealthRiskScreen() {
  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
      <View style={{ marginBottom: 16 }}>
        <Text style={styles.title}>Health Risk Prediction</Text>
        <Text style={styles.subtitle}>Analyzes BMI, heart rate, and activity to detect possible health risks.</Text>
      </View>

      <View style={styles.card}>
        <View style={styles.headerRow}>
          <Activity color="#00e5ff" size={20} />
          <Text style={styles.cardTitle}>Current Metrics</Text>
        </View>

        <View style={styles.metricRow}>
          <Text style={styles.metricLabel}>BMI</Text>
          <Text style={styles.metricValue}>24.5</Text>
        </View>
        <View style={styles.metricRow}>
          <Text style={styles.metricLabel}>Heart Rate</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <Heart size={14} color="#ff3366" />
            <Text style={styles.metricValue}>72 bpm</Text>
          </View>
        </View>
        <View style={[styles.metricRow, { borderBottomWidth: 0, paddingBottom: 0 }]}>
          <Text style={styles.metricLabel}>Blood Pressure</Text>
          <Text style={styles.metricValue}>120/80</Text>
        </View>
      </View>

      <View style={[styles.card, { borderColor: 'rgba(255, 51, 102, 0.3)', marginTop: 16 }]}>
        <View style={styles.headerRow}>
          <AlertTriangle color="#ff3366" size={20} />
          <Text style={[styles.cardTitle, { color: '#ff3366' }]}>AI Risk Assessment</Text>
        </View>

        <View style={styles.alertBox}>
          <Text style={styles.alertText}>
            "Your BMI is above the healthy range. Consider increasing daily activity."
          </Text>
        </View>

        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 16 }}>
          <TrendingDown color="#ff3366" size={16} />
          <Text style={{ fontSize: 12, color: '#94a3b8' }}>Based on recent trends</Text>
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
    lineHeight: 18,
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
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#f8fafc',
  },
  metricRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.05)',
  },
  metricLabel: {
    color: '#94a3b8',
    fontSize: 14,
  },
  metricValue: {
    color: '#f8fafc',
    fontSize: 14,
    fontWeight: '600',
  },
  alertBox: {
    backgroundColor: 'rgba(255, 51, 102, 0.1)',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 51, 102, 0.2)',
  },
  alertText: {
    color: '#f8fafc',
    fontSize: 14,
    lineHeight: 20,
  }
});
