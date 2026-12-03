import { router, useLocalSearchParams } from 'expo-router';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { Button } from '@/components/button';
import { EmptyState } from '@/components/empty-state';
import { InlineMessage } from '@/components/inline-message';
import { Screen } from '@/components/screen';
import { ScreenHeader } from '@/components/screen-header';
import { TransactionForm } from '@/components/transaction-form';
import { useTransaction } from '@/hooks/queries';
import { getErrorMessage } from '@/lib/errors';
import { colors } from '@/theme';

export default function EditTransactionScreen() {
  const params = useLocalSearchParams<{ id?: string }>();
  const id = typeof params.id === 'string' ? params.id : undefined;
  const transactionQuery = useTransaction(id);

  const done = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/');
  };

  if (transactionQuery.isLoading) {
    return (
      <Screen header={<ScreenHeader title="Edit transaksi" showBack backIcon="close" />}>
        <View style={styles.center}>
          <ActivityIndicator color={colors.primary} />
        </View>
      </Screen>
    );
  }

  if (transactionQuery.error) {
    return (
      <Screen scroll padded header={<ScreenHeader title="Edit transaksi" showBack backIcon="close" />}>
        <InlineMessage kind="error" message={getErrorMessage(transactionQuery.error)} />
      </Screen>
    );
  }

  if (!transactionQuery.data) {
    return (
      <Screen scroll padded header={<ScreenHeader title="Edit transaksi" showBack backIcon="close" />}>
        <EmptyState
          icon="receipt-outline"
          title="Transaksi tidak ditemukan"
          description="Catatan ini mungkin sudah dihapus atau bukan bagian dari dompetmu."
          action={<Button label="Kembali" onPress={done} />}
        />
      </Screen>
    );
  }

  return (
    <TransactionForm
      walletId={transactionQuery.data.wallet_id}
      transaction={transactionQuery.data}
      onDone={done}
    />
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
