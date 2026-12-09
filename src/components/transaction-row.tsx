import { Pressable, StyleSheet, View } from 'react-native';

import { CategoryBadge } from '@/components/category-badge';
import { Icon } from '@/components/icon';
import { Text } from '@/components/text';
import { authorRowLabel } from '@/lib/author';
import { formatSignedIDR } from '@/lib/format';
import { useAuth } from '@/providers/auth-provider';
import { colors, radius } from '@/theme';
import type { Transaction } from '@/types';

interface TransactionRowProps {
  transaction: Transaction;
  onPress?: () => void;
  showDate?: boolean;
  last?: boolean;
}

export function TransactionRow({ transaction, onPress, last = false }: TransactionRowProps) {
  const { user } = useAuth();
  const isIncome = transaction.type === 'income';
  const category = transaction.category;
  const title = category?.name ?? (isIncome ? 'Pemasukan' : 'Pengeluaran');
  const author = authorRowLabel(transaction.author, transaction.created_by, user?.id);
  const note = transaction.note?.trim();
  const subtitle = [author, note].filter(Boolean).join(' · ') || null;

  const content = (
    <View style={[styles.row, !last && styles.divider]}>
      <CategoryBadge
        icon={category?.icon}
        color={category?.color}
        name={isIncome ? 'arrow-down-outline' : 'arrow-up-outline'}
      />
      <View style={styles.middle}>
        <Text variant="bodySemibold" numberOfLines={1}>
          {title}
        </Text>
        {subtitle ? (
          <Text variant="caption" color={colors.muted} numberOfLines={1} style={styles.subtitle}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      <View style={styles.amountWrap}>
        <Text
          variant="bodySemibold"
          color={isIncome ? colors.income : colors.expense}
          numberOfLines={1}>
          {formatSignedIDR(transaction.amount, transaction.type)}
        </Text>
        {onPress ? <Icon name="chevron-forward" size={15} color={colors.lineStrong} /> : null}
      </View>
    </View>
  );

  if (!onPress) return content;

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [pressed && styles.pressed]}>
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
  },
  divider: {
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  middle: {
    flex: 1,
    minWidth: 0,
  },
  subtitle: {
    marginTop: 1,
  },
  amountWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  pressed: {
    opacity: 0.65,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
  },
});
