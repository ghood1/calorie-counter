import React from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity, StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';

import { useApp } from '../context/AppContext';
import CalorieRing from '../components/CalorieRing';
import MacroBar from '../components/MacroBar';
import MealSection from '../components/MealSection';
import { colors, spacing, borderRadius, shadow } from '../constants/theme';
import { formatCalories } from '../utils/calculations';
import { formatDisplayDate, getTodayString } from '../utils/storage';

const MEALS = [
  { key: 'breakfast', label: 'Breakfast' },
  { key: 'lunch',     label: 'Lunch' },
  { key: 'dinner',    label: 'Dinner' },
  { key: 'snacks',    label: 'Snacks' },
];

export default function HomeScreen() {
  const navigation = useNavigation();
  const { profile, calorieTarget, macroTargets, totals } = useApp();

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  };

  const handleAddFood = (mealKey) => {
    navigation.navigate('SearchTab', {
      screen: 'SearchFoodScreen',
      params: { mealType: mealKey },
    });
  };

  const deficit = calorieTarget - totals.calories;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar barStyle="light-content" />
      <ScrollView showsVerticalScrollIndicator={false}>

        {/* Gradient header */}
        <LinearGradient
          colors={['#5B5BD6', '#7C3AED']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.header}
        >
          <View style={styles.headerRow}>
            <View>
              <Text style={styles.greeting}>
                {greeting()}{profile?.name ? `, ${profile.name}` : ''}!
              </Text>
              <Text style={styles.dateText}>{formatDisplayDate(getTodayString())}</Text>
            </View>
            <TouchableOpacity onPress={() => navigation.navigate('ProfileTab')}>
              <Ionicons name="person-circle" size={38} color="rgba(255,255,255,0.85)" />
            </TouchableOpacity>
          </View>
        </LinearGradient>

        {/* Summary card (overlaps header) */}
        <View style={[styles.card, styles.summaryCard]}>
          {/* Calorie ring + stats */}
          <View style={styles.summaryRow}>
            <CalorieRing consumed={totals.calories} target={calorieTarget} size={154} />
            <View style={styles.statGrid}>
              <Stat label="Goal" value={formatCalories(calorieTarget)} />
              <Stat label="Eaten" value={formatCalories(totals.calories)} color={colors.calories} />
              <Stat
                label={deficit >= 0 ? 'Remaining' : 'Over goal'}
                value={formatCalories(Math.abs(deficit))}
                color={deficit >= 0 ? colors.secondary : colors.danger}
              />
            </View>
          </View>

          {/* Macros */}
          <View style={styles.macros}>
            <MacroBar label="Protein" current={totals.protein} target={macroTargets.protein} color={colors.protein} />
            <MacroBar label="Carbs"   current={totals.carbs}   target={macroTargets.carbs}   color={colors.carbs} />
            <MacroBar label="Fat"     current={totals.fat}     target={macroTargets.fat}     color={colors.fat} />
          </View>
        </View>

        {/* Profile setup prompt */}
        {!profile && (
          <TouchableOpacity
            style={styles.banner}
            onPress={() => navigation.navigate('ProfileTab')}
            activeOpacity={0.8}
          >
            <Ionicons name="information-circle-outline" size={20} color="#fff" />
            <Text style={styles.bannerText}>
              Set up your profile to get a personalised calorie target
            </Text>
            <Ionicons name="chevron-forward" size={16} color="#fff" />
          </TouchableOpacity>
        )}

        {/* Meal sections */}
        <View style={styles.meals}>
          {MEALS.map(({ key, label }) => (
            <MealSection
              key={key}
              mealKey={key}
              label={label}
              onAddFood={() => handleAddFood(key)}
            />
          ))}
        </View>

        <View style={{ height: 32 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

function Stat({ label, value, color }) {
  return (
    <View style={styles.stat}>
      <Text style={[styles.statValue, color && { color }]}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.xl + spacing.md,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  greeting: { fontSize: 21, fontWeight: '700', color: '#fff', marginBottom: 2 },
  dateText: { fontSize: 13, color: 'rgba(255,255,255,0.7)', fontWeight: '500' },
  card: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    marginHorizontal: spacing.md,
    ...shadow.md,
  },
  summaryCard: {
    marginTop: -(spacing.xl),
    marginBottom: spacing.md,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    marginBottom: spacing.md,
  },
  statGrid: {
    flex: 1,
    marginLeft: spacing.sm,
    justifyContent: 'center',
    gap: 12,
  },
  stat: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.text,
    letterSpacing: -0.3,
  },
  statLabel: {
    fontSize: 11,
    color: colors.textSecondary,
    fontWeight: '500',
    marginTop: 1,
  },
  macros: { gap: 6 },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.primary,
    marginHorizontal: spacing.md,
    marginBottom: spacing.md,
    borderRadius: borderRadius.md,
    padding: spacing.md,
  },
  bannerText: { flex: 1, color: '#fff', fontSize: 13, fontWeight: '500' },
  meals: { paddingHorizontal: spacing.md },
});
