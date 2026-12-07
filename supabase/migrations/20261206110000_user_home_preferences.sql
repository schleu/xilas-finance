-- Modular Home card visibility preferences per user (Spec 030 / T-01)

create table if not exists public.user_home_preferences (
  user_id uuid primary key references auth.users (id) on delete cascade default auth.uid(),
  hidden_cards text[] not null default '{}',
  updated_at timestamptz not null default now()
);

alter table public.user_home_preferences enable row level security;

create policy "user_home_preferences_select_own"
  on public.user_home_preferences for select to authenticated
  using (user_id = (select auth.uid()));

create policy "user_home_preferences_insert_own"
  on public.user_home_preferences for insert to authenticated
  with check (user_id = (select auth.uid()));

create policy "user_home_preferences_update_own"
  on public.user_home_preferences for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "user_home_preferences_delete_own"
  on public.user_home_preferences for delete to authenticated
  using (user_id = (select auth.uid()));
