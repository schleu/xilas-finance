---
name: sdd-check
description: >-
  Audita se o repositório Xilas Finance está em conformidade com o processo
  Spec-Driven Development (SDD), comparando código, testes e documentos em specs/.
---

# Auditoria SDD (`sdd-check`)

## Passos

1. Rode `node scripts/check-specs.mjs` (ou `npm run check:specs`) e relate o resultado.
2. Compare o código em `src/`, `api/` e `supabase/` com `specs/*/spec.md` e `plan.md`:
   - Liste comportamentos implementados sem spec correspondente.
   - Liste critérios de aceite sem teste automatizado.
   - Liste divergências entre plano e código.
3. Liste tarefas marcadas `[x]` cujos critérios de "Pronto" não se verificam no código.
4. Não corrija nada automaticamente; reporte os achados em ordem de gravidade.
