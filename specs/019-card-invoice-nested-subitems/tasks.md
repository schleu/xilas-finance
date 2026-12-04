# Tarefas 019 — Fatura de Cartão com Subitens Aninhados, Regra de Supermercado e Cadastro Simplificado

Cada tarefa cabe em um PR pequeno. `[P]` = pode rodar em paralelo. `Dep:` = depende de.
Formato obrigatório: `- [ ] **T-NN Título.** Descrição. *Dep:* T-XX. *Pronto:* critério verificável.`

## Fase 0 — Fundação (Modelo de Dados e Schemas)

- [x] **T-01 Criar migration para subitens em 2 níveis e suporte a fatura Alimentação (Alelo).** Atualizar schema do banco com suporte a subitens aninhados (compra → produtos) e RLS validada entre usuários. *Pronto:* migration aplicada e políticas RLS testadas.
- [x] **T-02 Criar schemas Zod e API de subitens aninhados.** `[P]` Atualizar `billItemSchema.ts` e `billItemsApi.ts` para validar e persistir subitens de nível 1 (tipo `*supermercado`, loja, etc.) e nível 2 (produtos com qtd, unidade, valor unitário e total em centavos). *Pronto:* testes unitários de schema e API verdes.

## Fase 1 — Fatura de Cartão, Supermercado e Cadastro Simplificado (US-1, US-2 e US-3)

- [x] **T-03 Implementar UI de subitens aninhados na Fatura de Cartão.** Permitir adicionar compras tipadas (`*supermercado`, `Amazon`, etc.) e detalhar produtos dentro de cada compra, com soma automática e leitura de QR Code nos subitens `*supermercado`. *Dep:* T-01, T-02. *Pronto:* critérios da US-1 verificados em testes de componente.
- [x] **T-04 Aplicar regra de `*supermercado` vinculado a fatura (Alimentação Alelo ou Crédito).** Garantir vínculo obrigatório a uma fatura de cartão ao cadastrar compras de supermercado/mercado/padaria (incluindo via botão Ler QR Code). *Dep:* T-03. *Pronto:* critérios da US-2 verificados em testes.
- [x] **T-05 Simplificar o fluxo de "Adicionar despesa".** Refatorar `BillForm.tsx` conforme abordagem acordada com o usuário na discussão da spec. *Dep:* T-03, T-04. *Pronto:* critérios da US-3 verificados e `npm run check` verde.
