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
import { Text } from '@/components/text';
import { useToast } from '@/components/toast';
import { useSaveGoal } from '@/hooks/mutations';
import { useGoal } from '@/hooks/queries';
import { deadlineLabel, parseISODate, toISODate, todayISO } from '@/lib/dates';
import { getErrorMessage } from '@/lib/errors';
import { goBackOrHome } from '@/lib/navigation';
import { useWallet } from '@/providers/wallet-provider';
import { colors, radius } from '@/theme';
import type { SavingsGoal } from '@/types';

export default function GoalFormScreen() {
  const params = useLocalSearchParams<{ id?: string }>();
  const id = typeof params.id === 'string' ? params.id : undefined;
  const { activeWallet } = useWallet();
  const goalQuery = useGoal(id);

  if (!activeWallet) {
    return (
      <Screen scroll padded header={<ScreenHeader title="Target" showBack backIcon="close" />}>
        <EmptyState
          icon="wallet-outline"
          title="Belum ada dompet"
          description="Buat atau gabung dompet dulu untuk membuat target tabungan."
        />
      </Screen>
    );
  }

  if (id && goalQuery.isLoading) {
    return (
      <Screen header={<ScreenHeader title="Edit target" showBack backIcon="close" />}>
        <View style={styles.center}>
          <ActivityIndicator color={colors.primary} />
        </View>
      </Screen>
    );
  }

  if (id && !goalQuery.data) {
    return (
      <Screen scroll padded header={<ScreenHeader title="Edit target" showBack backIcon="close" />}>
        <EmptyState
          icon="flag-outline"
          title="Target tidak ditemukan"
          description="Target ini mungkin sudah dihapus."
          action={<Button label="Kembali" onPress={goBackOrHome} />}
        />
      </Screen>
    );
  }

  return (
    <GoalForm
      key={goalQuery.data?.id ?? 'new'}
      walletId={activeWallet.id}
      goal={goalQuery.data ?? null}
    />
  );
}

function GoalForm({ walletId, goal }: { walletId: string; goal: SavingsGoal | null }) {
  const saveGoal = useSaveGoal();
  const toast = useToast();

  const [name, setName] = useState(goal?.name ?? '');
  const [targetAmount, setTargetAmount] = useState(goal?.target_amount ?? 0);
  const [deadline, setDeadline] = useState<string | null>(goal?.deadline ?? null);
  const [deadlineOpen, setDeadlineOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const id = goal?.id;

  const handleDateChange = (event: DateTimePickerEvent, date?: Date) => {
    if (Platform.OS === 'android') setDeadlineOpen(false);
    if (event.type === 'set' && date) setDeadline(toISODate(date));
  };

  const handleSave = async () => {
    if (saveGoal.isPending) return;
    setError(null);

    if (name.trim().length < 2) {
      setError('Nama target minimal 2 karakter.');
      return;
    }
    if (targetAmount <= 0) {
      setError('Nominal target harus lebih dari 0.');
      return;
    }

    try {
      await saveGoal.mutateAsync({
        id,
        walletId,
        name,
        targetAmount,
        deadline,
      });
      toast.show(id ? 'Target diperbarui.' : 'Target dibuat.', 'success');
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
          title={id ? 'Edit target' : 'Target baru'}
          subtitle="Tabungan yang ingin dicapai"
          showBack
          backIcon="close"
        />
      }
      contentContainerStyle={styles.content}>
      <View style={styles.heroIcon}>
        <Icon name="flag" size={30} color={colors.hero1} />
      </View>

      <View style={styles.form}>
        {error ? <InlineMessage kind="error" message={error} /> : null}
        <Input
          label="Nama target"
          value={name}
          onChangeText={setName}
          placeholder="Contoh: Dana darurat"
          maxLength={60}
          leftIcon="flag-outline"
        />

        <View>
          <Text variant="label" color={colors.inkSoft} style={styles.label}>
            Nominal target
          </Text>
          <AmountInput value={targetAmount} onChange={setTargetAmount} />
        </View>

        <View>
          <Text variant="label" color={colors.inkSoft} style={styles.label}>
            Tenggat waktu
          </Text>
          {deadline ? (
            <View style={styles.deadlineRow}>
              <View style={styles.deadlineChip}>
                <Icon name="calendar-outline" size={15} color={colors.primaryDark} />
                <Text variant="bodyMedium" color={colors.primaryDark}>
                  {deadlineLabel(deadline)}
                </Text>
              </View>
              <Pressable
                accessibilityRole="button"
                hitSlop={8}
                onPress={() => setDeadline(null)}
                style={({ pressed }) => [pressed && styles.pressed]}>
                <Text variant="captionMedium" color={colors.danger}>
                  Hapus
                </Text>
              </Pressable>
            </View>
          ) : (
            <Text variant="caption" color={colors.muted} style={styles.noDeadline}>
              Tanpa tenggat. Kamu bisa menabung santai tanpa batas waktu.
            </Text>
          )}
          <Button
            label={deadline ? 'Ubah tanggal' : 'Pilih tanggal'}
            variant="soft"
            size="sm"
            icon="calendar-outline"
            fullWidth={false}
            onPress={() => setDeadlineOpen((value) => !value)}
            style={[styles.dateButton, Platform.OS === 'web' && styles.hidden]}
          />
          {deadlineOpen || Platform.OS === 'web' ? (
            <Card style={styles.pickerCard}>
              <DateTimePicker
                value={deadline ? parseISODate(deadline) : new Date()}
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
                  onPress={() => setDeadlineOpen(false)}
                />
              ) : null}
            </Card>
          ) : null}
        </View>

        <Button
          label={id ? 'Simpan perubahan' : 'Buat target'}
          icon="checkmark"
          loading={saveGoal.isPending}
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
  pressed: {
    opacity: 0.6,
  },
  submit: {
    marginTop: 4,
  },
});
