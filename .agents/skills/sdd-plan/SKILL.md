---
name: sdd-plan
description: >-
  Gera ou atualiza o plano técnico (plan.md) de uma feature do Xilas Finance
  (SDD, passo 2). Use após criar ou atualizar a spec de uma feature em specs/NNN-*/.
---

# SDD Passo 2 — Planejar (`plan.md`)

Leia `AGENTS.md`, `specs/constitution.md` e `specs/<NNN-feature>/spec.md`.

## Passos

1. Confirme que `spec.md` não possui `[NEEDS CLARIFICATION]` em aberto. Se houver, pare e pergunte ao usuário.
2. Crie ou atualize `specs/<NNN-feature>/plan.md` a partir de `specs/_templates/plan-template.md` cobrindo arquitetura, modelo de dados, segurança/RLS, contratos de API/schemas e riscos.
3. Inclua a tabela `## 6. Mapeamento spec → plano` cobrindo **todas** as user stories da spec.
4. Respeite integralmente `specs/constitution.md`; se alguma decisão exigir exceção, destaque e peça aprovação explícita.
5. Não escreva código de comportamento nesta etapa.
