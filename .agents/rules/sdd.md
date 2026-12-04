# Regras de Spec-Driven Development (Antigravity)

Estas regras complementam `AGENTS.md` e `specs/constitution.md` (que têm autoridade máxima neste repositório) para garantir que o Antigravity siga sempre o fluxo SDD e utilize as skills do projeto em `.agents/skills/`.

## Regras obrigatórias

1. **Fonte da verdade:** siga sempre a hierarquia `specs/constitution.md` > `specs/NNN-*/spec.md` > `plan.md` > `tasks.md` > código.
2. **Nenhuma mudança de comportamento sem spec aprovada:**
   - Para nova feature ou mudança de comportamento, ative a skill `sdd-specify`, depois `sdd-plan` e `sdd-tasks`, e aguarde aprovação humana (`Status: aprovada`) antes de codar.
   - Para implementar tarefas de uma spec aprovada, ative `sdd-implement`.
   - Para auditar conformidade do repositório, ative `sdd-check`.
3. **Correções de bug também atualizam os documentos SDD:**
   - Escreva um teste que reproduz o bug, corrija o código, atualize `spec.md` (incluindo linha em `## Histórico`), `plan.md` e `tasks.md` quando algum detalhe de comportamento/contrato for refinado, e valide com `npm run check`.
4. **Antes de concluir qualquer alteração:** rode `npm run check` (`check:specs`, `typecheck`, `lint`, `test`) e garanta tudo verde.
