# Tarefas 021 — Rendas: Filtro de Mês, Ordenação Inicial, Ações em Ícones, Ordem de Tipos e Modal Ágil

Cada tarefa cabe em um PR pequeno. `[P]` = pode rodar em paralelo. `Dep:` = depende de.
Formato obrigatório: `- [ ] **T-NN Título.** Descrição. *Dep:* T-XX. *Pronto:* critério verificável.`

## Fase 1 — MonthNavigator com tooltips e filtro condicional em Rendas

- [x] **T-01 Adicionar tooltips com nome do mês nos botões laterais do MonthNavigator.** Atualizar `src/components/ui/month-navigator.tsx` para exibir tooltip com o mês anterior e próximo mês nos botões `<` e `>` e cobrir em `src/components/ui/month-navigator.test.tsx`. *Pronto:* tooltips exibem o mês correto no hover/foco e testes passam.
- [x] **T-02 Integrar filtro de mês condicional, ordenação inicial por data e botões ícone+tooltip em Rendas.** Atualizar `src/features/incomes/components/IncomesPage.tsx` para iniciar sem filtro de mês (exibindo `MonthNavigator` apenas quando o filtro de mês for aplicado), ordenar inicialmente por `received_date` descendente e converter os botões **Importar** e **Nova renda** em `IconTooltipButton`. *Dep:* T-01. *Pronto:* critérios de US-1 e US-2 verificados em `IncomesPage.test.tsx`.

## Fase 2 — Ordenação de tipos de renda e modal ágil

- [x] **T-03 Adicionar `sort_order` em `income_types` e reordenação na UI.** Criar migração SQL adicionando `sort_order` em `public.income_types` com backfill, atualizar `incomesApi.ts`/`useIncomes.ts` com `reorderIncomeTypes` e adicionar controles de ordenação na lista de Tipos de renda refletindo no `<select>`. *Pronto:* critérios de US-3 verificados com testes e RLS intacta.
- [x] **T-04 Ajustar rodapé e opção de reabrir modal em Nova renda.** Posicionar **Cancelar** à esquerda no modal de renda e adicionar checkbox para reabrir/manter o modal aberto após cadastrar nova renda. *Dep:* T-02. *Pronto:* critérios de US-4 verificados em `IncomesPage.test.tsx` e `npm run check` verde.
