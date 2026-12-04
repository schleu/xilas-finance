# Plano técnico 025 — Configurações: Menu Agrupado (Sistema, Home, Despesas, Renda, Chat), Filtros de Tempo e Perguntas Rápidas

Deriva de `spec.md` e `specs/constitution.md`.

## 1. Arquitetura e decisões

| Tema | Decisão | Motivo |
|---|---|---|
| Menu agrupado em `SettingsPage.tsx` | Estruturar `SETTINGS_GROUPS` (`sistema`, `home`, `despesas`, `renda`, `chat`) com seus itens; alterar fallback de `parseTab()` de `"categorias"` para `"aparencia"` (primeira opção de Sistema). | Organização clara por área do app, preservando todas as URLs `?aba=...` existentes. |
| Filtros de tempo da Home | Criar tabela `public.home_period_filters`, schema Zod `homePeriodFilterSchema.ts`, API/hooks em `src/features/settings/` (ou `src/features/dashboard/`) e componente `HomePeriodFiltersSection.tsx`. | Persistência por usuário com RLS, reutilizada tanto em Configurações → Home quanto no seletor de período de `DashboardPage.tsx`. |
| Perguntas rápidas do Chat | Criar tabela `public.chat_quick_prompts` com `sort_order`, schema Zod `chatQuickPromptSchema.ts`, API/hooks `useChatQuickPrompts` e componente `ChatQuickPromptsSection.tsx` integrado a `ChatPage.tsx`. | Substitui a constante fixa `QUICK_PROMPTS` por dados gerenciáveis e ordenáveis pelo usuário. |
| Tipos de renda em Configurações → Renda | Extrair/reutilizar `IncomeTypesSection.tsx` (usando `useIncomeTypes`, `useCreateIncomeType`, `useDeleteIncomeType`, `useReorderIncomeTypes` da Spec 021) tanto em Configurações → Renda quanto no modal de Tipos de renda em `/rendas`. | Evita duplicação de lógica e mantém sincronização automática via TanStack Query. |

## 2. Modelo de dados

Nova migração em `supabase/migrations/`:

1. `public.home_period_filters`:
   - `id uuid primary key default gen_random_uuid()`
   - `user_id uuid not null references auth.users (id) on delete cascade default auth.uid()`
   - `label text not null check (char_length(btrim(label)) between 1 and 40)`
   - `months_count integer not null check (months_count between 1 and 120)`
   - `is_default boolean not null default false`
   - `sort_order integer not null default 0`
   - `created_at timestamptz not null default now()`
   - Índice único `(user_id, months_count)`
   - Seed em `handle_new_user()` + backfill para usuários existentes: `(1, 'Mês atual', true, 0)`, `(6, '6 meses', false, 1)`, `(12, '1 ano', false, 2)`.

2. `public.chat_quick_prompts`:
   - `id uuid primary key default gen_random_uuid()`
   - `user_id uuid not null references auth.users (id) on delete cascade default auth.uid()`
   - `prompt text not null check (char_length(btrim(prompt)) between 1 and 200)`
   - `sort_order integer not null default 0`
   - `created_at timestamptz not null default now()`
   - Índice `(user_id, sort_order asc, created_at asc)`
   - Seed em `handle_new_user()` + backfill com as 3 perguntas rápidas padrão existentes em `ChatPage.tsx`.

## 3. Segurança (RLS)

- `alter table public.home_period_filters enable row level security;` com políticas `select/insert/update/delete` usando `user_id = (select auth.uid())` (e bloqueio de delete quando `is_default = true` / `months_count = 1`).
- `alter table public.chat_quick_prompts enable row level security;` com políticas `select/insert/update/delete` usando `user_id = (select auth.uid())`.

## 4. Contratos (API, funções, ferramentas)

- `src/features/settings/schemas/homePeriodFilterSchema.ts` & `src/features/settings/api/homePeriodFiltersApi.ts` & `src/features/settings/hooks/useHomePeriodFilters.ts`.
- `src/features/chat/schemas/chatQuickPromptSchema.ts` & `src/features/chat/api/chatQuickPromptsApi.ts` & `src/features/chat/hooks/useChatQuickPrompts.ts`.
- `ChatPage.tsx` lê `useChatQuickPrompts()` (com fallback seguro caso vazio/carregando).

## 5. Riscos e mitigações

- **Risco:** `handle_new_user()` ser sobrescrito sem incluir seeds anteriores (`categories`, `stores`, `income_types`, `bill_presets`).
  - **Mitigação:** Manter integralmente todos os inserts já existentes em `handle_new_user()` ao adicionar os novos seeds de `home_period_filters` e `chat_quick_prompts`.
- **Risco:** Testes existentes de `SettingsPage.test.tsx` esperarem `"categorias"` como aba padrão ao abrir `/configuracoes`.
  - **Mitigação:** Atualizar `SettingsPage.test.tsx` para validar os 5 grupos e `"aparencia"` (primeira opção de Sistema) como aba padrão.

## 6. Mapeamento spec → plano

| Spec | Onde é atendida |
|---|---|
| US-1 | `src/features/settings/components/SettingsPage.tsx` e `SettingsPage.test.tsx` |
| US-2 | Migração `home_period_filters`, `homePeriodFilterSchema.ts`, `homePeriodFiltersApi.ts`, `useHomePeriodFilters.ts`, `HomePeriodFiltersSection.tsx` |
| US-3 | Migração `chat_quick_prompts`, `chatQuickPromptSchema.ts`, `chatQuickPromptsApi.ts`, `useChatQuickPrompts.ts`, `ChatQuickPromptsSection.tsx` e `ChatPage.tsx` |
| US-4 | `src/features/incomes/components/IncomeTypesSection.tsx` integrado a `SettingsPage.tsx` (grupo Renda) |
