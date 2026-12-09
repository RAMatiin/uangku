import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Platform, Pressable, StyleSheet, View } from 'react-native';

import { AmountInput } from '@/components/amount-input';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import DateTimePicker, { type DateTimePickerEvent } from '@/components/date-picker';
import { EmptyState } from '@/components/empty-state';
import { Icon } from '@/components/icon';
import { InlineMessage } from '@/components/inline-message';
import { Input } from '@/components/input';
import { Screen } from '@/components/screen';
import { ScreenHeader } from '@/components/screen-header';
import { SegmentedControl } from '@/components/segmented-control';
import { Text } from '@/components/text';
import { useToast } from '@/components/toast';
import { useSaveDebt } from '@/hooks/mutations';
import { useDebt } from '@/hooks/queries';
import { deadlineLabel, parseISODate, toISODate, todayISO } from '@/lib/dates';
import { getErrorMessage } from '@/lib/errors';
import { goBackOrHome } from '@/lib/navigation';
import { useWallet } from '@/providers/wallet-provider';
import { colors, radius } from '@/theme';
import type { Debt, DebtDirection } from '@/types';

const SEGMENTS: { value: DebtDirection; label: string }[] = [
  { value: 'payable', label: 'Utangku' },
  { value: 'receivable', label: 'Piutangku' },
];

export default function DebtFormScreen() {
  const params = useLocalSearchParams<{ id?: string }>();
  const id = typeof params.id === 'string' ? params.id : undefined;
  const { activeWallet } = useWallet();
  const debtQuery = useDebt(id);

  if (!activeWallet) {
    return (
      <Screen scroll padded header={<ScreenHeader title="Utang" showBack backIcon="close" />}>
        <EmptyState
          icon="wallet-outline"
          title="Belum ada dompet"
          description="Buat atau gabung dompet dulu untuk mencatat utang dan piutang."
        />
      </Screen>
    );
  }

  if (id && debtQuery.isLoading) {
    return (
      <Screen header={<ScreenHeader title="Edit utang" showBack backIcon="close" />}>
        <View style={styles.center}>
          <ActivityIndicator color={colors.primary} />
        </View>
      </Screen>
    );
  }

  if (id && !debtQuery.data) {
    return (
      <Screen scroll padded header={<ScreenHeader title="Edit utang" showBack backIcon="close" />}>
        <EmptyState
          icon="swap-horizontal-outline"
          title="Catatan tidak ditemukan"
          description="Utang atau piutang ini mungkin sudah dihapus."
          action={<Button label="Kembali" onPress={goBackOrHome} />}
        />
      </Screen>
    );
  }

  return (
    <DebtForm
      key={debtQuery.data?.id ?? 'new'}
      walletId={activeWallet.id}
      debt={debtQuery.data ?? null}
    />
  );
}

function DebtForm({ walletId, debt }: { walletId: string; debt: Debt | null }) {
  const saveDebt = useSaveDebt();
  const toast = useToast();

  const [direction, setDirection] = useState<DebtDirection>(debt?.direction ?? 'payable');
  const [contactName, setContactName] = useState(debt?.contact_name ?? '');
  const [amount, setAmount] = useState(debt?.amount ?? 0);
  const [dueDate, setDueDate] = useState<string | null>(debt?.due_date ?? null);
  const [note, setNote] = useState(debt?.note ?? '');
  const [dateOpen, setDateOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const id = debt?.id;

  const handleDateChange = (event: DateTimePickerEvent, date?: Date) => {
    if (Platform.OS === 'android') setDateOpen(false);
    if (event.type === 'set' && date) setDueDate(toISODate(date));
  };

  const handleSave = async () => {
    if (saveDebt.isPending) return;
    setError(null);

    if (contactName.trim().length < 2) {
      setError('Nama orang atau keterangan minimal 2 karakter.');
      return;
    }
    if (amount <= 0) {
      setError('Nominal harus lebih dari 0.');
      return;
    }
    if (debt && amount < debt.paid_amount) {
      setError('Nominal tidak boleh lebih kecil dari jumlah yang sudah dibayar.');
      return;
    }

    try {
      await saveDebt.mutateAsync({
        id,
        walletId,
        direction,
        contactName,
        amount,
        note,
        dueDate,
      });
      toast.show(id ? 'Catatan diperbarui.' : 'Catatan utang disimpan.', 'success');
      goBackOrHome();
    } catch (saveError) {
      setError(getErrorMessage(saveError));
    }
  };

  return (
    <Screen
      scroll
      padded
      keyboardAvoiding
      header={
        <ScreenHeader
          title={id ? 'Edit utang' : 'Utang & piutang'}
          subtitle="Catat pinjaman supaya tidak lupa"
          showBack
          backIcon="close"
        />
      }
      contentContainerStyle={styles.content}>
      <View style={styles.heroIcon}>
        <Icon name="swap-horizontal" size={30} color={colors.hero1} />
      </View>

      <View style={styles.form}>
        {error ? <InlineMessage kind="error" message={error} /> : null}

        <View>
          <Text variant="label" color={colors.inkSoft} style={styles.label}>
            Jenis catatan
          </Text>
          <SegmentedControl options={SEGMENTS} value={direction} onChange={setDirection} />
          <Text variant="caption" color={colors.muted} style={styles.hint}>
            {direction === 'payable'
              ? 'Utangku: uang yang harus kamu bayar ke orang lain.'
              : 'Piutangku: uang yang harus dibayar orang lain kepadamu.'}
          </Text>
        </View>

        <Input
          label={direction === 'payable' ? 'Kamu berutang kepada' : 'Berutang kepadamu'}
          value={contactName}
          onChangeText={setContactName}
          placeholder="Nama orang atau keterangan"
          maxLength={80}
          autoCapitalize="words"
          leftIcon="person-outline"
        />

        <View>
          <Text variant="label" color={colors.inkSoft} style={styles.label}>
            Nominal
          </Text>
          <AmountInput value={amount} onChange={setAmount} />
        </View>

        <View>
          <Text variant="label" color={colors.inkSoft} style={styles.label}>
            Jatuh tempo
          </Text>
          {dueDate ? (
            <View style={styles.deadlineRow}>
              <View style={styles.deadlineChip}>
                <Icon name="calendar-outline" size={15} color={colors.primaryDark} />
                <Text variant="bodyMedium" color={colors.primaryDark}>
                  {deadlineLabel(dueDate)}
                </Text>
              </View>
              <Pressable
                accessibilityRole="button"
                hitSlop={8}
                onPress={() => setDueDate(null)}
                style={({ pressed }) => [pressed && styles.pressed]}>
                <Text variant="captionMedium" color={colors.danger}>
                  Hapus
                </Text>
              </Pressable>
            </View>
          ) : (
            <Text variant="caption" color={colors.muted} style={styles.noDeadline}>
              Opsional. Tanpa tenggat pun tidak masalah.
            </Text>
          )}
          <Button
            label={dueDate ? 'Ubah tanggal' : 'Pilih tanggal'}
            variant="soft"
            size="sm"
            icon="calendar-outline"
            fullWidth={false}
            onPress={() => setDateOpen((value) => !value)}
            style={[styles.dateButton, Platform.OS === 'web' && styles.hidden]}
          />
          {dateOpen || Platform.OS === 'web' ? (
            <Card style={styles.pickerCard}>
              <DateTimePicker
                value={dueDate ? parseISODate(dueDate) : new Date()}
                mode="date"
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                minimumDate={parseISODate(todayISO())}
                onChange={handleDateChange}
              />
              {Platform.OS === 'ios' ? (
                <Button
                  label="Selesai"
                  size="sm"
                  variant="soft"
                  fullWidth={false}
                  onPress={() => setDateOpen(false)}
                />
              ) : null}
            </Card>
          ) : null}
        </View>

        <View>
          <Text variant="label" color={colors.inkSoft} style={styles.label}>
            Catatan
          </Text>
          <Input
            value={note}
            onChangeText={setNote}
            placeholder="Contoh: pinjam untuk servis motor"
            multiline
            maxLength={200}
            style={styles.noteInput}
          />
        </View>

        <Button
          label={id ? 'Simpan perubahan' : 'Simpan catatan'}
          icon="checkmark"
          loading={saveDebt.isPending}
          onPress={() => void handleSave()}
          style={styles.submit}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingTop: 4,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroIcon: {
    width: 60,
    height: 60,
    borderRadius: 20,
    backgroundColor: colors.lime,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
  },
  form: {
    gap: 18,
  },
  label: {
    marginBottom: 7,
  },
  hint: {
    marginTop: 7,
  },
  deadlineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 8,
  },
  deadlineChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radius.pill,
    backgroundColor: colors.primarySoft,
  },
  noDeadline: {
    marginBottom: 8,
  },
  dateButton: {
    marginTop: 2,
  },
  hidden: {
    display: 'none',
  },
  pickerCard: {
    marginTop: 10,
    alignItems: 'center',
    paddingVertical: 8,
  },
  noteInput: {
    minHeight: 84,
    textAlignVertical: 'top',
    paddingTop: 12,
  },
  pressed: {
    opacity: 0.6,
  },
  submit: {
    marginTop: 4,
  },
});
