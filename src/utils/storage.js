import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
  PROFILE: '@cc_profile',
  LOGS: '@cc_logs',
  RECENT_FOODS: '@cc_recent',
};

// ── Profile ──────────────────────────────────────────────
export const saveProfile = async (profile) => {
  await AsyncStorage.setItem(KEYS.PROFILE, JSON.stringify(profile));
};

export const loadProfile = async () => {
  const raw = await AsyncStorage.getItem(KEYS.PROFILE);
  return raw ? JSON.parse(raw) : null;
};

// ── Food Logs (keyed by ISO date string "YYYY-MM-DD") ─────
const emptyDayLog = () => ({
  meals: { breakfast: [], lunch: [], dinner: [], snacks: [] },
});

export const loadAllLogs = async () => {
  const raw = await AsyncStorage.getItem(KEYS.LOGS);
  return raw ? JSON.parse(raw) : {};
};

export const loadDayLog = async (dateStr) => {
  const all = await loadAllLogs();
  return all[dateStr] ?? emptyDayLog();
};

export const saveDayLog = async (dateStr, log) => {
  const all = await loadAllLogs();
  all[dateStr] = log;
  await AsyncStorage.setItem(KEYS.LOGS, JSON.stringify(all));
};

// ── Recent Foods ──────────────────────────────────────────
export const loadRecentFoods = async () => {
  const raw = await AsyncStorage.getItem(KEYS.RECENT_FOODS);
  return raw ? JSON.parse(raw) : [];
};

export const addRecentFood = async (food) => {
  const recent = await loadRecentFoods();
  const filtered = recent.filter((f) => f.id !== food.id);
  const updated = [food, ...filtered].slice(0, 25);
  await AsyncStorage.setItem(KEYS.RECENT_FOODS, JSON.stringify(updated));
};

// ── Date Helpers ──────────────────────────────────────────
export const getTodayString = () => new Date().toISOString().split('T')[0];

export const getDateString = (daysAgo = 0) => {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString().split('T')[0];
};

export const formatDisplayDate = (dateStr) => {
  const today = getTodayString();
  const yesterday = getDateString(1);
  if (dateStr === today) return 'Today';
  if (dateStr === yesterday) return 'Yesterday';
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
};
