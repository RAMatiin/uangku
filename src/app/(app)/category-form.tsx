import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { CategoryBadge } from '@/components/category-badge';
import { EmptyState } from '@/components/empty-state';
import { Icon, type IconName } from '@/components/icon';
import { InlineMessage } from '@/components/inline-message';
import { Input } from '@/components/input';
import { Screen } from '@/components/screen';
import { ScreenHeader } from '@/components/screen-header';
import { SegmentedControl } from '@/components/segmented-control';
import { Text } from '@/components/text';
import { useToast } from '@/components/toast';
import { CATEGORY_COLORS, CATEGORY_ICONS } from '@/constants/categories';
import { useDeleteCategory, useSaveCategory } from '@/hooks/mutations';
import { useCategories } from '@/hooks/queries';
import { getErrorMessage } from '@/lib/errors';
import { goBackOrHome } from '@/lib/navigation';
import { useWallet } from '@/providers/wallet-provider';
import { colors, radius, withAlpha } from '@/theme';
import type { TransactionType } from '@/types';

const SEGMENTS: { value: TransactionType; label: string }[] = [
  { value: 'expense', label: 'Pengeluaran' },
  { value: 'income', label: 'Pemasukan' },
];

export default function CategoryFormScreen() {
  const params = useLocalSearchParams<{ id?: string; type?: string }>();
  const id = typeof params.id === 'string' ? params.id : undefined;
  const paramType = params.type === 'income' ? 'income' : 'expense';
  const { activeWallet } = useWallet();
  const categoriesQuery = useCategories(activeWallet?.id);
  const saveCategory = useSaveCategory();
  const deleteCategory = useDeleteCategory();
  const toast = useToast();

  const category = id ? (categoriesQuery.data ?? []).find((item) => item.id === id) : undefined;

  const [name, setName] = useState(category?.name ?? '');
  const [type, setType] = useState<TransactionType>(category?.type ?? paramType);
  const [icon, setIcon] = useState(category?.icon ?? CATEGORY_ICONS[0]);
  const [color, setColor] = useState(category?.color ?? CATEGORY_COLORS[0]);
  const [error, setError] = useState<string | null>(null);

  if (!activeWallet) {
    return (
      <Screen scroll padded header={<ScreenHeader title="Kategori" showBack backIcon="close" />}>
        <EmptyState
          icon="wallet-outline"
          title="Belum ada dompet"
          description="Buat atau gabung dompet dulu untuk mengatur kategori."
        />
      </Screen>
    );
  }

  if (id && categoriesQuery.isLoading) {
    return (
      <Screen header={<ScreenHeader title="Edit kategori" showBack backIcon="close" />}>
        <View style={styles.center}>
          <ActivityIndicator color={colors.primary} />
        </View>
      </Screen>
    );
  }

  if (id && !category) {
    return (
      <Screen scroll padded header={<ScreenHeader title="Edit kategori" showBack backIcon="close" />}>
        <EmptyState
          icon="pricetags-outline"
          title="Kategori tidak ditemukan"
          description="Kategori ini mungkin sudah dihapus."
          action={<Button label="Kembali" onPress={goBackOrHome} />}
        />
      </Screen>
    );
  }

  const handleSave = async () => {
    if (saveCategory.isPending) return;
    setError(null);

    if (name.trim().length < 1) {
      setError('Nama kategori wajib diisi.');
      return;
    }

    try {
      await saveCategory.mutateAsync({
        id: category?.id,
        walletId: activeWallet.id,
        name,
        icon,
        color,
        type,
      });
      toast.show(category ? 'Kategori diperbarui.' : 'Kategori ditambahkan.', 'success');
      goBackOrHome();
    } catch (saveError) {
      setError(getErrorMessage(saveError));
    }
  };

  const confirmDelete = () => {
    if (!category) return;
    Alert.alert(
      'Hapus kategori?',
      'Transaksi dengan kategori ini akan menjadi tanpa kategori, dan anggaran untuk kategori ini ikut dihapus.',
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Hapus',
          style: 'destructive',
          onPress: () => {
            void (async () => {
              try {
                await deleteCategory.mutateAsync({ id: category.id, walletId: activeWallet.id });
                toast.show('Kategori dihapus.', 'info');
                goBackOrHome();
              } catch (deleteError) {
                setError(getErrorMessage(deleteError));
              }
            })();
          },
        },
      ]
    );
  };

  return (
    <Screen
      scroll
      padded
      keyboardAvoiding
      header={
        <ScreenHeader
          title={category ? 'Edit kategori' : 'Kategori baru'}
          subtitle="Sesuaikan ikon dan warna"
          showBack
          backIcon="close"
        />
      }
      contentContainerStyle={styles.content}>
      <Card style={styles.preview}>
        <CategoryBadge icon={icon as IconName} color={color} size={58} />
        <View style={styles.previewText}>
          <Text variant="h3" numberOfLines={1}>
            {name.trim() || 'Nama kategori'}
          </Text>
          <Text variant="caption" color={colors.muted}>
            {type === 'income' ? 'Pemasukan' : 'Pengeluaran'}
          </Text>
        </View>
      </Card>

      <View style={styles.form}>
        {error ? <InlineMessage kind="error" message={error} /> : null}
        <Input
          label="Nama kategori"
          value={name}
          onChangeText={setName}
          placeholder="Contoh: Kopi & camilan"
          maxLength={40}
          leftIcon="pricetag-outline"
        />

        <View>
          <Text variant="label" color={colors.inkSoft} style={styles.label}>
            Tipe
          </Text>
          <SegmentedControl options={SEGMENTS} value={type} onChange={setType} />
        </View>

        <View>
          <Text variant="label" color={colors.inkSoft} style={styles.label}>
            Ikon
          </Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.iconRow}>
            {CATEGORY_ICONS.map((iconName) => {
              const active = iconName === icon;
              return (
                <Pressable
                  key={iconName}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  onPress={() => setIcon(iconName)}
                  style={[
                    styles.iconItem,
                    active && {
                      backgroundColor: color,
                      borderColor: color,
                    },
                  ]}>
                  <Icon
                    name={iconName as IconName}
                    size={20}
                    color={active ? colors.white : colors.inkSoft}
                  />
                </Pressable>
              );
            })}
          </ScrollView>
        </View>

        <View>
          <Text variant="label" color={colors.inkSoft} style={styles.label}>
            Warna
          </Text>
          <View style={styles.colorRow}>
            {CATEGORY_COLORS.map((item) => {
              const active = item === color;
              return (
                <Pressable
                  key={item}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  onPress={() => setColor(item)}
                  style={[
                    styles.colorItem,
                    { backgroundColor: item },
                    active && styles.colorActive,
                  ]}>
                  {active ? <Icon name="checkmark" size={16} color={colors.white} /> : null}
                </Pressable>
              );
            })}
          </View>
        </View>

        <Button
          label={category ? 'Simpan perubahan' : 'Tambah kategori'}
          icon="checkmark"
          loading={saveCategory.isPending}
          onPress={() => void handleSave()}
        />

        {category ? (
          <Button
            label="Hapus kategori"
            variant="ghost"
            icon="trash-outline"
            loading={deleteCategory.isPending}
            textStyle={{ color: colors.danger }}
            onPress={confirmDelete}
          />
        ) : null}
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
  preview: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: colors.surfaceMuted,
    borderColor: colors.line,
  },
  previewText: {
    flex: 1,
    minWidth: 0,
  },
  form: {
    marginTop: 20,
    gap: 18,
  },
  label: {
    marginBottom: 7,
  },
  iconRow: {
    gap: 8,
    paddingRight: 4,
  },
  iconItem: {
    width: 42,
    height: 42,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  colorRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  colorItem: {
    width: 36,
    height: 36,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.surface,
  },
  colorActive: {
    borderColor: withAlpha(colors.ink, 0.35),
  },
});
