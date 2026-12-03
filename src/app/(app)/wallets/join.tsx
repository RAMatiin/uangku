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
import { useJoinWallet } from '@/hooks/mutations';
import { getErrorMessage } from '@/lib/errors';
import { goHome } from '@/lib/navigation';
import { useWallet } from '@/providers/wallet-provider';
import { colors } from '@/theme';

export default function JoinWalletScreen() {
  const { setActiveWalletId } = useWallet();
  const joinWallet = useJoinWallet();
  const toast = useToast();
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleJoin = async () => {
    if (joinWallet.isPending) return;
    setError(null);

    if (code.length !== 6) {
      setError('Kode undangan terdiri dari 6 karakter.');
      return;
    }

    try {
      const walletId = await joinWallet.mutateAsync(code);
      setActiveWalletId(walletId);
      toast.show('Berhasil bergabung ke dompet.', 'success');
      goHome();
    } catch (joinError) {
      setError(getErrorMessage(joinError));
    }
  };

  return (
    <Screen
      scroll
      padded
      keyboardAvoiding
      header={<ScreenHeader title="Gabung dompet" showBack />}
      contentContainerStyle={styles.content}>
      <View style={styles.heroIcon}>
        <Icon name="people" size={30} color={colors.hero1} />
      </View>
      <Text variant="h1">Masukkan kode undangan</Text>
      <Text variant="body" color={colors.muted} style={styles.subtitle}>
        Minta kode 6 karakter ke pemilik dompet. Setelah bergabung, kamu bisa mencatat transaksi
        bersama anggota lain.
      </Text>

      <View style={styles.form}>
        {error ? <InlineMessage kind="error" message={error} /> : null}
        <Input
          label="Kode undangan"
          value={code}
          onChangeText={(text) =>
            setCode(text.replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, 6))
          }
          placeholder="ABC123"
          autoCapitalize="characters"
          autoCorrect={false}
          maxLength={6}
          style={styles.codeInput}
          containerStyle={styles.codeContainer}
          returnKeyType="done"
          onSubmitEditing={() => void handleJoin()}
        />
        <Text variant="caption" color={colors.muted} align="center" style={styles.hint}>
          Kode tidak peka huruf besar/kecil.
        </Text>

        <Button
          label="Gabung dompet"
          icon="log-in-outline"
          loading={joinWallet.isPending}
          onPress={() => void handleJoin()}
        />

        <Card style={styles.infoCard}>
          <View style={styles.infoRow}>
            <Icon name="shield-checkmark-outline" size={19} color={colors.primaryDark} />
            <Text variant="caption" color={colors.muted} style={styles.infoText}>
              Hanya orang yang punya kode yang bisa bergabung. Pemilik dompet tetap bisa
              mengeluarkan anggota kapan saja.
            </Text>
          </View>
        </Card>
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
  codeContainer: {
    marginBottom: 0,
  },
  codeInput: {
    textAlign: 'center',
    letterSpacing: 8,
    fontSize: 22,
    fontWeight: '700',
  },
  hint: {
    marginTop: -4,
  },
  infoCard: {
    backgroundColor: colors.surfaceMuted,
  },
  infoRow: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'flex-start',
  },
  infoText: {
    flex: 1,
    lineHeight: 18,
  },
});
