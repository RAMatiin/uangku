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
          adjustsFontSizeToFit
          minimumFontScale={0.72}
          style={styles.input}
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
    fontSize: 30,
    letterSpacing: -0.8,
    color: colors.ink,
  },
  error: {
    marginTop: 6,
  },
});
