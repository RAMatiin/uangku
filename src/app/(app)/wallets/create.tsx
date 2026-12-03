import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { Icon } from '@/components/icon';
import { InlineMessage } from '@/components/inline-message';
import { Input } from '@/components/input';
import { Screen } from '@/components/screen';
import { ScreenHeader } from '@/components/screen-header';
import { Text } from '@/components/text';
import { useToast } from '@/components/toast';
import { useCreateWallet } from '@/hooks/mutations';
import { getErrorMessage } from '@/lib/errors';
import { useWallet } from '@/providers/wallet-provider';
import { colors } from '@/theme';

export default function CreateWalletScreen() {
  const { setActiveWalletId } = useWallet();
  const createWallet = useCreateWallet();
  const toast = useToast();
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleCreate = async () => {
    if (createWallet.isPending) return;
    setError(null);

    if (name.trim().length < 2) {
      setError('Nama dompet minimal 2 karakter.');
      return;
    }

    try {
      const wallet = await createWallet.mutateAsync(name);
      setActiveWalletId(wallet.id);
      toast.show('Dompet berhasil dibuat.', 'success');
      router.replace({ pathname: '/wallets/[id]', params: { id: wallet.id } });
    } catch (createError) {
      setError(getErrorMessage(createError));
    }
  };

  return (
    <Screen
      scroll
      padded
      keyboardAvoiding
      header={<ScreenHeader title="Dompet baru" showBack />}
      contentContainerStyle={styles.content}>
      <View style={styles.heroIcon}>
        <Icon name="wallet" size={32} color={colors.hero1} />
      </View>
      <Text variant="h1">Beri nama dompetmu</Text>
      <Text variant="body" color={colors.muted} style={styles.subtitle}>
        Dompet bisa dipakai untuk kebutuhan berbeda: rumah tangga, liburan, atau usaha kecil.
      </Text>

      <View style={styles.form}>
        {error ? <InlineMessage kind="error" message={error} /> : null}
        <Input
          label="Nama dompet"
          value={name}
          onChangeText={setName}
          placeholder="Contoh: Dompet Keluarga"
          autoCapitalize="words"
          maxLength={60}
          leftIcon="wallet-outline"
          returnKeyType="done"
          onSubmitEditing={() => void handleCreate()}
        />

        <Card style={styles.infoCard}>
          <View style={styles.infoRow}>
            <View style={styles.infoIcon}>
              <Icon name="key-outline" size={18} color={colors.primaryDark} />
            </View>
            <View style={styles.infoText}>
              <Text variant="bodySemibold">Kode undangan otomatis</Text>
              <Text variant="caption" color={colors.muted}>
                Setelah dompet dibuat, kamu akan mendapat kode 6 karakter untuk mengundang
                anggota baru.
              </Text>
            </View>
          </View>
        </Card>

        <Button
          label="Buat dompet"
          icon="checkmark"
          loading={createWallet.isPending}
          onPress={() => void handleCreate()}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingTop: 8,
  },
  heroIcon: {
    width: 64,
    height: 64,
    borderRadius: 22,
    backgroundColor: colors.lime,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  subtitle: {
    marginTop: 6,
    marginBottom: 24,
  },
  form: {
    gap: 14,
  },
  infoCard: {
    backgroundColor: colors.surfaceMuted,
    borderColor: colors.line,
  },
  infoRow: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'flex-start',
  },
  infoIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoText: {
    flex: 1,
    gap: 2,
  },
});
