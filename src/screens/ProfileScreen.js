import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity,
  Alert, KeyboardAvoidingView, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { useApp } from '../context/AppContext';
import {
  calculateBMR, calculateTDEE, calculateDailyCalorieTarget, calculateMacroTargets,
  calculateBMI, getBMICategory, estimateWeeksToGoal,
  activityLevels, weightLossGoals, formatCalories,
} from '../utils/calculations';
import { colors, spacing, borderRadius, shadow } from '../constants/theme';

export default function ProfileScreen() {
  const { profile, updateProfile } = useApp();

  const [name, setName] = useState(profile?.name ?? '');
  const [gender, setGender] = useState(profile?.gender ?? 'female');
  const [age, setAge] = useState(String(profile?.age ?? ''));
  const [height, setHeight] = useState(String(profile?.height ?? ''));
  const [weight, setWeight] = useState(String(profile?.weight ?? ''));
  const [targetWeight, setTargetWeight] = useState(String(profile?.targetWeight ?? ''));
  const [activityLevel, setActivityLevel] = useState(profile?.activityLevel ?? 'moderate');
  const [weightLossGoal, setWeightLossGoal] = useState(profile?.weightLossGoal ?? 'moderate');
  const [saved, setSaved] = useState(false);

  // Computed stats
  const w = parseFloat(weight), h = parseFloat(height), a = parseInt(age);
  const tw = parseFloat(targetWeight);
  const valid = w > 0 && h > 0 && a > 0;

  const bmr = valid ? calculateBMR(w, h, a, gender) : 0;
  const tdee = valid ? calculateTDEE(bmr, activityLevel) : 0;
  const dailyTarget = valid ? calculateDailyCalorieTarget(tdee, weightLossGoal) : 0;
  const macros = valid ? calculateMacroTargets(dailyTarget) : null;
  const bmi = valid ? calculateBMI(w, h) : null;
  const bmiCat = bmi ? getBMICategory(bmi) : null;
  const goalInfo = weightLossGoals.find((g) => g.key === weightLossGoal);
  const weeks = (valid && tw > 0) ? estimateWeeksToGoal(w, tw, goalInfo?.weeklyLossKg ?? 0) : null;

  const handleSave = async () => {
    if (!valid) {
      Alert.alert('Incomplete profile', 'Please enter your age, height, and weight.');
      return;
    }
    await updateProfile({
      name: name.trim(),
      gender, age: a, height: h, weight: w,
      targetWeight: tw || null,
      activityLevel, weightLossGoal,
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>My Profile</Text>
        {saved && (
          <View style={styles.savedBadge}>
            <Ionicons name="checkmark" size={14} color="#fff" />
            <Text style={styles.savedText}>Saved</Text>
          </View>
        )}
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={{ padding: spacing.md }} showsVerticalScrollIndicator={false}>

          {/* Personal details */}
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Personal Details</Text>

            <Field label="Name (optional)">
              <TextInput
                style={styles.input}
                value={name}
                onChangeText={setName}
                placeholder="e.g. Alex"
                placeholderTextColor="#94A3B8"
              />
            </Field>

            <Field label="Gender">
              <View style={styles.segmented}>
                {['female', 'male'].map((g) => (
                  <TouchableOpacity
                    key={g}
                    style={[styles.segment, gender === g && styles.segmentActive]}
                    onPress={() => setGender(g)}
                  >
                    <Text style={[styles.segmentText, gender === g && styles.segmentTextActive]}>
                      {g === 'female' ? '♀ Female' : '♂ Male'}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </Field>

            <View style={styles.row3}>
              <Field label="Age (yrs)" style={{ flex: 1 }}>
                <TextInput style={styles.input} value={age} onChangeText={setAge}
                  keyboardType="number-pad" placeholder="e.g. 30" placeholderTextColor="#94A3B8" />
              </Field>
              <Field label="Height (cm)" style={{ flex: 1 }}>
                <TextInput style={styles.input} value={height} onChangeText={setHeight}
                  keyboardType="decimal-pad" placeholder="e.g. 165" placeholderTextColor="#94A3B8" />
              </Field>
              <Field label="Weight (kg)" style={{ flex: 1 }}>
                <TextInput style={styles.input} value={weight} onChangeText={setWeight}
                  keyboardType="decimal-pad" placeholder="e.g. 70" placeholderTextColor="#94A3B8" />
              </Field>
            </View>

            <Field label="Target weight (kg, optional)">
              <TextInput style={styles.input} value={targetWeight} onChangeText={setTargetWeight}
                keyboardType="decimal-pad" placeholder="e.g. 65" placeholderTextColor="#94A3B8" />
            </Field>
          </View>

          {/* Activity level */}
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Activity Level</Text>
            {activityLevels.map((level) => (
              <TouchableOpacity
                key={level.key}
                style={[styles.optionRow, activityLevel === level.key && styles.optionRowActive]}
                onPress={() => setActivityLevel(level.key)}
              >
                <View style={styles.optionDot}>
                  {activityLevel === level.key && <View style={styles.optionDotFill} />}
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.optionLabel, activityLevel === level.key && { color: colors.primary }]}>
                    {level.label}
                  </Text>
                  <Text style={styles.optionDesc}>{level.description}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>

          {/* Weight loss goal */}
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Weight Loss Goal</Text>
            {weightLossGoals.map((goal) => (
              <TouchableOpacity
                key={goal.key}
                style={[styles.optionRow, weightLossGoal === goal.key && styles.optionRowActive]}
                onPress={() => setWeightLossGoal(goal.key)}
              >
                <View style={styles.optionDot}>
                  {weightLossGoal === goal.key && <View style={styles.optionDotFill} />}
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.optionLabel, weightLossGoal === goal.key && { color: colors.primary }]}>
                    {goal.label}
                  </Text>
                  {goal.deficit > 0 && (
                    <Text style={styles.optionDesc}>{goal.deficit} kcal/day deficit</Text>
                  )}
                </View>
              </TouchableOpacity>
            ))}
          </View>

          {/* Calculated targets */}
          {valid && (
            <View style={styles.card}>
              <Text style={styles.sectionTitle}>Your Targets</Text>
              <View style={styles.targetsGrid}>
                <TargetStat label="BMR" value={`${formatCalories(bmr)} kcal`} sub="at rest" />
                <TargetStat label="TDEE" value={`${formatCalories(tdee)} kcal`} sub="with activity" />
                <TargetStat label="Daily target" value={`${formatCalories(dailyTarget)} kcal`} sub="to reach goal" color={colors.primary} />
                {bmi && (
                  <TargetStat label="BMI" value={bmi} sub={bmiCat.label} color={bmiCat.color} />
                )}
              </View>
              {macros && (
                <View style={styles.macroRow}>
                  <MacroTarget label="Protein" value={`${macros.protein}g`} color={colors.protein} />
                  <MacroTarget label="Carbs"   value={`${macros.carbs}g`}   color={colors.carbs} />
                  <MacroTarget label="Fat"     value={`${macros.fat}g`}     color={colors.fat} />
                </View>
              )}
              {weeks && (
                <View style={styles.estimateBanner}>
                  <Ionicons name="flag" size={16} color={colors.secondary} />
                  <Text style={styles.estimateText}>
                    Estimated {weeks} weeks ({Math.ceil(weeks / 4.3)} months) to reach {targetWeight} kg
                  </Text>
                </View>
              )}
            </View>
          )}

          {/* Save button */}
          <TouchableOpacity style={styles.saveBtn} onPress={handleSave} activeOpacity={0.8}>
            <Ionicons name="save" size={20} color="#fff" />
            <Text style={styles.saveBtnText}>Save Profile</Text>
          </TouchableOpacity>

          <View style={{ height: 32 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function Field({ label, children, style }) {
  return (
    <View style={[{ marginBottom: 12 }, style]}>
      <Text style={styles.fieldLabel}>{label}</Text>
      {children}
    </View>
  );
}

function TargetStat({ label, value, sub, color }) {
  return (
    <View style={styles.targetStat}>
      <Text style={[styles.targetValue, color && { color }]}>{value}</Text>
      <Text style={styles.targetLabel}>{label}</Text>
      {sub && <Text style={styles.targetSub}>{sub}</Text>}
    </View>
  );
}

function MacroTarget({ label, value, color }) {
  return (
    <View style={[styles.macroTarget, { backgroundColor: color + '18' }]}>
      <Text style={[styles.macroTargetValue, { color }]}>{value}</Text>
      <Text style={styles.macroTargetLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: spacing.md, paddingVertical: 14,
    backgroundColor: '#fff',
    borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  title: { fontSize: 20, fontWeight: '800', color: colors.text },
  savedBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: colors.secondary,
    paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12,
  },
  savedText: { color: '#fff', fontSize: 12, fontWeight: '600' },
  card: {
    backgroundColor: colors.surface, borderRadius: borderRadius.lg,
    padding: spacing.md, marginBottom: spacing.md, ...shadow.sm,
  },
  sectionTitle: {
    fontSize: 13, fontWeight: '700', color: colors.textSecondary,
    textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 14,
  },
  fieldLabel: { fontSize: 13, fontWeight: '600', color: colors.text, marginBottom: 6 },
  input: {
    borderWidth: 1.5, borderColor: colors.border, borderRadius: borderRadius.md,
    paddingHorizontal: 12, paddingVertical: 10,
    fontSize: 15, color: colors.text, backgroundColor: '#FAFBFF',
  },
  segmented: { flexDirection: 'row', gap: 8 },
  segment: {
    flex: 1, paddingVertical: 10, borderRadius: borderRadius.md,
    borderWidth: 1.5, borderColor: colors.border, alignItems: 'center',
    backgroundColor: '#FAFBFF',
  },
  segmentActive: { backgroundColor: colors.primaryLight, borderColor: colors.primary },
  segmentText: { fontSize: 14, fontWeight: '600', color: colors.textSecondary },
  segmentTextActive: { color: colors.primary },
  row3: { flexDirection: 'row', gap: 8 },
  optionRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    paddingVertical: 10, paddingHorizontal: 2,
    borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  optionRowActive: { backgroundColor: '#F5F3FF', borderRadius: borderRadius.sm, paddingHorizontal: 8 },
  optionDot: {
    width: 20, height: 20, borderRadius: 10,
    borderWidth: 2, borderColor: colors.border,
    alignItems: 'center', justifyContent: 'center',
  },
  optionDotFill: {
    width: 10, height: 10, borderRadius: 5,
    backgroundColor: colors.primary,
  },
  optionLabel: { fontSize: 14, fontWeight: '600', color: colors.text },
  optionDesc: { fontSize: 12, color: colors.textSecondary, marginTop: 1 },
  targetsGrid: {
    flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14,
  },
  targetStat: {
    flex: 1, minWidth: '45%',
    backgroundColor: '#F8FAFC', borderRadius: borderRadius.md,
    padding: 12, alignItems: 'center',
  },
  targetValue: { fontSize: 16, fontWeight: '800', color: colors.text, textAlign: 'center' },
  targetLabel: { fontSize: 12, fontWeight: '600', color: colors.textSecondary, marginTop: 2 },
  targetSub: { fontSize: 11, color: '#94A3B8', marginTop: 1 },
  macroRow: { flexDirection: 'row', gap: 8, marginBottom: 10 },
  macroTarget: {
    flex: 1, borderRadius: borderRadius.md, padding: 10, alignItems: 'center',
  },
  macroTargetValue: { fontSize: 15, fontWeight: '800' },
  macroTargetLabel: { fontSize: 11, color: colors.textSecondary, fontWeight: '500', marginTop: 2 },
  estimateBanner: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: colors.secondary + '15',
    borderRadius: borderRadius.md, padding: 10,
  },
  estimateText: { flex: 1, fontSize: 13, color: colors.text, fontWeight: '500' },
  saveBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    backgroundColor: colors.primary, borderRadius: borderRadius.round,
    paddingVertical: 16,
  },
  saveBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
