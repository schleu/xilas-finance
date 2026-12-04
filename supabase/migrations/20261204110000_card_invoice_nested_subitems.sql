-- Nested 2-level card invoice subitems & food_voucher (Alelo) payment type (019 / T-01)

alter type public.payment_type add value if not exists 'food_voucher';

create type public.bill_item_type as enum ('supermarket', 'store', 'other');

alter table public.bill_items
  add column parent_item_id uuid references public.bill_items (id) on delete cascade,
  add column item_type public.bill_item_type not null default 'other',
  add column purchase_date date,
  add column nfe_url text;

create index bill_items_parent_item_id_idx on public.bill_items (parent_item_id);

-- Strengthen RLS insert/update policies to also verify parent_item_id belongs to same bill and user
drop policy if exists "bill_items_insert_own" on public.bill_items;
create policy "bill_items_insert_own"
  on public.bill_items for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and exists (
      select 1 from public.bills b
      where b.id = bill_id and b.user_id = (select auth.uid())
    )
    and (
      parent_item_id is null
      or exists (
        select 1 from public.bill_items p
        where p.id = parent_item_id
          and p.bill_id = bill_id
          and p.user_id = (select auth.uid())
      )
    )
  );

drop policy if exists "bill_items_update_own" on public.bill_items;
create policy "bill_items_update_own"
  on public.bill_items for update to authenticated
  using (user_id = (select auth.uid()))
  with check (
    user_id = (select auth.uid())
    and (
      parent_item_id is null
      or exists (
        select 1 from public.bill_items p
        where p.id = parent_item_id
          and p.bill_id = bill_id
          and p.user_id = (select auth.uid())
      )
    )
  );
