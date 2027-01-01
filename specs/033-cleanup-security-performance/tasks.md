# Tarefas — Spec 033 (Limpeza, Segurança, Code-Splitting e Erros)

**Spec:** `specs/033-cleanup-security-performance/spec.md` · **Plano:** `specs/033-cleanup-security-performance/plan.md`

## Fase 0 — Fundação

- [x] **T-01 Atualizar specs, documentação e dependências.** Remover specs antigas de chat/convites, atualizar `constitution.md`, `AGENTS.md`, `.env.example` e `README.md`, remover `xlsx` e `cn` e instalar `@upstash/ratelimit` e `@upstash/redis`. *Dep:* nenhuma. *Pronto:* `package.json` sem `xlsx`/`cn`, com `@upstash/ratelimit` e `@upstash/redis`, e `check:specs` verde.
- [x] **T-02 Criar migração SQL removendo chat e convites.** Remover `supabase/functions/chat/` e `06_chat_history_rls.sql`, criar `20261207100000_drop_chat_and_invites.sql` dropando tabelas/função obsoletas e recriando `handle_new_user()` sem `chat_quick_prompts`. *Dep:* T-01. *Pronto:* migração válida e sem referências a tabelas dropadas.

## Fase 1 — Remoções e Limpeza

- [x] **T-03 Remover módulos de Chat, Convites e código morto.** Deletar `src/features/chat`, `src/features/invites`, `api/chat*`, `api/_llm`, `api/invites*`, `scripts/seed-demo-user.mjs`, `SetPasswordPage.tsx`, `PlaceholderPage.tsx`, `CardInvoiceEntriesSection.tsx` e helpers legados de fatura em `billItemsApi.ts` / `billItemSchema.ts`. *Dep:* T-01. *Pronto:* nenhuma referência restante no projeto.
- [x] **T-04 Atualizar Auth, Layout e Configurações.** Remover `/definir-senha`, fluxo de convites, `/chat` e abas correspondentes em `LoginPage`, `AuthProvider`, `ProtectedRoute`, `AppLayout`, `SettingsPage` e respectivos testes. *Dep:* T-03. *Pronto:* testes de Auth, AppLayout e SettingsPage verdes.
- [x] **T-05 Remover suporte a XLS/XLSX no importador.** Atualizar `csvParser.ts`, `CsvImportDialog.tsx` e `csvParser.test.ts` para aceitar apenas CSV. *Dep:* T-01. *Pronto:* importador aceita somente `.csv` e `npm audit --omit=dev` retorna 0 vulnerabilidades.

## Fase 2 — Segurança e Backend

- [x] **T-06 Implementar Upstash Redis e refatorar `api/`.** Criar `api/_auth.ts` e `api/_rateLimit.ts`, integrar em `api/nfe/parse.ts` (com `429`, `504` e body JSON string) e atualizar `api/securityAudit.test.ts` e `api/nfe/parse.test.ts`. *Dep:* T-01, T-03. *Pronto:* testes de rate limit, parse NF-e e auditoria RLS verdes.

## Fase 3 — Erros, Code-Splitting e Clean Code

- [x] **T-07 Unificar tratamento de erros e Error Boundary.** Criar `src/lib/apiError.ts`, `src/features/bills/api/nfeApi.ts` e `src/components/ui/error-boundary.tsx`; padronizar todas as APIs de `src/features/*/api/*.ts` e remover duplicações de fetch NF-e/formatação de centavos. *Dep:* T-04, T-05. *Pronto:* nenhuma API repassa `error.message` cru do Postgres e testes unitários passam.
- [x] **T-08 Aplicar code-splitting, tuning e eliminar warnings de lint.** Converter rotas para `React.lazy` + `Suspense`, ajustar `QueryClient`, extrair exports não-componente (`buttonVariants`, `formatMonthsTooltip`, `DraftSubItem`/`draftSubItemsToInputs`), atualizar `e2eFlows.test.tsx` e `vite.config.ts`. *Dep:* T-04, T-06, T-07. *Pronto:* `npm run check` (0 erros, 0 warnings), `npm run build` com múltiplos chunks e `npm audit --omit=dev` com 0 vulnerabilidades.
- [x] **T-09 Substituir Upstash Redis por rate limit atômico no Supabase Postgres.** Remover `@upstash/ratelimit` e `@upstash/redis`, criar migração `20261207110000_api_rate_limits.sql` e teste pgTAP `10_api_rate_limits_rls.sql`, refatorar `api/_rateLimit.ts` para `createPostgresRateLimiter`, integrar em `api/nfe/parse.ts` e atualizar docs/spec. *Dep:* T-06. *Pronto:* sem dependências `@upstash/*`, testes verdes e RLS/pgTAP documentados.
