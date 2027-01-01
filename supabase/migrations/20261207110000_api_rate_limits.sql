-- Distributed atomic API rate limiting using Supabase Postgres (Spec 033 / T-09)

create table if not exists public.api_rate_limits (
  user_id uuid not null references auth.users (id) on delete cascade default auth.uid(),
  action text not null check (char_length(btrim(action)) between 1 and 64),
  window_start timestamptz not null,
  request_count integer not null default 1 check (request_count >= 1),
  updated_at timestamptz not null default now(),
  primary key (user_id, action)
);

alter table public.api_rate_limits enable row level security;

-- Authenticated users can only read their own rate limit state.
-- Mutations are strictly performed through the SECURITY DEFINER RPC below
-- so users cannot reset or delete their own counters via REST.
create policy "api_rate_limits_select_own"
  on public.api_rate_limits for select to authenticated
  using (user_id = (select auth.uid()));

create or replace function public.check_api_rate_limit(
  p_action text,
  p_limit integer default 20,
  p_window_seconds integer default 3600
)
returns table (
  allowed boolean,
  remaining integer,
  reset_at timestamptz
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid;
  v_action text;
  v_now timestamptz := now();
  v_window interval;
  v_window_start timestamptz;
  v_count integer;
begin
  v_user_id := (select auth.uid());
  if v_user_id is null then
    raise exception 'Authentication required' using errcode = '42501';
  end if;

  v_action := btrim(coalesce(p_action, ''));
  if char_length(v_action) < 1 or char_length(v_action) > 64 then
    raise exception 'Invalid rate limit action' using errcode = '22023';
  end if;

  if p_limit is null or p_limit < 1 or p_limit > 1000 then
    raise exception 'p_limit must be between 1 and 1000' using errcode = '22023';
  end if;

  if p_window_seconds is null or p_window_seconds < 1 or p_window_seconds > 86400 then
    raise exception 'p_window_seconds must be between 1 and 86400' using errcode = '22023';
  end if;

  v_window := make_interval(secs => p_window_seconds);

  insert into public.api_rate_limits (user_id, action, window_start, request_count, updated_at)
  values (v_user_id, v_action, v_now, 1, v_now)
  on conflict (user_id, action) do update
  set
    window_start = case
      when public.api_rate_limits.window_start + v_window <= v_now then v_now
      else public.api_rate_limits.window_start
    end,
    request_count = case
      when public.api_rate_limits.window_start + v_window <= v_now then 1
      when public.api_rate_limits.request_count <= p_limit then public.api_rate_limits.request_count + 1
      else public.api_rate_limits.request_count
    end,
    updated_at = v_now
  returning public.api_rate_limits.window_start, public.api_rate_limits.request_count
  into v_window_start, v_count;

  allowed := (v_count <= p_limit);
  remaining := greatest(0, p_limit - v_count);
  reset_at := v_window_start + v_window;
  return next;
end;
$$;

revoke all on function public.check_api_rate_limit(text, integer, integer) from public;
grant execute on function public.check_api_rate_limit(text, integer, integer) to authenticated;
