import { useMutation, useQueryClient, type QueryClient } from '@tanstack/react-query';

import { supabase } from '@/lib/supabase';
import type { DebtDirection, TransactionType, Wallet } from '@/types';

function invalidateWalletData(queryClient: QueryClient, walletId: string) {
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
  void queryClient.invalidateQueries({ queryKey: ['budget'] });
  void queryClient.invalidateQueries({ queryKey: ['goal'] });
  void queryClient.invalidateQueries({ queryKey: ['debt'] });
}

function invalidateWallets(queryClient: QueryClient) {
  void queryClient.invalidateQueries({ queryKey: ['wallets'] });
}

export interface SaveTransactionInput {
  id?: string;
  walletId: string;
  type: TransactionType;
  amount: number;
  categoryId: string | null;
  note: string;
  occurredOn: string;
}

export function useSaveTransaction() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: SaveTransactionInput) => {
      const payload = {
        type: input.type,
        amount: input.amount,
        category_id: input.categoryId,
        note: input.note.trim() || null,
        occurred_on: input.occurredOn,
      };

      if (input.id) {
        const { error } = await supabase
          .from('transactions')
          .update(payload)
          .eq('id', input.id);
        if (error) throw error;
        return;
      }

      const { error } = await supabase.from('transactions').insert({
        ...payload,
        wallet_id: input.walletId,
      });
      if (error) throw error;
    },
    onSuccess: (_data, input) => invalidateWalletData(queryClient, input.walletId),
  });
}

export function useDeleteTransaction() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: { id: string; walletId: string }) => {
      const { error } = await supabase.from('transactions').delete().eq('id', input.id);
      if (error) throw error;
    },
    onSuccess: (_data, input) => invalidateWalletData(queryClient, input.walletId),
  });
}

export interface SaveCategoryInput {
  id?: string;
  walletId: string;
  name: string;
  icon: string;
  color: string;
  type: TransactionType;
}

export function useSaveCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: SaveCategoryInput) => {
      const payload = {
        name: input.name.trim(),
        icon: input.icon,
        color: input.color,
        type: input.type,
      };
      if (input.id) {
        const { error } = await supabase.from('categories').update(payload).eq('id', input.id);
        if (error) throw error;
        return;
      }
      const { error } = await supabase
        .from('categories')
        .insert({ ...payload, wallet_id: input.walletId });
      if (error) throw error;
    },
    onSuccess: (_data, input) => invalidateWalletData(queryClient, input.walletId),
  });
}

export function useDeleteCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: { id: string; walletId: string }) => {
      const { error } = await supabase.from('categories').delete().eq('id', input.id);
      if (error) throw error;
    },
    onSuccess: (_data, input) => invalidateWalletData(queryClient, input.walletId),
  });
}

export interface SaveBudgetInput {
  id?: string;
  walletId: string;
  categoryId: string;
  month: string;
  amount: number;
}

export function useSaveBudget() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: SaveBudgetInput) => {
      if (input.id) {
        const { error } = await supabase
          .from('budgets')
          .update({
            category_id: input.categoryId,
            month: input.month,
            amount: input.amount,
          })
          .eq('id', input.id);
        if (error) throw error;
        return;
      }

      const { error } = await supabase.from('budgets').upsert(
        {
          wallet_id: input.walletId,
          category_id: input.categoryId,
          month: input.month,
          amount: input.amount,
        },
        { onConflict: 'wallet_id,category_id,month' }
      );
      if (error) throw error;
    },
    onSuccess: (_data, input) => invalidateWalletData(queryClient, input.walletId),
  });
}

export function useDeleteBudget() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: { id: string; walletId: string }) => {
      const { error } = await supabase.from('budgets').delete().eq('id', input.id);
      if (error) throw error;
    },
    onSuccess: (_data, input) => invalidateWalletData(queryClient, input.walletId),
  });
}

export interface SaveGoalInput {
  id?: string;
  walletId: string;
  name: string;
  targetAmount: number;
  deadline: string | null;
}

export function useSaveGoal() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: SaveGoalInput) => {
      const payload = {
        name: input.name.trim(),
        target_amount: input.targetAmount,
        deadline: input.deadline,
      };
      if (input.id) {
        const { error } = await supabase
          .from('savings_goals')
          .update(payload)
          .eq('id', input.id);
        if (error) throw error;
        return;
      }
      const { error } = await supabase
        .from('savings_goals')
        .insert({ ...payload, wallet_id: input.walletId });
      if (error) throw error;
    },
    onSuccess: (_data, input) => invalidateWalletData(queryClient, input.walletId),
  });
}

export function useGoalTransaction(kind: 'contribute' | 'withdraw') {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: { goalId: string; walletId: string; amount: number }) => {
      const fn = kind === 'contribute' ? 'contribute_to_goal' : 'withdraw_from_goal';
      const { error } = await supabase.rpc(fn, {
        p_goal_id: input.goalId,
        p_amount: input.amount,
      });
      if (error) throw error;
    },
    onSuccess: (_data, input) => invalidateWalletData(queryClient, input.walletId),
  });
}

export function useDeleteGoal() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: { id: string; walletId: string }) => {
      const { error } = await supabase.from('savings_goals').delete().eq('id', input.id);
      if (error) throw error;
    },
    onSuccess: (_data, input) => invalidateWalletData(queryClient, input.walletId),
  });
}

export interface SaveDebtInput {
  id?: string;
  walletId: string;
  direction: DebtDirection;
  contactName: string;
  amount: number;
  note: string;
  dueDate: string | null;
}

export function useSaveDebt() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: SaveDebtInput) => {
      const payload = {
        direction: input.direction,
        contact_name: input.contactName.trim(),
        amount: input.amount,
        note: input.note.trim() || null,
        due_date: input.dueDate,
      };
      if (input.id) {
        const { error } = await supabase.from('debts').update(payload).eq('id', input.id);
        if (error) throw error;
        return;
      }
      const { error } = await supabase
        .from('debts')
        .insert({ ...payload, wallet_id: input.walletId });
      if (error) throw error;
    },
    onSuccess: (_data, input) => invalidateWalletData(queryClient, input.walletId),
  });
}

export function usePayDebt() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: { debtId: string; walletId: string; amount: number }) => {
      const { error } = await supabase.rpc('pay_debt', {
        p_debt_id: input.debtId,
        p_amount: input.amount,
      });
      if (error) throw error;
    },
    onSuccess: (_data, input) => invalidateWalletData(queryClient, input.walletId),
  });
}

export function useDeleteDebt() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: { id: string; walletId: string }) => {
      const { error } = await supabase.from('debts').delete().eq('id', input.id);
      if (error) throw error;
    },
    onSuccess: (_data, input) => invalidateWalletData(queryClient, input.walletId),
  });
}

export function useCreateWallet() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (name: string) => {
      const { data, error } = await supabase.rpc('create_wallet', { p_name: name.trim() });
      if (error) throw error;
      return data as Wallet;
    },
    onSuccess: () => invalidateWallets(queryClient),
  });
}

export function useJoinWallet() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (code: string) => {
      const { data, error } = await supabase.rpc('join_wallet', {
        p_code: code.trim().toUpperCase(),
      });
      if (error) throw error;
      return data as string;
    },
    onSuccess: () => invalidateWallets(queryClient),
  });
}

export function useUpdateWallet() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: { walletId: string; name: string }) => {
      const { error } = await supabase
        .from('wallets')
        .update({ name: input.name.trim() })
        .eq('id', input.walletId);
      if (error) throw error;
    },
    onSuccess: () => invalidateWallets(queryClient),
  });
}

export function useRegenerateInviteCode() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (walletId: string) => {
      const { data, error } = await supabase.rpc('regenerate_invite_code', {
        p_wallet_id: walletId,
      });
      if (error) throw error;
      return data as string;
    },
    onSuccess: () => invalidateWallets(queryClient),
  });
}

export function useRemoveWalletMember() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: { walletId: string; userId: string }) => {
      const { error } = await supabase.rpc('remove_wallet_member', {
        p_wallet_id: input.walletId,
        p_user_id: input.userId,
      });
      if (error) throw error;
    },
    onSuccess: (_data, input) => invalidateWalletData(queryClient, input.walletId),
  });
}

export function useLeaveWallet() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (walletId: string) => {
      const { error } = await supabase.rpc('leave_wallet', { p_wallet_id: walletId });
      if (error) throw error;
    },
    onSuccess: () => invalidateWallets(queryClient),
  });
}

export function useDeleteWallet() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (walletId: string) => {
      const { error } = await supabase.rpc('delete_wallet', { p_wallet_id: walletId });
      if (error) throw error;
    },
    onSuccess: () => invalidateWallets(queryClient),
  });
}
