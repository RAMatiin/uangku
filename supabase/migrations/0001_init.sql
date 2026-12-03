-- Uangku initial schema
-- Jalankan file ini sekali di Supabase SQL Editor (atau lewat Supabase CLI).
-- Semua tabel memakai RLS. Operasi istimewa (buat/gabung dompet, kode undangan,
-- target tabungan, pembayaran utang) dilakukan lewat fungsi SECURITY DEFINER.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '',
  email text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.wallets (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) between 1 and 60),
  owner_id uuid not null references public.profiles (id) on delete cascade,
  invite_code text not null unique,
  currency text not null default 'IDR',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.wallet_members (
  wallet_id uuid not null references public.wallets (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  role text not null default 'member' check (role in ('owner', 'member')),
  joined_at timestamptz not null default now(),
  primary key (wallet_id, user_id)
);

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  wallet_id uuid not null references public.wallets (id) on delete cascade,
  name text not null check (char_length(trim(name)) between 1 and 40),
  icon text not null default 'pricetag-outline',
  color text not null default '#64748B',
  type text not null check (type in ('income', 'expense')),
  created_at timestamptz not null default now(),
  unique (wallet_id, type, name)
);

create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  wallet_id uuid not null references public.wallets (id) on delete cascade,
  category_id uuid references public.categories (id) on delete set null,
  created_by uuid references public.profiles (id) on delete set null default auth.uid(),
  type text not null check (type in ('income', 'expense')),
  amount numeric(14, 2) not null check (amount > 0),
  note text check (note is null or char_length(note) <= 200),
  occurred_on date not null default current_date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.budgets (
  id uuid primary key default gen_random_uuid(),
  wallet_id uuid not null references public.wallets (id) on delete cascade,
  category_id uuid not null references public.categories (id) on delete cascade,
  month date not null check (extract(day from month) = 1),
  amount numeric(14, 2) not null check (amount > 0),
  created_at timestamptz not null default now(),
  unique (wallet_id, category_id, month)
);

create table if not exists public.savings_goals (
  id uuid primary key default gen_random_uuid(),
  wallet_id uuid not null references public.wallets (id) on delete cascade,
  name text not null check (char_length(trim(name)) between 1 and 60),
  target_amount numeric(14, 2) not null check (target_amount > 0),
  saved_amount numeric(14, 2) not null default 0 check (saved_amount >= 0),
  deadline date,
  created_by uuid references public.profiles (id) on delete set null default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.debts (
  id uuid primary key default gen_random_uuid(),
  wallet_id uuid not null references public.wallets (id) on delete cascade,
  created_by uuid references public.profiles (id) on delete set null default auth.uid(),
  direction text not null check (direction in ('payable', 'receivable')),
  contact_name text not null check (char_length(trim(contact_name)) between 1 and 80),
  amount numeric(14, 2) not null check (amount > 0),
  paid_amount numeric(14, 2) not null default 0 check (paid_amount >= 0),
  note text check (note is null or char_length(note) <= 200),
  due_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (paid_amount <= amount)
);

-- ---------------------------------------------------------------------------
-- Indexes
-- ---------------------------------------------------------------------------

create index if not exists profiles_email_idx on public.profiles (email);
create index if not exists wallets_owner_idx on public.wallets (owner_id);
create index if not exists wallet_members_user_idx on public.wallet_members (user_id);
create index if not exists categories_wallet_type_idx on public.categories (wallet_id, type);
create index if not exists transactions_wallet_date_idx
  on public.transactions (wallet_id, occurred_on desc, created_at desc);
create index if not exists transactions_category_idx on public.transactions (category_id);
create index if not exists transactions_created_by_idx on public.transactions (created_by);
create index if not exists budgets_wallet_month_idx on public.budgets (wallet_id, month);
create index if not exists budgets_category_idx on public.budgets (category_id);
create index if not exists savings_goals_wallet_idx on public.savings_goals (wallet_id);
create index if not exists debts_wallet_due_idx on public.debts (wallet_id, due_date);

-- ---------------------------------------------------------------------------
-- Timestamp + validation helpers
-- ---------------------------------------------------------------------------

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

drop trigger if exists wallets_set_updated_at on public.wallets;
create trigger wallets_set_updated_at
  before update on public.wallets
  for each row execute function public.set_updated_at();

drop trigger if exists transactions_set_updated_at on public.transactions;
create trigger transactions_set_updated_at
  before update on public.transactions
  for each row execute function public.set_updated_at();

drop trigger if exists savings_goals_set_updated_at on public.savings_goals;
create trigger savings_goals_set_updated_at
  before update on public.savings_goals
  for each row execute function public.set_updated_at();

drop trigger if exists debts_set_updated_at on public.debts;
create trigger debts_set_updated_at
  before update on public.debts
  for each row execute function public.set_updated_at();

create or replace function public.validate_transaction_category()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_type text;
begin
  if new.category_id is null then
    return new;
  end if;

  select type into v_type
  from public.categories
  where id = new.category_id and wallet_id = new.wallet_id;

  if v_type is null then
    raise exception 'Kategori tidak ditemukan di dompet ini.';
  end if;

  if v_type <> new.type then
    raise exception 'Tipe kategori tidak cocok dengan tipe transaksi.';
  end if;

  return new;
end;
$$;

drop trigger if exists transactions_validate_category on public.transactions;
create trigger transactions_validate_category
  before insert or update of category_id, type, wallet_id on public.transactions
  for each row execute function public.validate_transaction_category();

create or replace function public.validate_budget_category()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_type text;
begin
  select type into v_type
  from public.categories
  where id = new.category_id and wallet_id = new.wallet_id;

  if v_type is null then
    raise exception 'Kategori tidak ditemukan di dompet ini.';
  end if;

  if v_type <> 'expense' then
    raise exception 'Anggaran hanya bisa memakai kategori pengeluaran.';
  end if;

  return new;
end;
$$;

drop trigger if exists budgets_validate_category on public.budgets;
create trigger budgets_validate_category
  before insert or update of category_id, wallet_id on public.budgets
  for each row execute function public.validate_budget_category();

-- ---------------------------------------------------------------------------
-- Profile bootstrap
-- ---------------------------------------------------------------------------

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email)
  values (
    new.id,
    coalesce(
      nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''),
      nullif(split_part(coalesce(new.email, ''), '@', 1), ''),
      'Pengguna'
    ),
    new.email
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Backfill untuk akun yang sudah ada sebelum migrasi ini dijalankan.
insert into public.profiles (id, full_name, email)
select
  u.id,
  coalesce(
    nullif(trim(u.raw_user_meta_data ->> 'full_name'), ''),
    nullif(split_part(coalesce(u.email, ''), '@', 1), ''),
    'Pengguna'
  ),
  u.email
from auth.users u
on conflict (id) do nothing;

-- ---------------------------------------------------------------------------
-- Membership helpers (SECURITY DEFINER agar tidak rekursif dengan RLS)
-- ---------------------------------------------------------------------------

create or replace function public.is_wallet_member(
  p_wallet_id uuid,
  p_user_id uuid default auth.uid()
)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.wallet_members wm
    where wm.wallet_id = p_wallet_id
      and wm.user_id = p_user_id
  );
$$;

create or replace function public.is_wallet_owner(
  p_wallet_id uuid,
  p_user_id uuid default auth.uid()
)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.wallet_members wm
    where wm.wallet_id = p_wallet_id
      and wm.user_id = p_user_id
      and wm.role = 'owner'
  );
$$;

create or replace function public.shares_wallet_with(p_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.wallet_members me
    join public.wallet_members them on them.wallet_id = me.wallet_id
    where me.user_id = auth.uid()
      and them.user_id = p_user_id
  );
$$;

-- ---------------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.wallets enable row level security;
alter table public.wallet_members enable row level security;
alter table public.categories enable row level security;
alter table public.transactions enable row level security;
alter table public.budgets enable row level security;
alter table public.savings_goals enable row level security;
alter table public.debts enable row level security;

drop policy if exists "profiles_select_shared" on public.profiles;
create policy "profiles_select_shared" on public.profiles
  for select to authenticated
  using (id = auth.uid() or public.shares_wallet_with(id));

drop policy if exists "profiles_insert_self" on public.profiles;
create policy "profiles_insert_self" on public.profiles
  for insert to authenticated
  with check (id = auth.uid());

drop policy if exists "profiles_update_self" on public.profiles;
create policy "profiles_update_self" on public.profiles
  for update to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

drop policy if exists "wallets_select_member" on public.wallets;
create policy "wallets_select_member" on public.wallets
  for select to authenticated
  using (public.is_wallet_member(id));

drop policy if exists "wallets_update_owner" on public.wallets;
create policy "wallets_update_owner" on public.wallets
  for update to authenticated
  using (public.is_wallet_owner(id))
  with check (public.is_wallet_owner(id));

drop policy if exists "wallet_members_select_member" on public.wallet_members;
create policy "wallet_members_select_member" on public.wallet_members
  for select to authenticated
  using (public.is_wallet_member(wallet_id));

drop policy if exists "categories_select_member" on public.categories;
create policy "categories_select_member" on public.categories
  for select to authenticated
  using (public.is_wallet_member(wallet_id));

drop policy if exists "categories_insert_member" on public.categories;
create policy "categories_insert_member" on public.categories
  for insert to authenticated
  with check (public.is_wallet_member(wallet_id));

drop policy if exists "categories_update_member" on public.categories;
create policy "categories_update_member" on public.categories
  for update to authenticated
  using (public.is_wallet_member(wallet_id))
  with check (public.is_wallet_member(wallet_id));

drop policy if exists "categories_delete_member" on public.categories;
create policy "categories_delete_member" on public.categories
  for delete to authenticated
  using (public.is_wallet_member(wallet_id));

drop policy if exists "transactions_select_member" on public.transactions;
create policy "transactions_select_member" on public.transactions
  for select to authenticated
  using (public.is_wallet_member(wallet_id));

drop policy if exists "transactions_insert_member" on public.transactions;
create policy "transactions_insert_member" on public.transactions
  for insert to authenticated
  with check (public.is_wallet_member(wallet_id));

drop policy if exists "transactions_update_member" on public.transactions;
create policy "transactions_update_member" on public.transactions
  for update to authenticated
  using (public.is_wallet_member(wallet_id))
  with check (public.is_wallet_member(wallet_id));

drop policy if exists "transactions_delete_member" on public.transactions;
create policy "transactions_delete_member" on public.transactions
  for delete to authenticated
  using (public.is_wallet_member(wallet_id));

drop policy if exists "budgets_select_member" on public.budgets;
create policy "budgets_select_member" on public.budgets
  for select to authenticated
  using (public.is_wallet_member(wallet_id));

drop policy if exists "budgets_insert_member" on public.budgets;
create policy "budgets_insert_member" on public.budgets
  for insert to authenticated
  with check (public.is_wallet_member(wallet_id));

drop policy if exists "budgets_update_member" on public.budgets;
create policy "budgets_update_member" on public.budgets
  for update to authenticated
  using (public.is_wallet_member(wallet_id))
  with check (public.is_wallet_member(wallet_id));

drop policy if exists "budgets_delete_member" on public.budgets;
create policy "budgets_delete_member" on public.budgets
  for delete to authenticated
  using (public.is_wallet_member(wallet_id));

drop policy if exists "savings_goals_select_member" on public.savings_goals;
create policy "savings_goals_select_member" on public.savings_goals
  for select to authenticated
  using (public.is_wallet_member(wallet_id));

drop policy if exists "savings_goals_insert_member" on public.savings_goals;
create policy "savings_goals_insert_member" on public.savings_goals
  for insert to authenticated
  with check (public.is_wallet_member(wallet_id));

drop policy if exists "savings_goals_update_member" on public.savings_goals;
create policy "savings_goals_update_member" on public.savings_goals
  for update to authenticated
  using (public.is_wallet_member(wallet_id))
  with check (public.is_wallet_member(wallet_id));

drop policy if exists "savings_goals_delete_member" on public.savings_goals;
create policy "savings_goals_delete_member" on public.savings_goals
  for delete to authenticated
  using (public.is_wallet_member(wallet_id));

drop policy if exists "debts_select_member" on public.debts;
create policy "debts_select_member" on public.debts
  for select to authenticated
  using (public.is_wallet_member(wallet_id));

drop policy if exists "debts_insert_member" on public.debts;
create policy "debts_insert_member" on public.debts
  for insert to authenticated
  with check (public.is_wallet_member(wallet_id));

drop policy if exists "debts_update_member" on public.debts;
create policy "debts_update_member" on public.debts
  for update to authenticated
  using (public.is_wallet_member(wallet_id))
  with check (public.is_wallet_member(wallet_id));

drop policy if exists "debts_delete_member" on public.debts;
create policy "debts_delete_member" on public.debts
  for delete to authenticated
  using (public.is_wallet_member(wallet_id));

-- ---------------------------------------------------------------------------
-- Wallet RPCs
-- ---------------------------------------------------------------------------

create or replace function public.generate_invite_code()
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  alphabet constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  code text;
  i integer;
  attempts integer := 0;
begin
  loop
    code := '';
    for i in 1..6 loop
      code := code || substr(alphabet, floor(random() * length(alphabet))::integer + 1, 1);
    end loop;

    exit when not exists (select 1 from public.wallets where invite_code = code);

    attempts := attempts + 1;
    if attempts >= 25 then
      raise exception 'Gagal membuat kode undangan. Coba lagi.';
    end if;
  end loop;

  return code;
end;
$$;

create or replace function public.create_wallet(p_name text)
returns public.wallets
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user uuid := auth.uid();
  v_wallet public.wallets%rowtype;
begin
  if v_user is null then
    raise exception 'Kamu harus masuk dulu.';
  end if;

  if p_name is null or char_length(trim(p_name)) < 1 then
    raise exception 'Nama dompet wajib diisi.';
  end if;

  if char_length(trim(p_name)) > 60 then
    raise exception 'Nama dompet maksimal 60 karakter.';
  end if;

  insert into public.wallets (name, owner_id, invite_code)
  values (trim(p_name), v_user, public.generate_invite_code())
  returning * into v_wallet;

  insert into public.wallet_members (wallet_id, user_id, role)
  values (v_wallet.id, v_user, 'owner');

  insert into public.categories (wallet_id, name, icon, color, type)
  select v_wallet.id, c.name, c.icon, c.color, c.type
  from (values
    ('Makan & Minum', 'restaurant-outline', '#F97316', 'expense'),
    ('Transportasi', 'car-outline', '#3B82F6', 'expense'),
    ('Belanja', 'bag-handle-outline', '#EC4899', 'expense'),
    ('Tagihan', 'receipt-outline', '#8B5CF6', 'expense'),
    ('Hiburan', 'game-controller-outline', '#F59E0B', 'expense'),
    ('Kesehatan', 'medkit-outline', '#EF4444', 'expense'),
    ('Pendidikan', 'school-outline', '#06B6D4', 'expense'),
    ('Lainnya', 'ellipsis-horizontal-outline', '#64748B', 'expense'),
    ('Gaji', 'cash-outline', '#0E9F6E', 'income'),
    ('Bonus', 'gift-outline', '#84CC16', 'income'),
    ('Investasi', 'trending-up-outline', '#14B8A6', 'income'),
    ('Lainnya', 'add-circle-outline', '#64748B', 'income')
  ) as c(name, icon, color, type);

  return v_wallet;
end;
$$;

create or replace function public.join_wallet(p_code text)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user uuid := auth.uid();
  v_wallet public.wallets%rowtype;
begin
  if v_user is null then
    raise exception 'Kamu harus masuk dulu.';
  end if;

  if p_code is null or char_length(trim(p_code)) <> 6 then
    raise exception 'Kode undangan terdiri dari 6 karakter.';
  end if;

  select * into v_wallet
  from public.wallets
  where invite_code = upper(trim(p_code));

  if v_wallet.id is null then
    raise exception 'Kode undangan tidak ditemukan.';
  end if;

  insert into public.wallet_members (wallet_id, user_id, role)
  values (v_wallet.id, v_user, 'member')
  on conflict (wallet_id, user_id) do nothing;

  return v_wallet.id;
end;
$$;

create or replace function public.regenerate_invite_code(p_wallet_id uuid)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_code text;
begin
  if not public.is_wallet_owner(p_wallet_id) then
    raise exception 'Hanya pemilik dompet yang bisa mengganti kode undangan.';
  end if;

  v_code := public.generate_invite_code();

  update public.wallets
  set invite_code = v_code
  where id = p_wallet_id;

  return v_code;
end;
$$;

create or replace function public.remove_wallet_member(p_wallet_id uuid, p_user_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_wallet_owner(p_wallet_id) then
    raise exception 'Hanya pemilik dompet yang bisa mengeluarkan anggota.';
  end if;

  if p_user_id = auth.uid() then
    raise exception 'Pemilik tidak bisa mengeluarkan dirinya sendiri.';
  end if;

  if exists (
    select 1 from public.wallet_members
    where wallet_id = p_wallet_id and user_id = p_user_id and role = 'owner'
  ) then
    raise exception 'Pemilik dompet tidak bisa dikeluarkan.';
  end if;

  delete from public.wallet_members
  where wallet_id = p_wallet_id and user_id = p_user_id;
end;
$$;

create or replace function public.leave_wallet(p_wallet_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_wallet_member(p_wallet_id) then
    raise exception 'Kamu bukan anggota dompet ini.';
  end if;

  if public.is_wallet_owner(p_wallet_id) then
    raise exception 'Pemilik tidak bisa keluar dari dompet. Hapus dompet jika sudah tidak dipakai.';
  end if;

  delete from public.wallet_members
  where wallet_id = p_wallet_id and user_id = auth.uid();
end;
$$;

create or replace function public.delete_wallet(p_wallet_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_wallet_owner(p_wallet_id) then
    raise exception 'Hanya pemilik dompet yang bisa menghapus dompet.';
  end if;

  delete from public.wallets where id = p_wallet_id;
end;
$$;

create or replace function public.list_wallets()
returns table (
  id uuid,
  name text,
  owner_id uuid,
  invite_code text,
  currency text,
  created_at timestamptz,
  role text,
  member_count integer
)
language sql
stable
security definer
set search_path = public
as $$
  select
    w.id,
    w.name,
    w.owner_id,
    case when wm.role = 'owner' then w.invite_code else null end as invite_code,
    w.currency,
    w.created_at,
    wm.role,
    (
      select count(*)::integer
      from public.wallet_members m2
      where m2.wallet_id = w.id
    ) as member_count
  from public.wallet_members wm
  join public.wallets w on w.id = wm.wallet_id
  where wm.user_id = auth.uid()
  order by w.created_at asc;
$$;

-- ---------------------------------------------------------------------------
-- Reporting RPCs
-- ---------------------------------------------------------------------------

create or replace function public.wallet_summary(
  p_wallet_id uuid,
  p_month date default current_date
)
returns table (
  total_income numeric,
  total_expense numeric,
  month_income numeric,
  month_expense numeric
)
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_start date := date_trunc('month', p_month)::date;
  v_end date := (date_trunc('month', p_month) + interval '1 month')::date;
begin
  if not public.is_wallet_member(p_wallet_id) then
    raise exception 'Kamu bukan anggota dompet ini.';
  end if;

  return query
  select
    coalesce(sum(case when t.type = 'income' then t.amount else 0 end), 0)::numeric,
    coalesce(sum(case when t.type = 'expense' then t.amount else 0 end), 0)::numeric,
    coalesce(sum(
      case when t.type = 'income' and t.occurred_on >= v_start and t.occurred_on < v_end
        then t.amount else 0 end
    ), 0)::numeric,
    coalesce(sum(
      case when t.type = 'expense' and t.occurred_on >= v_start and t.occurred_on < v_end
        then t.amount else 0 end
    ), 0)::numeric
  from public.transactions t
  where t.wallet_id = p_wallet_id;
end;
$$;

create or replace function public.report_monthly(
  p_wallet_id uuid,
  p_end_month date default current_date,
  p_months integer default 6
)
returns table (
  "month" date,
  "type" text,
  category_id uuid,
  category_name text,
  category_color text,
  category_icon text,
  total numeric
)
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_start date := (date_trunc('month', p_end_month) - make_interval(months => greatest(p_months, 1) - 1))::date;
  v_next date := (date_trunc('month', p_end_month) + interval '1 month')::date;
begin
  if not public.is_wallet_member(p_wallet_id) then
    raise exception 'Kamu bukan anggota dompet ini.';
  end if;

  if p_months is null or p_months < 1 or p_months > 24 then
    raise exception 'Jumlah bulan laporan harus antara 1 dan 24.';
  end if;

  return query
  select
    date_trunc('month', t.occurred_on)::date as "month",
    t.type::text as "type",
    c.id as category_id,
    coalesce(c.name, 'Tanpa kategori')::text as category_name,
    coalesce(c.color, '#73857A')::text as category_color,
    coalesce(c.icon, 'pricetag-outline')::text as category_icon,
    sum(t.amount)::numeric as total
  from public.transactions t
  left join public.categories c on c.id = t.category_id
  where t.wallet_id = p_wallet_id
    and t.occurred_on >= v_start
    and t.occurred_on < v_next
  group by 1, 2, 3, 4, 5, 6
  order by 1 asc, 2 asc, 7 desc;
end;
$$;

-- ---------------------------------------------------------------------------
-- Goals + debts RPCs
-- ---------------------------------------------------------------------------

create or replace function public.contribute_to_goal(p_goal_id uuid, p_amount numeric)
returns numeric
language plpgsql
security definer
set search_path = public
as $$
declare
  v_wallet_id uuid;
  v_saved numeric;
begin
  select wallet_id into v_wallet_id
  from public.savings_goals
  where id = p_goal_id;

  if v_wallet_id is null then
    raise exception 'Target tabungan tidak ditemukan.';
  end if;

  if not public.is_wallet_member(v_wallet_id) then
    raise exception 'Kamu bukan anggota dompet ini.';
  end if;

  if p_amount is null or p_amount <= 0 then
    raise exception 'Nominal harus lebih dari 0.';
  end if;

  update public.savings_goals
  set saved_amount = saved_amount + p_amount
  where id = p_goal_id
  returning saved_amount into v_saved;

  return v_saved;
end;
$$;

create or replace function public.withdraw_from_goal(p_goal_id uuid, p_amount numeric)
returns numeric
language plpgsql
security definer
set search_path = public
as $$
declare
  v_wallet_id uuid;
  v_saved numeric;
begin
  select wallet_id into v_wallet_id
  from public.savings_goals
  where id = p_goal_id;

  if v_wallet_id is null then
    raise exception 'Target tabungan tidak ditemukan.';
  end if;

  if not public.is_wallet_member(v_wallet_id) then
    raise exception 'Kamu bukan anggota dompet ini.';
  end if;

  if p_amount is null or p_amount <= 0 then
    raise exception 'Nominal harus lebih dari 0.';
  end if;

  update public.savings_goals
  set saved_amount = saved_amount - p_amount
  where id = p_goal_id
    and saved_amount >= p_amount
  returning saved_amount into v_saved;

  if v_saved is null then
    raise exception 'Dana yang terkumpul tidak mencukupi.';
  end if;

  return v_saved;
end;
$$;

create or replace function public.pay_debt(p_debt_id uuid, p_amount numeric)
returns numeric
language plpgsql
security definer
set search_path = public
as $$
declare
  v_wallet_id uuid;
  v_amount numeric;
  v_paid numeric;
  v_new_paid numeric;
begin
  select wallet_id, amount, paid_amount
  into v_wallet_id, v_amount, v_paid
  from public.debts
  where id = p_debt_id;

  if v_wallet_id is null then
    raise exception 'Catatan utang tidak ditemukan.';
  end if;

  if not public.is_wallet_member(v_wallet_id) then
    raise exception 'Kamu bukan anggota dompet ini.';
  end if;

  if p_amount is null or p_amount <= 0 then
    raise exception 'Nominal harus lebih dari 0.';
  end if;

  if p_amount > (v_amount - v_paid) then
    raise exception 'Nominal melebihi sisa yang belum dibayar.';
  end if;

  update public.debts
  set paid_amount = paid_amount + p_amount
  where id = p_debt_id
  returning paid_amount into v_new_paid;

  return v_new_paid;
end;
$$;

-- ---------------------------------------------------------------------------
-- Grants
-- ---------------------------------------------------------------------------

grant usage on schema public to authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;

revoke all on function public.generate_invite_code() from public;
revoke all on function public.is_wallet_member(uuid, uuid) from public;
revoke all on function public.is_wallet_owner(uuid, uuid) from public;
revoke all on function public.shares_wallet_with(uuid) from public;
revoke all on function public.create_wallet(text) from public;
revoke all on function public.join_wallet(text) from public;
revoke all on function public.regenerate_invite_code(uuid) from public;
revoke all on function public.remove_wallet_member(uuid, uuid) from public;
revoke all on function public.leave_wallet(uuid) from public;
revoke all on function public.delete_wallet(uuid) from public;
revoke all on function public.list_wallets() from public;
revoke all on function public.wallet_summary(uuid, date) from public;
revoke all on function public.report_monthly(uuid, date, integer) from public;
revoke all on function public.contribute_to_goal(uuid, numeric) from public;
revoke all on function public.withdraw_from_goal(uuid, numeric) from public;
revoke all on function public.pay_debt(uuid, numeric) from public;

grant execute on function public.generate_invite_code() to authenticated;
grant execute on function public.is_wallet_member(uuid, uuid) to authenticated;
grant execute on function public.is_wallet_owner(uuid, uuid) to authenticated;
grant execute on function public.shares_wallet_with(uuid) to authenticated;
grant execute on function public.create_wallet(text) to authenticated;
grant execute on function public.join_wallet(text) to authenticated;
grant execute on function public.regenerate_invite_code(uuid) to authenticated;
grant execute on function public.remove_wallet_member(uuid, uuid) to authenticated;
grant execute on function public.leave_wallet(uuid) to authenticated;
grant execute on function public.delete_wallet(uuid) to authenticated;
grant execute on function public.list_wallets() to authenticated;
grant execute on function public.wallet_summary(uuid, date) to authenticated;
grant execute on function public.report_monthly(uuid, date, integer) to authenticated;
grant execute on function public.contribute_to_goal(uuid, numeric) to authenticated;
grant execute on function public.withdraw_from_goal(uuid, numeric) to authenticated;
grant execute on function public.pay_debt(uuid, numeric) to authenticated;

-- ---------------------------------------------------------------------------
-- Realtime
-- ---------------------------------------------------------------------------

alter table public.wallets replica identity full;
alter table public.wallet_members replica identity full;
alter table public.categories replica identity full;
alter table public.transactions replica identity full;
alter table public.budgets replica identity full;
alter table public.savings_goals replica identity full;
alter table public.debts replica identity full;

do $$
declare
  table_name text;
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    foreach table_name in array array[
      'wallets',
      'wallet_members',
      'categories',
      'transactions',
      'budgets',
      'savings_goals',
      'debts'
    ] loop
      if not exists (
        select 1
        from pg_publication_tables
        where pubname = 'supabase_realtime'
          and schemaname = 'public'
          and tablename = table_name
      ) then
        execute format('alter publication supabase_realtime add table public.%I', table_name);
      end if;
    end loop;
  end if;
end;
$$;
