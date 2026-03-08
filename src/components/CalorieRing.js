import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { colors } from '../constants/theme';

export default function CalorieRing({ consumed = 0, target = 2000, size = 160 }) {
  const strokeWidth = 14;
  const radius = (size - strokeWidth * 2) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = Math.min(consumed / Math.max(target, 1), 1);
  const dashOffset = circumference * (1 - progress);
  const isOver = consumed > target;
  const ringColor = isOver ? colors.danger : colors.primary;

  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg
        width={size}
        height={size}
        style={StyleSheet.absoluteFill}
      >
        {/* Track */}
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={colors.border}
          strokeWidth={strokeWidth}
          fill="none"
        />
        {/* Progress */}
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={ringColor}
          strokeWidth={strokeWidth}
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          strokeLinecap="round"
          transform={`rotate(-90, ${size / 2}, ${size / 2})`}
        />
      </Svg>

      {/* Center text */}
      <View style={styles.center}>
        <Text style={[styles.consumed, { color: ringColor }]}>
          {Math.round(consumed).toLocaleString('en-GB')}
        </Text>
        <Text style={styles.unit}>kcal eaten</Text>
        <View style={styles.divider} />
        <Text style={[styles.remaining, { color: isOver ? colors.danger : colors.textSecondary }]}>
          {isOver ? '+' : ''}{Math.abs(Math.round(target - consumed)).toLocaleString('en-GB')}
        </Text>
        <Text style={styles.unit}>{isOver ? 'over goal' : 'remaining'}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    alignItems: 'center',
  },
  consumed: {
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  unit: {
    fontSize: 10,
    color: '#94A3B8',
    fontWeight: '500',
    marginTop: 1,
  },
  divider: {
    width: 28,
    height: 1,
    backgroundColor: '#E2E8F0',
    marginVertical: 4,
  },
  remaining: {
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
});
