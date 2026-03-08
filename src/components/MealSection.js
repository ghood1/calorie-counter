import React, { useState } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { colors, borderRadius, shadow, spacing } from '../constants/theme';

const MEAL_META = {
  breakfast: { icon: 'sunny', color: '#FF9500' },
  lunch:     { icon: 'partly-sunny', color: '#34C759' },
  dinner:    { icon: 'moon', color: '#5B5BD6' },
  snacks:    { icon: 'cafe', color: '#FF2D55' },
};

export default function MealSection({ mealKey, label, onAddFood }) {
  const { todayLog, removeFoodFromMeal } = useApp();
  const foods = todayLog.meals[mealKey] || [];
  const [expanded, setExpanded] = useState(true);
  const meta = MEAL_META[mealKey] || { icon: 'restaurant', color: colors.primary };

  const mealCalories = foods.reduce((sum, f) => sum + (f.calories || 0), 0);

  const handleDelete = (entry) => {
    Alert.alert(
      'Remove food',
      `Remove "${entry.name}" from ${label}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => removeFoodFromMeal(mealKey, entry.id),
        },
      ]
    );
  };

  return (
    <View style={styles.card}>
      {/* Header row */}
      <TouchableOpacity
        style={styles.header}
        onPress={() => setExpanded((e) => !e)}
        activeOpacity={0.7}
      >
        <View style={[styles.iconBadge, { backgroundColor: meta.color + '20' }]}>
          <Ionicons name={meta.icon} size={18} color={meta.color} />
        </View>
        <Text style={styles.mealLabel}>{label}</Text>
        <View style={styles.headerRight}>
          {mealCalories > 0 && (
            <Text style={styles.mealCalories}>{Math.round(mealCalories)} kcal</Text>
          )}
          <Ionicons
            name={expanded ? 'chevron-up' : 'chevron-down'}
            size={16}
            color={colors.textSecondary}
            style={{ marginLeft: 4 }}
          />
        </View>
      </TouchableOpacity>

      {/* Food list */}
      {expanded && (
        <View style={styles.body}>
          {foods.length === 0 ? (
            <Text style={styles.empty}>No foods logged yet</Text>
          ) : (
            foods.map((entry) => (
              <View key={entry.id} style={styles.foodRow}>
                <View style={styles.foodInfo}>
                  <Text style={styles.foodName} numberOfLines={1}>{entry.name}</Text>
                  {entry.brand ? (
                    <Text style={styles.foodBrand} numberOfLines={1}>{entry.brand}</Text>
                  ) : null}
                  <Text style={styles.foodGrams}>{entry.grams} g</Text>
                </View>
                <View style={styles.foodRight}>
                  <Text style={styles.foodCalories}>{Math.round(entry.calories)}</Text>
                  <Text style={styles.foodKcal}>kcal</Text>
                </View>
                <TouchableOpacity
                  style={styles.deleteBtn}
                  onPress={() => handleDelete(entry)}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  <Ionicons name="close-circle" size={20} color="#CBD5E1" />
                </TouchableOpacity>
              </View>
            ))
          )}

          {/* Add food button */}
          <TouchableOpacity style={styles.addBtn} onPress={onAddFood} activeOpacity={0.7}>
            <Ionicons name="add" size={18} color={meta.color} />
            <Text style={[styles.addBtnText, { color: meta.color }]}>Add food</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    marginBottom: spacing.sm,
    ...shadow.sm,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
  },
  iconBadge: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  mealLabel: {
    flex: 1,
    fontSize: 15,
    fontWeight: '700',
    color: colors.text,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  mealCalories: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  body: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingBottom: 4,
  },
  empty: {
    fontSize: 13,
    color: '#B0BEC5',
    textAlign: 'center',
    paddingVertical: 12,
    fontStyle: 'italic',
  },
  foodRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  foodInfo: {
    flex: 1,
    marginRight: 8,
  },
  foodName: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
  },
  foodBrand: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 1,
  },
  foodGrams: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 1,
  },
  foodRight: {
    alignItems: 'flex-end',
    marginRight: 8,
  },
  foodCalories: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text,
  },
  foodKcal: {
    fontSize: 10,
    color: colors.textSecondary,
  },
  deleteBtn: {
    padding: 2,
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    gap: 4,
  },
  addBtnText: {
    fontSize: 14,
    fontWeight: '600',
  },
});
