-- Run this once in Supabase: SQL Editor > New query > Run
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  type text not null check (type in ('image','video','design')),
  name text not null,
  state jsonb not null default '{}',
  source_path text,
  result_path text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
alter table public.projects enable row level security;
drop policy if exists "own projects" on public.projects;
create policy "own projects" on public.projects for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

insert into storage.buckets (id, name, public) values ('projects','projects', false) on conflict (id) do nothing;

-- ===== Per-user storage quota (enforced in Supabase, never shown in the app) =====
create table if not exists public.vl_quota_settings (id int primary key default 1 check (id = 1), default_mb int not null default 100);
insert into public.vl_quota_settings (id, default_mb) values (1, 100) on conflict (id) do nothing;
create table if not exists public.vl_user_quota (user_id uuid primary key references auth.users on delete cascade, quota_mb int not null);
alter table public.vl_quota_settings enable row level security;
alter table public.vl_user_quota enable row level security;

create or replace function public.vl_used_bytes(uid uuid, skip uuid default null) returns bigint
language sql security definer set search_path = '' stable as $$
  select coalesce(sum((metadata->>'size')::bigint), 0)::bigint from storage.objects
  where bucket_id = 'projects' and (storage.foldername(name))[1] = uid::text
    and (skip is null or (storage.foldername(name))[2] is distinct from skip::text)
$$;
create or replace function public.vl_quota_bytes(uid uuid) returns bigint
language sql security definer set search_path = '' stable as $$
  select coalesce((select quota_mb from public.vl_user_quota where user_id = uid),
                  (select default_mb from public.vl_quota_settings where id = 1), 100)::bigint * 1048576
$$;
create or replace function public.vl_has_room(uid uuid) returns boolean
language sql security definer set search_path = '' stable as $$
  select public.vl_used_bytes(uid) < public.vl_quota_bytes(uid)
$$;
create or replace function public.reserve_space(bytes bigint, pid uuid default null) returns boolean
language sql security definer set search_path = '' stable as $$
  select auth.uid() is not null and public.vl_used_bytes(auth.uid(), pid) + greatest(bytes, 0) <= public.vl_quota_bytes(auth.uid())
$$;
revoke all on function public.vl_used_bytes(uuid, uuid), public.vl_quota_bytes(uuid), public.vl_has_room(uuid), public.reserve_space(bigint, uuid) from public, anon;
grant execute on function public.vl_has_room(uuid), public.reserve_space(bigint, uuid) to authenticated;

drop policy if exists "own files" on storage.objects;
drop policy if exists "own files read" on storage.objects;
drop policy if exists "own files insert" on storage.objects;
drop policy if exists "own files update" on storage.objects;
drop policy if exists "own files delete" on storage.objects;
create policy "own files read" on storage.objects for select to authenticated
  using (bucket_id = 'projects' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "own files insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'projects' and (storage.foldername(name))[1] = (select auth.uid())::text and public.vl_has_room((select auth.uid())));
create policy "own files update" on storage.objects for update to authenticated
  using (bucket_id = 'projects' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'projects' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "own files delete" on storage.objects for delete to authenticated
  using (bucket_id = 'projects' and (storage.foldername(name))[1] = (select auth.uid())::text);

-- ===== Admin only (SQL Editor) =====
-- See usage:   select u.email, round(public.vl_used_bytes(u.id)/1048576.0,1) as used_mb, public.vl_quota_bytes(u.id)/1048576 as quota_mb from auth.users u order by 2 desc;
-- Default for everyone:  update public.vl_quota_settings set default_mb = 50 where id = 1;
-- One user:  insert into public.vl_user_quota (user_id, quota_mb) values ('<user uuid>', 500) on conflict (user_id) do update set quota_mb = excluded.quota_mb;

-- ===== Tokens: balance stored in Supabase =====
-- (Old test objects from earlier versions, if you ever ran them; harmless if missing)
drop function if exists public.vl_grant(uuid,int,text,text), public.vl_balance(uuid,int),
  public.vl_spend(uuid,int,text,text), public.vl_grant_ad(uuid,int,text,int);

create table if not exists public.vl_wallet (
  user_id uuid primary key references auth.users on delete cascade,
  balance int not null default 0 check (balance >= 0),
  updated_at timestamptz not null default now());
create table if not exists public.vl_txn (
  id bigserial primary key,
  user_id uuid not null references auth.users on delete cascade,
  delta int not null, reason text not null, ref text,
  created_at timestamptz not null default now(),
  unique (reason, ref));
create index if not exists vl_txn_user on public.vl_txn (user_id, reason, created_at);
alter table public.vl_wallet enable row level security;
alter table public.vl_txn enable row level security;
revoke all on public.vl_wallet, public.vl_txn from anon, authenticated;
grant select on public.vl_wallet to authenticated;
drop policy if exists "read own wallet" on public.vl_wallet;
create policy "read own wallet" on public.vl_wallet for select to authenticated using (user_id = (select auth.uid()));

-- Adds tokens (idempotent per reason+ref). Server-only: used for ads and purchases.
create or replace function public.vl_credit(uid uuid, amount int, why text, r text default null) returns int
language plpgsql security definer set search_path = '' as $$
declare b int; n int;
begin
  insert into public.vl_wallet (user_id, balance) values (uid, 0) on conflict do nothing;
  if r is not null then
    insert into public.vl_txn (user_id, delta, reason, ref) values (uid, amount, why, r) on conflict (reason, ref) do nothing;
    get diagnostics n = row_count;
    if n = 0 then select balance into b from public.vl_wallet where user_id = uid; return b; end if;
  else
    insert into public.vl_txn (user_id, delta, reason) values (uid, amount, why);
  end if;
  update public.vl_wallet set balance = balance + amount, updated_at = now() where user_id = uid returning balance into b;
  return b;
end $$;

-- Rewarded ad, at most `cap` per Nigeria day. Returns -2 when the cap is reached. Server-only.
create or replace function public.vl_grant_ad(uid uuid, amount int, r text, cap int default 10) returns int
language plpgsql security definer set search_path = '' as $$
declare c int; d0 timestamptz;
begin
  d0 := date_trunc('day', now() at time zone 'Africa/Lagos') at time zone 'Africa/Lagos';
  select count(*) into c from public.vl_txn where user_id = uid and reason = 'ad' and created_at >= d0;
  if c >= cap then return -2; end if;
  return public.vl_credit(uid, amount, 'ad', r);
end $$;

-- The signed-in user's balance. First call creates the wallet with 20 welcome tokens (once).
create or replace function public.my_balance() returns int
language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); b int;
begin
  if u is null then raise exception 'not signed in'; end if;
  perform public.vl_credit(u, 20, 'welcome', u::text);
  select balance into b from public.vl_wallet where user_id = u;
  return b;
end $$;

-- Takes tokens from the signed-in user. Returns the new balance, or -1 if they cannot afford it.
create or replace function public.spend_tokens(amount int, why text default 'use', r text default null) returns int
language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); b int;
begin
  if u is null or amount is null or amount <= 0 then return -1; end if;
  perform public.my_balance();
  update public.vl_wallet set balance = balance - amount, updated_at = now() where user_id = u and balance >= amount returning balance into b;
  if not found then return -1; end if;
  insert into public.vl_txn (user_id, delta, reason, ref) values (u, -amount, 'spend:' || coalesce(why, 'use'), r);
  return b;
end $$;

revoke all on function public.vl_credit(uuid,int,text,text), public.vl_grant_ad(uuid,int,text,int) from public, anon, authenticated;
grant execute on function public.vl_credit(uuid,int,text,text), public.vl_grant_ad(uuid,int,text,int) to service_role;
revoke all on function public.my_balance(), public.spend_tokens(int,text,text) from public, anon;
grant execute on function public.my_balance(), public.spend_tokens(int,text,text) to authenticated;

-- Admin (SQL Editor):  give tokens:  select public.vl_credit('<user uuid>', 100, 'admin', null);
-- See balances:        select u.email, w.balance from public.vl_wallet w join auth.users u on u.id = w.user_id order by w.balance desc;
