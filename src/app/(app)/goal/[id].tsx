import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';

import { AmountInput } from '@/components/amount-input';
import { BottomSheet } from '@/components/bottom-sheet';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { EmptyState } from '@/components/empty-state';
import { Icon } from '@/components/icon';
import { InlineMessage } from '@/components/inline-message';
import { ProgressBar } from '@/components/progress-bar';
import { Screen } from '@/components/screen';
import { ScreenHeader } from '@/components/screen-header';
import { Text } from '@/components/text';
import { useToast } from '@/components/toast';
import { useDeleteGoal, useGoalTransaction } from '@/hooks/mutations';
import { useGoal } from '@/hooks/queries';
import { authorDisplayName } from '@/lib/author';
import { deadlineLabel } from '@/lib/dates';
import { confirmAction } from '@/lib/dialogs';
import { getErrorMessage } from '@/lib/errors';
import { formatIDR, percentage } from '@/lib/format';
import { goBackOrHome } from '@/lib/navigation';
import { useAuth } from '@/providers/auth-provider';
import { colors, radius, withAlpha } from '@/theme';

type SheetKind = 'contribute' | 'withdraw';

export default function GoalDetailScreen() {
  const params = useLocalSearchParams<{ id?: string }>();
  const id = typeof params.id === 'string' ? params.id : undefined;
  const goalQuery = useGoal(id);
  const contribute = useGoalTransaction('contribute');
  const withdraw = useGoalTransaction('withdraw');
  const deleteGoal = useDeleteGoal();
  const toast = useToast();
  const { user } = useAuth();

  const [sheet, setSheet] = useState<SheetKind | null>(null);
  const [amount, setAmount] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const goal = goalQuery.data;
  const creator = goal ? authorDisplayName(goal.author, goal.created_by, user?.id) : null;

  if (goalQuery.isLoading) {
    return (
      <Screen header={<ScreenHeader title="Target tabungan" showBack />}>
        <View style={styles.center}>
          <ActivityIndicator color={colors.primary} />
        </View>
      </Screen>
    );
  }

  if (!goal) {
    return (
      <Screen scroll padded header={<ScreenHeader title="Target tabungan" showBack />}>
        <EmptyState
          icon="flag-outline"
          title="Target tidak ditemukan"
          description="Target ini mungkin sudah dihapus atau bukan bagian dari dompetmu."
          action={<Button label="Kembali" onPress={goBackOrHome} />}
        />
      </Screen>
    );
  }

  const remaining = Math.max(0, goal.target_amount - goal.saved_amount);
  const mutation = sheet === 'withdraw' ? withdraw : contribute;
  const isSaving = contribute.isPending || withdraw.isPending;

  const openSheet = (kind: SheetKind) => {
    setError(null);
    setAmount(kind === 'withdraw' ? 0 : Math.min(remaining, goal.saved_amount > 0 ? remaining : 0));
    setSheet(kind);
  };

  const handleSubmit = async () => {
    if (!sheet || isSaving) return;
    setError(null);

    if (amount <= 0) {
      setError('Nominal harus lebih dari 0.');
      return;
    }
    if (sheet === 'withdraw' && amount > goal.saved_amount) {
      setError('Nominal melebihi dana yang sudah terkumpul.');
      return;
    }
    if (sheet === 'contribute' && amount > remaining) {
      setError('Nominal melebihi sisa target. Kurangi sedikit ya.');
      return;
    }

    try {
      await mutation.mutateAsync({ goalId: goal.id, walletId: goal.wallet_id, amount });
      toast.show(sheet === 'contribute' ? 'Dana target ditambahkan.' : 'Dana target ditarik.', 'success');
      setSheet(null);
    } catch (submitError) {
      setError(getErrorMessage(submitError));
    }
  };

  const confirmDelete = () => {
    confirmAction({
      title: 'Hapus target?',
      message: 'Progres tabungan pada target ini akan hilang.',
      confirmLabel: 'Hapus',
      destructive: true,
      onConfirm: () => {
        void (async () => {
          try {
            await deleteGoal.mutateAsync({ id: goal.id, walletId: goal.wallet_id });
            toast.show('Target dihapus.', 'info');
            goBackOrHome();
          } catch (deleteError) {
            toast.show(getErrorMessage(deleteError), 'error');
          }
        })();
      },
    });
  };

  return (
    <Screen
      scroll
      padded
      header={
        <ScreenHeader
          title="Target tabungan"
          showBack
          right={
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Edit target"
              onPress={() => router.push({ pathname: '/goal-form', params: { id: goal.id } })}
              style={({ pressed }) => [styles.headerButton, pressed && styles.pressed]}>
              <Icon name="create-outline" size={19} color={colors.inkSoft} />
            </Pressable>
          }
        />
      }>
      <LinearGradient
        colors={[colors.hero1, colors.hero2]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.hero}>
        <View style={styles.heroGlow} />
        <View style={styles.heroTop}>
          <View style={styles.heroIcon}>
            <Icon name="flag" size={24} color={colors.hero1} />
          </View>
          <View style={styles.heroBadge}>
            <Text variant="captionMedium" color={colors.lime}>
              {Math.round(percentage(goal.saved_amount, goal.target_amount))}%
            </Text>
          </View>
        </View>
        <Text variant="h2" color={colors.white} numberOfLines={2} style={styles.heroTitle}>
          {goal.name}
        </Text>
        <Text variant="heroSmall" color={colors.white} style={styles.heroAmount}>
          {formatIDR(goal.saved_amount)}
        </Text>
        <Text variant="caption" color={withAlpha(colors.white, 0.62)}>
          dari target {formatIDR(goal.target_amount)}
        </Text>
        <View style={styles.heroProgress}>
          <ProgressBar
            value={percentage(goal.saved_amount, goal.target_amount)}
            color={colors.lime}
            height={8}
            trackColor={withAlpha(colors.white, 0.14)}
          />
        </View>
        <View style={styles.heroFooter}>
          <Text variant="caption" color={withAlpha(colors.white, 0.62)}>
            {goal.deadline ? `Tenggat ${deadlineLabel(goal.deadline)}` : 'Tanpa tenggat waktu'}
          </Text>
          <Text variant="captionMedium" color={colors.lime}>
            {remaining > 0 ? `Sisa ${formatIDR(remaining)}` : 'Target tercapai'}
          </Text>
        </View>
      </LinearGradient>

      <View style={styles.actions}>
        <Button
          label="Tambah dana"
          icon="add"
          onPress={() => openSheet('contribute')}
          style={styles.actionButton}
        />
        <Button
          label="Tarik dana"
          variant="secondary"
          icon="arrow-down-outline"
          onPress={() => openSheet('withdraw')}
          style={styles.actionButton}
        />
      </View>

      <View style={styles.section}>
        <Text variant="label" color={colors.muted} style={styles.sectionLabel}>
          RINGKASAN
        </Text>
        <Card style={styles.infoCard}>
          <InfoRow label="Target" value={formatIDR(goal.target_amount)} />
          <InfoRow label="Terkumpul" value={formatIDR(goal.saved_amount)} color={colors.income} />
          <InfoRow
            label="Sisa"
            value={formatIDR(remaining)}
            color={remaining > 0 ? colors.expense : colors.income}
          />
          <InfoRow
            label="Tenggat"
            value={goal.deadline ? deadlineLabel(goal.deadline) : 'Tanpa tenggat'}
            last={!creator}
          />
          {creator ? <InfoRow label="Dicatat oleh" value={creator} last /> : null}
        </Card>
        <Text variant="caption" color={colors.muted} style={styles.note}>
          Progres target dicatat terpisah dari saldo dompet. Gunakan transaksi untuk mencatat
          perpindahan uang sungguhan.
        </Text>
      </View>

      <Button
        label="Hapus target"
        variant="ghost"
        icon="trash-outline"
        loading={deleteGoal.isPending}
        textStyle={{ color: colors.danger }}
        onPress={confirmDelete}
        style={styles.delete}
      />

      <BottomSheet
        visible={sheet !== null}
        onClose={() => setSheet(null)}
        title={sheet === 'withdraw' ? 'Tarik dana target' : 'Tambah dana target'}>
        <View style={styles.sheetForm}>
          <Text variant="caption" color={colors.muted}>
            Dana terkumpul saat ini {formatIDR(goal.saved_amount)} dari target{' '}
            {formatIDR(goal.target_amount)}.
          </Text>
          <AmountInput value={amount} onChange={setAmount} autoFocus />
          {error ? <InlineMessage kind="error" message={error} /> : null}
          <Button
            label={sheet === 'withdraw' ? 'Tarik dana' : 'Tambah dana'}
            loading={isSaving}
            onPress={() => void handleSubmit()}
          />
        </View>
      </BottomSheet>
    </Screen>
  );
}

function InfoRow({
  label,
  value,
  color,
  last = false,
}: {
  label: string;
  value: string;
  color?: string;
  last?: boolean;
}) {
  return (
    <View style={[styles.infoRow, !last && styles.infoDivider]}>
      <Text variant="body" color={colors.muted}>
        {label}
      </Text>
      <Text variant="bodySemibold" color={color}>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerButton: {
    width: 38,
    height: 38,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.65,
  },
  hero: {
    borderRadius: radius.xl,
    padding: 20,
    overflow: 'hidden',
  },
  heroGlow: {
    position: 'absolute',
    top: -80,
    right: -50,
    width: 180,
    height: 180,
    borderRadius: 180,
    backgroundColor: withAlpha(colors.lime, 0.08),
  },
  heroTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  heroIcon: {
    width: 46,
    height: 46,
    borderRadius: 15,
    backgroundColor: colors.lime,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.pill,
    backgroundColor: withAlpha(colors.lime, 0.12),
  },
  heroTitle: {
    marginTop: 16,
  },
  heroAmount: {
    marginTop: 10,
  },
  heroProgress: {
    marginTop: 16,
  },
  heroFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginTop: 12,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 16,
  },
  actionButton: {
    flex: 1,
  },
  section: {
    marginTop: 24,
  },
  sectionLabel: {
    letterSpacing: 0.8,
    fontSize: 11,
    marginBottom: 8,
    marginLeft: 2,
  },
  infoCard: {
    paddingVertical: 4,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingVertical: 12,
  },
  infoDivider: {
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  note: {
    marginTop: 10,
    lineHeight: 18,
    paddingHorizontal: 2,
  },
  delete: {
    marginTop: 22,
  },
  sheetForm: {
    gap: 12,
  },
});
