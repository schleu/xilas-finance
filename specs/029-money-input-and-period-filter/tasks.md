# Tarefas 029 — Inputs de Dinheiro com Máscara Automática e Componente Reutilizável de Filtro Período

Cada tarefa cabe em um PR pequeno. `[P]` = pode rodar em paralelo. `Dep:` = depende de.
Formato obrigatório: `- [x] **T-NN Título.** Descrição. *Dep:* T-XX. *Pronto:* critério verificável.`

## Fase 0 — Fundação

- [x] **T-01 Adicionar helpers de máscara centavos→reais em `src/lib/money.ts` e criar `MoneyInput`.** Implementar `parseDigitsToCents`, `formatCentsForInput` e o componente `src/components/ui/money-input.tsx` com `inputMode="numeric"`. *Pronto:* testes unitários de digitação, backspace, colagem e limite máximo passando.

## Fase 1 — Inputs de Dinheiro nos Formulários

- [x] **T-02 Adotar `MoneyInput` nos formulários de Despesas, Rendas e Modelos.** Substituir os inputs manuais de valor em `BillForm.tsx`, `IncomesPage.tsx` e `BillPresetsSection.tsx` por `MoneyInput`. *Dep:* T-01. *Pronto:* critérios da US-1 testados e `npm run check` verde.

## Fase 2 — Componente Reutilizável Filtro Período

- [x] **T-03 Criar componente reutilizável `PeriodFilter` (`mode="default"` e `mode="shortcut"`).** Implementar exibição compacta (quantidade de meses), texto completo quando selecionado, tooltips `(1 mês)`/`(x meses)`, atalhos das configurações e campos Data início/Data fim no modo default. *Pronto:* testes de componente cobrindo ambos os modos, tooltips e validação de datas.
- [x] **T-04 Integrar `PeriodFilter` na Home (`DashboardPage`).** Substituir o seletor atual da Home por `PeriodFilter` em `mode="default"` e garantir suporte a intervalo customizado (Data início e Data fim) em `useDashboard.ts`. *Dep:* T-03. *Pronto:* critérios da US-2 passando e `npm run check` verde.
