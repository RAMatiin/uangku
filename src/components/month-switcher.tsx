import { Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/icon';
import { Text } from '@/components/text';
import { monthLabel } from '@/lib/dates';
import { colors, radius } from '@/theme';

interface MonthSwitcherProps {
  value: Date;
  onChange: (value: Date) => void;
  allowNext?: boolean;
  compact?: boolean;
}

export function MonthSwitcher({
  value,
  onChange,
  allowNext = false,
  compact = false,
}: MonthSwitcherProps) {
  return (
    <View style={[styles.wrap, compact && styles.wrapCompact]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Bulan sebelumnya"
        hitSlop={6}
        onPress={() => onChange(new Date(value.getFullYear(), value.getMonth() - 1, 1))}
        style={({ pressed }) => [styles.button, pressed && styles.pressed]}>
        <Icon name="chevron-back" size={17} color={colors.inkSoft} />
      </Pressable>
      <Text variant="bodySemibold" style={styles.label}>
        {monthLabel(value)}
      </Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Bulan berikutnya"
        disabled={!allowNext}
        hitSlop={6}
        onPress={() => onChange(new Date(value.getFullYear(), value.getMonth() + 1, 1))}
        style={({ pressed }) => [
          styles.button,
          !allowNext && styles.disabled,
          pressed && styles.pressed,
        ]}>
        <Icon name="chevron-forward" size={17} color={allowNext ? colors.inkSoft : colors.lineStrong} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 4,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.pill,
    padding: 4,
  },
  wrapCompact: {
    paddingVertical: 2,
  },
  button: {
    width: 30,
    height: 30,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    minWidth: 108,
    textAlign: 'center',
  },
  pressed: {
    backgroundColor: colors.surfaceAlt,
  },
  disabled: {
    opacity: 0.5,
  },
});
