import { StyleSheet, View } from 'react-native';

import { Icon, type IconName } from '@/components/icon';
import { colors, withAlpha } from '@/theme';

interface CategoryBadgeProps {
  icon?: string | null;
  color?: string | null;
  size?: number;
  name?: IconName;
}

export function CategoryBadge({ icon, color, size = 44, name }: CategoryBadgeProps) {
  const tint = color ?? colors.muted;
  const iconName = (name ?? (icon as IconName | null) ?? 'pricetag-outline') as IconName;

  return (
    <View
      style={[
        styles.base,
        {
          width: size,
          height: size,
          borderRadius: Math.round(size * 0.34),
          backgroundColor: withAlpha(tint, 0.14),
        },
      ]}>
      <Icon name={iconName} size={Math.round(size * 0.48)} color={tint} />
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.white,
  },
});
