# Plano técnico 030 — Alertas de Vencimento/Débito, Home Modular e Tipo de Pagamento nos Próximos Vencimentos

Deriva de `spec.md` e `specs/constitution.md`.

## 1. Arquitetura e decisões

| Tema | Decisão | Motivo |
|---|---|---|
| Modal global de alertas | Criar feature/componentes em `src/features/bills/components/DueAlertsModal.tsx` + hook `useDueAlerts.ts`, montado em `AppLayout.tsx` | Garante abertura automática 1x por sessão em qualquer rota autenticada + botão no cabeçalho |
| Persistência de cards da Home | Criar tabela `public.user_home_card_preferences` (ou `hidden_cards text[]` por `user_id` PK) com RLS | Sincroniza preferência entre celular e PC com isolamento por usuário |
| Controle duplo (Home + Configurações) | Criar componente compartilhado `HomeCardsVisibilityControl.tsx` usado no popover/dialog **"Personalizar"** da Home e em `SettingsPage.tsx` (aba Home) | Fonte única de verdade e UX consistente |
| Tipo de pagamento em Próximos vencimentos | Incluir `payment_method` na consulta de `UpcomingBillsCard.tsx` e exibir badge/texto formatado | Reutiliza mapa de rótulos de pagamento já existente |

## 2. Modelo de dados

- Nova tabela `public.user_home_preferences`:
  - `user_id uuid primary key references auth.users(id) on delete cascade`
  - `hidden_cards text[] not null default '{}'`
  - `updated_at timestamptz not null default now()`

## 3. Segurança (RLS)

- `ALTER TABLE public.user_home_preferences ENABLE ROW LEVEL SECURITY;`
- Políticas `SELECT`, `INSERT`, `UPDATE`, `DELETE` restritas a `user_id = (select auth.uid())`.
- Alertas consultam `public.bills` via cliente autenticado (já protegido por RLS).

## 4. Contratos (API, funções, ferramentas)

- `src/features/dashboard/schemas/homeCardsSchema.ts`:
  - Enum Zod `HOME_CARD_IDS` com todas as chaves válidas dos cards da Home.
- `src/features/dashboard/api/homePreferencesApi.ts` + `useHomeCardPreferences.ts`:
  - `getHiddenCards()`, `setHiddenCards(hiddenCards: HomeCardId[])` (upsert por `user_id`).
- `src/features/bills/hooks/useDueAlerts.ts`:
  - Consulta contas com `status != 'paid'` e `due_date <= todayFortaleza()`, classifica em `debit_today` | `due_today` | `overdue`, expõe `markAsPaid(id)`.

## 5. Riscos e mitigações

- **Fuso horário na virada do dia:** calcular `today` sempre usando helper de `src/lib/dates.ts` em `America/Fortaleza`.
- **Invalidação de cache ao clicar em "Pago" no modal:** disparar evento/callback ou recarregar dados da Home/Despesas ao marcar como pago.

## 6. Mapeamento spec → plano

| Spec | Onde é atendida |
|---|---|
| US-1 | `src/features/bills/hooks/useDueAlerts.ts`, `src/features/bills/components/DueAlertsModal.tsx`, `src/app/AppLayout.tsx` |
| US-2 | `supabase/migrations/*_user_home_preferences.sql`, `src/features/dashboard/api/homePreferencesApi.ts`, `HomeCardsVisibilityControl.tsx`, `DashboardPage.tsx`, `SettingsPage.tsx` |
| US-3 | `src/features/dashboard/components/UpcomingBillsCard.tsx`, `src/features/dashboard/hooks/useDashboard.ts` |
