---
name: sdd-tasks
description: >-
  Quebra o plano técnico de uma feature do Xilas Finance em tarefas pequenas e
  verificáveis em tasks.md (SDD, passo 3). Use após concluir plan.md.
---

# SDD Passo 3 — Quebrar em Tarefas (`tasks.md`)

Leia `AGENTS.md`, `specs/<NNN-feature>/spec.md` e `specs/<NNN-feature>/plan.md`.

## Passos

1. Crie ou atualize `specs/<NNN-feature>/tasks.md` a partir de `specs/_templates/tasks-template.md`.
2. Use o formato obrigatório validado pelo CI:
   `- [ ] **T-NN Título.** Descrição. *Dep:* T-XX. *Pronto:* critério verificável.`
3. Agrupe em fases (`## Fase 0 — Fundação`, `## Fase 1 — ...`). A Fase 0 contém apenas infraestrutura/fundação.
4. Garanta que cada tarefa caiba em um PR pequeno e que toda User Story da spec esteja coberta por pelo menos uma tarefa.
5. Rode `node scripts/check-specs.mjs` (ou `npm run check:specs`) ao final e confirme que passou.
