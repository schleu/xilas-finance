---
name: sdd-implement
description: >-
  Implementa uma tarefa (T-NN) do Xilas Finance seguindo o fluxo SDD (passo 4):
  verifica portões de aprovação, escreve testes primeiro, implementa o mínimo,
  valida com npm run check e atualiza tasks.md/spec.md.
---

# SDD Passo 4 — Implementar Tarefa (`T-NN`)

Leia `AGENTS.md` e `specs/constitution.md`.

## Passos

1. Abra `tasks.md`, `spec.md` e `plan.md` da feature. Confirme o portão de aprovação: `**Status:** aprovada` (ou tarefa pertencente à `Fase 0`).
2. Releia os critérios de aceite da User Story ligada à tarefa. Em caso de dúvida, pare e pergunte.
3. Escreva ou atualize os testes cobrindo os critérios de aceite primeiro; depois implemente o mínimo necessário sem escopo extra.
4. Rode `npm run check` (`check:specs`, `typecheck`, `lint`, `test`) até tudo ficar verde.
5. Marque `[x]` na tarefa em `tasks.md`. Se algo no plano ou na spec mudou (incluindo correções de bug), atualize `spec.md` (com linha em `## Histórico`) e `plan.md`.
6. Use Conventional Commits com referência à tarefa/spec (ex.: `feat(bills): add bill form (T-10)`).
