# Tarefas 027 — Login, Acesso por Convite, Expiração e Correções do "Seu Zé"

Cada tarefa cabe em um PR pequeno. `[P]` = pode rodar em paralelo. `Dep:` = depende de.
Formato obrigatório: `- [x] **T-NN Título.** Descrição. *Dep:* T-XX. *Pronto:* critério verificável.`

## Fase 0 — Fundação

- [x] **T-01 Adicionar coluna `expires_at` em `invite_codes` e atualizar schemas Zod.** Criar migração SQL adicionando `expires_at` e atualizar `inviteSchemas.ts` com validação de expiração e helper de extração de mensagem amigável de `ZodError`. *Pronto:* migração válida, schema testado e `npm run check` verde.

## Fase 1 — Login e Correções de Convite

- [x] **T-02 Corrigir fluxo de autenticação demo ("Seu Zé") e validação de expiração em `api/invites.ts`.** Investigar e corrigir a causa do erro `"Não foi possível processar o convite."`, validar `expires_at` no servidor e retornar mensagens tratadas em pt-BR. *Dep:* T-01. *Pronto:* testes em `api/invites.test.ts` cobrindo convite válido, inválido e expirado passando.
- [x] **T-03 Atualizar layout da tela de Login (`LoginPage.tsx`).** Adicionar botão de visualizar/ocultar senha, renomear `"Tenho um código de convite"` para `"Convite"` lado a lado com `"Esqueci minha senha"`, simplificar acesso por convite para 2 botões lado a lado (`Entrar` e `Criar conta`), remover `[Demo (Seu Zé)]` sem função e tratar exibição de erros Zod. *Dep:* T-02. *Pronto:* critérios das US-1 e US-2 cobertos por testes em `authFlow.test.tsx`.

## Fase 2 — Configurações de Convites

- [x] **T-04 Adicionar tempo de expiração na criação e botão de copiar código em `InvitesSection.tsx`.** Permitir escolher o tempo de expiração ao gerar convite, exibir data/status de expiração na lista e garantir botão de copiar código com feedback visual. *Dep:* T-01, T-02. *Pronto:* critérios da US-3 cobertos por testes e `npm run check` verde.
