import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { colors, spacing, borderRadius, shadow } from '../constants/theme';
import { loadAllLogs, formatDisplayDate, getDateString } from '../utils/storage';
import { formatCalories } from '../utils/calculations';

const DAYS_BACK = 14;

export default function HistoryScreen() {
  const { calorieTarget } = useApp();
  const [logs, setLogs] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAllLogs().then((all) => {
      setLogs(all);
      setLoading(false);
    });
  }, []);

  // Build list of last N days
  const days = Array.from({ length: DAYS_BACK }, (_, i) => getDateString(i));

  const getDayTotals = (dateStr) => {
    const log = logs[dateStr];
    if (!log) return null;
    const foods = Object.values(log.meals || {}).flat();
    if (foods.length === 0) return null;
    return foods.reduce(
      (acc, f) => ({
        calories: acc.calories + (f.calories || 0),
        protein: acc.protein + (f.protein || 0),
        carbs: acc.carbs + (f.carbs || 0),
        fat: acc.fat + (f.fat || 0),
      }),
      { calories: 0, protein: 0, carbs: 0, fat: 0 }
    );
  };

  const loggedDays = days.filter((d) => getDayTotals(d) !== null);

  if (loading) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.header}><Text style={styles.title}>History</Text></View>
        <View style={styles.center}><ActivityIndicator color={colors.primary} /></View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>History</Text>
      </View>

      {/* Weekly mini chart */}
      <WeekBar days={days.slice(0, 7)} getDayTotals={getDayTotals} target={calorieTarget} />

      <ScrollView contentContainerStyle={{ padding: spacing.md }} showsVerticalScrollIndicator={false}>
        {loggedDays.length === 0 ? (
          <View style={styles.empty}>
            <Ionicons name="calendar-outline" size={64} color="#CBD5E1" />
            <Text style={styles.emptyTitle}>No history yet</Text>
            <Text style={styles.emptySubtitle}>Start logging food to see your daily history here.</Text>
          </View>
        ) : (
          loggedDays.map((dateStr) => {
            const totals = getDayTotals(dateStr);
            const pct = Math.min((totals.calories / Math.max(calorieTarget, 1)) * 100, 100);
            const isOver = totals.calories > calorieTarget;
            return (
              <View key={dateStr} style={[styles.card, styles.dayCard]}>
                <View style={styles.dayHeader}>
                  <View>
                    <Text style={styles.dayLabel}>{formatDisplayDate(dateStr)}</Text>
                    <Text style={styles.dayDate}>{dateStr}</Text>
                  </View>
                  <View style={styles.dayCalories}>
                    <Text style={[styles.dayCalValue, isOver && { color: colors.danger }]}>
                      {formatCalories(totals.calories)}
                    </Text>
                    <Text style={styles.dayCalUnit}>kcal</Text>
                    <Text style={[styles.dayVsTarget, { color: isOver ? colors.danger : colors.secondary }]}>
                      {isOver ? `+${formatCalories(totals.calories - calorieTarget)} over` : `${formatCalories(calorieTarget - totals.calories)} under`}
                    </Text>
                  </View>
                </View>
                {/* Progress bar */}
                <View style={styles.progressTrack}>
                  <View
                    style={[
                      styles.progressFill,
                      { width: `${pct}%`, backgroundColor: isOver ? colors.danger : colors.primary },
                    ]}
                  />
                  <View style={styles.targetLine} />
                </View>
                {/* Macros */}
                <View style={styles.macroRow}>
                  <MacroChip label="P" value={Math.round(totals.protein)} color={colors.protein} />
                  <MacroChip label="C" value={Math.round(totals.carbs)}   color={colors.carbs} />
                  <MacroChip label="F" value={Math.round(totals.fat)}     color={colors.fat} />
                </View>
              </View>
            );
          })
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function WeekBar({ days, getDayTotals, target }) {
  const weekDays = days.slice(0, 7).reverse();
  return (
    <View style={styles.weekBar}>
      {weekDays.map((d) => {
        const totals = getDayTotals(d);
        const cal = totals?.calories ?? 0;
        const pct = Math.min((cal / Math.max(target, 1)), 1);
        const isOver = cal > target;
        const label = new Date(d + 'T00:00:00').toLocaleDateString('en-GB', { weekday: 'narrow' });
        return (
          <View key={d} style={styles.weekDay}>
            <View style={styles.barTrack}>
              <View
                style={[
                  styles.barFill,
                  {
                    height: `${Math.max(pct * 100, cal > 0 ? 4 : 0)}%`,
                    backgroundColor: isOver ? colors.danger : cal > 0 ? colors.primary : colors.border,
                  },
                ]}
              />
            </View>
            <Text style={styles.weekDayLabel}>{label}</Text>
          </View>
        );
      })}
    </View>
  );
}

function MacroChip({ label, value, color }) {
  return (
    <View style={[styles.macroChip, { backgroundColor: color + '18' }]}>
      <Text style={[styles.macroChipText, { color }]}>{label}: {value}g</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    paddingHorizontal: spacing.md, paddingVertical: 14,
    backgroundColor: '#fff',
    borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  title: { fontSize: 20, fontWeight: '800', color: colors.text },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  weekBar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-around',
    backgroundColor: '#fff',
    padding: spacing.md,
    paddingTop: spacing.sm,
    borderBottomWidth: 1, borderBottomColor: colors.border,
    height: 90,
  },
  weekDay: { alignItems: 'center', flex: 1 },
  barTrack: {
    width: 20, flex: 1,
    backgroundColor: colors.border,
    borderRadius: 4,
    justifyContent: 'flex-end',
    overflow: 'hidden',
    marginBottom: 4,
  },
  barFill: { width: '100%', borderRadius: 4 },
  weekDayLabel: { fontSize: 10, color: colors.textSecondary, fontWeight: '600' },
  card: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    marginBottom: spacing.md,
    ...shadow.sm,
  },
  dayCard: {},
  dayHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  dayLabel: { fontSize: 16, fontWeight: '700', color: colors.text },
  dayDate: { fontSize: 12, color: colors.textSecondary, marginTop: 2 },
  dayCalories: { alignItems: 'flex-end' },
  dayCalValue: { fontSize: 22, fontWeight: '800', color: colors.text, letterSpacing: -0.5 },
  dayCalUnit: { fontSize: 11, color: colors.textSecondary },
  dayVsTarget: { fontSize: 11, fontWeight: '600', marginTop: 2 },
  progressTrack: {
    height: 8, backgroundColor: colors.border, borderRadius: 4,
    marginBottom: 10, position: 'relative', overflow: 'visible',
  },
  progressFill: { height: '100%', borderRadius: 4 },
  targetLine: {
    position: 'absolute', right: 0, top: -3, bottom: -3,
    width: 2, backgroundColor: '#94A3B8', borderRadius: 1,
  },
  macroRow: { flexDirection: 'row', gap: 6 },
  macroChip: {
    paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6,
  },
  macroChipText: { fontSize: 11, fontWeight: '600' },
  empty: {
    alignItems: 'center', justifyContent: 'center', paddingTop: 60,
  },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: colors.text, marginTop: 12 },
  emptySubtitle: { fontSize: 14, color: colors.textSecondary, textAlign: 'center', marginTop: 6, lineHeight: 20 },
});
