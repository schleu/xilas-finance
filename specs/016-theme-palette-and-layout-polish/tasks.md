# Tarefas 016 — Paleta de Cores (Gastos vs Rendas), Cursor Pointer e Modal de Tipos de Renda

Cada tarefa cabe em um PR pequeno. `[P]` = pode rodar em paralelo. `Dep:` = depende de.
Formato obrigatório: `- [ ] **T-NN Título.** Descrição. *Dep:* T-XX. *Pronto:* critério verificável.`

## Fase 0 — Fundação (Tokens de Tema e Cursor Pointer)

- [x] **T-01 Configurar novas paletas Claro/Escuro, tokens semânticos e cursor pointer global.** Atualizar `src/index.css` com as paletas Claro (`#5F6F52`, `#A9B388`, `#FEFAE0`, `#F9EBC7`, `#B99470`, `#C4661F`, `#783D19`) e Escuro (`#12181F`, `#F2F4F3`, `#0C5459`, `#1E6B3D`, `#BBD8F2`, `#B87514`), tokens semânticos `income`/`expense` e regra `cursor: pointer` para botões habilitados (e `Button`). *Pronto:* `src/index.css` e `src/components/ui/button.tsx` atualizados e `npm run build` verde.

## Fase 1 — Rendas e Aplicação Semântica de Cores (US-2 e US-3)

- [x] **T-02 Mover gerenciamento de Tipos de renda para um modal em `IncomesPage`.** `[P]` Remover o card fixo "Tipos de renda" do rodapé de `IncomesPage.tsx`, adicionar botão **Tipos de renda** na barra de ações e exibir listagem/criação/exclusão em um `Dialog`. *Pronto:* critérios da US-2 verificados em `IncomesPage.test.tsx`.
- [x] **T-03 Aplicar cores semânticas de Gasto vs Renda no Dashboard, Despesas e Rendas.** Atualizar `DashboardPage.tsx`, `MonthlyEvolutionChart.tsx`, `SpendingByCategoryChart.tsx`, `BillsPage.tsx` e `IncomesPage.tsx` para usar os tokens semânticos de renda e despesa de forma consistente nos temas claro e escuro. *Dep:* T-01. *Pronto:* critérios da US-3 verificados nos testes de Dashboard, Despesas e Rendas e `npm run check` verde.
