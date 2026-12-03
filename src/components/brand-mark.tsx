import { StyleSheet, View } from 'react-native';

import { Icon } from '@/components/icon';
import { colors, radius, shadows } from '@/theme';

interface BrandMarkProps {
  size?: number;
  light?: boolean;
}

export function BrandMark({ size = 56, light = false }: BrandMarkProps) {
  return (
    <View
      style={[
        styles.base,
        {
          width: size,
          height: size,
          borderRadius: Math.round(size * 0.3),
          backgroundColor: light ? colors.lime : colors.hero1,
        },
      ]}>
      <Icon
        name="wallet"
        size={Math.round(size * 0.48)}
        color={light ? colors.hero1 : colors.lime}
      />
      <View
        style={[
          styles.coin,
          {
            width: Math.round(size * 0.2),
            height: Math.round(size * 0.2),
            borderRadius: size,
            backgroundColor: light ? colors.hero1 : colors.lime,
            borderColor: light ? colors.lime : colors.hero1,
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.floating,
  },
  coin: {
    position: 'absolute',
    right: '22%',
    bottom: '24%',
    borderWidth: 2,
  },
});

export const brandRadius = radius.lg;
