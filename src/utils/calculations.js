// Mifflin-St Jeor Equation (more accurate than Harris-Benedict)
// weight: kg, height: cm, age: years, gender: 'male'|'female'
export const calculateBMR = (weight, height, age, gender) => {
  const base = 10 * weight + 6.25 * height - 5 * age;
  return gender === 'male' ? base + 5 : base - 161;
};

export const activityLevels = [
  { key: 'sedentary', label: 'Sedentary', description: 'Desk job, little exercise', multiplier: 1.2 },
  { key: 'light', label: 'Lightly Active', description: 'Light exercise 1–2 days/week', multiplier: 1.375 },
  { key: 'moderate', label: 'Moderately Active', description: 'Moderate exercise 3–5 days/week', multiplier: 1.55 },
  { key: 'very', label: 'Very Active', description: 'Hard exercise 6–7 days/week', multiplier: 1.725 },
  { key: 'extra', label: 'Extra Active', description: 'Physical job + training', multiplier: 1.9 },
];

export const calculateTDEE = (bmr, activityKey) => {
  const level = activityLevels.find(l => l.key === activityKey) || activityLevels[0];
  return Math.round(bmr * level.multiplier);
};

export const weightLossGoals = [
  { key: 'maintain', label: 'Maintain weight', weeklyLossKg: 0, deficit: 0 },
  { key: 'gentle', label: 'Lose 0.25 kg/week', weeklyLossKg: 0.25, deficit: 275 },
  { key: 'moderate', label: 'Lose 0.5 kg/week', weeklyLossKg: 0.5, deficit: 550 },
  { key: 'fast', label: 'Lose 0.75 kg/week', weeklyLossKg: 0.75, deficit: 825 },
  { key: 'veryFast', label: 'Lose 1 kg/week', weeklyLossKg: 1.0, deficit: 1100 },
];

export const calculateDailyCalorieTarget = (tdee, goalKey) => {
  const goal = weightLossGoals.find(g => g.key === goalKey) || weightLossGoals[0];
  // NHS minimum: 1200 kcal for women, 1500 for men (we use 1200 as safe floor)
  return Math.max(tdee - goal.deficit, 1200);
};

// Recommended macro split: 30% protein, 40% carbs, 30% fat
export const calculateMacroTargets = (calories) => ({
  protein: Math.round((calories * 0.30) / 4),
  carbs: Math.round((calories * 0.40) / 4),
  fat: Math.round((calories * 0.30) / 9),
});

export const calculateBMI = (weightKg, heightCm) => {
  const h = heightCm / 100;
  return +(weightKg / (h * h)).toFixed(1);
};

export const getBMICategory = (bmi) => {
  if (bmi < 18.5) return { label: 'Underweight', color: '#3B82F6' };
  if (bmi < 25.0) return { label: 'Healthy weight', color: '#22C55E' };
  if (bmi < 30.0) return { label: 'Overweight', color: '#F59E0B' };
  return { label: 'Obese', color: '#EF4444' };
};

export const estimateWeeksToGoal = (currentWeight, targetWeight, weeklyLossKg) => {
  if (!weeklyLossKg || weeklyLossKg <= 0) return null;
  const diff = currentWeight - targetWeight;
  if (diff <= 0) return null;
  return Math.ceil(diff / weeklyLossKg);
};

export const formatCalories = (cal) => Math.round(cal || 0).toLocaleString('en-GB');

export const round1 = (n) => Math.round((n || 0) * 10) / 10;
