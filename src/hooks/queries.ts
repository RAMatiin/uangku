import { useQuery } from '@tanstack/react-query';

import { monthKey, toISODate } from '@/lib/dates';
import { toNumber } from '@/lib/format';
import { supabase } from '@/lib/supabase';
import type {
  Budget,
  Category,
  Debt,
  SavingsGoal,
  Transaction,
  TransactionType,
  Wallet,
  WalletMember,
  WalletSummary,
} from '@/types';

export interface ReportRow {
  month: string;
  type: TransactionType;
  category_id: string | null;
  category_name: string;
  category_color: string;
  category_icon: string;
  total: number;
}

export interface TransactionFilters {
  month?: Date;
  type?: TransactionType | 'all';
  limit?: number;
}

export function useWallets() {
  return useQuery({
    queryKey: ['wallets'],
    queryFn: async () => {
      const { data, error } = await supabase.rpc('list_wallets');
      if (error) throw error;
      return (data ?? []) as Wallet[];
    },
  });
}

export function useCategories(walletId?: string) {
  return useQuery({
    queryKey: ['categories', walletId],
    enabled: !!walletId,
    queryFn: async () => {
      if (!walletId) return [];
      const { data, error } = await supabase
        .from('categories')
        .select('*')
        .eq('wallet_id', walletId)
        .order('type', { ascending: true })
        .order('name', { ascending: true });
      if (error) throw error;
      return (data ?? []) as Category[];
    },
  });
}

export function useTransactions(walletId?: string, filters: TransactionFilters = {}) {
  const month = filters.month ? monthKey(filters.month) : undefined;
  const type = filters.type ?? 'all';
  const limit = filters.limit ?? 500;

  return useQuery({
    queryKey: ['transactions', walletId, month ?? 'all', type, limit],
    enabled: !!walletId,
    queryFn: async () => {
      if (!walletId) return [];
      let query = supabase
        .from('transactions')
        .select('*, category:categories(*), author:profiles(full_name)')
        .eq('wallet_id', walletId)
        .order('occurred_on', { ascending: false })
        .order('created_at', { ascending: false })
        .limit(limit);

      if (month) {
        const nextMonth = new Date(
          Number(month.slice(0, 4)),
          Number(month.slice(5, 7)),
          1
        );
        query = query.gte('occurred_on', month).lt('occurred_on', toISODate(nextMonth));
      }
      if (type !== 'all') {
        query = query.eq('type', type);
      }

      const { data, error } = await query;
      if (error) throw error;
      return (data ?? []) as Transaction[];
    },
  });
}

export function useTransaction(id?: string) {
  return useQuery({
    queryKey: ['transaction', id],
    enabled: !!id,
    queryFn: async () => {
      if (!id) return null;
      const { data, error } = await supabase
        .from('transactions')
        .select('*, category:categories(*), author:profiles(full_name)')
        .eq('id', id)
        .maybeSingle();
      if (error) throw error;
      return (data as Transaction | null) ?? null;
    },
  });
}

export function useSummary(walletId?: string, month: Date = new Date()) {
  return useQuery({
    queryKey: ['summary', walletId, monthKey(month)],
    enabled: !!walletId,
    queryFn: async (): Promise<WalletSummary> => {
      if (!walletId) {
        return { total_income: 0, total_expense: 0, month_income: 0, month_expense: 0 };
      }
      const { data, error } = await supabase.rpc('wallet_summary', {
        p_wallet_id: walletId,
        p_month: monthKey(month),
      });
      if (error) throw error;
      const row = Array.isArray(data) ? data[0] : data;
      return {
        total_income: toNumber(row?.total_income),
        total_expense: toNumber(row?.total_expense),
        month_income: toNumber(row?.month_income),
        month_expense: toNumber(row?.month_expense),
      };
    },
  });
}

export function useBudgets(walletId?: string, month: Date = new Date()) {
  return useQuery({
    queryKey: ['budgets', walletId, monthKey(month)],
    enabled: !!walletId,
    queryFn: async () => {
      if (!walletId) return [];
      const { data, error } = await supabase
        .from('budgets')
        .select('*, category:categories(*)')
        .eq('wallet_id', walletId)
        .eq('month', monthKey(month))
        .order('created_at', { ascending: true });
      if (error) throw error;
      return (data ?? []) as Budget[];
    },
  });
}

export function useBudget(id?: string) {
  return useQuery({
    queryKey: ['budget', id],
    enabled: !!id,
    queryFn: async () => {
      if (!id) return null;
      const { data, error } = await supabase
        .from('budgets')
        .select('*, category:categories(*)')
        .eq('id', id)
        .maybeSingle();
      if (error) throw error;
      return (data as Budget | null) ?? null;
    },
  });
}

export function useBudgetOverview(walletId?: string, month: Date = new Date()) {
  const budgetsQuery = useBudgets(walletId, month);
  const expensesQuery = useTransactions(walletId, {
    month,
    type: 'expense',
    limit: 1000,
  });

  const budgets = (budgetsQuery.data ?? []).map((budget) => {
    const spent = (expensesQuery.data ?? [])
      .filter((transaction) => transaction.category_id === budget.category_id)
      .reduce((sum, transaction) => sum + toNumber(transaction.amount), 0);
    return { ...budget, spent };
  });

  const totalBudget = budgets.reduce((sum, budget) => sum + toNumber(budget.amount), 0);
  const totalSpent = budgets.reduce((sum, budget) => sum + budget.spent, 0);

  return {
    budgets,
    totalBudget,
    totalSpent,
    isLoading: budgetsQuery.isLoading || expensesQuery.isLoading,
    isRefetching: budgetsQuery.isRefetching || expensesQuery.isRefetching,
    refetch: async () => {
      await Promise.all([budgetsQuery.refetch(), expensesQuery.refetch()]);
    },
  };
}

export function useGoals(walletId?: string) {
  return useQuery({
    queryKey: ['goals', walletId],
    enabled: !!walletId,
    queryFn: async () => {
      if (!walletId) return [];
      const { data, error } = await supabase
        .from('savings_goals')
        .select('*')
        .eq('wallet_id', walletId)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return (data ?? []) as SavingsGoal[];
    },
  });
}

export function useGoal(id?: string) {
  return useQuery({
    queryKey: ['goal', id],
    enabled: !!id,
    queryFn: async () => {
      if (!id) return null;
      const { data, error } = await supabase
        .from('savings_goals')
        .select('*, author:profiles(full_name)')
        .eq('id', id)
        .maybeSingle();
      if (error) throw error;
      return (data as SavingsGoal | null) ?? null;
    },
  });
}

export function useDebts(walletId?: string) {
  return useQuery({
    queryKey: ['debts', walletId],
    enabled: !!walletId,
    queryFn: async () => {
      if (!walletId) return [];
      const { data, error } = await supabase
        .from('debts')
        .select('*')
        .eq('wallet_id', walletId)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return (data ?? []) as Debt[];
    },
  });
}

export function useDebt(id?: string) {
  return useQuery({
    queryKey: ['debt', id],
    enabled: !!id,
    queryFn: async () => {
      if (!id) return null;
      const { data, error } = await supabase
        .from('debts')
        .select('*, author:profiles(full_name)')
        .eq('id', id)
        .maybeSingle();
      if (error) throw error;
      return (data as Debt | null) ?? null;
    },
  });
}

export function useMembers(walletId?: string) {
  return useQuery({
    queryKey: ['members', walletId],
    enabled: !!walletId,
    queryFn: async () => {
      if (!walletId) return [];
      const { data, error } = await supabase
        .from('wallet_members')
        .select('wallet_id, user_id, role, joined_at, profile:profiles(full_name, email)')
        .eq('wallet_id', walletId)
        .order('joined_at', { ascending: true });
      if (error) throw error;
      const rows = (data ?? []) as unknown as (Omit<WalletMember, 'profile'> & {
        profile: WalletMember['profile'] | WalletMember['profile'][];
      })[];
      return rows.map((row) => ({
        ...row,
        profile: Array.isArray(row.profile) ? (row.profile[0] ?? null) : row.profile,
      }));
    },
  });
}

export function useReport(walletId?: string, endMonth: Date = new Date(), months = 6) {
  return useQuery({
    queryKey: ['report', walletId, monthKey(endMonth), months],
    enabled: !!walletId,
    queryFn: async () => {
      if (!walletId) return [];
      const { data, error } = await supabase.rpc('report_monthly', {
        p_wallet_id: walletId,
        p_end_month: monthKey(endMonth),
        p_months: months,
      });
      if (error) throw error;
      return (data ?? []) as ReportRow[];
    },
  });
}
