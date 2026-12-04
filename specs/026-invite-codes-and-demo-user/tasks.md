# Tarefas 026 — Usuário Demonstração ("Seu Zé") e Geração de Códigos de Convite pelo Admin

Cada tarefa cabe em um PR pequeno. `[P]` = pode rodar em paralelo. `Dep:` = depende de.
Formato obrigatório: `- [ ] **T-NN Título.** Descrição. *Dep:* T-XX. *Pronto:* critério verificável.`

## Fase 1 — Tabela de convites, RLS de admin e seed do usuário "Seu Zé"

- [x] **T-01 Criar migração `invite_codes` com RLS restrita ao admin (`daniloschleu@gmail.com`).** Adicionar tabela `public.invite_codes`, função `is_invite_admin()` e políticas RLS bloqueando leitura/escrita para qualquer outro usuário. *Pronto:* migração válida e teste de segurança/RLS confirmado.
- [x] **T-02 Criar script idempotente de criação e seed do usuário "Seu Zé" (últimos 3 meses).** Implementar `scripts/seed-demo-user.mjs` criando/localizando o usuário "Seu Zé" e populando despesas (pagas, pendentes, atrasadas), rendas (fixas e variáveis) e bancos fictícios dos últimos 3 meses em centavos inteiros. *Dep:* T-01. *Pronto:* critérios de US-1 verificados e script testado sem duplicidade.

## Fase 2 — Endpoint de servidor e UI de convites em Configurações e Login

- [x] **T-03 Implementar endpoint de servidor para consumo de convite (login "Seu Zé" e cadastro de conta nova).** Criar validação Zod compartilhada (`inviteSchemas.ts`) e rota/função de servidor usando `service_role` para autenticar como "Seu Zé" ou criar conta própria isolada sem vínculo com "Seu Zé", com testes unitários. *Dep:* T-01, T-02. *Pronto:* testes do handler cobrem código válido, revogado, inválido, login demo e criação de conta isolada.
- [x] **T-04 Adicionar seção Convites em Configurações (só Admin) e fluxo de código de convite no Login.** Criar `InvitesSection.tsx` visível apenas para `daniloschleu@gmail.com` em `SettingsPage.tsx`, adicionar modo "Entrar com código de convite" (Demo "Seu Zé" ou Criar conta) em `LoginPage.tsx` e cobrir com testes de componente. *Dep:* T-03. *Pronto:* critérios de US-2 e US-3 verificados em testes e `npm run check` verde.
