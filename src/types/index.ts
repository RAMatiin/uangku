export type TransactionType = 'income' | 'expense';
export type WalletRole = 'owner' | 'member';
export type DebtDirection = 'payable' | 'receivable';

export interface Profile {
  id: string;
  full_name: string;
  email: string | null;
  created_at?: string;
}

export interface Wallet {
  id: string;
  name: string;
  owner_id: string;
  invite_code: string | null;
  currency: string;
  created_at: string;
  role: WalletRole;
  member_count: number;
}

export interface WalletMember {
  wallet_id: string;
  user_id: string;
  role: WalletRole;
  joined_at: string;
  profile?: Pick<Profile, 'full_name' | 'email'> | null;
}

export interface Category {
  id: string;
  wallet_id: string;
  name: string;
  icon: string;
  color: string;
  type: TransactionType;
  created_at?: string;
}

export interface Transaction {
  id: string;
  wallet_id: string;
  category_id: string | null;
  created_by: string | null;
  type: TransactionType;
  amount: number;
  note: string | null;
  occurred_on: string;
  created_at: string;
  updated_at?: string;
  category?: Category | null;
  author?: { full_name: string } | null;
}

export interface Budget {
  id: string;
  wallet_id: string;
  category_id: string;
  month: string;
  amount: number;
  created_at: string;
  category?: Category | null;
}

export interface SavingsGoal {
  id: string;
  wallet_id: string;
  name: string;
  target_amount: number;
  saved_amount: number;
  deadline: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
  author?: { full_name: string } | null;
}

export interface Debt {
  id: string;
  wallet_id: string;
  created_by: string | null;
  direction: DebtDirection;
  contact_name: string;
  amount: number;
  paid_amount: number;
  note: string | null;
  due_date: string | null;
  created_at: string;
  updated_at: string;
  author?: { full_name: string } | null;
}

export interface WalletSummary {
  total_income: number;
  total_expense: number;
  month_income: number;
  month_expense: number;
}
