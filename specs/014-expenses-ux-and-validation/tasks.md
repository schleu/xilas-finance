# Tarefas 014 — Despesas: Filtro de Mês Rápido, QR Code, Pré-definidos e Validação de Duplicidade

Cada tarefa cabe em um PR pequeno. `[P]` = pode rodar em paralelo. `Dep:` = depende de.
Formato obrigatório: `- [ ] **T-NN Título.** Descrição. *Dep:* T-XX. *Pronto:* critério verificável.`

## Fase 0 — Fundação (Utilitários e Componente de Mês)

- [x] **T-01 Criar utilitário de detecção de despesa duplicada.** Criar `src/features/bills/lib/duplicateBill.ts` com normalização de descrição e geração de chave de duplicidade, mais testes unitários cobrindo acentos, caixa, espaços, edição do mesmo ID e datas/valores diferentes. *Pronto:* testes unitários verdes em `duplicateBill.test.ts`.
- [x] **T-02 Criar componente reutilizável `MonthNavigator` com selecionador clicável.** `[P]` Criar `src/components/ui/month-navigator.tsx` com setas anterior/próximo, atalho "Mês atual" e clique no texto do mês abrindo seletor de mês/ano acessível por teclado. *Pronto:* testes de componente verificando clique no texto, seleção de mês/ano e navegação por setas.

## Fase 1 — Despesas: Filtro Rápido e QR Code (US-1 e US-2)

- [x] **T-03 Integrar `MonthNavigator` em Despesas e na Home.** Substituir a navegação de mês da `DashboardPage` pelo `MonthNavigator` e adicioná-lo fora do modal de Filtros na `BillsPage`, sincronizado com o filtro interno e "Limpar filtros". *Dep:* T-02. *Pronto:* critérios da US-1 verificados em `BillsPage.test.tsx` e `DashboardPage.test.tsx`.
- [x] **T-04 Adicionar botão Ler QR Code na barra de ações de Despesas.** Incluir o botão entre **Importar** e **Nova despesa** em `BillsPage`, integrando `QrCodeScannerModal` + `/api/nfe/parse` para abrir o modal de criação pré-preenchido (`initialDraft` em `BillForm`). *Dep:* T-03. *Pronto:* critérios da US-2 verificados em `BillsPage.test.tsx`.

## Fase 2 — Formulário e Importação (US-3 e US-4)

- [x] **T-05 Atualizar `BillForm` com mês de referência padrão, pré-definidos e validação de duplicidade.** Definir `currentMonthFortaleza()` como default de `referenceMonth` em novas despesas, adicionar chips pré-definidos (Água/Cagece, Luz/Enel, Gás/Ultragaz, Fatura Cartão de Crédito/Nubank) e validar duplicidade antes de salvar (ignorando o próprio ID em edição). *Dep:* T-01. *Pronto:* critérios da US-3 verificados em `BillForm.test.tsx` e `BillsPage.test.tsx`.
- [x] **T-06 Aprimorar importação de despesas com débito em conta automático e validação de duplicidade.** Normalizar o match de bancos com `has_debit_account` em `csvParser.ts` (preenchendo agência/conta automaticamente) e validar duplicidades contra despesas existentes e intra-arquivo em `CsvImportDialog.tsx`. *Dep:* T-01. *Pronto:* critérios da US-4 verificados em `csvParser.test.ts` e `CsvImportDialog.test.tsx`, com `npm run check` verde.
