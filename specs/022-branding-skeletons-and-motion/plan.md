# Plano técnico 022 — Logomarca, Padrão de Loading Skeleton e Animações de Entrada/Saída

Deriva de `spec.md` e `specs/constitution.md`.

## 1. Arquitetura e decisões

| Tema | Decisão | Motivo |
|---|---|---|
| Logomarca | Criar `public/favicon.svg` + componente `src/components/ui/brand-logo.tsx` usando `currentColor` e tokens semânticos (`--primary`, `--income`). | Um único conceito visual nítido em qualquer DPI, compatível com todos os temas (claro, escuro, deserto e 20 gradientes) e aba do browser. |
| Favicon | Adicionar `<link rel="icon" type="image/svg+xml" href="/favicon.svg" />` em `index.html`. | Suporte nativo nos navegadores modernos sem necessidade de assets binários pesados. |
| Padrão Skeleton | Criar `src/components/ui/skeleton.tsx` (`Skeleton`, `TableSkeleton`, `CardSkeleton`) com `bg-muted animate-pulse rounded-md`. | Reutilização consistente em Home, Despesas, Rendas e Configurações, preservando `role="status"` + `sr-only` para acessibilidade. |
| Animações de entrada/saída | Definir keyframes CSS leves (`fade-slide-in`, `fade-slide-out`) e utilitários em `src/index.css` com `@media (prefers-reduced-motion: reduce)`, aplicando nos componentes `Card` (`src/components/ui/card.tsx`) e `Table` (`src/components/ui/table.tsx`). | Zero dependência externa, performance 60fps via GPU (`opacity`, `transform`) e cobertura automática de todos os cards e tabelas do app. |

## 2. Modelo de dados

Sem alterações no banco de dados.

## 3. Segurança (RLS)

Sem alterações de segurança ou RLS.

## 4. Contratos (API, funções, ferramentas)

Sem alterações de API. Apenas novos componentes de UI em `src/components/ui/`.

## 5. Riscos e mitigações

- **Risco:** Testes existentes procurarem texto literal `"Carregando..."` na tela.
  - **Mitigação:** Manter `<span className="sr-only">Carregando...</span>` dentro de `role="status"` nos componentes Skeleton, garantindo tanto acessibilidade quanto compatibilidade com queries de tela.

## 6. Mapeamento spec → plano

| Spec | Onde é atendida |
|---|---|
| US-1 | `public/favicon.svg`, `index.html`, `src/components/ui/brand-logo.tsx`, `src/app/AppLayout.tsx` e `src/features/dashboard/components/DashboardPage.tsx` |
| US-2 | `src/components/ui/skeleton.tsx` e adoção em `BillsPage`, `IncomesPage`, `DashboardPage` e seções de `SettingsPage` |
| US-3 | `src/index.css`, `src/components/ui/card.tsx` e `src/components/ui/table.tsx` |
