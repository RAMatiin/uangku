import { router } from 'expo-router';

import { NoWalletState } from '@/components/no-wallet-state';
import { Screen } from '@/components/screen';
import { ScreenHeader } from '@/components/screen-header';
import { TransactionForm } from '@/components/transaction-form';
import { useWallet } from '@/providers/wallet-provider';

export default function NewTransactionScreen() {
  const { activeWallet } = useWallet();

  if (!activeWallet) {
    return (
      <Screen
        scroll
        padded
        header={<ScreenHeader title="Transaksi baru" showBack backIcon="close" />}>
        <NoWalletState description="Buat atau gabung dompet dulu sebelum mencatat transaksi." />
      </Screen>
    );
  }

  return (
    <TransactionForm
      walletId={activeWallet.id}
      onDone={() => {
        if (router.canGoBack()) router.back();
        else router.replace('/');
      }}
    />
  );
}
