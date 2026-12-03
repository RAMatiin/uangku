import { Stack } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BootScreen } from '@/components/boot-screen';
import { Button } from '@/components/button';
import { Icon } from '@/components/icon';
import { Text } from '@/components/text';
import { useWalletRealtime } from '@/hooks/use-wallet-realtime';
import { getErrorMessage } from '@/lib/errors';
import { WalletProvider, useWallet } from '@/providers/wallet-provider';
import { colors, radius } from '@/theme';

export default function AppLayout() {
  return (
    <WalletProvider>
      <AppNavigator />
    </WalletProvider>
  );
}

function AppNavigator() {
  const { activeWallet, isLoading, error, refetch } = useWallet();
  useWalletRealtime(activeWallet?.id);

  if (isLoading) {
    return <BootScreen message="Memuat dompet kamu..." />;
  }

  if (error) {
    return (
      <SafeAreaView style={styles.errorRoot}>
        <View style={styles.errorCard}>
          <View style={styles.errorIcon}>
            <Icon name="cloud-offline-outline" size={30} color={colors.danger} />
          </View>
          <Text variant="h2" align="center">
            Gagal memuat data
          </Text>
          <Text variant="body" color={colors.muted} align="center" style={styles.errorText}>
            {getErrorMessage(error, 'Pastikan SQL migrasi sudah dijalankan di Supabase.')}
          </Text>
          <Button label="Coba lagi" icon="refresh" onPress={() => void refetch()} style={styles.retry} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.bg },
      }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen
        name="transaction/new"
        options={{ presentation: 'modal', animation: 'slide_from_bottom' }}
      />
      <Stack.Screen
        name="transaction/[id]"
        options={{ presentation: 'modal', animation: 'slide_from_bottom' }}
      />
      <Stack.Screen
        name="budget-form"
        options={{ presentation: 'modal', animation: 'slide_from_bottom' }}
      />
      <Stack.Screen
        name="goal-form"
        options={{ presentation: 'modal', animation: 'slide_from_bottom' }}
      />
      <Stack.Screen
        name="debt-form"
        options={{ presentation: 'modal', animation: 'slide_from_bottom' }}
      />
      <Stack.Screen name="reports" />
      <Stack.Screen name="wallets/index" />
      <Stack.Screen name="wallets/create" />
      <Stack.Screen name="wallets/join" />
      <Stack.Screen name="wallets/[id]" />
      <Stack.Screen name="categories" />
      <Stack.Screen
        name="category-form"
        options={{ presentation: 'modal', animation: 'slide_from_bottom' }}
      />
      <Stack.Screen name="goal/[id]" />
      <Stack.Screen name="debt/[id]" />
      <Stack.Screen name="profile-edit" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
    </Stack>
  );
}

const styles = StyleSheet.create({
  errorRoot: {
    flex: 1,
    backgroundColor: colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  errorCard: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 24,
    alignItems: 'center',
  },
  errorIcon: {
    width: 64,
    height: 64,
    borderRadius: radius.pill,
    backgroundColor: colors.dangerSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  errorText: {
    marginTop: 8,
  },
  retry: {
    marginTop: 18,
    alignSelf: 'stretch',
  },
});
