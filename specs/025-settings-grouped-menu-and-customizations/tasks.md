# Tarefas 025 — Configurações: Menu Agrupado (Sistema, Home, Despesas, Renda, Chat), Filtros de Tempo e Perguntas Rápidas

Cada tarefa cabe em um PR pequeno. `[P]` = pode rodar em paralelo. `Dep:` = depende de.
Formato obrigatório: `- [ ] **T-NN Título.** Descrição. *Dep:* T-XX. *Pronto:* critério verificável.`

## Fase 1 — Banco de dados e RLS (Filtros de tempo da Home e Perguntas rápidas do Chat)

- [x] **T-01 Criar migração SQL para `home_period_filters` e `chat_quick_prompts` com RLS e seeds.** Adicionar tabelas, constraints, índices, políticas RLS por `user_id`, atualização de `handle_new_user()` preservando seeds anteriores e backfill para usuários existentes (`Mês atual`, `6 meses`, `12 meses` e perguntas rápidas padrão). *Pronto:* migração válida, RLS verificada e sem regressão nos seeds.

## Fase 2 — CRUD de Filtros de tempo (Home) e Perguntas rápidas (Chat)

- [x] **T-02 Implementar CRUD de filtros de tempo da Home.** Criar schema Zod, API, hooks e componente `HomePeriodFiltersSection.tsx` protegendo `Mês atual` contra exclusão e integrando ao cache da Home. *Dep:* T-01. *Pronto:* critérios de US-2 verificados em testes.
- [x] **T-03 Implementar CRUD e ordenação de perguntas rápidas do Chat.** Criar schema Zod, API, hooks, `ChatQuickPromptsSection.tsx` (com reordenação) e conectar `ChatPage.tsx` às perguntas salvas. *Dep:* T-01. *Pronto:* critérios de US-3 verificados em testes.

## Fase 3 — Reorganização do menu de Configurações e submenu Renda

- [x] **T-04 Reorganizar `SettingsPage.tsx` nos 5 grupos (Sistema, Home, Despesas, Renda, Chat).** Agrupar os menus existentes, definir primeira opção de Sistema (`Aparência`) como pré-selecionada por padrão e integrar `HomePeriodFiltersSection`, `IncomeTypesSection` (com ordenação) e `ChatQuickPromptsSection`. *Dep:* T-02, T-03. *Pronto:* critérios de US-1 e US-4 verificados em `SettingsPage.test.tsx` e `npm run check` verde.
