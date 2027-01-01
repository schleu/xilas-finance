# Plano técnico — Spec 033 (Limpeza, Segurança, Code-Splitting e Erros)

**Spec:** `specs/033-cleanup-security-performance/spec.md`

## 1. Arquitetura

- **Frontend (`src/`):**
  - Rotas carregadas sob demanda (`React.lazy` + `Suspense`) em `src/app/App.tsx`.
  - `AppErrorBoundary` em `src/components/ui/error-boundary.tsx` protegendo a árvore inteira.
  - `src/lib/apiError.ts` centraliza `mapPostgrestError`, `getFriendlyErrorMessage` e `parseApiErrorResponse`.
  - `src/features/bills/api/nfeApi.ts` centraliza chamadas ao endpoint `/api/nfe/parse`.
  - `QueryClient` configurado com `staleTime: 60_000`, `refetchOnWindowFocus: false` e `retry: 1`.
- **Backend (`api/`):**
  - `api/_auth.ts` centraliza `extractBearerToken` e `createUserSupabase`.
  - `api/_rateLimit.ts` fornece `ApiRateLimiter` usando a RPC atômica `public.check_api_rate_limit` no Supabase Postgres (com fallback em memória caso indisponível).
  - `api/nfe/parse.ts` usa `_auth.ts`, `_rateLimit.ts`, suporta `req.body` como string JSON e distingue timeout (`504`) de erro de rede (`502`).

## 2. Modelo de dados

Migração `supabase/migrations/20261207100000_drop_chat_and_invites.sql`:
- `drop table if exists public.chat_messages cascade;`
- `drop table if exists public.chat_conversations cascade;`
- `drop table if exists public.chat_quick_prompts cascade;`
- `drop table if exists public.invite_codes cascade;`
- `drop function if exists public.is_invite_admin();`
- Recria `public.handle_new_user()` preservando seeds de `profiles`, `categories`, `stores`, `income_types`, `bill_presets` e `home_period_filters` (sem `chat_quick_prompts`).

Migração `supabase/migrations/20261207110000_api_rate_limits.sql`:
- Cria `public.api_rate_limits` (`user_id`, `action`, `window_start`, `request_count`, `updated_at`, PK `(user_id, action)`).
- Habilita RLS com política apenas de `SELECT` para o próprio usuário (`user_id = (select auth.uid())`).
- Cria RPC `public.check_api_rate_limit(p_action, p_limit, p_window_seconds)` (`SECURITY DEFINER`, `search_path = ''`) com `INSERT ... ON CONFLICT DO UPDATE` atômico.
- Cobertura pgTAP em `supabase/tests/10_api_rate_limits_rls.sql`.

## 3. Segurança e RLS

- Tabela `public.api_rate_limits` tem RLS ativa impedindo que usuários leiam cotas de terceiros ou alterem/apaguem o próprio contador diretamente.
- `api/securityAudit.test.ts` atualizado com regex `create\s+table\s+(?:if\s+not\s+exists\s+)?public\.([a-z0-9_]+)` e checagem de ausência de segredos em `src/` e `VITE_`.
- Fallback em memória com `console.warn` caso a RPC falhe momentaneamente.

## 4. Contratos de API e schemas

- `POST /api/nfe/parse`:
  - `401` sem JWT válido.
  - `429` quando rate limit excedido (`{ error, code: "RATE_LIMITED" }`).
  - `400` para URL/body inválidos.
  - `504` em timeout (`AbortError`), `502` em erro de rede/SEFAZ.
- `src/features/csvImport/lib/csvParser.ts`:
  - `readSpreadsheetFile` aceita apenas `.csv`.

## 5. Riscos

- Ambientes já em produção precisam aplicar as migrações `20261207100000_drop_chat_and_invites.sql` e `20261207110000_api_rate_limits.sql`.

## 6. Mapeamento spec → plano

| User Story | Cobertura no plano |
|---|---|
| US-1 (Remover `xlsx`) | Seção 4 (`csvParser.ts` somente CSV), remoção de `xlsx` e `cn` |
| US-2 (Remover convites/"Seu Zé"/`/definir-senha`) | Seção 2 (migração SQL) e limpeza de `src/features/invites`, `api/invites.ts`, `AuthProvider`, `LoginPage` |
| US-3 (Remover Chat/LLM) | Seção 2 (migração SQL) e limpeza de `src/features/chat`, `api/chat.ts`, `api/_llm`, `supabase/functions/chat` |
| US-4 (Rate limit no Postgres) | Seções 1, 2, 3 e 4 (`api/_rateLimit.ts`, `20261207110000_api_rate_limits.sql`, `10_api_rate_limits_rls.sql`, `api/nfe/parse.ts`) |
| US-5 (Erros unificados + Error Boundary) | Seção 1 (`src/lib/apiError.ts`, `AppErrorBoundary`, padronização das APIs) |
| US-6 (Code-splitting + Clean Code) | Seção 1 (`React.lazy`, `QueryClient`, `api/_auth.ts`, `nfeApi.ts`, código morto e zero warnings ESLint) |
