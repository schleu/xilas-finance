# Tarefas 031 — Agrupamento Mensal em Tabelas (Rendas e Despesas) e Melhorias de UX em Despesas

Cada tarefa cabe em um PR pequeno. `[P]` = pode rodar em paralelo. `Dep:` = depende de.
Formato obrigatório: `- [x] **T-NN Título.** Descrição. *Dep:* T-XX. *Pronto:* critério verificável.`

## Fase 0 — Fundação

- [x] **T-01 Criar helper de agrupamento mensal e componente separador `-- Mês Ano --`.** Adicionar `formatMonthDividerLabel` em `src/lib/dates.ts` e componente reutilizável de cabeçalho mensal. *Pronto:* testes unitários cobrindo formatação pt-BR (ex.: `-- Fevereiro 2026 --`) e agrupamento por mês.

## Fase 1 — Rendas e Nova Despesa

- [x] **T-02 Agrupar tabela de Rendas em tabelas distintas por mês com separador visual.** Atualizar `IncomesPage.tsx` para renderizar separador mensal destacado e tabela distinta por mês. *Dep:* T-01. *Pronto:* critérios da US-1 testados em `IncomesPage.test.tsx`.
- [x] **T-03 Renomear "Modelos pré-definidos" para "Modelos" e adicionar botão "Limpar formulário" em `BillForm.tsx`.** Atualizar título da seção e implementar reset completo do formulário. *Pronto:* critérios da US-2 testados em `BillForm.test.tsx`.

## Fase 2 — Despesas: Filtro Período, Empresa, Zebra e Tabelas por Mês

- [x] **T-04 Integrar `PeriodFilter` (modo atalho), filtro por empresa, linhas zebradas e tabelas distintas por mês em `BillsPage.tsx`.** Estender `billsApi.ts`/`useBills.ts` para buscar múltiplos meses, adicionar `PeriodFilter` (`mode="shortcut"`), filtro por empresa, alternância de cor nas linhas pares/ímpares e renderização de tabelas distintas com separador mensal. *Dep:* T-01 (e `PeriodFilter` da Spec 029). *Pronto:* critérios da US-3 testados em `BillsPage.test.tsx` e `npm run check` verde.
- [x] **T-05 Corrigir agrupamento mensal único e ordem cronológica em Despesas e Rendas.** Atualizar `groupItemsByMonth` em `src/lib/dates.ts` para consolidar todos os itens de um mesmo mês `"YYYY-MM"` em um único grupo ordenado cronologicamente (`asc`/`desc`), preservando a ordenação interna de cada tabela, e aplicar `monthOrder` em `BillsPage.tsx` e `IncomesPage.tsx`. *Dep:* T-01, T-02, T-04. *Pronto:* testes em `dates.test.ts`, `BillsPage.test.tsx` e `IncomesPage.test.tsx` cobrindo vencimentos intercalados entre meses e ordenação por colunas + `npm run check:specs` verde.
