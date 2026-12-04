# Plano técnico 014 — Despesas: Filtro de Mês Rápido, QR Code, Pré-definidos e Validação de Duplicidade

Deriva de `spec.md` e `specs/constitution.md`.

## 1. Arquitetura e decisões

| Tema | Decisão | Motivo |
|---|---|---|
| Seletor de mês reutilizável | Criar componente `src/components/ui/month-navigator.tsx` com `<`, texto clicável do mês (que abre/foca um seletor `type="month"` ou popover de mês/ano), `>` e botão "Mês atual". Reutilizar em `BillsPage` e `DashboardPage`. | Elimina duplicação entre Home e Despesas e garante o mesmo visual e acessibilidade. |
| Fluxo de QR Code em Despesas | Adicionar botão **Ler QR Code** entre **Importar** e **Nova despesa** em `BillsPage`. Ao detectar a URL no `QrCodeScannerModal`, chamar `/api/nfe/parse` e abrir o modal de criação passando um `initialDraft` (categoria Supermercado, loja/empresa, valor, data, `nfe_url`, `subItems`) para `BillForm`. | Reaproveita 100% do parser de NF-e da Spec 007 sem acoplar a lógica de câmera ao formulário fechado. |
| Modelos pré-definidos | Definir constante `BILL_PRESETS` em `src/features/bills/schemas/billSchema.ts` (ou `billPresets.ts`) com Água/Cagece, Luz/Enel, Gás/Ultragaz e Fatura Cartão de Crédito/Nubank. Renderizar chips/botões no topo do `BillForm` apenas no modo criação, tentando casar `store_id` e `bank_id` por nome normalizado. | Mantém `BillForm` declarativo, testável e sem chamadas extras ao banco. |
| Mês de referência padrão | Em `BillForm`, inicializar `referenceMonth` com `initialBill?.reference_month?.slice(0, 7) ?? currentMonthFortaleza()`. | Garante mês atual como padrão apenas em novas despesas, preservando edição. |
| Detecção de duplicidade | Criar função pura `buildBillDuplicateKey` e `findDuplicateBill` em `src/features/bills/lib/duplicateBill.ts` (normalizando descrição com `NFD` + lowercase + collapse whitespace, `amount_cents`, `due_date`, `reference_month`). Consultar despesas existentes via `billsApi.findExistingBillsForDuplicateCheck` antes de criar no formulário e antes/durante a prévia da importação. | Reutiliza a mesma regra exata no cadastro manual e na importação, com testes unitários determinísticos. |
| Match de banco débito na importação | Em `src/features/csvImport/lib/csvParser.ts`, normalizar nomes de bancos (sem acentos, lowercase, trim) priorizando bancos com `has_debit_account && agency && account_number`, preenchendo automaticamente `bank_id`, `bank`, `agency` e `account_number`. | Tolera diferenças de acentuação/caixa (ex.: `Itau` vs `Itaú`) e aproveita os dados bancários cadastrados. |

## 2. Modelo de dados

Sem alteração de schema no Postgres; utiliza as tabelas `bills` e `banks` existentes. Opcionalmente, a consulta de verificação de duplicidade filtra por `due_date` / `reference_month` do próprio usuário autenticado (coberta pelos índices existentes em `bills(user_id, due_date)`).

## 3. Segurança (RLS)

- Todas as consultas de checagem de duplicidade usam o cliente Supabase autenticado do usuário, sob as políticas RLS existentes de `bills` e `banks`.
- Dados bancários (`agency`, `account_number`) preenchidos automaticamente na importação não são logados no console nem exibidos sem máscara na prévia.

## 4. Contratos (API, funções, ferramentas)

- `MonthNavigator` (`src/components/ui/month-navigator.tsx`): `{ month: string; currentMonth: string; onChange: (month: string) => void }`.
- `BILL_PRESETS`: lista tipada de pré-definidos (`id`, `label`, `description`, `company`, `paymentType?`).
- `buildBillDuplicateKey(bill: { description: string; amount_cents: number; due_date: string; reference_month?: string | null }): string`.
- `parseAndValidateBillsMatrix(matrix, { categories, stores, banks, existingBills })`: adiciona `existingBills` opcional para sinalizar duplicidades contra o banco e intra-arquivo.
- `BillForm`: aceita `initialDraft?: Partial<BillInput> & { items?: DraftSubItem[] }` e `existingBills?: Bill[]` (ou callback de checagem).

## 5. Riscos e mitigações

| Risco | Mitigação |
|---|---|
| `<input type="month">` tem comportamento diferente em Safari/Firefox | Usar botão com texto do mês + popover customizado (grade dos 12 meses + seletor de ano) ou fallback consistente, garantindo abertura confiável ao clicar no texto em todos os navegadores. |
| Checagem de duplicidade no formulário falhar se a lista atual estiver filtrada para outro mês | Consultar `billsApi` para o mês/data da despesa sendo salva (ou verificar via query dedicada por `due_date` + `amount_cents`) para não depender apenas do filtro ativo na tabela. |
| Prévia da importação com muitas linhas | Consultar apenas despesas nas datas/meses presentes no arquivo importado e usar `Set<string>` com chaves normalizadas ($O(n)$). |

## 6. Mapeamento spec → plano

| Spec | Onde é atendida |
|---|---|
| US-1 | `src/components/ui/month-navigator.tsx`, `src/features/bills/components/BillsPage.tsx`, `src/features/dashboard/components/DashboardPage.tsx` |
| US-2 | `src/features/bills/components/BillsPage.tsx`, `src/features/bills/components/BillForm.tsx`, `src/features/bills/components/QrCodeScannerModal.tsx` |
| US-3 | `src/features/bills/components/BillForm.tsx`, `src/features/bills/lib/duplicateBill.ts`, `src/features/bills/api/billsApi.ts` |
| US-4 | `src/features/csvImport/lib/csvParser.ts`, `src/features/csvImport/components/CsvImportDialog.tsx`, `src/features/bills/lib/duplicateBill.ts` |
