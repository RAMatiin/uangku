import { StyleSheet, View, type DimensionValue, type StyleProp, type ViewStyle } from 'react-native';

import { colors, radius } from '@/theme';

interface SkeletonProps {
  width?: DimensionValue;
  height?: number;
  radiusValue?: number;
  style?: StyleProp<ViewStyle>;
}

export function Skeleton({ width = '100%', height = 14, radiusValue = 8, style }: SkeletonProps) {
  return (
    <View
      style={[
        styles.base,
        { width, height, borderRadius: radiusValue },
        style,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  base: {
    backgroundColor: colors.skeleton,
    borderRadius: radius.sm,
  },
});
