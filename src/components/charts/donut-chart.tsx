import { StyleSheet, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { Text } from '@/components/text';
import { colors } from '@/theme';

export interface DonutSlice {
  label: string;
  value: number;
  color: string;
}

interface DonutChartProps {
  data: DonutSlice[];
  size?: number;
  thickness?: number;
  centerLabel?: string;
  centerValue?: string;
}

export function DonutChart({
  data,
  size = 176,
  thickness = 20,
  centerLabel,
  centerValue,
}: DonutChartProps) {
  const total = data.reduce((sum, slice) => sum + slice.value, 0);
  const radius = (size - thickness) / 2;
  const circumference = 2 * Math.PI * radius;
  let cumulative = 0;

  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size}>
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={colors.surfaceAlt}
          strokeWidth={thickness}
          fill="none"
        />
        {total > 0
          ? data.map((slice) => {
              const fraction = slice.value / total;
              const dash = Math.max(fraction * circumference - 2.5, 0);
              const offset = -cumulative * circumference;
              cumulative += fraction;
              return (
                <Circle
                  key={`${slice.label}-${slice.color}`}
                  cx={size / 2}
                  cy={size / 2}
                  r={radius}
                  stroke={slice.color}
                  strokeWidth={thickness}
                  strokeDasharray={`${dash} ${Math.max(circumference - dash, 0)}`}
                  strokeDashoffset={offset}
                  strokeLinecap="butt"
                  fill="none"
                  rotation={-90}
                  origin={`${size / 2}, ${size / 2}`}
                />
              );
            })
          : null}
      </Svg>
      <View style={styles.center}>
        {centerLabel ? (
          <Text variant="caption" color={colors.muted} align="center">
            {centerLabel}
          </Text>
        ) : null}
        {centerValue ? (
          <Text variant="bodySemibold" align="center" numberOfLines={1} style={styles.value}>
            {centerValue}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 30,
  },
  value: {
    marginTop: 2,
  },
});
