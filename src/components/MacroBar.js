import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function MacroBar({ label, current = 0, target = 100, color, unit = 'g' }) {
  const progress = Math.min(current / Math.max(target, 1), 1);
  const isOver = current > target;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.label}>{label}</Text>
        <Text style={styles.values}>
          <Text style={[styles.current, { color: isOver ? '#EF4444' : color }]}>
            {Math.round(current)}{unit}
          </Text>
          <Text style={styles.separator}> / </Text>
          <Text style={styles.target}>{Math.round(target)}{unit}</Text>
        </Text>
      </View>
      <View style={styles.track}>
        <View
          style={[
            styles.fill,
            {
              width: `${Math.min(progress * 100, 100)}%`,
              backgroundColor: isOver ? '#EF4444' : color,
            },
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 6,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1A1A2E',
  },
  values: {
    fontSize: 12,
  },
  current: {
    fontWeight: '700',
  },
  separator: {
    color: '#CBD5E1',
  },
  target: {
    color: '#94A3B8',
    fontWeight: '500',
  },
  track: {
    height: 6,
    backgroundColor: '#F1F5F9',
    borderRadius: 3,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 3,
  },
});
