# Tarefas 022 — Logomarca, Padrão de Loading Skeleton e Animações de Entrada/Saída

Cada tarefa cabe em um PR pequeno. `[P]` = pode rodar em paralelo. `Dep:` = depende de.
Formato obrigatório: `- [ ] **T-NN Título.** Descrição. *Dep:* T-XX. *Pronto:* critério verificável.`

## Fase 1 — Logomarca e Favicon

- [x] **T-01 Criar logomarca vetorial e configurar favicon.** Criar `public/favicon.svg`, componente `src/components/ui/brand-logo.tsx`, referenciar o favicon em `index.html` e exibir a logomarca no cabeçalho (`AppLayout.tsx`) e na Home (`DashboardPage.tsx`). *Pronto:* critérios de US-1 verificados em testes de componente e build verde.

## Fase 2 — Padrão de loading Skeleton

- [x] **T-02 Criar componente Skeleton e aplicar nas listagens e cards.** Implementar `src/components/ui/skeleton.tsx` (`Skeleton`, `TableSkeleton`, `CardSkeleton`) e substituir os textos simples de carregamento em Despesas, Rendas e Configurações mantendo `role="status"` acessível. *Pronto:* critérios de US-2 verificados em testes e `npm run check` verde.

## Fase 3 — Animações de entrada e saída

- [x] **T-03 Adicionar efeitos sutis de entrada e saída em cards e tabelas.** Definir keyframes e classes utilitárias em `src/index.css` com suporte a `prefers-reduced-motion: reduce` e aplicar nos componentes `Card` e `Table`. *Pronto:* critérios de US-3 verificados e `npm run check` verde.
