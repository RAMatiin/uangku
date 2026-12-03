import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import {
  Pressable,
  RefreshControl,
  SectionList,
  StyleSheet,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Card } from '@/components/card';
import { Chip } from '@/components/chip';
import { EmptyState } from '@/components/empty-state';
import { Icon } from '@/components/icon';
import { Input } from '@/components/input';
import { MonthSwitcher } from '@/components/month-switcher';
import { NoWalletState } from '@/components/no-wallet-state';
import { Screen } from '@/components/screen';
import { ScreenHeader } from '@/components/screen-header';
import { Text } from '@/components/text';
import { TransactionRow } from '@/components/transaction-row';
import { WalletSwitcher } from '@/components/wallet-switcher';
import { useSummary, useTransactions } from '@/hooks/queries';
import { dayHeading, monthKey } from '@/lib/dates';
import { formatIDR, formatSignedNumber } from '@/lib/format';
import { useWallet } from '@/providers/wallet-provider';
import { colors, radius, TAB_BAR_SPACE } from '@/theme';
import type { Transaction, TransactionType } from '@/types';

type FilterType = TransactionType | 'all';

export default function TransactionsScreen() {
  const { activeWallet } = useWallet();
  const insets = useSafeAreaInsets();
  const [month, setMonth] = useState(() => new Date());
  const [type, setType] = useState<FilterType>('all');
  const [search, setSearch] = useState('');

  const summaryQuery = useSummary(activeWallet?.id, month);
  const transactionsQuery = useTransactions(activeWallet?.id, { month, type });

  const filtered = useMemo(() => {
    const list = transactionsQuery.data ?? [];
    const needle = search.trim().toLowerCase();
    if (!needle) return list;
    return list.filter((transaction) => {
      const category = transaction.category?.name ?? '';
      const note = transaction.note ?? '';
      return `${category} ${note}`.toLowerCase().includes(needle);
    });
  }, [transactionsQuery.data, search]);

  const sections = useMemo(() => {
    const groups = new Map<string, Transaction[]>();
    for (const transaction of filtered) {
      const existing = groups.get(transaction.occurred_on);
      if (existing) existing.push(transaction);
      else groups.set(transaction.occurred_on, [transaction]);
    }
    return Array.from(groups.entries()).map(([date, data]) => ({
      title: date,
      data,
      total: data.reduce(
        (sum, transaction) =>
          sum + (transaction.type === 'income' ? transaction.amount : -transaction.amount),
        0
      ),
    }));
  }, [filtered]);

  const now = new Date();
  const canNext =
    month.getFullYear() < now.getFullYear() ||
    (month.getFullYear() === now.getFullYear() && month.getMonth() < now.getMonth());

  const summary = summaryQuery.data ?? {
    total_income: 0,
    total_expense: 0,
    month_income: 0,
    month_expense: 0,
  };

  const refreshing = transactionsQuery.isRefetching || summaryQuery.isRefetching;
  const onRefresh = () => {
    void Promise.all([transactionsQuery.refetch(), summaryQuery.refetch()]);
  };

  if (!activeWallet) {
    return (
      <Screen
        scroll
        padded
        tabbed
        header={<ScreenHeader title="Transaksi" large />}
        contentContainerStyle={styles.noWalletContent}>
        <NoWalletState description="Buat atau gabung dompet dulu untuk mulai mencatat transaksi." />
      </Screen>
    );
  }

  const header = (
    <View>
      <View style={styles.summaryRow}>
        <Card style={styles.summaryCard} padded>
          <View style={[styles.summaryIcon, { backgroundColor: colors.incomeSoft }]}>
            <Icon name="arrow-down" size={17} color={colors.income} />
          </View>
          <Text variant="caption" color={colors.muted}>
            Pemasukan
          </Text>
          <Text variant="bodySemibold" color={colors.income} numberOfLines={1}>
            {formatIDR(summary.month_income)}
          </Text>
        </Card>
        <Card style={styles.summaryCard} padded>
          <View style={[styles.summaryIcon, { backgroundColor: colors.expenseSoft }]}>
            <Icon name="arrow-up" size={17} color={colors.expense} />
          </View>
          <Text variant="caption" color={colors.muted}>
            Pengeluaran
          </Text>
          <Text variant="bodySemibold" color={colors.expense} numberOfLines={1}>
            {formatIDR(summary.month_expense)}
          </Text>
        </Card>
      </View>

      <Input
        value={search}
        onChangeText={setSearch}
        placeholder="Cari transaksi atau catatan..."
        leftIcon="search-outline"
        containerStyle={styles.search}
        right={
          search ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Hapus pencarian"
              hitSlop={8}
              onPress={() => setSearch('')}>
              <Icon name="close-circle" size={19} color={colors.muted} />
            </Pressable>
          ) : undefined
        }
      />

      <View style={styles.controlsRow}>
        <MonthSwitcher value={month} onChange={setMonth} allowNext={canNext} />
        <Text variant="caption" color={colors.muted}>
          {filtered.length} transaksi
        </Text>
      </View>

      <View style={styles.filters}>
        <Chip label="Semua" active={type === 'all'} onPress={() => setType('all')} />
        <Chip
          label="Pemasukan"
          icon="arrow-down-outline"
          active={type === 'income'}
          onPress={() => setType('income')}
        />
        <Chip
          label="Pengeluaran"
          icon="arrow-up-outline"
          active={type === 'expense'}
          onPress={() => setType('expense')}
        />
      </View>
    </View>
  );

  return (
    <Screen
      tabbed
      header={
        <ScreenHeader
          title="Transaksi"
          subtitle={activeWallet.name}
          large
          right={<WalletSwitcher />}
        />
      }>
      <SectionList
        sections={sections}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        stickySectionHeadersEnabled={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />
        }
        contentContainerStyle={[
          styles.listContent,
          { paddingBottom: TAB_BAR_SPACE + insets.bottom + 24 },
        ]}
        ListHeaderComponent={header}
        ListEmptyComponent={
          transactionsQuery.isLoading ? (
            <View style={styles.loading} />
          ) : (
            <EmptyState
              icon={search ? 'search-outline' : 'receipt-outline'}
              title={search ? 'Tidak ditemukan' : 'Belum ada transaksi'}
              description={
                search
                  ? 'Coba kata kunci lain atau ubah filter bulan.'
                  : `Belum ada catatan di ${monthKey(month).slice(0, 7)}. Yuk mulai catat transaksi pertama.`
              }
              action={
                search ? undefined : (
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => router.push('/transaction/new')}
                    style={styles.emptyAction}>
                    <Icon name="add" size={18} color={colors.white} />
                    <Text variant="bodySemibold" color={colors.white}>
                      Tambah transaksi
                    </Text>
                  </Pressable>
                )
              }
            />
          )
        }
        renderSectionHeader={({ section }) => (
          <View style={styles.sectionHeader}>
            <Text variant="label" color={colors.inkSoft}>
              {dayHeading(section.title)}
            </Text>
            <Text
              variant="captionMedium"
              color={section.total >= 0 ? colors.income : colors.expense}>
              {formatSignedNumber(section.total)}
            </Text>
          </View>
        )}
        renderItem={({ item, index, section }) => (
          <View style={styles.itemWrap}>
            <TransactionRow
              transaction={item}
              last={index === section.data.length - 1}
              onPress={() => router.push(`/transaction/${item.id}`)}
            />
          </View>
        )}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  noWalletContent: {
    paddingTop: 8,
  },
  summaryRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 14,
  },
  summaryCard: {
    flex: 1,
    gap: 2,
  },
  summaryIcon: {
    width: 32,
    height: 32,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  search: {
    marginBottom: 12,
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 12,
  },
  filters: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 4,
  },
  listContent: {
    paddingHorizontal: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.bg,
    paddingTop: 18,
    paddingBottom: 8,
  },
  itemWrap: {
    backgroundColor: colors.surface,
    paddingHorizontal: 14,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: colors.line,
  },
  loading: {
    height: 80,
  },
  emptyAction: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: colors.primaryDark,
    borderRadius: radius.md,
    paddingVertical: 12,
  },
});
