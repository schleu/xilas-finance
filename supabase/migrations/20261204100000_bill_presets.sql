-- Bill presets table with RLS, onboarding seed, and backfill (018 / T-01)

create table public.bill_presets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade default auth.uid(),
  label text not null check (char_length(btrim(label)) between 1 and 80),
  icon text not null default 'tag' check (
    icon in (
      'droplets',
      'zap',
      'flame',
      'credit-card',
      'home',
      'wifi',
      'shopping-cart',
      'car',
      'heart',
      'tag'
    )
  ),
  description text not null check (char_length(btrim(description)) between 1 and 120),
  company text,
  category_id uuid references public.categories (id) on delete set null,
  payment_type public.payment_type not null default 'pix',
  is_default boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index bill_presets_user_id_lower_label_key
  on public.bill_presets (user_id, lower(btrim(label)));

create index bill_presets_user_id_idx on public.bill_presets (user_id);

alter table public.bill_presets enable row level security;

create policy "bill_presets_select_own"
  on public.bill_presets for select to authenticated
  using (user_id = (select auth.uid()));

create policy "bill_presets_insert_own"
  on public.bill_presets for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and (
      category_id is null
      or exists (
        select 1 from public.categories c
        where c.id = category_id and c.user_id = (select auth.uid())
      )
    )
  );

create policy "bill_presets_update_own"
  on public.bill_presets for update to authenticated
  using (user_id = (select auth.uid()))
  with check (
    user_id = (select auth.uid())
    and (
      category_id is null
      or exists (
        select 1 from public.categories c
        where c.id = category_id and c.user_id = (select auth.uid())
      )
    )
  );

create policy "bill_presets_delete_own"
  on public.bill_presets for delete to authenticated
  using (user_id = (select auth.uid()));

-- Update handle_new_user to seed the 4 default bill presets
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

  insert into public.income_types (user_id, name, is_default)
  values
    (new.id, 'Salário', true),
    (new.id, 'Freela', true),
    (new.id, 'Outros', true)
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

  return new;
end;
$$;

-- Backfill default bill presets for existing users
insert into public.bill_presets (user_id, label, icon, description, company, category_id, payment_type, is_default)
select
  u.id,
  p.label,
  p.icon,
  p.description,
  p.company,
  (
    select c.id from public.categories c
    where c.user_id = u.id and lower(btrim(c.name)) = p.category_name
    limit 1
  ),
  p.payment_type,
  true
from auth.users u
cross join (
  values
    ('Água · Cagece', 'droplets', 'Água', 'Cagece', 'fixa', 'pix'::public.payment_type),
    ('Luz · Enel', 'zap', 'Luz', 'Enel', 'fixa', 'pix'::public.payment_type),
    ('Gás · Ultragaz', 'flame', 'Gás', 'Ultragaz', 'fixa', 'pix'::public.payment_type),
    ('Fatura Cartão de Crédito · Nubank', 'credit-card', 'Fatura Cartão de Crédito', 'Nubank', 'cartão de crédito', 'credit'::public.payment_type)
) as p(label, icon, description, company, category_name, payment_type)
on conflict do nothing;
