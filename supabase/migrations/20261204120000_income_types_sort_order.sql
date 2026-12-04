-- Add sort_order to income_types for custom select ordering (Spec 021 / T-03)

alter table public.income_types
  add column if not exists sort_order integer not null default 0;

with ranked as (
  select
    id,
    row_number() over (partition by user_id order by is_default desc, name asc) - 1 as pos
  from public.income_types
)
update public.income_types it
set sort_order = ranked.pos
from ranked
where it.id = ranked.id;

create index if not exists income_types_user_sort_idx
  on public.income_types (user_id, sort_order asc, name asc);
