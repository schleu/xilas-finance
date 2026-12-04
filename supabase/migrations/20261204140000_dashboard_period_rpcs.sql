-- Period summary RPCs for Home multi-month filter (Spec 024 / T-01)

create or replace function public.period_summary(p_from date, p_to date)
returns table (
  paid_total_cents bigint,
  pending_total_cents bigint,
  overdue_count bigint
)
language sql
stable
security invoker
set search_path = ''
as $$
  select
    coalesce(sum(b.amount_cents) filter (where b.status = 'paid'), 0)::bigint as paid_total_cents,
    coalesce(sum(b.amount_cents) filter (where b.status = 'pending'), 0)::bigint as pending_total_cents,
    count(*) filter (
      where b.status = 'pending'
        and b.due_date < (timezone('America/Fortaleza', now()))::date
    )::bigint as overdue_count
  from public.bills b
  where b.user_id = (select auth.uid())
    and b.reference_month between date_trunc('month', p_from)::date and date_trunc('month', p_to)::date;
$$;

grant execute on function public.period_summary(date, date) to authenticated;

create or replace function public.period_income_summary(p_from date, p_to date)
returns table (
  total_income_cents bigint
)
language sql
stable
security invoker
set search_path = ''
as $$
  select
    coalesce(sum(i.amount_cents), 0)::bigint as total_income_cents
  from public.incomes i
  where i.user_id = (select auth.uid())
    and i.received_date between p_from and p_to;
$$;

grant execute on function public.period_income_summary(date, date) to authenticated;
