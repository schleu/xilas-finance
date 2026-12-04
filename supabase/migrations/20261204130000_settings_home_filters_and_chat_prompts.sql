-- Home period filters and chat quick prompts with RLS and default seeds (Spec 025 / T-01)

create table if not exists public.home_period_filters (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade default auth.uid(),
  label text not null check (char_length(btrim(label)) between 1 and 40),
  months_count integer not null check (months_count between 1 and 120),
  is_default boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create unique index if not exists home_period_filters_user_months_key
  on public.home_period_filters (user_id, months_count);

create index if not exists home_period_filters_user_sort_idx
  on public.home_period_filters (user_id, sort_order asc, months_count asc);

alter table public.home_period_filters enable row level security;

create policy "home_period_filters_select_own"
  on public.home_period_filters for select to authenticated
  using (user_id = (select auth.uid()));

create policy "home_period_filters_insert_own"
  on public.home_period_filters for insert to authenticated
  with check (user_id = (select auth.uid()));

create policy "home_period_filters_update_own"
  on public.home_period_filters for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "home_period_filters_delete_own"
  on public.home_period_filters for delete to authenticated
  using (user_id = (select auth.uid()) and is_default = false and months_count > 1);

create table if not exists public.chat_quick_prompts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade default auth.uid(),
  prompt text not null check (char_length(btrim(prompt)) between 1 and 200),
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists chat_quick_prompts_user_sort_idx
  on public.chat_quick_prompts (user_id, sort_order asc, created_at asc);

alter table public.chat_quick_prompts enable row level security;

create policy "chat_quick_prompts_select_own"
  on public.chat_quick_prompts for select to authenticated
  using (user_id = (select auth.uid()));

create policy "chat_quick_prompts_insert_own"
  on public.chat_quick_prompts for insert to authenticated
  with check (user_id = (select auth.uid()));

create policy "chat_quick_prompts_update_own"
  on public.chat_quick_prompts for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "chat_quick_prompts_delete_own"
  on public.chat_quick_prompts for delete to authenticated
  using (user_id = (select auth.uid()));

-- Update handle_new_user preserving all previous seeds + adding home_period_filters and chat_quick_prompts
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_fixa_id uuid;
  v_credit_id uuid;
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    coalesce(
      new.raw_user_meta_data ->> 'display_name',
      new.raw_user_meta_data ->> 'full_name'
    )
  )
  on conflict (id) do nothing;

  insert into public.categories (user_id, name, is_default)
  values
    (new.id, 'Fixa', true),
    (new.id, 'Variável', true),
    (new.id, 'Cartão de Crédito', true),
    (new.id, 'Supermercado', true)
  on conflict do nothing;

  insert into public.stores (user_id, name, store_type, store_subtype, is_default)
  values
    (new.id, 'Amazon', 'online'::public.store_type, null, true),
    (new.id, 'Shopee', 'online'::public.store_type, null, true),
    (new.id, 'AliExpress', 'online'::public.store_type, null, true),
    (new.id, 'Mercado Livre', 'online'::public.store_type, null, true),
    (new.id, 'Assaí', 'physical'::public.store_type, 'supermarket'::public.store_subtype, true),
    (new.id, 'Pão de Açúcar', 'physical'::public.store_type, 'supermarket'::public.store_subtype, true),
    (new.id, 'Atacadão', 'physical'::public.store_type, 'supermarket'::public.store_subtype, true),
    (new.id, 'Cometa', 'physical'::public.store_type, 'supermarket'::public.store_subtype, true),
    (new.id, 'São Luiz', 'physical'::public.store_type, 'supermarket'::public.store_subtype, true),
    (new.id, 'Nidobox', 'physical'::public.store_type, 'supermarket'::public.store_subtype, true)
  on conflict do nothing;

  insert into public.income_types (user_id, name, is_default, sort_order)
  values
    (new.id, 'Salário', true, 0),
    (new.id, 'Freela', true, 1),
    (new.id, 'Outros', true, 2)
  on conflict do nothing;

  select id into v_fixa_id
  from public.categories
  where user_id = new.id and lower(btrim(name)) = 'fixa'
  limit 1;

  select id into v_credit_id
  from public.categories
  where user_id = new.id and lower(btrim(name)) = 'cartão de crédito'
  limit 1;

  insert into public.bill_presets (user_id, label, icon, description, company, category_id, payment_type, is_default)
  values
    (new.id, 'Água · Cagece', 'droplets', 'Água', 'Cagece', v_fixa_id, 'pix'::public.payment_type, true),
    (new.id, 'Luz · Enel', 'zap', 'Luz', 'Enel', v_fixa_id, 'pix'::public.payment_type, true),
    (new.id, 'Gás · Ultragaz', 'flame', 'Gás', 'Ultragaz', v_fixa_id, 'pix'::public.payment_type, true),
    (new.id, 'Fatura Cartão de Crédito · Nubank', 'credit-card', 'Fatura Cartão de Crédito', 'Nubank', v_credit_id, 'credit'::public.payment_type, true)
  on conflict do nothing;

  insert into public.home_period_filters (user_id, label, months_count, is_default, sort_order)
  values
    (new.id, 'Mês atual', 1, true, 0),
    (new.id, '6 meses', 6, false, 1),
    (new.id, '1 ano (12 meses)', 12, false, 2)
  on conflict do nothing;

  insert into public.chat_quick_prompts (user_id, prompt, sort_order)
  values
    (new.id, 'Quais despesas vencem esta semana?', 0),
    (new.id, 'Quanto gastei por categoria este mês?', 1),
    (new.id, 'Adicionar 200 em conta de água', 2);

  return new;
end;
$$;

-- Backfill default home period filters for existing users
insert into public.home_period_filters (user_id, label, months_count, is_default, sort_order)
select u.id, f.label, f.months_count, f.is_default, f.sort_order
from auth.users u
cross join (
  values
    ('Mês atual', 1, true, 0),
    ('6 meses', 6, false, 1),
    ('1 ano (12 meses)', 12, false, 2)
) as f(label, months_count, is_default, sort_order)
on conflict do nothing;

-- Backfill default chat quick prompts for existing users who don't have any yet
insert into public.chat_quick_prompts (user_id, prompt, sort_order)
select u.id, q.prompt, q.sort_order
from auth.users u
cross join (
  values
    ('Quais despesas vencem esta semana?', 0),
    ('Quanto gastei por categoria este mês?', 1),
    ('Adicionar 200 em conta de água', 2)
) as q(prompt, sort_order)
where not exists (
  select 1 from public.chat_quick_prompts existing where existing.user_id = u.id
);
