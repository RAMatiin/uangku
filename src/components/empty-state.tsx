import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { Icon, type IconName } from '@/components/icon';
import { Text } from '@/components/text';
import { colors, radius, withAlpha } from '@/theme';

interface EmptyStateProps {
  icon?: IconName;
  title: string;
  description?: string;
  action?: ReactNode;
  compact?: boolean;
}

export function EmptyState({
  icon = 'sparkles-outline',
  title,
  description,
  action,
  compact = false,
}: EmptyStateProps) {
  return (
    <View style={[styles.wrap, compact && styles.compact]}>
      <View style={styles.iconWrap}>
        <Icon name={icon} size={compact ? 22 : 28} color={colors.primaryDark} />
      </View>
      <Text variant={compact ? 'title' : 'h3'} align="center">
        {title}
      </Text>
      {description ? (
        <Text variant="body" color={colors.muted} align="center" style={styles.description}>
          {description}
        </Text>
      ) : null}
      {action ? <View style={styles.action}>{action}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 32,
    paddingHorizontal: 24,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    borderStyle: 'dashed',
  },
  compact: {
    paddingVertical: 20,
  },
  iconWrap: {
    width: 56,
    height: 56,
    borderRadius: radius.pill,
    backgroundColor: withAlpha(colors.primary, 0.1),
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  description: {
    marginTop: 6,
    maxWidth: 300,
  },
  action: {
    marginTop: 16,
    alignSelf: 'stretch',
    gap: 8,
  },
});
