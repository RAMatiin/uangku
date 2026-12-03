import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';

import { Avatar } from '@/components/avatar';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { CategoryBadge } from '@/components/category-badge';
import { Icon, type IconName } from '@/components/icon';
import { NoWalletState } from '@/components/no-wallet-state';
import { ProgressBar } from '@/components/progress-bar';
import { Screen } from '@/components/screen';
import { SectionHeader } from '@/components/section-header';
import { Skeleton } from '@/components/skeleton';
import { Text } from '@/components/text';
import { TransactionRow } from '@/components/transaction-row';
import { WalletSwitcher } from '@/components/wallet-switcher';
import { useBudgetOverview, useGoals, useSummary, useTransactions } from '@/hooks/queries';
import { greeting } from '@/lib/dates';
import { formatIDR, getFirstName, percentage, progressColor } from '@/lib/format';
import { HIDE_BALANCE_KEY, storage } from '@/lib/storage';
import { useAuth } from '@/providers/auth-provider';
import { useWallet } from '@/providers/wallet-provider';
import { colors, radius, withAlpha } from '@/theme';

const QUICK_ACTIONS: { label: string; icon: IconName; route: string; color: string; soft: string }[] = [
  {
    label: 'Tambah',
    icon: 'add',
    route: '/transaction/new',
    color: colors.primaryDark,
    soft: colors.primarySoft,
  },
  {
    label: 'Laporan',
    icon: 'bar-chart-outline',
    route: '/reports',
    color: colors.info,
    soft: colors.infoSoft,
  },
  {
    label: 'Anggaran',
    icon: 'pie-chart-outline',
    route: '/plan?tab=anggaran',
    color: colors.warning,
    soft: colors.warningSoft,
  },
  {
    label: 'Dompet',
    icon: 'wallet-outline',
    route: '/wallets',
    color: colors.purple,
    soft: colors.purpleSoft,
  },
];

export default function HomeScreen() {
  const { profile } = useAuth();
  const { activeWallet, wallets, isRefetching: walletsRefetching, refetch: refetchWallets } =
    useWallet();
  const [hidden, setHidden] = useState(() => storage.get(HIDE_BALANCE_KEY) === '1');
  const month = new Date();

  const summaryQuery = useSummary(activeWallet?.id, month);
  const budgetOverview = useBudgetOverview(activeWallet?.id, month);
  const recentQuery = useTransactions(activeWallet?.id, { limit: 6 });
  const goalsQuery = useGoals(activeWallet?.id);

  const summary = summaryQuery.data ?? {
    total_income: 0,
    total_expense: 0,
    month_income: 0,
    month_expense: 0,
  };
  const balance = summary.total_income - summary.total_expense;
  const firstName = getFirstName(profile?.full_name, profile?.email);
  const budgets = [...budgetOverview.budgets].sort((a, b) => {
    const ratioA = a.amount ? a.spent / a.amount : 0;
    const ratioB = b.amount ? b.spent / b.amount : 0;
    return ratioB - ratioA;
  });
  const topBudgets = budgets.slice(0, 3);
  const goals = goalsQuery.data ?? [];

  const refreshing =
    summaryQuery.isRefetching ||
    budgetOverview.isRefetching ||
    recentQuery.isRefetching ||
    goalsQuery.isRefetching ||
    walletsRefetching;

  const onRefresh = () => {
    void Promise.all([
      summaryQuery.refetch(),
      budgetOverview.refetch(),
      recentQuery.refetch(),
      goalsQuery.refetch(),
      refetchWallets(),
    ]);
  };

  const toggleHidden = () => {
    setHidden((value) => {
      const next = !value;
      storage.set(HIDE_BALANCE_KEY, next ? '1' : '0');
      return next;
    });
  };

  return (
    <Screen
      scroll
      padded
      tabbed
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}>
      <View style={styles.topRow}>
        <View style={styles.greeting}>
          <Text variant="caption" color={colors.muted}>
            {greeting()},
          </Text>
          <Text variant="h1" numberOfLines={1}>
            {firstName}
          </Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Buka profil"
          onPress={() => router.push('/profile')}
          style={({ pressed }) => [pressed && styles.pressed]}>
          <Avatar name={profile?.full_name} email={profile?.email} size={46} />
        </Pressable>
      </View>

      {!activeWallet ? (
        <View style={styles.noWallet}>
          <NoWalletState />
          {wallets.length > 0 ? null : (
            <Text variant="caption" color={colors.muted} align="center" style={styles.noWalletHint}>
              Kamu bisa membuat lebih dari satu dompet untuk kebutuhan berbeda.
            </Text>
          )}
        </View>
      ) : (
        <>
          <LinearGradient
            colors={[colors.hero1, colors.hero2]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.hero}>
            <View style={styles.heroGlow} />
            <View style={styles.heroGlowSmall} />
            <View style={styles.heroTop}>
              <WalletSwitcher tone="dark" />
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={hidden ? 'Tampilkan saldo' : 'Sembunyikan saldo'}
                hitSlop={8}
                onPress={toggleHidden}
                style={({ pressed }) => [styles.eyeButton, pressed && styles.pressed]}>
                <Icon
                  name={hidden ? 'eye-off-outline' : 'eye-outline'}
                  size={20}
                  color={withAlpha(colors.white, 0.8)}
                />
              </Pressable>
            </View>

            <View style={styles.balanceBlock}>
              <Text variant="caption" color={withAlpha(colors.white, 0.62)}>
                Total saldo
              </Text>
              {summaryQuery.isLoading ? (
                <Skeleton
                  width={190}
                  height={36}
                  radiusValue={12}
                  style={styles.balanceSkeleton}
                />
              ) : (
                <Text variant="hero" color={colors.white} numberOfLines={1} style={styles.balance}>
                  {hidden ? '••••••' : formatIDR(balance)}
                </Text>
              )}
            </View>

            <View style={styles.heroStats}>
              <View style={styles.heroStat}>
                <View style={styles.statLabelRow}>
                  <View style={[styles.statDot, { backgroundColor: colors.lime }]} />
                  <Text variant="caption" color={withAlpha(colors.white, 0.62)}>
                    Masuk bulan ini
                  </Text>
                </View>
                <Text variant="bodySemibold" color={colors.lime} numberOfLines={1}>
                  {hidden ? '••••' : `+${formatIDR(summary.month_income)}`}
                </Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.heroStat}>
                <View style={styles.statLabelRow}>
                  <View style={[styles.statDot, { backgroundColor: colors.expense }]} />
                  <Text variant="caption" color={withAlpha(colors.white, 0.62)}>
                    Keluar bulan ini
                  </Text>
                </View>
                <Text variant="bodySemibold" color={colors.white} numberOfLines={1}>
                  {hidden ? '••••' : `−${formatIDR(summary.month_expense)}`}
                </Text>
              </View>
            </View>
          </LinearGradient>

          <View style={styles.actions}>
            {QUICK_ACTIONS.map((action) => (
              <Pressable
                key={action.label}
                accessibilityRole="button"
                onPress={() => router.push(action.route)}
                style={({ pressed }) => [styles.action, pressed && styles.actionPressed]}>
                <View style={[styles.actionIcon, { backgroundColor: action.soft }]}>
                  <Icon name={action.icon} size={21} color={action.color} />
                </View>
                <Text variant="captionMedium" color={colors.inkSoft} numberOfLines={1}>
                  {action.label}
                </Text>
              </Pressable>
            ))}
          </View>

          <View style={styles.section}>
            <SectionHeader
              title="Anggaran bulan ini"
              actionLabel="Atur"
              onAction={() => router.push('/plan?tab=anggaran')}
            />
            <Card>
              {budgetOverview.isLoading ? (
                <View style={styles.budgetSkeleton}>
                  <Skeleton width="55%" height={14} />
                  <Skeleton height={8} radiusValue={8} />
                  <Skeleton width="70%" height={12} />
                </View>
              ) : budgetOverview.budgets.length === 0 ? (
                <View style={styles.budgetEmpty}>
                  <View style={styles.budgetEmptyIcon}>
                    <Icon name="pie-chart-outline" size={22} color={colors.primaryDark} />
                  </View>
                  <View style={styles.budgetEmptyText}>
                    <Text variant="bodySemibold">Belum ada anggaran</Text>
                    <Text variant="caption" color={colors.muted}>
                      Tentukan batas pengeluaran per kategori.
                    </Text>
                  </View>
                  <Button
                    label="Buat"
                    size="sm"
                    variant="soft"
                    fullWidth={false}
                    onPress={() => router.push('/plan?tab=anggaran')}
                  />
                </View>
              ) : (
                <>
                  <View style={styles.budgetSummaryRow}>
                    <Text variant="caption" color={colors.muted}>
                      Terpakai
                    </Text>
                    <Text variant="bodySemibold">
                      {formatIDR(budgetOverview.totalSpent)} / {formatIDR(budgetOverview.totalBudget)}
                    </Text>
                  </View>
                  <ProgressBar
                    value={percentage(budgetOverview.totalSpent, budgetOverview.totalBudget)}
                    color={progressColor(
                      budgetOverview.totalBudget
                        ? budgetOverview.totalSpent / budgetOverview.totalBudget
                        : 0
                    )}
                    height={9}
                  />
                  <View style={styles.budgetList}>
                    {topBudgets.map((budget) => (
                      <View key={budget.id} style={styles.budgetRow}>
                        <CategoryBadge
                          icon={budget.category?.icon}
                          color={budget.category?.color}
                          size={34}
                        />
                        <View style={styles.budgetMiddle}>
                          <View style={styles.budgetTitleRow}>
                            <Text variant="captionMedium" numberOfLines={1} style={styles.budgetTitle}>
                              {budget.category?.name ?? 'Kategori'}
                            </Text>
                            <Text variant="caption" color={colors.muted}>
                              {Math.round(percentage(budget.spent, budget.amount))}%
                            </Text>
                          </View>
                          <ProgressBar
                            value={percentage(budget.spent, budget.amount)}
                            color={progressColor(budget.amount ? budget.spent / budget.amount : 0)}
                            height={5}
                          />
                        </View>
                      </View>
                    ))}
                  </View>
                </>
              )}
            </Card>
          </View>

          {goals.length > 0 ? (
            <View style={styles.section}>
              <SectionHeader
                title="Target tabungan"
                actionLabel="Lihat semua"
                onAction={() => router.push('/plan?tab=target')}
              />
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.goalsRow}>
                {goals.slice(0, 3).map((goal) => (
                  <Pressable
                    key={goal.id}
                    accessibilityRole="button"
                    onPress={() => router.push(`/goal/${goal.id}`)}
                    style={({ pressed }) => [pressed && styles.pressed]}>
                    <View style={styles.goalCard}>
                      <View style={styles.goalTop}>
                        <View style={styles.goalIcon}>
                          <Icon name="flag" size={18} color={colors.primaryDark} />
                        </View>
                        <Text variant="caption" color={colors.muted}>
                          {Math.round(percentage(goal.saved_amount, goal.target_amount))}%
                        </Text>
                      </View>
                      <Text variant="bodySemibold" numberOfLines={1}>
                        {goal.name}
                      </Text>
                      <Text variant="caption" color={colors.muted} numberOfLines={1}>
                        {formatIDR(goal.saved_amount)} dari {formatIDR(goal.target_amount)}
                      </Text>
                      <ProgressBar
                        value={percentage(goal.saved_amount, goal.target_amount)}
                        color={colors.primary}
                        height={6}
                        trackColor={colors.surfaceAlt}
                      />
                    </View>
                  </Pressable>
                ))}
              </ScrollView>
            </View>
          ) : null}

          <View style={styles.section}>
            <SectionHeader
              title="Transaksi terbaru"
              actionLabel="Lihat semua"
              onAction={() => router.push('/transactions')}
            />
            <Card padded={false} style={styles.txCard}>
              {recentQuery.isLoading ? (
                <View style={styles.txSkeleton}>
                  <Skeleton height={44} radiusValue={14} />
                  <Skeleton height={44} radiusValue={14} />
                  <Skeleton height={44} radiusValue={14} />
                </View>
              ) : recentQuery.data && recentQuery.data.length > 0 ? (
                <View style={styles.txList}>
                  {recentQuery.data.map((transaction, index) => (
                    <TransactionRow
                      key={transaction.id}
                      transaction={transaction}
                      last={index === recentQuery.data!.length - 1}
                      onPress={() => router.push(`/transaction/${transaction.id}`)}
                    />
                  ))}
                </View>
              ) : (
                <View style={styles.txEmpty}>
                  <Text variant="bodySemibold">Belum ada transaksi</Text>
                  <Text variant="caption" color={colors.muted} align="center">
                    Catat pengeluaran atau pemasukan pertamamu dengan tombol + di bawah.
                  </Text>
                  <Button
                    label="Tambah transaksi"
                    size="sm"
                    icon="add"
                    fullWidth={false}
                    onPress={() => router.push('/transaction/new')}
                  />
                </View>
              )}
            </Card>
          </View>
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
    marginBottom: 18,
  },
  greeting: {
    flex: 1,
  },
  pressed: {
    opacity: 0.7,
  },
  noWallet: {
    marginTop: 8,
    gap: 12,
  },
  noWalletHint: {
    paddingHorizontal: 20,
  },
  hero: {
    borderRadius: radius.xl,
    padding: 18,
    overflow: 'hidden',
  },
  heroGlow: {
    position: 'absolute',
    top: -80,
    right: -60,
    width: 190,
    height: 190,
    borderRadius: 190,
    backgroundColor: withAlpha(colors.lime, 0.08),
  },
  heroGlowSmall: {
    position: 'absolute',
    bottom: -60,
    left: -30,
    width: 130,
    height: 130,
    borderRadius: 130,
    backgroundColor: withAlpha(colors.primary, 0.18),
  },
  heroTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  eyeButton: {
    width: 34,
    height: 34,
    borderRadius: radius.pill,
    backgroundColor: withAlpha(colors.white, 0.08),
    alignItems: 'center',
    justifyContent: 'center',
  },
  balanceBlock: {
    marginTop: 20,
  },
  balance: {
    marginTop: 2,
  },
  balanceSkeleton: {
    marginTop: 8,
    backgroundColor: withAlpha(colors.white, 0.16),
  },
  heroStats: {
    flexDirection: 'row',
    alignItems: 'stretch',
    marginTop: 20,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: withAlpha(colors.white, 0.1),
  },
  heroStat: {
    flex: 1,
    gap: 3,
  },
  statLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  statDot: {
    width: 6,
    height: 6,
    borderRadius: 6,
  },
  statDivider: {
    width: 1,
    backgroundColor: withAlpha(colors.white, 0.1),
    marginHorizontal: 14,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 18,
    gap: 8,
  },
  action: {
    flex: 1,
    alignItems: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
  },
  actionPressed: {
    backgroundColor: colors.surfaceAlt,
  },
  actionIcon: {
    width: 40,
    height: 40,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  section: {
    marginTop: 26,
  },
  budgetSkeleton: {
    gap: 12,
  },
  budgetEmpty: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  budgetEmptyIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  budgetEmptyText: {
    flex: 1,
  },
  budgetSummaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  budgetList: {
    marginTop: 14,
    gap: 12,
  },
  budgetRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  budgetMiddle: {
    flex: 1,
    gap: 5,
  },
  budgetTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  budgetTitle: {
    flex: 1,
  },
  goalsRow: {
    gap: 10,
    paddingRight: 4,
  },
  goalCard: {
    width: 216,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 14,
    gap: 6,
  },
  goalTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 2,
  },
  goalIcon: {
    width: 34,
    height: 34,
    borderRadius: 12,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  txCard: {
    paddingVertical: 2,
  },
  txList: {
    paddingHorizontal: 14,
  },
  txSkeleton: {
    padding: 16,
    gap: 12,
  },
  txEmpty: {
    alignItems: 'center',
    gap: 6,
    padding: 20,
  },
});
