# Tarefas 018 — Modelos Pré-definidos de Despesas (Ícones com Tooltip, Reset e Gestão em Configurações)

Cada tarefa cabe em um PR pequeno. `[P]` = pode rodar em paralelo. `Dep:` = depende de.
Formato obrigatório: `- [ ] **T-NN Título.** Descrição. *Dep:* T-XX. *Pronto:* critério verificável.`

## Fase 0 — Fundação (Schema, Migration e API)

- [x] **T-01 Criar migration `bill_presets` com RLS e seed dos 4 modelos padrão.** Criar tabela `public.bill_presets`, políticas RLS por `user_id`, atualização de `handle_new_user()` e backfill com Água/Cagece (Fixa, Pix), Luz/Enel (Fixa, Pix), Gás/Ultragaz (Fixa, Pix) e Fatura Cartão de Crédito/Nubank (Cartão de Crédito, Crédito). *Pronto:* migration válida com RLS habilitada e isolamento verificado.
- [x] **T-02 Criar schema Zod, API e hooks de `bill_presets`.** `[P]` Criar `billPresetSchema.ts` (com catálogo de ícones), `billPresetsApi.ts`, `useBillPresets.ts` e testes unitários de schema. *Pronto:* testes em `billPresetSchema.test.ts` verdes.

## Fase 1 — Ícones com Tooltip no Formulário e Gestão em Configurações (US-1 e US-2)

- [x] **T-03 Atualizar `BillForm` com ícones com tooltip, reset completo ao trocar modelo e vínculo de categoria/pagamento.** Substituir botões de texto por `IconTooltipButton`, limpar todos os campos anteriores ao trocar de modelo e aplicar categoria Fixa + pagamento Pix/Débito para Água, Luz e Gás. *Dep:* T-02. *Pronto:* critérios da US-1 verificados em `BillForm.test.tsx`.
- [x] **T-04 Criar aba "Modelos pré-definidos" em Configurações.** Criar `BillPresetsSection.tsx` (tabela + modal criar/editar + confirmação excluir) e integrar em `SettingsPage.tsx` e `BillsPage.tsx`. *Dep:* T-01, T-02, T-03. *Pronto:* critérios da US-2 verificados em `SettingsPage.test.tsx` e `npm run check` verde.
