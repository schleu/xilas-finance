# Plano técnico 029 — Inputs de Dinheiro com Máscara Automática e Componente Reutilizável de Filtro Período

Deriva de `spec.md` e `specs/constitution.md`.

## 1. Arquitetura e decisões

| Tema | Decisão | Motivo |
|---|---|---|
| `MoneyInput` | Criar `src/components/ui/money-input.tsx` + helpers puros em `src/lib/money.ts` (`digitsToCents`, `formatCentsInput`) | Centraliza lógica centavos→reais sem `float` e reutiliza em todos os formulários |
| `PeriodFilter` | Criar `src/components/ui/period-filter.tsx` consumindo `useHomePeriodFilters` (ou prop `options`) e `Tooltip` de `src/components/ui/tooltip.tsx` | Garante reuso idêntico na Home (`mode="default"`) e em Despesas (`mode="shortcut"`, Spec 031) |
| Intervalo customizado na Home | Estender `useDashboard.ts` / chamadas RPC (`period_summary`, `period_income_summary`) para aceitar `startDate` e `endDate` arbitrários | Evita criar RPC paralela, reutilizando as funções `security invoker` existentes |

## 2. Modelo de dados

- Nenhuma nova tabela necessária.
- `period_summary` e `period_income_summary` já trabalham com intervalo de datas ou podem ser ajustadas em migração caso aceitem apenas `months_count` — verificar assinatura SQL antes de implementar.

## 3. Segurança (RLS)

- Sem mudança de tabelas; consultas de período na Home continuam passando exclusivamente por funções `security invoker` / RLS por `user_id = (select auth.uid())`.

## 4. Contratos (API, funções, ferramentas)

- `src/lib/money.ts`:
  - `formatCentsForInput(cents: number): string` → ex.: `123456` → `"1.234,56"`.
  - `parseDigitsToCents(raw: string): number` → extrai dígitos `\D` e converte para inteiro seguro.
- `src/components/ui/money-input.tsx`:
  - Props: `valueCents` / `onChangeCents` (ou compatível com `react-hook-form` / estado controlado em string BRL formatada), `inputMode="numeric"`.
- `src/components/ui/period-filter.tsx`:
  - Props: `mode: "default" | "shortcut"`, `value: PeriodFilterValue` (`{ type: "preset", monthsCount: number } | { type: "range", startDate: string, endDate: string }`), `onChange`, `options`.

## 5. Riscos e mitigações

- **Integração com formulários existentes que guardam `amount` como string:** fornecer adaptador limpo ou migrar os formulários (`BillForm`, `IncomesPage`, `BillPresetsSection`) com testes unitários garantindo zero regressão na validação Zod.
- **Overflow de inteiros ao digitar muitos dígitos:** limitar entrada a um máximo seguro (ex.: 11 dígitos = até R$ 999.999.999,99).

## 6. Mapeamento spec → plano

| Spec | Onde é atendida |
|---|---|
| US-1 | `src/lib/money.ts`, `src/components/ui/money-input.tsx`, `BillForm.tsx`, `IncomesPage.tsx`, `BillPresetsSection.tsx` |
| US-2 | `src/components/ui/period-filter.tsx`, `src/features/dashboard/components/DashboardPage.tsx`, `src/features/dashboard/hooks/useDashboard.ts` |
