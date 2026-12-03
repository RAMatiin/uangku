import { Pressable, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';

import { Icon, type IconName } from '@/components/icon';
import { Text } from '@/components/text';
import { colors, radius } from '@/theme';

interface ChipProps {
  label: string;
  active?: boolean;
  onPress?: () => void;
  icon?: IconName;
  style?: StyleProp<ViewStyle>;
}

export function Chip({ label, active = false, onPress, icon, style }: ChipProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        active ? styles.active : styles.inactive,
        pressed && styles.pressed,
        style,
      ]}>
      {icon ? (
        <Icon name={icon} size={14} color={active ? colors.white : colors.inkSoft} />
      ) : null}
      <Text
        variant="captionMedium"
        color={active ? colors.white : colors.inkSoft}
        numberOfLines={1}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    minHeight: 34,
    paddingHorizontal: 13,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  active: {
    backgroundColor: colors.hero1,
    borderColor: colors.hero1,
  },
  inactive: {
    backgroundColor: colors.surface,
    borderColor: colors.line,
  },
  pressed: {
    opacity: 0.7,
  },
});
