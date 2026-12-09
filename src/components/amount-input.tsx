import { useWindowDimensions } from 'react-native';
import { StyleSheet, TextInput, View, type StyleProp, type ViewStyle } from 'react-native';

import { Text } from '@/components/text';
import { formatNumber } from '@/lib/format';
import { colors, fonts, radius } from '@/theme';

interface AmountInputProps {
  value: number;
  onChange: (value: number) => void;
  autoFocus?: boolean;
  error?: string;
  containerStyle?: StyleProp<ViewStyle>;
}

export function AmountInput({
  value,
  onChange,
  autoFocus = false,
  error,
  containerStyle,
}: AmountInputProps) {
  const { width } = useWindowDimensions();
  const amountFontSize = width < 360 ? 24 : width < 400 ? 27 : 30;

  return (
    <View style={containerStyle}>
      <View style={[styles.field, error ? styles.fieldError : null]}>
        <Text variant="h3" color={colors.muted} style={styles.currency}>
          Rp
        </Text>
        <TextInput
          value={value > 0 ? formatNumber(value) : ''}
          onChangeText={(text) => {
            const digits = text.replace(/\D/g, '').slice(0, 12);
            onChange(digits ? Number(digits) : 0);
          }}
          placeholder="0"
          placeholderTextColor={colors.lineStrong}
          keyboardType="number-pad"
          selectionColor={colors.primary}
          autoFocus={autoFocus}
          maxLength={17}
          style={[styles.input, { fontSize: amountFontSize }]}
        />
      </View>
      {error ? (
        <Text variant="caption" color={colors.danger} style={styles.error}>
          {error}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.lineStrong,
    paddingHorizontal: 18,
    paddingVertical: 12,
  },
  fieldError: {
    borderColor: colors.danger,
  },
  currency: {
    marginTop: 2,
  },
  input: {
    flex: 1,
    minHeight: 52,
    paddingVertical: 0,
    fontFamily: fonts.extrabold,
    letterSpacing: -0.8,
    color: colors.ink,
  },
  error: {
    marginTop: 6,
  },
});
