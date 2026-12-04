# Plano técnico 019 — Fatura de Cartão com Subitens Aninhados, Regra de Supermercado e Cadastro Simplificado

Deriva de `spec.md` e `specs/constitution.md`. *(Rascunho inicial — será refinado após fechamento das perguntas em aberto da spec.)*

## 1. Arquitetura e decisões

| Tema | Decisão | Motivo |
|---|---|---|
| Subitens em 2 níveis | Evoluir `bill_items` adicionando `parent_item_id uuid references public.bill_items(id) on delete cascade` e `item_type text` (`supermarket`, `store`, `other`) + `purchase_date date` + `nfe_url text`, OU criar tabela dedicada `bill_entries` (nível 1) + `bill_items` (nível 2). Decisão final depende da aprovação da spec. | Mantém integridade referencial em cascata com RLS por `user_id` e compatibilidade com itens já existentes da Spec 007. |
| Cartão Alimentação (Alelo) | Adicionar suporte ao tipo de pagamento/cartão `food_voucher` (Alimentação/Alelo) em `payment_type` / `banks` conforme definição na discussão. | Permite faturas mensais de Alimentação (Alelo) com o mesmo poder de detalhamento de Cartão de Crédito. |
| Formulário simplificado | Reduzir campos visíveis no primeiro olhar (Descrição, Valor, Vencimento, Categoria/Modelo) e agrupar campos secundários ou direcionar por tipo de despesa. | Reduz carga cognitiva no cadastro diário. |

## 2. Modelo de dados

A definir definitivamente após resposta das perguntas em aberto da `spec.md` (dinheiro sempre em centavos inteiros).

## 3. Segurança (RLS)

Toda nova tabela ou coluna de subitens terá RLS habilitada exigindo `user_id = (select auth.uid())` e verificação de posse da `bill_id` pai.

## 4. Contratos (API, funções, ferramentas)

- Schemas Zod compartilhados para subitens de nível 1 e nível 2.
- API CRUD em `src/features/bills/api/billItemsApi.ts`.

## 5. Riscos e mitigações

| Risco | Mitigação |
|---|---|
| Complexidade excessiva no modal de edição de fatura com muitos subitens | Exibir subitens em painel expansível/acordeão (um nível por vez) com soma automática em tempo real. |
| Migração de despesas de supermercado já existentes | Manter leitura retrocompatível de despesas antigas e aplicar a regra de vínculo à fatura em novos cadastros/edições. |

## 6. Mapeamento spec → plano

| Spec | Onde é atendida |
|---|---|
| US-1 | Migration de subitens aninhados, `billItemsApi.ts`, componente de subitens de fatura |
| US-2 | Validação de supermercado em `billSchema.ts`, `BillForm.tsx` e fluxo de QR Code em `BillsPage.tsx` |
| US-3 | Novo layout simplificado de `BillForm.tsx` |
