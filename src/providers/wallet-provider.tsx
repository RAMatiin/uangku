import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import { useWallets } from '@/hooks/queries';
import { ACTIVE_WALLET_KEY, storage } from '@/lib/storage';
import { useAuth } from '@/providers/auth-provider';
import type { Wallet } from '@/types';

interface WalletContextValue {
  wallets: Wallet[];
  activeWallet: Wallet | null;
  isLoading: boolean;
  isRefetching: boolean;
  error: unknown;
  setActiveWalletId: (walletId: string) => void;
  refetch: () => Promise<unknown>;
}

const WalletContext = createContext<WalletContextValue | null>(null);

export function WalletProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const walletsQuery = useWallets();
  const storageKey = user ? `${ACTIVE_WALLET_KEY}:${user.id}` : null;
  const [activeId, setActiveId] = useState<string | null>(() =>
    storageKey ? storage.get(storageKey) : null
  );

  const wallets = useMemo(() => walletsQuery.data ?? [], [walletsQuery.data]);
  const activeWallet =
    wallets.find((wallet) => wallet.id === activeId) ?? wallets[0] ?? null;

  const setActiveWalletId = useCallback(
    (walletId: string) => {
      setActiveId(walletId);
      if (storageKey) storage.set(storageKey, walletId);
    },
    [storageKey]
  );

  const value = useMemo<WalletContextValue>(
    () => ({
      wallets,
      activeWallet,
      isLoading: walletsQuery.isLoading,
      isRefetching: walletsQuery.isRefetching,
      error: walletsQuery.error,
      setActiveWalletId,
      refetch: walletsQuery.refetch,
    }),
    [
      wallets,
      activeWallet,
      walletsQuery.isLoading,
      walletsQuery.isRefetching,
      walletsQuery.error,
      walletsQuery.refetch,
      setActiveWalletId,
    ]
  );

  return <WalletContext.Provider value={value}>{children}</WalletContext.Provider>;
}

export function useWallet() {
  const context = useContext(WalletContext);
  if (!context) throw new Error('useWallet must be used inside WalletProvider');
  return context;
}
