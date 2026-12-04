-- Invite codes table restricted strictly to admin daniloschleu@gmail.com via RLS (Spec 026 / T-01)

create or replace function public.is_invite_admin()
returns boolean
language sql
stable
security invoker
set search_path = ''
as $$
  select lower(coalesce((select auth.jwt()) ->> 'email', '')) = 'daniloschleu@gmail.com';
$$;

grant execute on function public.is_invite_admin() to authenticated;

create table if not exists public.invite_codes (
  id uuid primary key default gen_random_uuid(),
  code text not null unique check (char_length(btrim(code)) between 6 and 32),
  created_by uuid not null references auth.users (id) on delete cascade default auth.uid(),
  is_active boolean not null default true,
  demo_uses integer not null default 0 check (demo_uses >= 0),
  signup_uses integer not null default 0 check (signup_uses >= 0),
  revoked_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists invite_codes_code_active_idx
  on public.invite_codes (code)
  where is_active = true;

alter table public.invite_codes enable row level security;

create policy "invite_codes_admin_select"
  on public.invite_codes for select to authenticated
  using (public.is_invite_admin());

create policy "invite_codes_admin_insert"
  on public.invite_codes for insert to authenticated
  with check (public.is_invite_admin() and created_by = (select auth.uid()));

create policy "invite_codes_admin_update"
  on public.invite_codes for update to authenticated
  using (public.is_invite_admin())
  with check (public.is_invite_admin());

create policy "invite_codes_admin_delete"
  on public.invite_codes for delete to authenticated
  using (public.is_invite_admin());
