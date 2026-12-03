import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, RefreshControl, StyleSheet, View } from 'react-native';

import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { CategoryBadge } from '@/components/category-badge';
import { EmptyState } from '@/components/empty-state';
import { Icon } from '@/components/icon';
import { NoWalletState } from '@/components/no-wallet-state';
import { Screen } from '@/components/screen';
import { ScreenHeader } from '@/components/screen-header';
import { SegmentedControl } from '@/components/segmented-control';
import { Text } from '@/components/text';
import { useCategories } from '@/hooks/queries';
import { useWallet } from '@/providers/wallet-provider';
import { colors } from '@/theme';
import type { TransactionType } from '@/types';

const SEGMENTS: { value: TransactionType; label: string }[] = [
  { value: 'expense', label: 'Pengeluaran' },
  { value: 'income', label: 'Pemasukan' },
];

export default function CategoriesScreen() {
  const { activeWallet } = useWallet();
  const [type, setType] = useState<TransactionType>('expense');
  const categoriesQuery = useCategories(activeWallet?.id);

  if (!activeWallet) {
    return (
      <Screen scroll padded header={<ScreenHeader title="Kategori" showBack />}>
        <NoWalletState description="Buat atau gabung dompet dulu untuk mengatur kategori." />
      </Screen>
    );
  }

  const categories = (categoriesQuery.data ?? []).filter((category) => category.type === type);

  return (
    <Screen
      scroll
      padded
      header={<ScreenHeader title="Kategori" showBack />}
      refreshControl={
        <RefreshControl
          refreshing={categoriesQuery.isRefetching}
          onRefresh={() => void categoriesQuery.refetch()}
          tintColor={colors.primary}
        />
      }>
      <SegmentedControl options={SEGMENTS} value={type} onChange={setType} />
      <Button
        label="Tambah kategori"
        variant="soft"
        icon="add"
        onPress={() => router.push({ pathname: '/category-form', params: { type } })}
        style={styles.add}
      />

      {categoriesQuery.isLoading ? (
        <View style={styles.loading} />
      ) : categories.length === 0 ? (
        <EmptyState
          icon="pricetags-outline"
          title="Belum ada kategori"
          description="Tambahkan kategori supaya transaksi lebih mudah dipahami dan bisa dianggarkan."
        />
      ) : (
        <View style={styles.list}>
          {categories.map((category) => (
            <Pressable
              key={category.id}
              accessibilityRole="button"
              onPress={() =>
                router.push({ pathname: '/category-form', params: { id: category.id } })
              }
              style={({ pressed }) => [pressed && styles.pressed]}>
              <Card style={styles.row}>
                <CategoryBadge icon={category.icon} color={category.color} size={44} />
                <View style={styles.rowText}>
                  <Text variant="bodySemibold">{category.name}</Text>
                  <Text variant="caption" color={colors.muted}>
                    {category.type === 'income' ? 'Pemasukan' : 'Pengeluaran'}
                  </Text>
                </View>
                <Icon name="chevron-forward" size={17} color={colors.lineStrong} />
              </Card>
            </Pressable>
          ))}
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  add: {
    marginTop: 12,
    marginBottom: 16,
  },
  list: {
    gap: 9,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  rowText: {
    flex: 1,
  },
  loading: {
    height: 120,
  },
  pressed: {
    opacity: 0.75,
  },
});
