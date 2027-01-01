begin;
select plan(7);

insert into auth.users (id, email) values
  ('11111111-1111-1111-1111-111111111111', 'rl_user_a@example.com'),
  ('22222222-2222-2222-2222-222222222222', 'rl_user_b@example.com');

set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"11111111-1111-1111-1111-111111111111","role":"authenticated"}', true);

-- 1. First request allowed (remaining = 1)
select is(
  (select allowed from public.check_api_rate_limit('nfe_parse', 2, 3600)),
  true,
  'Primeira requisição permitida'
);

-- 2. Second request allowed (remaining = 0)
select is(
  (select remaining from public.check_api_rate_limit('nfe_parse', 2, 3600)),
  0,
  'Segunda requisição atinge o limite com remaining = 0'
);

-- 3. Third request blocked
select is(
  (select allowed from public.check_api_rate_limit('nfe_parse', 2, 3600)),
  false,
  'Terceira requisição bloqueada acima do limite'
);

-- 4. User A cannot delete or update own row directly to bypass limit
delete from public.api_rate_limits where action = 'nfe_parse';
update public.api_rate_limits set request_count = 1 where action = 'nfe_parse';

select is(
  (select request_count from public.api_rate_limits where action = 'nfe_parse'),
  3,
  'Usuário autenticado não consegue resetar ou excluir o próprio contador diretamente'
);

-- 5. User B cannot see User A rate limit row (RLS)
select set_config('request.jwt.claims', '{"sub":"22222222-2222-2222-2222-222222222222","role":"authenticated"}', true);

select is(
  (select count(*)::int from public.api_rate_limits),
  0,
  'Usuário B não vê registros de rate limit do usuário A (RLS)'
);

-- 6. User B has independent quota
select is(
  (select allowed from public.check_api_rate_limit('nfe_parse', 2, 3600)),
  true,
  'Usuário B possui cota independente da do usuário A'
);

-- 7. User B now sees only own row
select is(
  (select count(*)::int from public.api_rate_limits),
  1,
  'Usuário B vê apenas o próprio registro de rate limit'
);

select * from finish();
rollback;
