# Tarefas 030 — Alertas de Vencimento/Débito, Home Modular e Tipo de Pagamento nos Próximos Vencimentos

Cada tarefa cabe em um PR pequeno. `[P]` = pode rodar em paralelo. `Dep:` = depende de.
Formato obrigatório: `- [x] **T-NN Título.** Descrição. *Dep:* T-XX. *Pronto:* critério verificável.`

## Fase 0 — Fundação

- [x] **T-01 Criar tabela `user_home_preferences` com RLS e schema Zod de cards.** Criar migração SQL com RLS para `user_id = (select auth.uid())`, `homeCardsSchema.ts` e `homePreferencesApi.ts`. *Pronto:* migração válida, schema testado e `npm run check` verde.

## Fase 1 — Alertas de Vencimento e Débito

- [x] **T-02 Implementar hook `useDueAlerts` e modal `DueAlertsModal`.** Listar contas não pagas (débito em conta hoje, vencendo hoje e vencidas em `America/Fortaleza`) com conta, descrição, modo de pagamento, valor e botões `Cancelar` e `Pago`. *Pronto:* testes cobrindo classificação de alertas e ação `Pago`/`Cancelar`.
- [x] **T-03 Integrar alertas automáticos (1x/sessão) e botão no cabeçalho em `AppLayout.tsx`.** Abrir `DueAlertsModal` automaticamente uma vez por sessão quando houver alertas e adicionar ícone com badge no topo para reabrir manualmente. *Dep:* T-02. *Pronto:* critérios da US-1 testados em `AppLayout.test.tsx`.

## Fase 2 — Home Modular e Próximos Vencimentos

- [x] **T-04 Implementar controle de visibilidade de cards na Home e em Configurações → Home.** Criar `HomeCardsVisibilityControl.tsx`, integrar botão `Personalizar` em `DashboardPage.tsx` (incluindo estado vazio se todos ocultos) e exibir controle em `SettingsPage.tsx` → Home. *Dep:* T-01. *Pronto:* critérios da US-2 cobertos por testes.
- [x] **T-05 Exibir tipo de pagamento em `UpcomingBillsCard.tsx`.** Garantir que cada item de Próximos vencimentos exiba o tipo de pagamento formatado em pt-BR. *Pronto:* critérios da US-3 testados e `npm run check` verde.
