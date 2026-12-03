import { useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';

import { supabase } from '@/lib/supabase';

const TABLES = [
  'transactions',
  'budgets',
  'savings_goals',
  'debts',
  'categories',
  'wallet_members',
] as const;

export function useWalletRealtime(walletId?: string) {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!walletId) return;

    let timer: ReturnType<typeof setTimeout> | null = null;

    const scheduleInvalidate = () => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => {
        const keys = [
          'transactions',
          'summary',
          'report',
          'budgets',
          'categories',
          'goals',
          'debts',
          'members',
        ];
        for (const key of keys) {
          void queryClient.invalidateQueries({ queryKey: [key, walletId] });
        }
        void queryClient.invalidateQueries({ queryKey: ['wallets'] });
      }, 350);
    };

    let channel = supabase.channel(`wallet:${walletId}`);

    for (const table of TABLES) {
      channel = channel.on(
        'postgres_changes',
        { event: '*', schema: 'public', table, filter: `wallet_id=eq.${walletId}` },
        scheduleInvalidate
      );
    }

    channel = channel.on(
      'postgres_changes',
      { event: 'UPDATE', schema: 'public', table: 'wallets', filter: `id=eq.${walletId}` },
      scheduleInvalidate
    );

    channel.subscribe();

    return () => {
      if (timer) clearTimeout(timer);
      void supabase.removeChannel(channel);
    };
  }, [walletId, queryClient]);
}
