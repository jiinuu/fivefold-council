create table public.fivefold_readings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 60),
  birthday date not null check (birthday >= date '1900-01-01' and birthday <= current_date),
  topic text not null default 'growth' check (topic in ('growth', 'work', 'love')),
  picked_guide text check (picked_guide in ('hana', 'li', 'dev', 'luna', 'rowan')),
  snapshot jsonb not null check (jsonb_typeof(snapshot) = 'object' and octet_length(snapshot::text) <= 65536),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.fivefold_readings enable row level security;
revoke all on public.fivefold_readings from public, anon;
grant select, insert, update, delete on public.fivefold_readings to authenticated;
create index fivefold_readings_user_updated_idx on public.fivefold_readings (user_id, updated_at desc);
create policy "Read own Fivefold readings" on public.fivefold_readings for select to authenticated using ((select auth.uid()) = user_id);
create policy "Create own Fivefold readings" on public.fivefold_readings for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Update own Fivefold readings" on public.fivefold_readings for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Delete own Fivefold readings" on public.fivefold_readings for delete to authenticated using ((select auth.uid()) = user_id);
