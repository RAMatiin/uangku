import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { RefreshControl, StyleSheet, View } from 'react-native';

import { BarChart, type BarChartDatum } from '@/components/charts/bar-chart';
import { DonutChart, type DonutSlice } from '@/components/charts/donut-chart';
import { Card } from '@/components/card';
import { EmptyState } from '@/components/empty-state';
import { Icon } from '@/components/icon';
import { MonthSwitcher } from '@/components/month-switcher';
import { NoWalletState } from '@/components/no-wallet-state';
import { Screen } from '@/components/screen';
import { ScreenHeader } from '@/components/screen-header';
import { SegmentedControl } from '@/components/segmented-control';
import { Skeleton } from '@/components/skeleton';
import { Text } from '@/components/text';
import { WalletSwitcher } from '@/components/wallet-switcher';
import { useReport, useSummary } from '@/hooks/queries';
import { addMonths, monthKey, monthShortLabel, startOfMonth } from '@/lib/dates';
import { formatCompactIDR, formatIDR, percentage } from '@/lib/format';
import { useWallet } from '@/providers/wallet-provider';
import { colors, radius, withAlpha } from '@/theme';

const PERIODS = [
  { value: '6', label: '6 bulan' },
  { value: '12', label: '12 bulan' },
];

const CATEGORY_FALLBACKS = [
  colors.expense,
  colors.warning,
  colors.info,
  colors.purple,
  colors.primary,
  '#EC4899',
  '#06B6D4',
  colors.muted,
];

export default function ReportsScreen() {
  const { activeWallet } = useWallet();
  const [endMonth, setEndMonth] = useState(() => startOfMonth(new Date()));
  const [period, setPeriod] = useState('6');
  const months = Number(period);

  const reportQuery = useReport(activeWallet?.id, endMonth, months);
  const summaryQuery = useSummary(activeWallet?.id, endMonth);

  const now = new Date();
  const canNext =
    endMonth.getFullYear() < now.getFullYear() ||
    (endMonth.getFullYear() === now.getFullYear() && endMonth.getMonth() < now.getMonth());

  const report = useMemo(() => reportQuery.data ?? [], [reportQuery.data]);
  const summary = summaryQuery.data ?? {
    total_income: 0,
    total_expense: 0,
    month_income: 0,
    month_expense: 0,
  };

  const monthList = useMemo(
    () =>
      Array.from({ length: months }, (_, index) =>
        addMonths(startOfMonth(endMonth), -(months - 1 - index))
      ),
    [endMonth, months]
  );

  const barData = useMemo<BarChartDatum[]>(() => {
    const totals = new Map<string, { income: number; expense: number }>();
    for (const row of report) {
      const key = row.month.slice(0, 7);
      const current = totals.get(key) ?? { income: 0, expense: 0 };
      if (row.type === 'income') current.income += Number(row.total);
      else current.expense += Number(row.total);
      totals.set(key, current);
    }
    return monthList.map((month) => {
      const key = monthKey(month).slice(0, 7);
      const total = totals.get(key) ?? { income: 0, expense: 0 };
      return {
        label: monthShortLabel(month).split(' ')[0],
        income: total.income,
        expense: total.expense,
      };
    });
  }, [monthList, report]);

  const selectedKey = monthKey(endMonth).slice(0, 7);

  const categoryRows = useMemo(() => {
    const totals = new Map<string, { value: number; color: string }>();
    for (const row of report) {
      if (row.month.slice(0, 7) !== selectedKey || row.type !== 'expense') continue;
      const name = row.category_name || 'Tanpa kategori';
      const current = totals.get(name) ?? {
        value: 0,
        color: row.category_color || colors.expense,
      };
      current.value += Number(row.total);
      totals.set(name, current);
    }
    return Array.from(totals.entries())
      .map(([name, item], index) => ({
        name,
        value: item.value,
        color: item.color || CATEGORY_FALLBACKS[index % CATEGORY_FALLBACKS.length],
      }))
      .sort((a, b) => b.value - a.value);
  }, [report, selectedKey]);

  const totalExpense = categoryRows.reduce((sum, row) => sum + row.value, 0);
  const totalIncome = useMemo(
    () =>
      report
        .filter((row) => row.month.slice(0, 7) === selectedKey && row.type === 'income')
        .reduce((sum, row) => sum + Number(row.total), 0),
    [report, selectedKey]
  );
  const totalPeriodExpense = barData.reduce((sum, item) => sum + item.expense, 0);
  const totalPeriodIncome = barData.reduce((sum, item) => sum + item.income, 0);
  const averageExpense = months > 0 ? totalPeriodExpense / months : 0;
  const savingsRate = totalPeriodIncome ? (totalPeriodIncome - totalPeriodExpense) / totalPeriodIncome : 0;
  const topCategory = categoryRows[0];

  const donutSlices = useMemo<DonutSlice[]>(() => {
    if (categoryRows.length <= 6) {
      return categoryRows.map((row) => ({ label: row.name, value: row.value, color: row.color }));
    }
    const top = categoryRows.slice(0, 5);
    const rest = categoryRows.slice(5).reduce((sum, row) => sum + row.value, 0);
    return [
      ...top.map((row) => ({ label: row.name, value: row.value, color: row.color })),
      { label: 'Lainnya', value: rest, color: colors.muted },
    ];
  }, [categoryRows]);

  const refreshing = reportQuery.isRefetching || summaryQuery.isRefetching;
  const onRefresh = () => {
    void Promise.all([reportQuery.refetch(), summaryQuery.refetch()]);
  };

  if (!activeWallet) {
    return (
      <Screen scroll padded header={<ScreenHeader title="Laporan" showBack />}>
        <NoWalletState description="Buat atau gabung dompet dulu untuk melihat laporan keuangan." />
      </Screen>
    );
  }

  return (
    <Screen
      scroll
      padded
      header={
        <ScreenHeader
          title="Laporan"
          subtitle={activeWallet.name}
          showBack
          right={<WalletSwitcher />}
        />
      }
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />
      }>
      <View style={styles.controls}>
        <MonthSwitcher value={endMonth} onChange={setEndMonth} allowNext={canNext} compact />
        <SegmentedControl options={PERIODS} value={period} onChange={setPeriod} style={styles.period} />
      </View>

      <Card style={styles.summaryCard}>
        <View style={styles.summaryRow}>
          <View style={styles.summaryItem}>
            <View style={[styles.summaryDot, { backgroundColor: colors.income }]} />
            <Text variant="caption" color={colors.muted}>
              Pemasukan
            </Text>
            {summaryQuery.isLoading ? (
              <Skeleton width={82} height={18} />
            ) : (
              <Text variant="bodySemibold" color={colors.income} numberOfLines={1}>
                {formatIDR(summary.month_income)}
              </Text>
            )}
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryItem}>
            <View style={[styles.summaryDot, { backgroundColor: colors.expense }]} />
            <Text variant="caption" color={colors.muted}>
              Pengeluaran
            </Text>
            {summaryQuery.isLoading ? (
              <Skeleton width={82} height={18} />
            ) : (
              <Text variant="bodySemibold" color={colors.expense} numberOfLines={1}>
                {formatIDR(summary.month_expense)}
              </Text>
            )}
          </View>
        </View>
        <View style={styles.netRow}>
          <Text variant="caption" color={colors.muted}>
            Selisih bulan ini
          </Text>
          <Text
            variant="bodySemibold"
            color={summary.month_income - summary.month_expense >= 0 ? colors.income : colors.expense}>
            {formatIDR(summary.month_income - summary.month_expense)}
          </Text>
        </View>
      </Card>

      <View style={styles.section}>
        <Text variant="h3" style={styles.sectionTitle}>
          Tren {months} bulan
        </Text>
        <Card>
          {reportQuery.isLoading ? (
            <View style={styles.chartSkeleton}>
              <Skeleton height={128} radiusValue={14} />
              <Skeleton width={160} height={14} style={styles.legendSkeleton} />
            </View>
          ) : (
            <BarChart data={barData} height={128} />
          )}
        </Card>
      </View>

      <View style={styles.section}>
        <Text variant="h3" style={styles.sectionTitle}>
          Pengeluaran per kategori
        </Text>
        <Card>
          {reportQuery.isLoading ? (
            <View style={styles.donutSkeleton}>
              <Skeleton width={176} height={176} radiusValue={176} />
              <View style={styles.donutSkeletonText}>
                <Skeleton height={14} />
                <Skeleton height={14} />
                <Skeleton height={14} />
              </View>
            </View>
          ) : categoryRows.length === 0 ? (
            <EmptyState
              compact
              icon="pie-chart-outline"
              title="Belum ada pengeluaran"
              description="Catat pengeluaran di bulan ini untuk melihat pembagian kategori."
            />
          ) : (
            <>
              <View style={styles.donutWrap}>
                <DonutChart
                  data={donutSlices}
                  size={168}
                  thickness={18}
                  centerLabel="Total"
                  centerValue={formatCompactIDR(totalExpense)}
                />
              </View>
              <View style={styles.categoryList}>
                {categoryRows.slice(0, 6).map((row) => (
                  <View key={row.name} style={styles.categoryRow}>
                    <View style={[styles.categoryDot, { backgroundColor: row.color }]} />
                    <Text variant="bodyMedium" numberOfLines={1} style={styles.categoryName}>
                      {row.name}
                    </Text>
                    <Text variant="caption" color={colors.muted} style={styles.categoryPercent}>
                      {Math.round(percentage(row.value, totalExpense))}%
                    </Text>
                    <Text variant="bodySemibold" numberOfLines={1} style={styles.categoryAmount}>
                      {formatIDR(row.value)}
                    </Text>
                  </View>
                ))}
              </View>
            </>
          )}
        </Card>
      </View>

      <View style={styles.section}>
        <Text variant="h3" style={styles.sectionTitle}>
          Ringkasan periode
        </Text>
        <Card style={styles.insightCard}>
          <InsightRow
            icon="trending-down-outline"
            color={colors.expense}
            soft={colors.expenseSoft}
            label={`Rata-rata pengeluaran / bulan`}
            value={formatIDR(averageExpense)}
          />
          <InsightRow
            icon="wallet-outline"
            color={colors.income}
            soft={colors.incomeSoft}
            label="Rasio tabungan periode"
            value={`${Math.round(savingsRate * 100)}%`}
          />
          <InsightRow
            icon="pricetag-outline"
            color={topCategory?.color ?? colors.warning}
            soft={withAlpha(topCategory?.color ?? colors.warning, 0.12)}
            label="Kategori terbesar bulan ini"
            value={topCategory ? topCategory.name : 'Belum ada'}
            last
          />
        </Card>
      </View>

      <Card style={styles.noteCard}>
        <View style={styles.noteIcon}>
          <Icon name="information-circle-outline" size={19} color={colors.info} />
        </View>
        <Text variant="caption" color={colors.muted} style={styles.noteText}>
          Laporan dihitung dari transaksi yang tercatat di dompet ini. Pemasukan dan pengeluaran
          bulan berjalan bisa berubah jika ada transaksi baru.
        </Text>
      </Card>

      <View style={styles.footer}>
        <Text variant="caption" color={colors.muted} align="center">
          Total pemasukan periode {formatIDR(totalPeriodIncome)} · total pengeluaran{' '}
          {formatIDR(totalPeriodExpense)} · pemasukan bulan ini {formatIDR(totalIncome)}
        </Text>
      </View>

      <View style={styles.shortcut}>
        <Text
          variant="bodySemibold"
          color={colors.primaryDark}
          onPress={() => router.push('/transactions')}>
          Lihat semua transaksi
        </Text>
      </View>
    </Screen>
  );
}

function InsightRow({
  icon,
  color,
  soft,
  label,
  value,
  last = false,
}: {
  icon: 'trending-down-outline' | 'wallet-outline' | 'pricetag-outline';
  color: string;
  soft: string;
  label: string;
  value: string;
  last?: boolean;
}) {
  return (
    <View style={[styles.insightRow, !last && styles.insightDivider]}>
      <View style={[styles.insightIcon, { backgroundColor: soft }]}>
        <Icon name={icon} size={18} color={color} />
      </View>
      <Text variant="body" color={colors.muted} style={styles.insightLabel}>
        {label}
      </Text>
      <Text variant="bodySemibold" numberOfLines={1} style={styles.insightValue}>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 14,
  },
  period: {
    width: 150,
  },
  summaryCard: {
    gap: 12,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
  },
  summaryItem: {
    flex: 1,
    gap: 3,
  },
  summaryDot: {
    width: 7,
    height: 7,
    borderRadius: 7,
    marginBottom: 3,
  },
  summaryDivider: {
    width: 1,
    backgroundColor: colors.line,
    marginHorizontal: 14,
  },
  netRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: colors.line,
    paddingTop: 10,
  },
  section: {
    marginTop: 24,
  },
  sectionTitle: {
    marginBottom: 10,
  },
  chartSkeleton: {
    gap: 12,
  },
  legendSkeleton: {
    alignSelf: 'center',
  },
  donutWrap: {
    alignItems: 'center',
    marginBottom: 6,
  },
  donutSkeleton: {
    alignItems: 'center',
    gap: 16,
    paddingVertical: 8,
  },
  donutSkeletonText: {
    alignSelf: 'stretch',
    gap: 10,
  },
  categoryList: {
    marginTop: 8,
    gap: 2,
  },
  categoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
  categoryDot: {
    width: 9,
    height: 9,
    borderRadius: 9,
  },
  categoryName: {
    flex: 1,
    minWidth: 0,
  },
  categoryPercent: {
    width: 36,
    textAlign: 'right',
  },
  categoryAmount: {
    minWidth: 92,
    textAlign: 'right',
  },
  insightCard: {
    paddingVertical: 4,
  },
  insightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 11,
  },
  insightDivider: {
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  insightIcon: {
    width: 34,
    height: 34,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  insightLabel: {
    flex: 1,
    minWidth: 0,
  },
  insightValue: {
    maxWidth: 140,
    textAlign: 'right',
  },
  noteCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    marginTop: 24,
    backgroundColor: colors.surfaceMuted,
  },
  noteIcon: {
    width: 34,
    height: 34,
    borderRadius: radius.pill,
    backgroundColor: colors.infoSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  noteText: {
    flex: 1,
    lineHeight: 18,
  },
  footer: {
    marginTop: 18,
    paddingHorizontal: 8,
  },
  shortcut: {
    alignItems: 'center',
    marginTop: 14,
    paddingVertical: 10,
  },
});
