# Plano técnico 016 — Paleta de Cores (Gastos vs Rendas), Cursor Pointer e Modal de Tipos de Renda

Deriva de `spec.md` e `specs/constitution.md`.

## 1. Arquitetura e decisões

| Tema | Decisão | Motivo |
|---|---|---|
| Cursor pointer global | Adicionar regra em `@layer base` no `src/index.css` (`button:not(:disabled), [role="button"]:not([aria-disabled="true"]) { cursor: pointer; }`) e incluir `cursor-pointer` nas variantes base de `src/components/ui/button.tsx`. | Cobre automaticamente botões shadcn e botões nativos (ex.: cabeçalhos de tabela ordenáveis, ações em modais), respeitando `disabled:cursor-not-allowed`. |
| Tokens de tema e cores semânticas | Atualizar `:root` e `.dark` em `src/index.css` mapeando as paletas fornecidas para `--background`, `--foreground`, `--card`, `--primary`, `--secondary`, `--muted`, `--accent`, `--border`, `--destructive`, `--chart-1..5` e criar tokens semânticos dedicados `--income`, `--income-foreground`, `--income-soft`, `--expense`, `--expense-foreground`, `--expense-soft` expostos no `@theme inline`. | Permite usar utilitários Tailwind (`text-income`, `bg-income-soft`, `text-expense`, `bg-expense-soft`) em todo o app e garante troca automática entre tema claro e escuro. |
| Contraste no Tema Escuro | No tema escuro (`#12181F`), usar `#1E6B3D` para badges/barras/fundos de renda e um tom claro derivado (ou `#F2F4F3` sobre `#1E6B3D` / verde legível sobre `#12181F`) quando aplicado como cor de texto sobre fundo escuro; da mesma forma para `#B87514` em despesas. | Mantém fidelidade à paleta solicitada sem sacrificar legibilidade (Constituição, Princípio 10). |
| Modal de Tipos de Renda | Em `src/features/incomes/components/IncomesPage.tsx`, adicionar estado `showTypesModal` e botão **Tipos de renda** no cabeçalho, movendo o formulário e a listagem de tipos para um `Dialog` (mesmo padrão dos demais modais da Spec 012). | Padroniza a interface de Rendas e remove poluição visual do rodapé. |
| Aplicação em telas e gráficos | Substituir cores genéricas de valores/status em `DashboardPage.tsx`, `MonthlyEvolutionChart.tsx`, `SpendingByCategoryChart.tsx`, `BillsPage.tsx` e `IncomesPage.tsx` pelos tokens semânticos de renda e despesa. | Deixa imediata a distinção visual entre entradas e saídas em todo o produto. |

## 2. Modelo de dados

Sem alterações de banco de dados.

## 3. Segurança (RLS)

Sem alterações de RLS ou contratos de autenticação.

## 4. Contratos (API, funções, ferramentas)

- Novos tokens CSS em `src/index.css` (`@theme inline`):
  - `--color-income`, `--color-income-foreground`, `--color-income-soft`
  - `--color-expense`, `--color-expense-foreground`, `--color-expense-soft`

## 5. Riscos e mitigações

| Risco | Mitigação |
|---|---|
| Baixo contraste de `#1E6B3D` ou `#B87514` como texto fino sobre `#12181F` | Usar `#1E6B3D` / `#B87514` em superfícies/badges (com texto `#F2F4F3`), bordas e barras de gráfico, e ajustar a cor de texto direto sobre `#12181F` para manter contraste WCAG AA ≥ 4.5:1. |
| Testes existentes em `IncomesPage.test.tsx` procurarem o input de novo tipo sem abrir o modal | Atualizar `IncomesPage.test.tsx` para clicar em "Tipos de renda" antes de cadastrar/excluir tipos, verificando também que o card não aparece fora do modal. |

## 6. Mapeamento spec → plano

| Spec | Onde é atendida |
|---|---|
| US-1 | `src/index.css`, `src/components/ui/button.tsx` |
| US-2 | `src/features/incomes/components/IncomesPage.tsx` |
| US-3 | `src/index.css`, `src/features/dashboard/components/{DashboardPage,MonthlyEvolutionChart,SpendingByCategoryChart}.tsx`, `src/features/bills/components/BillsPage.tsx`, `src/features/incomes/components/IncomesPage.tsx` |
