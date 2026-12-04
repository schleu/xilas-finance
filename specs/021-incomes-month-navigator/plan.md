# Plano técnico 021 — Rendas: Filtro de Mês, Ordenação Inicial, Ações em Ícones, Ordem de Tipos e Modal Ágil

Deriva de `spec.md` e `specs/constitution.md`.

## 1. Arquitetura e decisões

| Tema | Decisão | Motivo |
|---|---|---|
| `MonthNavigator` com tooltips | Envolver os botões `ChevronLeft` e `ChevronRight` de `src/components/ui/month-navigator.tsx` com `Tooltip` (`@/components/ui/tooltip`) exibindo `formatMonthYearPT(shiftMonth(effectiveMonth, -1))` e `+1`. | Beneficia simultaneamente Home, Despesas e Rendas sem duplicação. |
| Filtro de mês condicional em Rendas | Inicializar `month` como `""` em `IncomesPage.tsx`; renderizar `MonthNavigator` somente quando `Boolean(month)` for verdadeiro; `clearFilters()` redefine `month` para `""`. | Atende diretamente à regra de só exibir o navegador de mês quando o filtro de mês for aplicado e evita esconder rendas no primeiro acesso. |
| Ordenação inicial por data | Passar `{ key: "received_date", direction: "desc" }` como `initialSort` para `useTableSort` em `IncomesPage.tsx`. | Garante ordenação visível e anunciada (`aria-sort="descending"`) já no primeiro carregamento. |
| Botões ícone + tooltip | Trocar botões **Importar** e **Nova renda** em `IncomesPage.tsx` por `IconTooltipButton` (com variante primária opcional para Nova renda). | Paridade visual com Despesas e acessibilidade via `aria-label` + tooltip. |
| Ordenação de `income_types` | Adicionar coluna `sort_order integer not null default 0` em `public.income_types` via migração SQL, ordenar `listIncomeTypes()` por `sort_order asc, is_default desc, name asc` e criar endpoint/serviço `reorderIncomeTypes(orderedIds)`. | Persistência simples, segura sob RLS e reutilizável tanto no modal de Tipos de renda quanto em Configurações → Renda (Spec 025). |
| Modal Nova renda | Usar `flex items-center justify-between` no rodapé do formulário (Cancelar à esquerda, Salvar/Cadastrar à direita) e estado `reopenAfterCreate` (checkbox) que reseta os campos sem fechar o modal quando marcado. | Fluxo rápido para múltiplos cadastros sem alterar o schema Zod. |

## 2. Modelo de dados

Nova migração em `supabase/migrations/`:
- `alter table public.income_types add column if not exists sort_order integer not null default 0;`
- Backfill inicial de `sort_order` por usuário usando `row_number() over (partition by user_id order by is_default desc, name asc)`.
- Índice auxiliar `income_types_user_sort_idx on public.income_types (user_id, sort_order asc, name asc)`.

## 3. Segurança (RLS)

As políticas existentes em `public.income_types` (`income_types_select_own`, `income_types_update_own`, etc.) continuam protegendo toda leitura e atualização de `sort_order` por `user_id = (select auth.uid())`.

## 4. Contratos (API, funções, ferramentas)

- `IncomeType` em `src/features/incomes/api/incomesApi.ts` passa a incluir `sort_order: number`.
- Nova função `reorderIncomeTypes(orderedIds: string[]): Promise<void>` que atualiza `sort_order` de cada tipo pertencente ao usuário.
- Novo hook `useReorderIncomeTypes()` em `src/features/incomes/hooks/useIncomes.ts` invalidando `INCOME_TYPES_QUERY_KEY`.
- `IconTooltipButton` em `src/components/ui/icon-tooltip-button.tsx` aceita `variant` (ex.: `"default"` para botão primário de Nova renda / Nova despesa).

## 5. Riscos e mitigações

- **Risco:** Usuário criar novo tipo de renda com `sort_order = 0` aparecendo antes dos demais.
  - **Mitigação:** Ao criar novo tipo, definir `sort_order` como `max(sort_order) + 1` (ou final da lista).
- **Risco:** Testes existentes de `IncomesPage.test.tsx` e `month-navigator.test.tsx` esperarem texto visível nos botões **Importar** / **Nova renda** ou filtro de mês inicial preenchido.
  - **Mitigação:** Atualizar testes unitários e de componente para refletir os novos critérios de aceite (usando `getByRole("button", { name: /nova renda/i })`, etc.).

## 6. Mapeamento spec → plano

| Spec | Onde é atendida |
|---|---|
| US-1 | `src/components/ui/month-navigator.tsx` (tooltips com nome do mês), `src/features/incomes/components/IncomesPage.tsx` (`month` inicial `""`, `MonthNavigator` condicional, `initialSort` por `received_date`) |
| US-2 | `src/components/ui/icon-tooltip-button.tsx` e barra superior de `src/features/incomes/components/IncomesPage.tsx` |
| US-3 | Migração SQL `income_types.sort_order`, `src/features/incomes/api/incomesApi.ts`, `src/features/incomes/hooks/useIncomes.ts` e UI de Tipos de renda |
| US-4 | Modal Nova renda em `src/features/incomes/components/IncomesPage.tsx` (Cancelar à esquerda + checkbox reabrir após cadastrar) |
