# Tarefas 032 — Remoção do Conceito de Fatura e Página Própria de Cadastro via NFC-e

Cada tarefa cabe em um PR pequeno. `[P]` = pode rodar em paralelo. `Dep:` = depende de.
Formato obrigatório: `- [x] **T-NN Título.** Descrição. *Dep:* T-XX. *Pronto:* critério verificável.`

## Fase 0 — Fundação

- [x] **T-01 Registrar rota `/despesas/nfce` e estrutura base da página `NfceImportPage.tsx`.** Adicionar rota protegida em `App.tsx` e link/botão de acesso a partir da tela de Despesas. *Pronto:* navegação funcional e `npm run check` verde.

## Fase 1 — Remoção do Conceito de Fatura

- [x] **T-02 Remover conceito de Fatura de Cartão da UI, validações e componentes.** Remover obrigatoriedade de fatura para supermercado, remover `CardInvoiceEntriesSection` e fluxos exclusivos de fatura em `BillForm.tsx`, `BillsPage.tsx` e schemas, preservando despesas antigas no banco. *Pronto:* critérios da US-1 cobertos por testes e `npm run check` verde.

## Fase 2 — Página Própria de NFC-e e Tabela de Itens

- [x] **T-03 Implementar captura por QR Code (celular) e URL (PC) com status Pago e data da compra em `NfceImportPage.tsx`.** Integrar `QrCodeScannerModal`, formulário de URL, chamada a `api/nfe/parse.ts` e pré-preenchimento com `status = paid` e `data da compra`. *Dep:* T-01. *Pronto:* critérios da US-2 cobertos por testes.
- [x] **T-04 Implementar tabela de itens da NFC-e (`NfceItemsTable.tsx`) com editar item e deletar item.** Listar itens importados em tabela, permitir edição (descrição, categoria, quantidade, unidade, valores em centavos) e exclusão de item, recalculando o total e salvando em `bills` + `bill_items`. *Dep:* T-03. *Pronto:* critérios da US-3 cobertos por testes e `npm run check` verde.
