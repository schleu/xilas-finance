# Tarefas 017 — Temas (Claro, Deserto, Escuro), Botão de Tema no Topo, Rodapé Social e Refinos de Layout

Cada tarefa cabe em um PR pequeno. `[P]` = pode rodar em paralelo. `Dep:` = depende de.
Formato obrigatório: `- [ ] **T-NN Título.** Descrição. *Dep:* T-XX. *Pronto:* critério verificável.`

## Fase 0 — Fundação (Sistema de 3 Temas)

- [x] **T-01 Adicionar tema Deserto e nova paleta do tema Claro no sistema de temas.** Atualizar `themeContext.ts`, `ThemeProvider.tsx`, `ThemeToggle.tsx` e `src/index.css` para suportar `light`, `desert`, `dark` e `system` com as paletas definidas na spec. *Pronto:* critérios de tema da US-1 verificados em `ThemeProvider.test.tsx` e `ThemeToggle.test.tsx`.

## Fase 1 — Navegação, Rodapé e Refinos de Layout (US-1, US-2 e US-3)

- [x] **T-02 Adicionar botão de tema em ícone no topo e rodapé com redes sociais.** Atualizar `AppLayout.tsx` com botão ícone (Sol/Lua) com tooltip ao lado do avatar do usuário e rodapé com links para LinkedIn, Portfólio e GitHub. *Dep:* T-01. *Pronto:* critérios da US-1 (botão topo) e US-2 verificados em `AppLayout.test.tsx`.
- [x] **T-03 Aplicar refinos de layout na Home, em Despesas e em Configurações.** `[P]` Aplicar `font-bold` e alto contraste dark nos títulos dos cards em `DashboardPage.tsx`; alinhar filtro do mês à direita, remover título "Lançamentos" e transformar "Limpar filtros" em ícone com tooltip em `BillsPage.tsx`; mover "Aparência" para primeira opção em `SettingsPage.tsx`. *Pronto:* critérios da US-3 verificados nos testes e `npm run check` verde.
