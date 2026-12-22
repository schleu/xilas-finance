# Plano técnico 031 — Agrupamento Mensal em Tabelas (Rendas e Despesas) e Melhorias de UX em Despesas

Deriva de `spec.md` e `specs/constitution.md`.

## 1. Arquitetura e decisões

| Tema | Decisão | Motivo |
|---|---|---|
| Separador mensal reutilizável | Criar helper `groupItemsByMonth` em `src/lib/dates.ts` (consolidando todos os itens por `YYYY-MM` em ordem cronológica e preservando a ordenação interna de cada tabela) + componente visual `MonthSectionHeader` (ex.: `-- Fevereiro 2026 --`) em `src/components/ui/` | Reutiliza exatamente o mesmo padrão visual em `IncomesPage.tsx` e `BillsPage.tsx` sem fragmentar ou duplicar grupos mensais |
| Zebra striping | Aplicar classes Tailwind explícitas em `BillsPage.tsx` (`odd:bg-white even:bg-[#d3cfcf]/45 dark:odd:bg-card dark:even:bg-muted/60` ou variável de tema) respeitando contraste | Atende ao pedido visual com contraste adequado nos modos claro e escuro |
| Filtro por empresa | Adicionar seletor de empresa/loja na barra de filtros de `BillsPage.tsx` alimentado pelas empresas cadastradas (`useStores`) e empresas presentes nas despesas listadas | Permite filtrar água, luz, gás e qualquer empresa/fornecedor rapidamente |
| Filtro período em Despesas | Integrar `PeriodFilter` (`mode="shortcut"`, Spec 029) em `BillsPage.tsx` e estender `useBills.ts` / `billsApi.ts` para buscar despesas por intervalo de meses (`monthsCount`) | Conecta naturalmente o período multi-mês às tabelas separadas por mês |
| Limpar formulário | Adicionar botão `Limpar` em `BillForm.tsx` chamando `reset(defaultValues)` | UX simples e sem efeitos colaterais |

## 2. Modelo de dados

- Sem alteração de schema no banco de dados.
- `billsApi.ts`: adicionar consulta por intervalo de meses (`reference_month` / `due_date` entre `startDate` e `endDate`) mantendo RLS.

## 3. Segurança (RLS)

- Todas as consultas continuam usando o cliente autenticado do Supabase com RLS ativa em `bills`, `incomes` e `stores`.

## 4. Contratos (API, funções, ferramentas)

- `src/lib/dates.ts`:
  - `formatMonthDividerLabel(yearMonth: string): string` → `"-- Fevereiro 2026 --"`.
  - `groupItemsByMonth<T>(items, getMonthKey, order?: "asc" | "desc"): MonthGroup<T>[]` → consolida todos os itens de um mesmo mês `"YYYY-MM"` em um único grupo, ordenado cronologicamente (`"desc"` por padrão), preservando a ordenação relativa dos itens dentro de cada mês.
- `src/features/bills/api/billsApi.ts`: `listBills({ month, startMonth, endMonth, categoryId, status })` retornando despesas do período selecionado.

## 5. Riscos e mitigações

- **Contraste do zebra striping com `#d3cfcf` em temas com gradiente/escuro:** usar `#d3cfcf` (ou tom equivalente legível) no tema claro com texto escuro de alto contraste e equivalente escuro no dark mode, validado visualmente e em testes de classe.

## 6. Mapeamento spec → plano

| Spec | Onde é atendida |
|---|---|
| US-1 | `src/lib/dates.ts`, `src/features/incomes/components/IncomesPage.tsx` |
| US-2 | `src/features/bills/components/BillForm.tsx` |
| US-3 | `src/features/bills/api/billsApi.ts`, `src/features/bills/hooks/useBills.ts`, `src/features/bills/components/BillsPage.tsx` |
