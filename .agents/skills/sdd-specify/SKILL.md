---
name: sdd-specify
description: >-
  Cria ou atualiza a especificação (spec.md) de uma feature seguindo o processo
  Spec-Driven Development (SDD, passo 1) do Xilas Finance. Use sempre que o
  usuário pedir uma nova funcionalidade ou mudança de comportamento.
---

# SDD Passo 1 — Especificar (`spec.md`)

Leia `AGENTS.md` e `specs/constitution.md` antes de começar.

## Passos

1. Verifique se já existe uma feature em `specs/NNN-*/` para o pedido. Se sim, edite o `spec.md` dela; se não, crie `specs/NNN-nome/spec.md` (próximo número livre) a partir de `specs/_templates/spec-template.md`.
2. Escreva apenas **o quê e por quê**: objetivo, escopo, user stories e critérios de aceite verificáveis. Evite decisões de implementação nesta etapa.
3. Para qualquer requisito ambíguo, marque `[NEEDS CLARIFICATION: pergunta]` e liste em `## Perguntas em aberto`. Não invente requisitos.
4. Mantenha `**Status:** rascunho` e acrescente uma linha ao `## Histórico`.
5. Pare e peça aprovação humana antes de escrever código de comportamento.
