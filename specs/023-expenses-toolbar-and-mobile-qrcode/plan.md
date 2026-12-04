# Plano técnico 023 — Despesas: Botões em Ícones, QR Code Mobile (Supermercado), Filtro Condicional e Ordenação Inicial

Deriva de `spec.md` e `specs/constitution.md`.

## 1. Arquitetura e decisões

| Tema | Decisão | Motivo |
|---|---|---|
| Detecção de celular | Criar hook `useIsMobileDevice()` em `src/lib/useIsMobileDevice.ts` avaliando `navigator.userAgent` (Android/iPhone/Mobile) e `window.matchMedia("(max-width: 767px)")` com listener reativo. | Confiável tanto em celulares reais quanto em emulação responsiva e fácil de mockar em testes com Vitest. |
| Filtro de mês condicional | Alterar estado inicial `month` em `BillsPage.tsx` de `defaultMonth` para `""`; exibir `<MonthNavigator />` somente quando `Boolean(month)` for verdadeiro; `clearFilters()` limpa `month` para `""`. | Alinha Despesas com a nova regra global de visibilidade condicional do filtro de mês. |
| Ordenação inicial por data | Passar `{ key: "due_date", direction: "desc" }` como `initialSort` em `useTableSort` de `BillsPage.tsx`. | Atende à regra de exibir informações ordenadas por data no primeiro acesso. |
| Botões em ícone com tooltip | Substituir botões de texto **Importar**, **Ler QR Code** e **Nova despesa** em `BillsPage.tsx` por `IconTooltipButton` (com `variant="default"` no botão primário Nova despesa). | Consistência visual com Rendas e economia de espaço horizontal especialmente em mobile. |
| Fluxo QR Code = Supermercado | Manter a vinculação automática da categoria `Supermercado` em `handleQrDetected`, reforçando o título/descrição do `QrCodeScannerModal` e o tooltip do botão para deixar explícito que o recurso adiciona conta de Supermercado. | Garante clareza ao usuário sem alterar o contrato do endpoint `/api/nfe/parse`. |

## 2. Modelo de dados

Sem alterações no modelo de dados.

## 3. Segurança (RLS)

Sem alterações de segurança ou RLS.

## 4. Contratos (API, funções, ferramentas)

Sem alterações de API. `listBills({ month: undefined })` já suporta listagem sem filtro de mês.

## 5. Riscos e mitigações

- **Risco:** `BillsPage.test.tsx` existente espera o `MonthNavigator` e o botão `Ler QR Code` visíveis no viewport padrão do jsdom.
  - **Mitigação:** Atualizar `BillsPage.test.tsx` com cenários explícitos para desktop (sem botão QR Code), mobile (com botão QR Code ícone+tooltip) e exibição condicional do `MonthNavigator` após aplicar filtro de mês.

## 6. Mapeamento spec → plano

| Spec | Onde é atendida |
|---|---|
| US-1 | `src/features/bills/components/BillsPage.tsx` (`month` inicial `""`, `MonthNavigator` condicional, `initialSort` por `due_date`) |
| US-2 | `src/features/bills/components/BillsPage.tsx` e `src/components/ui/icon-tooltip-button.tsx` |
| US-3 | `src/lib/useIsMobileDevice.ts`, `src/features/bills/components/BillsPage.tsx` e `src/features/bills/components/QrCodeScannerModal.tsx` |
