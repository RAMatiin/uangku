import { useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';

import { AmountInput } from '@/components/amount-input';
import { Button } from '@/components/button';
import { CategoryBadge } from '@/components/category-badge';
import DateTimePicker, { type DateTimePickerEvent } from '@/components/date-picker';
import { Icon } from '@/components/icon';
import { InlineMessage } from '@/components/inline-message';
import { Input } from '@/components/input';
import { Screen } from '@/components/screen';
import { ScreenHeader } from '@/components/screen-header';
import { Skeleton } from '@/components/skeleton';
import { Text } from '@/components/text';
import { useToast } from '@/components/toast';
import { useCategories } from '@/hooks/queries';
import { useDeleteTransaction, useSaveTransaction } from '@/hooks/mutations';
import { authorDisplayName } from '@/lib/author';
import { fullDateLabel, parseISODate, toISODate, todayISO } from '@/lib/dates';
import { confirmAction } from '@/lib/dialogs';
import { getErrorMessage } from '@/lib/errors';
import { useAuth } from '@/providers/auth-provider';
import { colors, radius, withAlpha } from '@/theme';
import type { Transaction, TransactionType } from '@/types';

interface TransactionFormProps {
  walletId: string;
  transaction?: Transaction;
  onDone: () => void;
}

function yesterdayISO() {
  const date = new Date();
  date.setDate(date.getDate() - 1);
  return toISODate(date);
}

export function TransactionForm({ walletId, transaction, onDone }: TransactionFormProps) {
  const toast = useToast();
  const { width } = useWindowDimensions();
  const compact = width < 360;
  const { user } = useAuth();
  const categoriesQuery = useCategories(walletId);
  const saveMutation = useSaveTransaction();
  const deleteMutation = useDeleteTransaction();

  const [type, setType] = useState<TransactionType>(transaction?.type ?? 'expense');
  const [amount, setAmount] = useState(transaction?.amount ?? 0);
  const [categoryId, setCategoryId] = useState<string | null>(transaction?.category_id ?? null);
  const [note, setNote] = useState(transaction?.note ?? '');
  const [occurredOn, setOccurredOn] = useState(transaction?.occurred_on ?? todayISO());
  const [datePickerOpen, setDatePickerOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const categories = (categoriesQuery.data ?? []).filter((category) => category.type === type);
  const creator = transaction
    ? authorDisplayName(transaction.author, transaction.created_by, user?.id)
    : null;

  const changeType = (nextType: TransactionType) => {
    if (nextType === type) return;
    setType(nextType);
    setCategoryId(null);
  };

  const handleDateChange = (event: DateTimePickerEvent, date?: Date) => {
    if (Platform.OS === 'android') setDatePickerOpen(false);
    if (Platform.OS === 'web') setDatePickerOpen(false);
    if (event.type === 'set' && date) setOccurredOn(toISODate(date));
  };

  const handleSave = async () => {
    if (saveMutation.isPending) return;
    setError(null);

    if (amount <= 0) {
      setError('Nominal harus lebih dari 0.');
      return;
    }
    if (!occurredOn) {
      setError('Pilih tanggal transaksi.');
      return;
    }

    try {
      await saveMutation.mutateAsync({
        id: transaction?.id,
        walletId,
        type,
        amount,
        categoryId,
        note,
        occurredOn,
      });
      toast.show(transaction ? 'Transaksi diperbarui.' : 'Transaksi tersimpan.', 'success');
      onDone();
    } catch (saveError) {
      setError(getErrorMessage(saveError));
    }
  };

  const confirmDelete = () => {
    if (!transaction) return;
    confirmAction({
      title: 'Hapus transaksi?',
      message: 'Tindakan ini tidak bisa dibatalkan.',
      confirmLabel: 'Hapus',
      destructive: true,
      onConfirm: () => {
        void (async () => {
          try {
            await deleteMutation.mutateAsync({ id: transaction.id, walletId });
            toast.show('Transaksi dihapus.', 'info');
            onDone();
          } catch (deleteError) {
            setError(getErrorMessage(deleteError));
          }
        })();
      },
    });
  };

  return (
    <Screen
      scroll
      padded
      keyboardAvoiding
      header={
        <ScreenHeader
          title={transaction ? 'Edit transaksi' : 'Transaksi baru'}
          subtitle={transaction ? 'Perbarui detail catatan' : 'Catat pemasukan atau pengeluaran'}
          showBack
          backIcon="close"
        />
      }
      contentContainerStyle={[styles.content, compact && styles.compactContent]}>
      {creator ? (
        <View style={styles.creator}>
          <Icon name="person-circle-outline" size={15} color={colors.muted} />
          <Text variant="caption" color={colors.muted}>
            Dicatat oleh{' '}
            <Text variant="captionMedium" color={colors.inkSoft}>
              {creator}
            </Text>
          </Text>
        </View>
      ) : null}

      <View style={styles.typeToggle}>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ selected: type === 'expense' }}
          onPress={() => changeType('expense')}
          style={[
            styles.typeButton,
            compact && styles.typeButtonCompact,
            type === 'expense' && {
              backgroundColor: colors.expenseSoft,
              borderColor: withAlpha(colors.expense, 0.4),
            },
          ]}>
          <View
            style={[
              styles.typeIcon,
              { backgroundColor: type === 'expense' ? colors.white : colors.expenseSoft },
            ]}>
            <Icon name="arrow-up" size={17} color={colors.expense} />
          </View>
          <Text
            variant="bodySemibold"
            numberOfLines={1}
            color={type === 'expense' ? colors.expense : colors.muted}>
            Pengeluaran
          </Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ selected: type === 'income' }}
          onPress={() => changeType('income')}
          style={[
            styles.typeButton,
            compact && styles.typeButtonCompact,
            type === 'income' && {
              backgroundColor: colors.incomeSoft,
              borderColor: withAlpha(colors.income, 0.4),
            },
          ]}>
          <View
            style={[
              styles.typeIcon,
              { backgroundColor: type === 'income' ? colors.white : colors.incomeSoft },
            ]}>
            <Icon name="arrow-down" size={17} color={colors.income} />
          </View>
          <Text
            variant="bodySemibold"
            numberOfLines={1}
            color={type === 'income' ? colors.income : colors.muted}>
            Pemasukan
          </Text>
        </Pressable>
      </View>

      <View style={[styles.field, compact && styles.compactField]}>
        <Text variant="label" color={colors.inkSoft} style={styles.label}>
          Nominal
        </Text>
        <AmountInput value={amount} onChange={setAmount} autoFocus={!transaction} />
      </View>

      <View style={[styles.field, compact && styles.compactField]}>
        <View style={styles.labelRow}>
          <Text variant="label" color={colors.inkSoft}>
            Kategori
          </Text>
          <Text variant="caption" color={colors.muted}>
            Opsional
          </Text>
        </View>
        {categoriesQuery.isLoading ? (
          <View style={styles.categoryLoading}>
            <Skeleton width={compact ? 72 : 78} height={82} radiusValue={14} />
            <Skeleton width={compact ? 72 : 78} height={82} radiusValue={14} />
            <Skeleton width={compact ? 72 : 78} height={82} radiusValue={14} />
          </View>
        ) : categories.length === 0 ? (
          <InlineMessage
            kind="info"
            message="Belum ada kategori untuk tipe ini. Tambahkan kategori dari halaman Kategori."
          />
        ) : (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoryRow}>
            {categories.map((category) => {
              const active = category.id === categoryId;
              return (
                <Pressable
                  key={category.id}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  onPress={() => setCategoryId(active ? null : category.id)}
                  style={[
                    styles.categoryItem,
                    compact && styles.categoryItemCompact,
                    active && {
                      borderColor: category.color,
                      backgroundColor: withAlpha(category.color, 0.08),
                    },
                  ]}>
                  <CategoryBadge icon={category.icon} color={category.color} size={38} />
                  <Text
                    variant="caption"
                    color={active ? colors.ink : colors.inkSoft}
                    numberOfLines={1}
                    style={styles.categoryLabel}>
                    {category.name}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        )}
      </View>

      <View style={[styles.field, compact && styles.compactField]}>
        <Text variant="label" color={colors.inkSoft} style={styles.label}>
          Tanggal
        </Text>
        <View style={styles.dateChips}>
          <Pressable
            accessibilityRole="button"
            onPress={() => setOccurredOn(todayISO())}
            style={[styles.dateChip, occurredOn === todayISO() && styles.dateChipActive]}>
            <Text
              variant="captionMedium"
              color={occurredOn === todayISO() ? colors.white : colors.inkSoft}>
              Hari ini
            </Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            onPress={() => setOccurredOn(yesterdayISO())}
            style={[styles.dateChip, occurredOn === yesterdayISO() && styles.dateChipActive]}>
            <Text
              variant="captionMedium"
              color={occurredOn === yesterdayISO() ? colors.white : colors.inkSoft}>
              Kemarin
            </Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            onPress={() => setDatePickerOpen((value) => !value)}
            style={[
              styles.dateChip,
              styles.dateChipWide,
              datePickerOpen && styles.dateChipActive,
            ]}>
            <Icon
              name="calendar-outline"
              size={14}
              color={datePickerOpen ? colors.white : colors.primaryDark}
            />
            <Text
              variant="captionMedium"
              numberOfLines={1}
              color={datePickerOpen ? colors.white : colors.primaryDark}>
              {fullDateLabel(occurredOn)}
            </Text>
          </Pressable>
        </View>
        {datePickerOpen ? (
          <View style={styles.datePicker}>
            <DateTimePicker
              value={parseISODate(occurredOn)}
              mode="date"
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              maximumDate={new Date()}
              onChange={handleDateChange}
            />
            {Platform.OS === 'ios' ? (
              <Button
                label="Selesai"
                size="sm"
                variant="soft"
                fullWidth={false}
                onPress={() => setDatePickerOpen(false)}
                style={styles.dateDone}
              />
            ) : null}
          </View>
        ) : null}
      </View>

      <View style={[styles.field, compact && styles.compactField]}>
        <Text variant="label" color={colors.inkSoft} style={styles.label}>
          Catatan
        </Text>
        <Input
          value={note}
          onChangeText={setNote}
          placeholder="Contoh: makan siang bersama tim"
          multiline
          maxLength={200}
          style={styles.noteInput}
          containerStyle={styles.noteContainer}
        />
      </View>

      {error ? <InlineMessage kind="error" message={error} /> : null}

      <Button
        label={transaction ? 'Simpan perubahan' : 'Simpan transaksi'}
        icon="checkmark"
        loading={saveMutation.isPending}
        onPress={() => void handleSave()}
        style={[styles.submit, compact && styles.submitCompact]}
      />

      {transaction ? (
        <Button
          label="Hapus transaksi"
          variant="ghost"
          icon="trash-outline"
          loading={deleteMutation.isPending}
          onPress={confirmDelete}
          textStyle={{ color: colors.danger }}
          style={styles.delete}
        />
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingTop: 4,
  },
  compactContent: {
    paddingTop: 0,
  },
  creator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 14,
  },
  typeToggle: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 20,
  },
  typeButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    minHeight: 52,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
  },
  typeButtonCompact: {
    gap: 5,
    paddingHorizontal: 6,
  },
  typeIcon: {
    width: 28,
    height: 28,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  field: {
    marginBottom: 20,
  },
  compactField: {
    marginBottom: 16,
  },
  label: {
    marginBottom: 7,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 7,
  },
  categoryLoading: {
    flexDirection: 'row',
    gap: 8,
  },
  categoryRow: {
    gap: 8,
    paddingRight: 4,
  },
  categoryItem: {
    width: 82,
    alignItems: 'center',
    gap: 5,
    paddingVertical: 10,
    paddingHorizontal: 4,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
  },
  categoryItemCompact: {
    width: 72,
  },
  categoryLabel: {
    fontSize: 10.5,
    textAlign: 'center',
  },
  dateChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  dateChip: {
    minHeight: 44,
    paddingHorizontal: 13,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dateChipActive: {
    backgroundColor: colors.hero1,
    borderColor: colors.hero1,
  },
  dateChipWide: {
    flexDirection: 'row',
    gap: 6,
    maxWidth: '100%',
    flexShrink: 1,
    borderColor: withAlpha(colors.primary, 0.25),
    backgroundColor: colors.primarySoft,
  },
  datePicker: {
    marginTop: 10,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 8,
    alignItems: 'center',
  },
  dateDone: {
    marginTop: 4,
  },
  noteContainer: {
    marginTop: 0,
  },
  noteInput: {
    minHeight: 84,
    textAlignVertical: 'top',
    paddingTop: 12,
  },
  submit: {
    marginTop: 4,
  },
  submitCompact: {
    minHeight: 52,
  },
  delete: {
    marginTop: 8,
  },
});
