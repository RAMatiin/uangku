import { StyleSheet, View } from 'react-native';

import { Icon, type IconName } from '@/components/icon';
import { Text } from '@/components/text';
import { colors, radius, withAlpha } from '@/theme';

type MessageKind = 'error' | 'info' | 'success';

const KIND: Record<MessageKind, { bg: string; color: string; icon: IconName }> = {
  error: { bg: colors.dangerSoft, color: colors.danger, icon: 'alert-circle' },
  info: { bg: colors.infoSoft, color: colors.info, icon: 'information-circle' },
  success: { bg: colors.incomeSoft, color: colors.income, icon: 'checkmark-circle' },
};

export function InlineMessage({ kind = 'info', message }: { kind?: MessageKind; message: string }) {
  const palette = KIND[kind];
  return (
    <View style={[styles.wrap, { backgroundColor: palette.bg }]}>
      <Icon name={palette.icon} size={18} color={palette.color} />
      <Text variant="caption" color={palette.color} style={styles.text}>
        {message}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: withAlpha(colors.ink, 0.04),
  },
  text: {
    flex: 1,
    lineHeight: 18,
  },
});
