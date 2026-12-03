import { StyleSheet, View } from 'react-native';

import { colors, radius } from '@/theme';

interface ProgressBarProps {
  value: number;
  color?: string;
  height?: number;
  trackColor?: string;
}

export function ProgressBar({
  value,
  color = colors.primary,
  height = 8,
  trackColor = colors.surfaceAlt,
}: ProgressBarProps) {
  const width = Math.max(0, Math.min(100, Number.isFinite(value) ? value : 0));

  return (
    <View style={[styles.track, { height, backgroundColor: trackColor }]}>
      <View
        style={[
          styles.fill,
          {
            width: `${width}%`,
            backgroundColor: color,
            height,
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    width: '100%',
    borderRadius: radius.pill,
    overflow: 'hidden',
  },
  fill: {
    borderRadius: radius.pill,
  },
});
