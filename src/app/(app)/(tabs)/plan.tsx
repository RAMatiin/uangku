import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { CategoryBadge } from '@/components/category-badge';
import { EmptyState } from '@/components/empty-state';
import { Icon } from '@/components/icon';
import { MonthSwitcher } from '@/components/month-switcher';
import { NoWalletState } from '@/components/no-wallet-state';
import { ProgressBar } from '@/components/progress-bar';
import { Screen } from '@/components/screen';
import { ScreenHeader } from '@/components/screen-header';
import { SectionHeader } from '@/components/section-header';
import { SegmentedControl } from '@/components/segmented-control';
import { Text } from '@/components/text';
import { useBudgetOverview, useDebts, useGoals } from '@/hooks/queries';
import { deadlineLabel, dueDateLabel } from '@/lib/dates';
import { formatIDR, percentage, progressColor } from '@/lib/format';
import { useWallet } from '@/providers/wallet-provider';
import { colors } from '@/theme';
import type { Budget, Debt, SavingsGoal } from '@/types';

type PlanSegment = 'anggaran' | 'target' | 'utang';

const SEGMENTS: { value: PlanSegment; label: string }[] = [
  { value: 'anggaran', label: 'Anggaran' },
  { value: 'target', label: 'Target' },
  { value: 'utang', label: 'Utang' },
];

export default function PlanScreen() {
  const { activeWallet } = useWallet();
  const params = useLocalSearchParams<{ tab?: string }>();
  const requestedSegment = params.tab;
  const segment: PlanSegment =
    requestedSegment === 'target' || requestedSegment === 'utang'
      ? requestedSegment
      : 'anggaran';
  const [month, setMonth] = useState(() => new Date());

  if (!activeWallet) {
    return (
      <Screen
        scroll
        padded
        tabbed
        header={<ScreenHeader title="Rencana" large />}
        contentContainerStyle={styles.noWalletContent}>
        <NoWalletState description="Buat atau gabung dompet dulu untuk mengatur anggaran, target, dan utang." />
      </Screen>
    );
  }

  return (
    <Screen scroll padded tabbed header={<ScreenHeader title="Rencana" large />}>
      <Text variant="body" color={colors.muted} style={styles.intro}>
        Rencanakan uangmu, bukan hanya mencatatnya.
      </Text>
      <SegmentedControl
        options={SEGMENTS}
        value={segment}
        onChange={(next) => router.setParams({ tab: next })}
      />
      <View style={styles.content}>
        {segment === 'anggaran' ? (
          <BudgetSection walletId={activeWallet.id} month={month} onChangeMonth={setMonth} />
        ) : null}
        {segment === 'target' ? <GoalSection walletId={activeWallet.id} /> : null}
        {segment === 'utang' ? <DebtSection walletId={activeWallet.id} /> : null}
      </View>
    </Screen>
  );
}

function BudgetSection({
  walletId,
  month,
  onChangeMonth,
}: {
  walletId: string;
  month: Date;
  onChangeMonth: (value: Date) => void;
}) {
  const overview = useBudgetOverview(walletId, month);
  const remaining = overview.totalBudget - overview.totalSpent;
  const ratio = overview.totalBudget ? overview.totalSpent / overview.totalBudget : 0;

  return (
    <View>
      <View style={styles.controlsRow}>
        <MonthSwitcher value={month} onChange={onChangeMonth} allowNext />
        <Text variant="caption" color={colors.muted}>
          {overview.budgets.length} kategori
        </Text>
      </View>

      {overview.budgets.length > 0 ? (
        <Card style={styles.summaryCard}>
          <View style={styles.summaryTop}>
            <View>
              <Text variant="caption" color={colors.muted}>
                Total anggaran
              </Text>
              <Text variant="h2" style={styles.summaryAmount}>
                {formatIDR(overview.totalBudget)}
              </Text>
            </View>
            <View style={styles.summaryRight}>
              <Text variant="caption" color={colors.muted}>
                {remaining >= 0 ? 'Sisa' : 'Lewat'}
              </Text>
              <Text
                variant="bodySemibold"
                color={remaining >= 0 ? colors.income : colors.expense}>
                {formatIDR(Math.abs(remaining))}
              </Text>
            </View>
          </View>
          <ProgressBar value={percentage(overview.totalSpent, overview.totalBudget)} color={progressColor(ratio)} height={9} />
          <View style={styles.summaryFooter}>
            <Text variant="caption" color={colors.muted}>
              Terpakai {formatIDR(overview.totalSpent)}
            </Text>
            <Text variant="caption" color={colors.muted}>
              {Math.round(percentage(overview.totalSpent, overview.totalBudget))}%
            </Text>
          </View>
        </Card>
      ) : null}

      <Button
        label="Buat anggaran"
        variant="soft"
        icon="add"
        onPress={() =>
          router.push({
            pathname: '/budget-form',
            params: { month: `${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, '0')}-01` },
          })
        }
        style={styles.addButton}
      />

      {overview.isLoading ? (
        <View style={styles.loadingBlock} />
      ) : overview.budgets.length === 0 ? (
        <EmptyState
          icon="pie-chart-outline"
          title="Belum ada anggaran"
          description="Tetapkan batas pengeluaran tiap kategori supaya bulan ini lebih terkendali."
        />
      ) : (
        <View style={styles.list}>
          {overview.budgets.map((budget) => (
            <BudgetCard key={budget.id} budget={budget} spent={budget.spent} />
          ))}
        </View>
      )}
    </View>
  );
}

function BudgetCard({ budget, spent }: { budget: Budget; spent: number }) {
  const ratio = budget.amount ? spent / budget.amount : 0;
  const remaining = budget.amount - spent;

  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => router.push({ pathname: '/budget-form', params: { id: budget.id } })}
      style={({ pressed }) => [pressed && styles.pressed]}>
      <Card style={styles.budgetCard}>
        <View style={styles.budgetHeader}>
          <CategoryBadge icon={budget.category?.icon} color={budget.category?.color} size={40} />
          <View style={styles.budgetTitleWrap}>
            <Text variant="bodySemibold" numberOfLines={1}>
              {budget.category?.name ?? 'Kategori'}
            </Text>
            <Text variant="caption" color={colors.muted}>
              {formatIDR(spent)} dari {formatIDR(budget.amount)}
            </Text>
          </View>
          <Text variant="bodySemibold" color={progressColor(ratio)}>
            {Math.round(percentage(spent, budget.amount))}%
          </Text>
        </View>
        <ProgressBar value={percentage(spent, budget.amount)} color={progressColor(ratio)} height={7} />
        <View style={styles.budgetFooter}>
          <Text variant="caption" color={colors.muted}>
            {remaining >= 0 ? `Sisa ${formatIDR(remaining)}` : `Lewat ${formatIDR(Math.abs(remaining))}`}
          </Text>
          <Icon name="chevron-forward" size={15} color={colors.lineStrong} />
        </View>
      </Card>
    </Pressable>
  );
}

function GoalSection({ walletId }: { walletId: string }) {
  const goalsQuery = useGoals(walletId);
  const goals = goalsQuery.data ?? [];
  const totalTarget = goals.reduce((sum, goal) => sum + goal.target_amount, 0);
  const totalSaved = goals.reduce((sum, goal) => sum + goal.saved_amount, 0);

  return (
    <View>
      {goals.length > 0 ? (
        <Card style={styles.summaryCard}>
          <View style={styles.summaryTop}>
            <View>
              <Text variant="caption" color={colors.muted}>
                Total terkumpul
              </Text>
              <Text variant="h2" style={styles.summaryAmount}>
                {formatIDR(totalSaved)}
              </Text>
            </View>
            <View style={styles.summaryRight}>
              <Text variant="caption" color={colors.muted}>
                Dari target
              </Text>
              <Text variant="bodySemibold">{formatIDR(totalTarget)}</Text>
            </View>
          </View>
          <ProgressBar
            value={percentage(totalSaved, totalTarget)}
            color={colors.primary}
            height={9}
          />
        </Card>
      ) : null}

      <Button
        label="Buat target tabungan"
        variant="soft"
        icon="add"
        onPress={() => router.push('/goal-form')}
        style={styles.addButton}
      />

      {goalsQuery.isLoading ? (
        <View style={styles.loadingBlock} />
      ) : goals.length === 0 ? (
        <EmptyState
          icon="flag-outline"
          title="Belum ada target"
          description="Dana darurat, liburan, atau DP rumah? Tentukan target dan pantau progresnya di sini."
        />
      ) : (
        <View style={styles.list}>
          {goals.map((goal) => (
            <GoalCard key={goal.id} goal={goal} />
          ))}
        </View>
      )}
    </View>
  );
}

function GoalCard({ goal }: { goal: SavingsGoal }) {
  const ratio = goal.target_amount ? goal.saved_amount / goal.target_amount : 0;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => router.push(`/goal/${goal.id}`)}
      style={({ pressed }) => [pressed && styles.pressed]}>
      <Card style={styles.goalCard}>
        <View style={styles.goalHeader}>
          <View style={styles.goalIcon}>
            <Icon name="flag" size={20} color={colors.primaryDark} />
          </View>
          <View style={styles.budgetTitleWrap}>
            <Text variant="bodySemibold" numberOfLines={1}>
              {goal.name}
            </Text>
            <Text variant="caption" color={colors.muted}>
              {goal.deadline ? `Tenggat ${deadlineLabel(goal.deadline)}` : 'Tanpa tenggat'}
            </Text>
          </View>
          <Text variant="bodySemibold" color={colors.primaryDark}>
            {Math.round(percentage(goal.saved_amount, goal.target_amount))}%
          </Text>
        </View>
        <ProgressBar value={percentage(goal.saved_amount, goal.target_amount)} color={colors.primary} height={7} />
        <View style={styles.budgetFooter}>
          <Text variant="caption" color={colors.muted}>
            {formatIDR(goal.saved_amount)} dari {formatIDR(goal.target_amount)}
          </Text>
          <Icon name="chevron-forward" size={15} color={colors.lineStrong} />
        </View>
        {ratio >= 1 ? (
          <View style={styles.doneBadge}>
            <Icon name="checkmark-circle" size={14} color={colors.income} />
            <Text variant="captionMedium" color={colors.income}>
              Target tercapai
            </Text>
          </View>
        ) : null}
      </Card>
    </Pressable>
  );
}

function DebtSection({ walletId }: { walletId: string }) {
  const debtsQuery = useDebts(walletId);
  const debts = useMemo(() => debtsQuery.data ?? [], [debtsQuery.data]);

  const summary = useMemo(() => {
    let payable = 0;
    let receivable = 0;
    for (const debt of debts) {
      const remaining = Math.max(0, debt.amount - debt.paid_amount);
      if (debt.direction === 'payable') payable += remaining;
      else receivable += remaining;
    }
    return { payable, receivable };
  }, [debts]);

  const payable = debts.filter((debt) => debt.direction === 'payable');
  const receivable = debts.filter((debt) => debt.direction === 'receivable');

  return (
    <View>
      {debts.length > 0 ? (
        <View style={styles.debtSummaryRow}>
          <Card style={styles.debtSummaryCard}>
            <View style={[styles.debtSummaryIcon, { backgroundColor: colors.expenseSoft }]}>
              <Icon name="arrow-up" size={16} color={colors.expense} />
            </View>
            <Text variant="caption" color={colors.muted}>
              Utangku
            </Text>
            <Text variant="bodySemibold" color={colors.expense} numberOfLines={1}>
              {formatIDR(summary.payable)}
            </Text>
          </Card>
          <Card style={styles.debtSummaryCard}>
            <View style={[styles.debtSummaryIcon, { backgroundColor: colors.incomeSoft }]}>
              <Icon name="arrow-down" size={16} color={colors.income} />
            </View>
            <Text variant="caption" color={colors.muted}>
              Piutangku
            </Text>
            <Text variant="bodySemibold" color={colors.income} numberOfLines={1}>
              {formatIDR(summary.receivable)}
            </Text>
          </Card>
        </View>
      ) : null}

      <Button
        label="Catat utang atau piutang"
        variant="soft"
        icon="add"
        onPress={() => router.push('/debt-form')}
        style={styles.addButton}
      />

      {debtsQuery.isLoading ? (
        <View style={styles.loadingBlock} />
      ) : debts.length === 0 ? (
        <EmptyState
          icon="swap-horizontal-outline"
          title="Tidak ada utang atau piutang"
          description="Catat pinjaman dan tagihan supaya tidak ada yang terlewat jatuh tempo."
        />
      ) : (
        <View style={styles.debtSections}>
          {payable.length > 0 ? (
            <View>
              <SectionHeader title="Utangku" icon="arrow-up-circle-outline" />
              <View style={styles.list}>
                {payable.map((debt) => (
                  <DebtCard key={debt.id} debt={debt} />
                ))}
              </View>
            </View>
          ) : null}
          {receivable.length > 0 ? (
            <View>
              <SectionHeader title="Piutangku" icon="arrow-down-circle-outline" />
              <View style={styles.list}>
                {receivable.map((debt) => (
                  <DebtCard key={debt.id} debt={debt} />
                ))}
              </View>
            </View>
          ) : null}
        </View>
      )}
    </View>
  );
}

function DebtCard({ debt }: { debt: Debt }) {
  const remaining = Math.max(0, debt.amount - debt.paid_amount);
  const settled = remaining <= 0;
  const isPayable = debt.direction === 'payable';

  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => router.push(`/debt/${debt.id}`)}
      style={({ pressed }) => [pressed && styles.pressed]}>
      <Card style={styles.debtCard}>
        <View style={styles.debtHeader}>
          <View
            style={[
              styles.debtIcon,
              { backgroundColor: isPayable ? colors.expenseSoft : colors.incomeSoft },
            ]}>
            <Icon
              name={isPayable ? 'arrow-up' : 'arrow-down'}
              size={18}
              color={isPayable ? colors.expense : colors.income}
            />
          </View>
          <View style={styles.budgetTitleWrap}>
            <Text variant="bodySemibold" numberOfLines={1}>
              {debt.contact_name}
            </Text>
            <Text variant="caption" color={colors.muted} numberOfLines={1}>
              {settled ? 'Lunas' : debt.due_date ? dueDateLabel(debt.due_date) : 'Tanpa jatuh tempo'}
            </Text>
          </View>
          <View style={styles.debtAmount}>
            <Text
              variant="bodySemibold"
              color={settled ? colors.muted : isPayable ? colors.expense : colors.income}>
              {formatIDR(remaining)}
            </Text>
            <Text variant="caption" color={colors.muted}>
              dari {formatIDR(debt.amount)}
            </Text>
          </View>
        </View>
        <ProgressBar
          value={percentage(debt.paid_amount, debt.amount)}
          color={settled ? colors.income : isPayable ? colors.warning : colors.primary}
          height={6}
        />
        <View style={styles.budgetFooter}>
          <Text variant="caption" color={colors.muted}>
            {settled ? 'Selesai' : `Dibayar ${formatIDR(debt.paid_amount)}`}
          </Text>
          <Icon name="chevron-forward" size={15} color={colors.lineStrong} />
        </View>
      </Card>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  noWalletContent: {
    paddingTop: 8,
  },
  intro: {
    marginBottom: 14,
  },
  content: {
    marginTop: 18,
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  summaryCard: {
    gap: 10,
  },
  summaryTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  summaryAmount: {
    marginTop: 2,
  },
  summaryRight: {
    alignItems: 'flex-end',
  },
  summaryFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  addButton: {
    marginTop: 12,
    marginBottom: 16,
  },
  list: {
    gap: 10,
  },
  budgetCard: {
    gap: 10,
  },
  budgetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  budgetTitleWrap: {
    flex: 1,
    minWidth: 0,
  },
  budgetFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  goalCard: {
    gap: 10,
  },
  goalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  goalIcon: {
    width: 40,
    height: 40,
    borderRadius: 13,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  doneBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    alignSelf: 'flex-start',
  },
  debtSummaryRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 4,
  },
  debtSummaryCard: {
    flex: 1,
    gap: 2,
  },
  debtSummaryIcon: {
    width: 30,
    height: 30,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  debtSections: {
    gap: 20,
  },
  debtCard: {
    gap: 10,
  },
  debtHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  debtIcon: {
    width: 40,
    height: 40,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  debtAmount: {
    alignItems: 'flex-end',
  },
  loadingBlock: {
    height: 100,
  },
  pressed: {
    opacity: 0.75,
  },
});
