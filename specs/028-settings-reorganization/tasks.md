# Tarefas 028 — Configurações: Reorganização de Menus, Bancos (Método), Categorias de Renda e Modelos

Cada tarefa cabe em um PR pequeno. `[P]` = pode rodar em paralelo. `Dep:` = depende de.
Formato obrigatório: `- [x] **T-NN Título.** Descrição. *Dep:* T-XX. *Pronto:* critério verificável.`

## Fase 0 — Fundação

- [x] **T-01 Adicionar suporte a método Crédito em `public.banks` e garantir edição em `income_types`.** Criar migração SQL adicionando `supports_credit` em `banks` e verificando RLS de `UPDATE` em `income_types`. *Pronto:* migração válida e `npm run check` verde.

## Fase 1 — Menu e Bancos

- [x] **T-02 Reorganizar menu lateral de Configurações e renomear "Modelos".** Renomear grupo `Sistema` para `Configurações Gerais`, mover `Bancos` para dentro dele, renomear `Tipos de renda` para `Categorias` e `Modelos pré-definidos` para `Modelos`. *Pronto:* critérios das US-1 e US-4 cobertos por testes em `SettingsPage.test.tsx`.
- [x] **T-03 Atualizar cadastro e tabela de Bancos com coluna "Método".** Atualizar `bankSchema.ts`, `banksApi.ts` e `BanksSection.tsx` para suportar Débito e Crédito e exibir coluna `"Método"` (`Débito`, `Crédito`, `Débito, Crédito`). *Dep:* T-01. *Pronto:* critérios da US-2 testados e passando.

## Fase 2 — Categorias de Renda

- [x] **T-04 Tornar todas as Categorias de Renda editáveis sem trava de padrão.** Adicionar edição de nome em `incomesApi.ts` e `IncomeTypesSection.tsx`, remover trava/badge de padrão e atualizar títulos para `"Categorias"`. *Dep:* T-01, T-02. *Pronto:* critérios da US-3 cobertos por testes e `npm run check` verde.
