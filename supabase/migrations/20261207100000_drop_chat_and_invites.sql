-- Remove chat, LLM quick prompts and invite codes schema (Spec 033 / T-02)

drop table if exists public.chat_messages cascade;
drop table if exists public.chat_conversations cascade;
drop table if exists public.chat_quick_prompts cascade;
drop table if exists public.invite_codes cascade;

drop function if exists public.is_invite_admin();

-- Recreate handle_new_user without chat_quick_prompts seed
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

  return new;
end;
$$;
