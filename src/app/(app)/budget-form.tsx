import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { AmountInput } from '@/components/amount-input';
import { Button } from '@/components/button';
import { CategoryBadge } from '@/components/category-badge';
import { EmptyState } from '@/components/empty-state';
import { InlineMessage } from '@/components/inline-message';
import { MonthSwitcher } from '@/components/month-switcher';
import { Screen } from '@/components/screen';
import { ScreenHeader } from '@/components/screen-header';
import { Text } from '@/components/text';
import { useToast } from '@/components/toast';
import { useDeleteBudget, useSaveBudget } from '@/hooks/mutations';
import { useBudget, useBudgets, useCategories } from '@/hooks/queries';
import { monthKey, parseISODate } from '@/lib/dates';
import { getErrorMessage } from '@/lib/errors';
import { goBackOrHome } from '@/lib/navigation';
import { useWallet } from '@/providers/wallet-provider';
import { colors, radius, withAlpha } from '@/theme';
import type { Budget } from '@/types';

export default function BudgetFormScreen() {
  const params = useLocalSearchParams<{ id?: string; month?: string }>();
  const id = typeof params.id === 'string' ? params.id : undefined;
  const paramMonth = typeof params.month === 'string' ? params.month : undefined;
  const { activeWallet } = useWallet();
  const budgetQuery = useBudget(id);

  if (!activeWallet) {
    return (
      <Screen scroll padded header={<ScreenHeader title="Anggaran" showBack backIcon="close" />}>
        <EmptyState
          icon="wallet-outline"
          title="Belum ada dompet"
          description="Buat atau gabung dompet dulu untuk mengatur anggaran."
        />
      </Screen>
    );
  }

  if (id && budgetQuery.isLoading) {
    return (
      <Screen header={<ScreenHeader title="Edit anggaran" showBack backIcon="close" />}>
        <View style={styles.center}>
          <ActivityIndicator color={colors.primary} />
        </View>
      </Screen>
    );
  }

  if (id && !budgetQuery.data) {
    return (
      <Screen scroll padded header={<ScreenHeader title="Edit anggaran" showBack backIcon="close" />}>
        <EmptyState
          icon="pie-chart-outline"
          title="Anggaran tidak ditemukan"
          description="Anggaran ini mungkin sudah dihapus."
          action={<Button label="Kembali" onPress={goBackOrHome} />}
        />
      </Screen>
    );
  }

  return (
    <BudgetForm
      key={budgetQuery.data?.id ?? paramMonth ?? 'new'}
      walletId={activeWallet.id}
      budget={budgetQuery.data ?? null}
      initialMonth={paramMonth ? parseISODate(paramMonth) : new Date()}
    />
  );
}

function BudgetForm({
  walletId,
  budget,
  initialMonth,
}: {
  walletId: string;
  budget: Budget | null;
  initialMonth: Date;
}) {
  const saveBudget = useSaveBudget();
  const deleteBudget = useDeleteBudget();
  const toast = useToast();

  const [month, setMonth] = useState(() => {
    const source = budget ? parseISODate(budget.month) : initialMonth;
    return new Date(source.getFullYear(), source.getMonth(), 1);
  });
  const [categoryId, setCategoryId] = useState<string | null>(budget?.category_id ?? null);
  const [amount, setAmount] = useState(budget?.amount ?? 0);
  const [error, setError] = useState<string | null>(null);

  const categoriesQuery = useCategories(walletId);
  const budgetsQuery = useBudgets(walletId, month);
  const id = budget?.id;

  const expenseCategories = (categoriesQuery.data ?? []).filter(
    (category) => category.type === 'expense'
  );
  const existing = (budgetsQuery.data ?? []).find(
    (item) => item.category_id === categoryId && item.id !== id
  );

  const handleSave = async () => {
    if (saveBudget.isPending) return;
    setError(null);

    if (!categoryId) {
      setError('Pilih kategori pengeluaran dulu.');
      return;
    }
    if (amount <= 0) {
      setError('Nominal anggaran harus lebih dari 0.');
      return;
    }

    try {
      await saveBudget.mutateAsync({
        id,
        walletId,
        categoryId,
        month: monthKey(month),
        amount,
      });
      toast.show(id ? 'Anggaran diperbarui.' : 'Anggaran disimpan.', 'success');
      goBackOrHome();
    } catch (saveError) {
      setError(getErrorMessage(saveError));
    }
  };

  const confirmDelete = () => {
    if (!id) return;
    Alert.alert('Hapus anggaran?', 'Anggaran kategori ini akan dihapus dari bulan tersebut.', [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Hapus',
        style: 'destructive',
        onPress: () => {
          void (async () => {
            try {
              await deleteBudget.mutateAsync({ id, walletId });
              toast.show('Anggaran dihapus.', 'info');
              goBackOrHome();
            } catch (deleteError) {
              setError(getErrorMessage(deleteError));
            }
          })();
        },
      },
    ]);
  };

  return (
    <Screen
      scroll
      padded
      keyboardAvoiding
      header={
        <ScreenHeader
          title={id ? 'Edit anggaran' : 'Anggaran baru'}
          subtitle="Batas pengeluaran per kategori"
          showBack
          backIcon="close"
        />
      }
      contentContainerStyle={styles.content}>
      <View style={styles.field}>
        <Text variant="label" color={colors.inkSoft} style={styles.label}>
          Bulan
        </Text>
        <MonthSwitcher value={month} onChange={setMonth} allowNext />
      </View>

      <View style={styles.field}>
        <Text variant="label" color={colors.inkSoft} style={styles.label}>
          Kategori pengeluaran
        </Text>
        {categoriesQuery.isLoading ? (
          <Text variant="caption" color={colors.muted}>
            Memuat kategori...
          </Text>
        ) : expenseCategories.length === 0 ? (
          <InlineMessage
            kind="info"
            message="Belum ada kategori pengeluaran. Tambahkan dulu dari halaman Kategori."
          />
        ) : (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoryRow}>
            {expenseCategories.map((category) => {
              const active = category.id === categoryId;
              return (
                <Pressable
                  key={category.id}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  onPress={() => setCategoryId(category.id)}
                  style={[
                    styles.categoryItem,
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

      <View style={styles.field}>
        <Text variant="label" color={colors.inkSoft} style={styles.label}>
          Batas anggaran
        </Text>
        <AmountInput value={amount} onChange={setAmount} />
        {existing ? (
          <Text variant="caption" color={colors.warning} style={styles.hint}>
            Kategori ini sudah punya anggaran bulan ini. Simpan untuk memperbarui nominalnya.
          </Text>
        ) : null}
      </View>

      {error ? <InlineMessage kind="error" message={error} /> : null}

      <Button
        label={id ? 'Simpan perubahan' : 'Simpan anggaran'}
        icon="checkmark"
        loading={saveBudget.isPending}
        onPress={() => void handleSave()}
        style={styles.submit}
      />

      {id ? (
        <Button
          label="Hapus anggaran"
          variant="ghost"
          icon="trash-outline"
          loading={deleteBudget.isPending}
          textStyle={{ color: colors.danger }}
          onPress={confirmDelete}
        />
      ) : null}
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
  field: {
    marginBottom: 20,
  },
  label: {
    marginBottom: 7,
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
  categoryLabel: {
    fontSize: 10.5,
    textAlign: 'center',
  },
  hint: {
    marginTop: 6,
  },
  submit: {
    marginTop: 4,
  },
});
