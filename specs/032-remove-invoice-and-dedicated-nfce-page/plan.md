# Plano técnico 032 — Remoção do Conceito de Fatura e Página Própria de Cadastro via NFC-e

Deriva de `spec.md` e `specs/constitution.md`.

## 1. Arquitetura e decisões

| Tema | Decisão | Motivo |
|---|---|---|
| Remoção de Fatura | Remover uso de `CardInvoiceEntriesSection.tsx`, lógica de obrigatoriedade de fatura em `BillForm.tsx` / `BillsPage.tsx` e `billSchema.ts`, mantendo dados antigos legíveis no banco | Simplifica o sistema sem migração destrutiva de dados históricos |
| Página própria de NFC-e | Criar rota protegida `/despesas/nfce` em `src/app/App.tsx` apontando para `src/features/bills/components/NfceImportPage.tsx` | Separa o fluxo rico de importação de nota fiscal do modal rápido de despesa |
| Captura QR Code / URL | Usar `useIsMobileDevice()` para destacar o leitor de QR Code (`QrCodeScannerModal`) no celular e input de URL no PC (mantendo URL sempre acessível como fallback) | Fluxo natural em ambos os dispositivos |
| Tabela de itens editável | Componente `NfceItemsTable.tsx` usando `Table` de `src/components/ui/table.tsx` e `MoneyInput` (Spec 029), com ações inline/modal de editar e deletar item | Atende US-3 com precisão em centavos |
| Status Pago + Data da compra | Ao salvar via `NfceImportPage`, enviar `status: "paid"`, `paid_at: purchaseDate`, `due_date: purchaseDate` e gravar itens via `billItemsApi.ts` | Atende US-2 reutilizando APIs já protegidas por RLS |

## 2. Modelo de dados

- Reutiliza integralmente `public.bills` e `public.bill_items` (sem novas tabelas).
- Nenhuma tabela ou coluna existente é dropada, garantindo preservação de histórico.

## 3. Segurança (RLS)

- `bills` e `bill_items` já possuem RLS ativa por `user_id = (select auth.uid())`.
- `api/nfe/parse.ts` mantém validação JWT + allowlist estrita de domínios SEFAZ.

## 4. Contratos (API, funções, ferramentas)

- Rota nova: `/despesas/nfce` (protegida por `ProtectedRoute`).
- `api/nfe/parse.ts`: retorna `{ storeName, purchaseDate, totalCents, items[] }`.
- `src/features/bills/api/billsApi.ts` + `billItemsApi.ts`: cria despesa paga na data da compra e persiste os itens revisados.

## 5. Riscos e mitigações

- **Testes antigos da Spec 019:** atualizar testes em `BillForm.test.tsx`, `BillsPage.test.tsx` e `e2eFlows.test.tsx` que validavam a obrigatoriedade de fatura para refletir a nova spec (registrando no Histórico).

## 6. Mapeamento spec → plano

| Spec | Onde é atendida |
|---|---|
| US-1 | `src/features/bills/components/BillForm.tsx`, `src/features/bills/components/BillsPage.tsx`, remoção de `CardInvoiceEntriesSection.tsx` |
| US-2 | `src/app/App.tsx`, `src/features/bills/components/NfceImportPage.tsx`, `src/features/bills/components/QrCodeScannerModal.tsx` |
| US-3 | `src/features/bills/components/NfceItemsTable.tsx`, `src/features/bills/api/billItemsApi.ts` |
