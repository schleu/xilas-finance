# Tarefas 021 — Filtro de Mês de Referência na Tela de Rendas

Cada tarefa cabe em um PR pequeno. `[P]` = pode rodar em paralelo. `Dep:` = depende de.
Formato obrigatório: `- [ ] **T-NN Título.** Descrição. *Dep:* T-XX. *Pronto:* critério verificável.`

## Fase 1 — Navegador de mês em Rendas

- [ ] **T-01 Adicionar MonthNavigator na tela de Rendas.** Integrar `MonthNavigator` em `src/features/incomes/components/IncomesPage.tsx` alinhado à direita abaixo do cabeçalho, sincronizado com o estado `month`, com o modal de Filtros e com `Limpar filtros`, além de adicionar testes em `src/features/incomes/components/IncomesPage.test.tsx` cobrindo navegação entre meses, selecionador de mês/ano, sincronização e reset. *Pronto:* critérios de aceite da US-1 cobertos por testes e `npm run check` verde.

