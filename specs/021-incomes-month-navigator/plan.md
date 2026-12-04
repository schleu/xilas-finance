# Plano técnico 021 — Filtro de Mês de Referência na Tela de Rendas

Deriva de `spec.md` e `specs/constitution.md`.

## 1. Arquitetura e decisões

| Tema | Decisão | Motivo |
|---|---|---|
| Componente de navegação | Reutilizar `MonthNavigator` (`src/components/ui/month-navigator.tsx`) em `IncomesPage.tsx` | Paridade exata com `BillsPage.tsx` e `DashboardPage.tsx`, evitando duplicação de UI e lógica de calendário. |
| Posicionamento | Renderizar `MonthNavigator` em container `<div className="flex flex-wrap items-center justify-end gap-2">` logo abaixo do cabeçalho/barra de ações da `IncomesPage` | Mesmo posicionamento e alinhamento à direita de `BillsPage.tsx` (Spec 017). |
| Estado e sincronização | Ligar `month`, `defaultMonth` e `setMonth` já existentes em `IncomesPage.tsx` ao `MonthNavigator` | Garante sincronização imediata com `useIncomes`, o campo `#income-filter-month` no modal Filtros e `clearFilters()`. |
| Persistência / API | Sem alterações em `incomesApi.ts` nem em migrações SQL | `listIncomes({ month })` já filtra `received_date` pelo intervalo do mês (`monthRange`). |

## 2. Modelo de dados

Sem alterações no modelo de dados. Continua utilizando `public.incomes.received_date` com o índice existente `incomes_user_date_idx`.

## 3. Segurança (RLS)

Sem alterações de tabelas ou políticas RLS. As políticas existentes em `public.incomes` permanecem inalteradas.

## 4. Contratos (API, funções, ferramentas)

Sem alterações de contratos de API ou schemas Zod. `IncomesPage` continua chamando `useIncomes({ month: month || undefined, nature: natureFilter, incomeTypeId: typeFilter || undefined })`.

## 5. Riscos e mitigações

- **Risco:** Usuário limpar o campo `<input type="month">` dentro do modal Filtros deixando `month === ""`.
  - **Mitigação:** `MonthNavigator` já trata valor vazio com fallback visual para `currentMonth` (`effectiveMonth`), mantendo comportamento idêntico ao de `BillsPage`.
- **Risco:** Regressão nos testes existentes de `IncomesPage.test.tsx`.
  - **Mitigação:** Adicionar testes cobrindo navegação de mês anterior/próximo, selecionador de mês/ano, sincronização com o modal Filtros e restauração via "Limpar filtros", e validar com `npm run check`.

## 6. Mapeamento spec → plano

| Spec | Onde é atendida |
|---|---|
| US-1 | `src/features/incomes/components/IncomesPage.tsx` (integração de `MonthNavigator` sincronizado com `month`, modal de Filtros e `clearFilters`) e `src/features/incomes/components/IncomesPage.test.tsx` |

