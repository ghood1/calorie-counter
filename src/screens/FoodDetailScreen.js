import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity,
  Image, Alert, ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';

import { useApp } from '../context/AppContext';
import { nutrientsForGrams } from '../api/foodApi';
import { colors, spacing, borderRadius, shadow } from '../constants/theme';

const MEALS = [
  { key: 'breakfast', label: 'Breakfast', icon: 'sunny', color: '#FF9500' },
  { key: 'lunch',     label: 'Lunch',     icon: 'partly-sunny', color: '#34C759' },
  { key: 'dinner',    label: 'Dinner',    icon: 'moon', color: '#5B5BD6' },
  { key: 'snacks',    label: 'Snacks',    icon: 'cafe', color: '#FF2D55' },
];

const QUICK_SERVINGS = [
  { label: '1 serving', grams: null },
  { label: '100g', grams: 100 },
  { label: '150g', grams: 150 },
  { label: '200g', grams: 200 },
];

export default function FoodDetailScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const { food, mealType: initialMeal = 'breakfast' } = route.params;

  const { addFoodToMeal } = useApp();
  const [selectedMeal, setSelectedMeal] = useState(initialMeal);
  const [grams, setGrams] = useState(String(food.servingGrams || 100));
  const [adding, setAdding] = useState(false);

  const parsedGrams = parseFloat(grams) || 0;
  const nutrients = parsedGrams > 0 ? nutrientsForGrams(food, parsedGrams) : null;

  const handleAdd = async () => {
    if (parsedGrams <= 0) {
      Alert.alert('Invalid serving', 'Please enter a valid serving size.');
      return;
    }
    setAdding(true);
    await addFoodToMeal(selectedMeal, food, parsedGrams);
    setAdding(false);
    // Navigate back to home
    navigation.navigate('HomeTab', { screen: 'HomeScreen' });
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>Food Details</Text>
        <View style={{ width: 32 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: spacing.md }}>
        {/* Food hero */}
        <View style={[styles.card, styles.heroCard]}>
          {food.imageUrl ? (
            <Image source={{ uri: food.imageUrl }} style={styles.heroImage} />
          ) : (
            <View style={[styles.heroImage, styles.heroPlaceholder]}>
              <Ionicons name="fast-food" size={48} color="#CBD5E1" />
            </View>
          )}
          <View style={styles.heroInfo}>
            <Text style={styles.foodName}>{food.name}</Text>
            {food.brand ? <Text style={styles.foodBrand}>{food.brand}</Text> : null}
            {food.barcode ? (
              <View style={styles.barcodeTag}>
                <Ionicons name="barcode-outline" size={12} color={colors.textSecondary} />
                <Text style={styles.barcodeText}>{food.barcode}</Text>
              </View>
            ) : null}
          </View>
        </View>

        {/* Serving size */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Serving size (grams)</Text>
          <View style={styles.gramsRow}>
            <TextInput
              style={styles.gramsInput}
              value={grams}
              onChangeText={setGrams}
              keyboardType="decimal-pad"
              selectTextOnFocus
            />
            <Text style={styles.gramsUnit}>g</Text>
          </View>
          {/* Quick select */}
          <View style={styles.quickRow}>
            {QUICK_SERVINGS.map((s) => {
              const g = s.grams ?? food.servingGrams ?? 100;
              const active = parsedGrams === g;
              return (
                <TouchableOpacity
                  key={s.label}
                  style={[styles.quickChip, active && styles.quickChipActive]}
                  onPress={() => setGrams(String(g))}
                >
                  <Text style={[styles.quickChipText, active && styles.quickChipTextActive]}>
                    {s.grams ? s.label : `${s.label} (${food.servingGrams ?? 100}g)`}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Nutrition for this serving */}
        {nutrients && (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>
              Nutrition for {parsedGrams}g
            </Text>
            <View style={styles.calRow}>
              <Text style={styles.calValue}>{nutrients.calories}</Text>
              <Text style={styles.calLabel}>kcal</Text>
            </View>
            <View style={styles.macroGrid}>
              <MacroCell label="Protein" value={nutrients.protein} unit="g" color={colors.protein} />
              <MacroCell label="Carbs"   value={nutrients.carbs}   unit="g" color={colors.carbs} />
              <MacroCell label="Fat"     value={nutrients.fat}     unit="g" color={colors.fat} />
              <MacroCell label="Fibre"   value={nutrients.fiber}   unit="g" color={colors.fiber} />
            </View>
            <NutritionRow label="of which sugars" value={`${nutrients.sugars}g`} indent />
            <NutritionRow label="of which saturates" value={`${nutrients.saturates}g`} indent />
            <NutritionRow label="Salt" value={`${nutrients.salt}g`} />
          </View>
        )}

        {/* Per 100g breakdown */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Nutrition per 100g</Text>
          <NutritionRow label="Energy" value={`${food.caloriesPer100g} kcal`} bold />
          <NutritionRow label="Protein" value={`${food.proteinPer100g}g`} />
          <NutritionRow label="Carbohydrates" value={`${food.carbsPer100g}g`} />
          <NutritionRow label="  of which sugars" value={`${food.sugarsPer100g}g`} indent />
          <NutritionRow label="Fat" value={`${food.fatPer100g}g`} />
          <NutritionRow label="  of which saturates" value={`${food.saturatesPer100g}g`} indent />
          <NutritionRow label="Fibre" value={`${food.fiberPer100g}g`} />
          <NutritionRow label="Salt" value={`${food.saltPer100g}g`} last />
        </View>

        {/* Meal selector */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Add to meal</Text>
          <View style={styles.mealGrid}>
            {MEALS.map((m) => (
              <TouchableOpacity
                key={m.key}
                style={[
                  styles.mealChip,
                  selectedMeal === m.key && { backgroundColor: m.color, borderColor: m.color },
                ]}
                onPress={() => setSelectedMeal(m.key)}
              >
                <Ionicons
                  name={m.icon}
                  size={16}
                  color={selectedMeal === m.key ? '#fff' : m.color}
                />
                <Text
                  style={[
                    styles.mealChipText,
                    { color: selectedMeal === m.key ? '#fff' : colors.text },
                  ]}
                >
                  {m.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Add button */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.addBtn, (parsedGrams <= 0 || adding) && { opacity: 0.5 }]}
          onPress={handleAdd}
          disabled={parsedGrams <= 0 || adding}
          activeOpacity={0.8}
        >
          {adding
            ? <ActivityIndicator color="#fff" />
            : <>
                <Ionicons name="add-circle" size={22} color="#fff" />
                <Text style={styles.addBtnText}>
                  Add {nutrients?.calories ?? 0} kcal to {capitalize(selectedMeal)}
                </Text>
              </>
          }
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

function MacroCell({ label, value, unit, color }) {
  return (
    <View style={styles.macroCell}>
      <Text style={[styles.macroCellValue, { color }]}>{value}{unit}</Text>
      <Text style={styles.macroCellLabel}>{label}</Text>
    </View>
  );
}

function NutritionRow({ label, value, bold, indent, last }) {
  return (
    <View style={[styles.nutritionRow, last && { borderBottomWidth: 0 }]}>
      <Text style={[styles.nutritionLabel, bold && { fontWeight: '700' }, indent && { paddingLeft: 12, color: colors.textSecondary }]}>
        {label}
      </Text>
      <Text style={[styles.nutritionValue, bold && { fontWeight: '700' }]}>{value}</Text>
    </View>
  );
}

const capitalize = (s) => s.charAt(0).toUpperCase() + s.slice(1);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: spacing.md, paddingVertical: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  backBtn: { width: 32, padding: 2 },
  headerTitle: { flex: 1, fontSize: 17, fontWeight: '700', color: colors.text, textAlign: 'center' },
  card: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    marginBottom: spacing.md,
    ...shadow.sm,
  },
  heroCard: { flexDirection: 'row', alignItems: 'center' },
  heroImage: { width: 80, height: 80, borderRadius: 12, marginRight: 14 },
  heroPlaceholder: {
    backgroundColor: '#F8FAFC',
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: colors.border,
  },
  heroInfo: { flex: 1 },
  foodName: { fontSize: 16, fontWeight: '700', color: colors.text, lineHeight: 22 },
  foodBrand: { fontSize: 13, color: colors.textSecondary, marginTop: 2 },
  barcodeTag: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    marginTop: 6,
  },
  barcodeText: { fontSize: 11, color: colors.textSecondary },
  sectionTitle: {
    fontSize: 13, fontWeight: '700', color: colors.textSecondary,
    textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 10,
  },
  gramsRow: {
    flexDirection: 'row', alignItems: 'center',
    borderWidth: 1.5, borderColor: colors.primary,
    borderRadius: borderRadius.md, overflow: 'hidden',
    marginBottom: 10,
  },
  gramsInput: {
    flex: 1, fontSize: 22, fontWeight: '700',
    color: colors.text, paddingHorizontal: spacing.md, paddingVertical: 10,
  },
  gramsUnit: {
    fontSize: 16, fontWeight: '600', color: colors.textSecondary,
    paddingHorizontal: spacing.md,
  },
  quickRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  quickChip: {
    paddingHorizontal: 12, paddingVertical: 6,
    borderRadius: borderRadius.round,
    borderWidth: 1.5, borderColor: colors.border,
  },
  quickChipActive: { backgroundColor: colors.primaryLight, borderColor: colors.primary },
  quickChipText: { fontSize: 12, fontWeight: '600', color: colors.textSecondary },
  quickChipTextActive: { color: colors.primary },
  calRow: { flexDirection: 'row', alignItems: 'baseline', gap: 4, marginBottom: 14 },
  calValue: { fontSize: 40, fontWeight: '800', color: colors.calories, letterSpacing: -1 },
  calLabel: { fontSize: 16, color: colors.textSecondary, fontWeight: '500' },
  macroGrid: {
    flexDirection: 'row', justifyContent: 'space-around',
    backgroundColor: '#F8FAFC', borderRadius: borderRadius.md,
    padding: spacing.md, marginBottom: spacing.md,
  },
  macroCell: { alignItems: 'center' },
  macroCellValue: { fontSize: 17, fontWeight: '800', letterSpacing: -0.3 },
  macroCellLabel: { fontSize: 11, color: colors.textSecondary, fontWeight: '500', marginTop: 2 },
  nutritionRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  nutritionLabel: { fontSize: 14, color: colors.text, fontWeight: '500' },
  nutritionValue: { fontSize: 14, color: colors.textSecondary, fontWeight: '500' },
  mealGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  mealChip: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: 14, paddingVertical: 8,
    borderRadius: borderRadius.round,
    borderWidth: 1.5, borderColor: colors.border,
    backgroundColor: '#fff',
  },
  mealChipText: { fontSize: 13, fontWeight: '600' },
  footer: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    backgroundColor: '#fff',
    paddingHorizontal: spacing.md, paddingVertical: 12,
    borderTopWidth: 1, borderTopColor: colors.border,
  },
  addBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    backgroundColor: colors.primary,
    borderRadius: borderRadius.round,
    paddingVertical: 15,
  },
  addBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
