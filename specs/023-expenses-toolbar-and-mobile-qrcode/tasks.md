# Tarefas 023 — Despesas: Botões em Ícones, QR Code Mobile (Supermercado), Filtro Condicional e Ordenação Inicial

Cada tarefa cabe em um PR pequeno. `[P]` = pode rodar em paralelo. `Dep:` = depende de.
Formato obrigatório: `- [ ] **T-NN Título.** Descrição. *Dep:* T-XX. *Pronto:* critério verificável.`

## Fase 1 — Filtro condicional, ordenação inicial e barra de ícones em Despesas

- [x] **T-01 Aplicar filtro de mês condicional, ordenação inicial por data e botões ícone+tooltip em Despesas.** Atualizar `src/features/bills/components/BillsPage.tsx` para iniciar sem filtro de mês (exibindo `MonthNavigator` somente quando aplicado), ordenar inicialmente por `due_date` descendente e converter **Importar** e **Nova despesa** em `IconTooltipButton`. *Pronto:* critérios de US-1 e US-2 verificados em `BillsPage.test.tsx`.

## Fase 2 — QR Code restrito ao celular para Supermercado

- [x] **T-02 Restringir Ler QR Code a dispositivos móveis e reforçar fluxo de Supermercado.** Criar `src/lib/useIsMobileDevice.ts`, exibir o `IconTooltipButton` de **Ler QR Code (Supermercado)** apenas em celular e atualizar texto/título do `QrCodeScannerModal` reforçando lançamento de supermercado. *Dep:* T-01. *Pronto:* critérios de US-3 verificados para desktop e mobile em `BillsPage.test.tsx` e `npm run check` verde.
