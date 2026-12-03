import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from 'react-native';

import { Icon, type IconName } from '@/components/icon';
import { Text } from '@/components/text';
import { colors, fonts, radius } from '@/theme';

type ButtonVariant = 'primary' | 'secondary' | 'soft' | 'ghost' | 'lime' | 'danger';

interface ButtonProps {
  label: string;
  onPress?: () => void;
  variant?: ButtonVariant;
  size?: 'md' | 'sm';
  loading?: boolean;
  disabled?: boolean;
  icon?: IconName;
  iconPosition?: 'left' | 'right';
  fullWidth?: boolean;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
}

const variantStyles: Record<ButtonVariant, { background: string; border: string; text: string }> = {
  primary: { background: colors.primaryDark, border: colors.primaryDark, text: colors.white },
  secondary: { background: colors.surface, border: colors.lineStrong, text: colors.ink },
  soft: { background: colors.primarySoft, border: colors.primarySoft, text: colors.primaryDark },
  ghost: { background: 'transparent', border: 'transparent', text: colors.inkSoft },
  lime: { background: colors.lime, border: colors.lime, text: colors.hero1 },
  danger: { background: colors.danger, border: colors.danger, text: colors.white },
};

export function Button({
  label,
  onPress,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  icon,
  iconPosition = 'left',
  fullWidth = true,
  style,
  textStyle,
}: ButtonProps) {
  const palette = variantStyles[variant];
  const isDisabled = disabled || loading;
  const iconColor = palette.text;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        size === 'sm' ? styles.small : styles.medium,
        {
          backgroundColor: palette.background,
          borderColor: palette.border,
          opacity: isDisabled ? 0.55 : pressed ? 0.82 : 1,
        },
        fullWidth ? styles.fullWidth : styles.autoWidth,
        style,
      ]}>
      {loading ? (
        <ActivityIndicator color={iconColor} size="small" />
      ) : (
        <>
          {icon && iconPosition === 'left' ? <Icon name={icon} size={18} color={iconColor} /> : null}
          <Text
            variant={size === 'sm' ? 'bodySemibold' : 'title'}
            color={palette.text}
            style={[styles.label, textStyle]}>
            {label}
          </Text>
          {icon && iconPosition === 'right' ? <Icon name={icon} size={18} color={iconColor} /> : null}
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: radius.md,
    borderWidth: 1,
    paddingHorizontal: 18,
  },
  medium: {
    minHeight: 52,
    paddingVertical: 12,
  },
  small: {
    minHeight: 42,
    paddingVertical: 9,
    borderRadius: radius.sm,
  },
  fullWidth: {
    alignSelf: 'stretch',
  },
  autoWidth: {
    alignSelf: 'flex-start',
  },
  label: {
    fontFamily: fonts.semibold,
    textAlign: 'center',
  },
});
