# Plano técnico 024 — Tela de Início: Skeleton nos Cards e Filtro de Período (Mês Atual, 6 Meses, 1 Ano)

Deriva de `spec.md` e `specs/constitution.md`.

## 1. Arquitetura e decisões

| Tema | Decisão | Motivo |
|---|---|---|
| Skeletons na Home | Reutilizar `CardSkeleton` e `Skeleton` (`src/components/ui/skeleton.tsx`, Spec 022) nos cards de resumo, `SpendingByCategoryChart`, `MonthlyEvolutionChart` e `UpcomingBillsCard`. | Consistência visual com todo o app e prevenção de layout shift. |
| Agregação multi-mês no Postgres | Criar RPCs `public.period_summary(p_from date, p_to date)` e `public.period_income_summary(p_from date, p_to date)` (`security invoker`, `set search_path = ''`) via migração SQL. | Evita trazer todas as linhas de 12 meses para o navegador; mantém cálculo exato em centavos inteiros no banco sob RLS. |
| Gráfico de categorias e evolução | Reaproveitar `spending_by_category(p_from, p_to)` (que já aceita intervalo livre!) e `monthly_evolution(p_months, p_end_month)` passando `periodMonths` (ex.: `6` para Mês atual/6 meses, `12` para 1 ano ou `N` meses). | Máximo reaproveitamento das funções SQL já testadas e validadas. |
| Seletor de período | Adicionar grupo de botões/seletor de período no topo da `DashboardPage` consumindo `useHomePeriodFilters()` (Spec 025) com fallback padrão `[Mês atual (1), 6 meses (6), 1 ano (12)]`. | Integração natural entre Home e Configurações → Home. |

## 2. Modelo de dados

Nova migração em `supabase/migrations/`:
- `public.period_summary(p_from date, p_to date)` retornando `(paid_total_cents bigint, pending_total_cents bigint, overdue_count bigint)` filtrando `bills.reference_month` entre `p_from` e `p_to` (ou `due_date` coerente com `monthly_summary`).
- `public.period_income_summary(p_from date, p_to date)` retornando `(total_income_cents bigint)` somando `incomes.amount_cents` com `received_date between p_from and p_to`.

## 3. Segurança (RLS)

Ambas as RPCs usam `security invoker`, `set search_path = ''`, filtro explícito `user_id = (select auth.uid())` e `grant execute ... to authenticated`.

## 4. Contratos (API, funções, ferramentas)

- `src/features/dashboard/api/dashboardApi.ts`: adicionar `getPeriodSummary(from: string, to: string)` e `getPeriodIncomeSummary(from: string, to: string)`.
- `src/features/dashboard/hooks/useDashboard.ts`: atualizar hooks (`useDashboardSummary(month, periodMonths)`, `useSpendingByCategory(month, periodMonths)`, `useMonthlyEvolution(month, evolutionMonths)`) para aceitar período em meses.

## 5. Riscos e mitigações

- **Risco:** Divergência entre `monthly_summary` (mês único) e `period_summary` (intervalo).
  - **Mitigação:** Manter exatamente a mesma regra de `reference_month` e `status` usada em `monthly_summary` e cobrir com testes de cálculo/UI.

## 6. Mapeamento spec → plano

| Spec | Onde é atendida |
|---|---|
| US-1 | `src/features/dashboard/components/DashboardPage.tsx`, `SpendingByCategoryChart.tsx`, `MonthlyEvolutionChart.tsx`, `UpcomingBillsCard.tsx` |
| US-2 | Migração SQL `period_summary` / `period_income_summary`, `dashboardApi.ts`, `useDashboard.ts`, `DashboardPage.tsx` e `DashboardPage.test.tsx` |
