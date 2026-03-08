import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  saveProfile, loadProfile,
  saveDayLog, loadDayLog,
  addRecentFood, loadRecentFoods,
  getTodayString,
} from '../utils/storage';
import {
  calculateBMR, calculateTDEE, calculateDailyCalorieTarget, calculateMacroTargets,
} from '../utils/calculations';
import { nutrientsForGrams } from '../api/foodApi';

const AppContext = createContext(null);

export const AppProvider = ({ children }) => {
  const [profile, setProfile] = useState(null);
  const [todayLog, setTodayLog] = useState({
    meals: { breakfast: [], lunch: [], dinner: [], snacks: [] },
  });
  const [recentFoods, setRecentFoods] = useState([]);
  const [selectedDate, setSelectedDate] = useState(getTodayString());
  const [isLoading, setIsLoading] = useState(true);

  // ── Derived targets ──────────────────────────────────────
  const calorieTarget = (() => {
    if (!profile) return 2000;
    const bmr = calculateBMR(profile.weight, profile.height, profile.age, profile.gender);
    const tdee = calculateTDEE(bmr, profile.activityLevel);
    return calculateDailyCalorieTarget(tdee, profile.weightLossGoal);
  })();

  const macroTargets = calculateMacroTargets(calorieTarget);

  // ── Totals for the selected day ──────────────────────────
  const totals = Object.values(todayLog.meals)
    .flat()
    .reduce(
      (acc, item) => ({
        calories: acc.calories + (item.calories || 0),
        protein: +(acc.protein + (item.protein || 0)).toFixed(1),
        carbs: +(acc.carbs + (item.carbs || 0)).toFixed(1),
        fat: +(acc.fat + (item.fat || 0)).toFixed(1),
        fiber: +(acc.fiber + (item.fiber || 0)).toFixed(1),
      }),
      { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 }
    );

  // ── Initialisation ───────────────────────────────────────
  useEffect(() => {
    (async () => {
      const [savedProfile, savedLog, savedRecent] = await Promise.all([
        loadProfile(),
        loadDayLog(getTodayString()),
        loadRecentFoods(),
      ]);
      if (savedProfile) setProfile(savedProfile);
      setTodayLog(savedLog);
      setRecentFoods(savedRecent);
      setIsLoading(false);
    })();
  }, []);

  // Reload log when date changes
  useEffect(() => {
    loadDayLog(selectedDate).then(setTodayLog);
  }, [selectedDate]);

  // ── Actions ──────────────────────────────────────────────
  const updateProfile = async (newProfile) => {
    setProfile(newProfile);
    await saveProfile(newProfile);
  };

  const addFoodToMeal = useCallback(async (mealType, food, grams) => {
    const nutrients = nutrientsForGrams(food, grams);
    const entry = {
      id: `${Date.now()}_${Math.random().toString(36).slice(2)}`,
      foodId: food.id,
      name: food.name,
      brand: food.brand,
      grams,
      ...nutrients,
      addedAt: new Date().toISOString(),
    };

    setTodayLog((prev) => {
      const updated = {
        ...prev,
        meals: {
          ...prev.meals,
          [mealType]: [...(prev.meals[mealType] || []), entry],
        },
      };
      saveDayLog(selectedDate, updated);
      return updated;
    });

    // Update recent foods list
    await addRecentFood(food);
    setRecentFoods((prev) => {
      const filtered = prev.filter((f) => f.id !== food.id);
      return [food, ...filtered].slice(0, 25);
    });

    return entry;
  }, [selectedDate]);

  const removeFoodFromMeal = useCallback(async (mealType, entryId) => {
    setTodayLog((prev) => {
      const updated = {
        ...prev,
        meals: {
          ...prev.meals,
          [mealType]: prev.meals[mealType].filter((item) => item.id !== entryId),
        },
      };
      saveDayLog(selectedDate, updated);
      return updated;
    });
  }, [selectedDate]);

  return (
    <AppContext.Provider
      value={{
        profile, updateProfile,
        todayLog, selectedDate, setSelectedDate,
        recentFoods,
        calorieTarget, macroTargets, totals,
        addFoodToMeal, removeFoodFromMeal,
        isLoading,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
};
