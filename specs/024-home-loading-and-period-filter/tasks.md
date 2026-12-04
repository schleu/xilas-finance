# Tarefas 024 — Tela de Início: Skeleton nos Cards e Filtro de Período (Mês Atual, 6 Meses, 1 Ano)

Cada tarefa cabe em um PR pequeno. `[P]` = pode rodar em paralelo. `Dep:` = depende de.
Formato obrigatório: `- [ ] **T-NN Título.** Descrição. *Dep:* T-XX. *Pronto:* critério verificável.`

## Fase 1 — RPCs de período no Supabase e serviços do Dashboard

- [x] **T-01 Criar RPCs `period_summary` e `period_income_summary` e atualizar hooks do Dashboard.** Adicionar migração SQL com `security invoker` + RLS, expor `getPeriodSummary`/`getPeriodIncomeSummary` em `dashboardApi.ts` e suportar intervalo em meses nos hooks de `useDashboard.ts`. *Pronto:* funções SQL válidas, contratos tipados e testes unitários passando.

## Fase 2 — Skeletons nos cards e seletor de período na Home

- [x] **T-02 Aplicar carregamento Skeleton nos cards da Home e integrar filtro de período.** Atualizar `DashboardPage.tsx` e os cards filhos para exibir skeletons durante o carregamento e adicionar o seletor de período (`Mês atual`, `6 meses`, `1 ano` e períodos configurados) atualizando resumo e gráficos. *Dep:* T-01. *Pronto:* critérios de US-1 e US-2 verificados em `DashboardPage.test.tsx` e `npm run check` verde.
