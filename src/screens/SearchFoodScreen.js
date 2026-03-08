import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View, Text, TextInput, FlatList, StyleSheet, TouchableOpacity,
  ActivityIndicator, Image, Keyboard,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';

import { searchFoods } from '../api/foodApi';
import { useApp } from '../context/AppContext';
import { colors, spacing, borderRadius, shadow } from '../constants/theme';

export default function SearchFoodScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const mealType = route.params?.mealType || 'breakfast';

  const { recentFoods } = useApp();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const debounceRef = useRef(null);

  const doSearch = useCallback(async (q) => {
    if (!q.trim()) {
      setResults([]);
      setSearched(false);
      return;
    }
    setLoading(true);
    setSearched(true);
    const res = await searchFoods(q.trim());
    setResults(res.foods || []);
    setLoading(false);
  }, []);

  useEffect(() => {
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => doSearch(query), 500);
    return () => clearTimeout(debounceRef.current);
  }, [query, doSearch]);

  const openDetail = (food) => {
    Keyboard.dismiss();
    navigation.navigate('FoodDetailScreen', { food, mealType });
  };

  const listData = query.trim() ? results : recentFoods;
  const showRecent = !query.trim() && recentFoods.length > 0;

  const renderItem = ({ item }) => (
    <TouchableOpacity style={styles.resultRow} onPress={() => openDetail(item)} activeOpacity={0.7}>
      {item.imageUrl ? (
        <Image source={{ uri: item.imageUrl }} style={styles.thumb} />
      ) : (
        <View style={[styles.thumb, styles.thumbPlaceholder]}>
          <Ionicons name="fast-food-outline" size={20} color="#CBD5E1" />
        </View>
      )}
      <View style={styles.resultInfo}>
        <Text style={styles.resultName} numberOfLines={1}>{item.name}</Text>
        {item.brand ? <Text style={styles.resultBrand} numberOfLines={1}>{item.brand}</Text> : null}
        <Text style={styles.resultMacros}>
          {item.caloriesPer100g} kcal · P: {item.proteinPer100g}g · C: {item.carbsPer100g}g · F: {item.fatPer100g}g
        </Text>
        <Text style={styles.per100}>per 100g</Text>
      </View>
      <Ionicons name="chevron-forward" size={18} color="#CBD5E1" />
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.title}>Add to {capitalize(mealType)}</Text>
      </View>

      {/* Search bar */}
      <View style={styles.searchBar}>
        <Ionicons name="search" size={18} color={colors.textSecondary} style={{ marginRight: 8 }} />
        <TextInput
          style={styles.input}
          placeholder="Search UK foods or brands…"
          placeholderTextColor="#94A3B8"
          value={query}
          onChangeText={setQuery}
          autoFocus
          returnKeyType="search"
          onSubmitEditing={() => doSearch(query)}
        />
        {query.length > 0 && (
          <TouchableOpacity onPress={() => { setQuery(''); setResults([]); setSearched(false); }}>
            <Ionicons name="close-circle" size={18} color="#CBD5E1" />
          </TouchableOpacity>
        )}
      </View>

      {/* Scan shortcut */}
      <TouchableOpacity
        style={styles.scanRow}
        onPress={() => navigation.navigate('ScanTab', {
          screen: 'ScanBarcodeScreen',
          params: { mealType },
        })}
        activeOpacity={0.7}
      >
        <View style={styles.scanIcon}>
          <Ionicons name="barcode-outline" size={20} color={colors.primary} />
        </View>
        <Text style={styles.scanText}>Scan a barcode instead</Text>
        <Ionicons name="chevron-forward" size={16} color={colors.textSecondary} />
      </TouchableOpacity>

      {/* Results / states */}
      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.loadingText}>Searching UK food database…</Text>
        </View>
      ) : (
        <FlatList
          data={listData}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          ListHeaderComponent={
            showRecent ? <Text style={styles.sectionHeader}>Recent foods</Text> : null
          }
          ListEmptyComponent={
            searched && !loading ? (
              <View style={styles.center}>
                <Ionicons name="search-outline" size={48} color="#CBD5E1" />
                <Text style={styles.emptyTitle}>No results found</Text>
                <Text style={styles.emptySubtitle}>
                  Try a different search term or scan the barcode
                </Text>
              </View>
            ) : null
          }
          contentContainerStyle={{ padding: spacing.md, paddingTop: 4 }}
          keyboardShouldPersistTaps="handled"
          ItemSeparatorComponent={() => <View style={styles.separator} />}
        />
      )}
    </SafeAreaView>
  );
}

const capitalize = (s) => s.charAt(0).toUpperCase() + s.slice(1);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  backBtn: { marginRight: 12, padding: 2 },
  title: { fontSize: 17, fontWeight: '700', color: colors.text },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    marginHorizontal: spacing.md,
    marginTop: spacing.md,
    marginBottom: spacing.sm,
    borderRadius: borderRadius.round,
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    ...shadow.sm,
  },
  input: {
    flex: 1,
    fontSize: 15,
    color: colors.text,
  },
  scanRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    marginHorizontal: spacing.md,
    marginBottom: spacing.md,
    borderRadius: borderRadius.md,
    padding: 12,
    ...shadow.sm,
  },
  scanIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  scanText: { flex: 1, fontSize: 14, fontWeight: '600', color: colors.text },
  sectionHeader: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textSecondary,
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  resultRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    padding: 12,
    ...shadow.sm,
  },
  thumb: {
    width: 50,
    height: 50,
    borderRadius: 10,
    marginRight: 12,
  },
  thumbPlaceholder: {
    backgroundColor: '#F8FAFC',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  resultInfo: { flex: 1, marginRight: 8 },
  resultName: { fontSize: 14, fontWeight: '700', color: colors.text, marginBottom: 2 },
  resultBrand: { fontSize: 12, color: colors.textSecondary, marginBottom: 2 },
  resultMacros: { fontSize: 12, color: colors.primary, fontWeight: '500' },
  per100: { fontSize: 10, color: '#94A3B8', marginTop: 1 },
  separator: { height: 8 },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 60,
    paddingHorizontal: spacing.lg,
  },
  loadingText: { marginTop: 12, color: colors.textSecondary, fontSize: 14 },
  emptyTitle: { fontSize: 17, fontWeight: '700', color: colors.text, marginTop: 12 },
  emptySubtitle: { fontSize: 14, color: colors.textSecondary, textAlign: 'center', marginTop: 6 },
});
