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
import { useDeleteDebt, usePayDebt } from '@/hooks/mutations';
import { useDebt } from '@/hooks/queries';
import { authorDisplayName } from '@/lib/author';
import { dueDateLabel, shortDateLabel } from '@/lib/dates';
import { confirmAction } from '@/lib/dialogs';
import { getErrorMessage } from '@/lib/errors';
import { formatIDR, percentage } from '@/lib/format';
import { goBackOrHome } from '@/lib/navigation';
import { useAuth } from '@/providers/auth-provider';
import { colors, radius, withAlpha } from '@/theme';

export default function DebtDetailScreen() {
  const params = useLocalSearchParams<{ id?: string }>();
  const id = typeof params.id === 'string' ? params.id : undefined;
  const debtQuery = useDebt(id);
  const payDebt = usePayDebt();
  const deleteDebt = useDeleteDebt();
  const toast = useToast();
  const { user } = useAuth();

  const [payOpen, setPayOpen] = useState(false);
  const [amount, setAmount] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const debt = debtQuery.data;
  const creator = debt ? authorDisplayName(debt.author, debt.created_by, user?.id) : null;

  if (debtQuery.isLoading) {
    return (
      <Screen header={<ScreenHeader title="Utang & piutang" showBack />}>
        <View style={styles.center}>
          <ActivityIndicator color={colors.primary} />
        </View>
      </Screen>
    );
  }

  if (!debt) {
    return (
      <Screen scroll padded header={<ScreenHeader title="Utang & piutang" showBack />}>
        <EmptyState
          icon="swap-horizontal-outline"
          title="Catatan tidak ditemukan"
          description="Utang atau piutang ini mungkin sudah dihapus atau bukan bagian dari dompetmu."
          action={<Button label="Kembali" onPress={goBackOrHome} />}
        />
      </Screen>
    );
  }

  const isPayable = debt.direction === 'payable';
  const remaining = Math.max(0, debt.amount - debt.paid_amount);
  const settled = remaining <= 0;
  const accent = isPayable ? colors.expense : colors.income;
  const accentSoft = isPayable ? colors.expenseSoft : colors.incomeSoft;

  const openPay = () => {
    setError(null);
    setAmount(remaining);
    setPayOpen(true);
  };

  const handlePay = async () => {
    if (payDebt.isPending) return;
    setError(null);

    if (amount <= 0) {
      setError('Nominal harus lebih dari 0.');
      return;
    }
    if (amount > remaining) {
      setError('Nominal melebihi sisa yang belum dibayar.');
      return;
    }

    try {
      await payDebt.mutateAsync({ debtId: debt.id, walletId: debt.wallet_id, amount });
      toast.show(isPayable ? 'Pembayaran dicatat.' : 'Penerimaan dicatat.', 'success');
      setPayOpen(false);
    } catch (payError) {
      setError(getErrorMessage(payError));
    }
  };

  const confirmDelete = () => {
    confirmAction({
      title: 'Hapus catatan?',
      message: 'Riwayat pembayaran pada catatan ini akan ikut terhapus.',
      confirmLabel: 'Hapus',
      destructive: true,
      onConfirm: () => {
        void (async () => {
          try {
            await deleteDebt.mutateAsync({ id: debt.id, walletId: debt.wallet_id });
            toast.show('Catatan dihapus.', 'info');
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
          title={isPayable ? 'Detail utang' : 'Detail piutang'}
          showBack
          right={
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Edit catatan"
              onPress={() => router.push({ pathname: '/debt-form', params: { id: debt.id } })}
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
          <View style={[styles.heroIcon, { backgroundColor: accentSoft }]}>
            <Icon name={isPayable ? 'arrow-up' : 'arrow-down'} size={24} color={accent} />
          </View>
          <View
            style={[
              styles.heroBadge,
              { backgroundColor: withAlpha(settled ? colors.lime : accent, 0.16) },
            ]}>
            <Text variant="captionMedium" color={settled ? colors.lime : colors.white}>
              {settled ? 'Lunas' : isPayable ? 'Utangku' : 'Piutangku'}
            </Text>
          </View>
        </View>
        <Text variant="h2" color={colors.white} numberOfLines={2} style={styles.heroTitle}>
          {debt.contact_name}
        </Text>
        <Text variant="heroSmall" color={colors.white} style={styles.heroAmount}>
          {formatIDR(remaining)}
        </Text>
        <Text variant="caption" color={withAlpha(colors.white, 0.62)}>
          {settled ? 'Tidak ada sisa' : 'Sisa yang belum dibayar'} dari total {formatIDR(debt.amount)}
        </Text>
        <View style={styles.heroProgress}>
          <ProgressBar
            value={percentage(debt.paid_amount, debt.amount)}
            color={settled ? colors.lime : colors.lime}
            height={8}
            trackColor={withAlpha(colors.white, 0.14)}
          />
        </View>
        <View style={styles.heroFooter}>
          <Text variant="caption" color={withAlpha(colors.white, 0.62)}>
            {debt.due_date ? dueDateLabel(debt.due_date) : 'Tanpa jatuh tempo'}
          </Text>
          <Text variant="captionMedium" color={colors.lime}>
            Dibayar {formatIDR(debt.paid_amount)}
          </Text>
        </View>
      </LinearGradient>

      {!settled ? (
        <Button
          label={isPayable ? 'Catat pembayaran' : 'Catat penerimaan'}
          icon="checkmark-circle-outline"
          onPress={openPay}
          style={styles.payButton}
        />
      ) : (
        <View style={styles.settledBanner}>
          <Icon name="checkmark-circle" size={20} color={colors.income} />
          <Text variant="bodyMedium" color={colors.income}>
            Catatan ini sudah lunas.
          </Text>
        </View>
      )}

      <View style={styles.section}>
        <Text variant="label" color={colors.muted} style={styles.sectionLabel}>
          RINGKASAN
        </Text>
        <Card style={styles.infoCard}>
          <InfoRow label="Total" value={formatIDR(debt.amount)} />
          <InfoRow label="Sudah dibayar" value={formatIDR(debt.paid_amount)} color={colors.income} />
          <InfoRow
            label="Sisa"
            value={formatIDR(remaining)}
            color={remaining > 0 ? accent : colors.income}
          />
          <InfoRow
            label="Jatuh tempo"
            value={debt.due_date ? dueDateLabel(debt.due_date) : 'Tanpa jatuh tempo'}
          />
          <InfoRow
            label="Dibuat"
            value={shortDateLabel(debt.created_at.slice(0, 10))}
            last={!debt.note && !creator}
          />
          {creator ? (
            <InfoRow label="Dicatat oleh" value={creator} last={!debt.note} />
          ) : null}
          {debt.note ? (
            <View style={styles.noteRow}>
              <Text variant="body" color={colors.muted}>
                Catatan
              </Text>
              <Text variant="bodyMedium" style={styles.noteText}>
                {debt.note}
              </Text>
            </View>
          ) : null}
        </Card>
        <Text variant="caption" color={colors.muted} style={styles.hint}>
          Pembayaran di sini hanya memperbarui status utang. Catat transaksi pengeluaran atau
          pemasukan terpisah jika uang benar-benar berpindah.
        </Text>
      </View>

      <Button
        label="Hapus catatan"
        variant="ghost"
        icon="trash-outline"
        loading={deleteDebt.isPending}
        textStyle={{ color: colors.danger }}
        onPress={confirmDelete}
        style={styles.delete}
      />

      <BottomSheet
        visible={payOpen}
        onClose={() => setPayOpen(false)}
        title={isPayable ? 'Catat pembayaran' : 'Catat penerimaan'}>
        <View style={styles.sheetForm}>
          <Text variant="caption" color={colors.muted}>
            Sisa {formatIDR(remaining)} dari total {formatIDR(debt.amount)}.
          </Text>
          <AmountInput value={amount} onChange={setAmount} autoFocus />
          {error ? <InlineMessage kind="error" message={error} /> : null}
          <Button
            label={isPayable ? 'Simpan pembayaran' : 'Simpan penerimaan'}
            loading={payDebt.isPending}
            onPress={() => void handlePay()}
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
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.pill,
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
  payButton: {
    marginTop: 16,
  },
  settledBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 16,
    paddingVertical: 13,
    borderRadius: radius.md,
    backgroundColor: colors.incomeSoft,
    borderWidth: 1,
    borderColor: withAlpha(colors.income, 0.18),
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
  noteRow: {
    gap: 3,
    paddingVertical: 12,
  },
  noteText: {
    lineHeight: 21,
  },
  hint: {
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
