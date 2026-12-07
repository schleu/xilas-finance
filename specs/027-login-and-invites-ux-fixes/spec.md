# Spec 027 — Login, Acesso por Convite, Expiração e Correções do "Seu Zé"

**Status:** implementada · **Versão:** 0.1 · **Foco:** o quê e por quê (sem decisões de implementação)

## Objetivo

Refinar a experiência da tela de **Login** (`/login`) e corrigir os erros atuais do fluxo de **convites** e acesso demonstração ("Seu Zé"), além de adicionar **tempo de expiração** e **botão de copiar código** no gerenciamento de convites em **Configurações**.

## Escopo

**Dentro:**
- **Tela de Login (`/login`):**
  - Campo de senha com botão para **visualizar/ocultar senha** (ícone de olho com rótulo acessível).
  - Renomear a ação `"Tenho um código de convite"` para **`"Convite"`** e posicioná-la **lado a lado** com **`"Esqueci minha senha"`**.
  - Fluxo **Acesso por convite** simplificado com **apenas 2 opções** lado a lado: **`Entrar`** (acesso demonstração "Seu Zé") e **`Criar conta`**.
  - Remover o botão avulso `[Demo (Seu Zé)]` sem função aparente.
  - Tratar erros de validação (Zod) exibindo apenas a mensagem amigável em pt-BR (ex.: `"Informe um código de convite válido."`), nunca JSON cru de `ZodIssue[]`.
  - Corrigir o erro `"Não foi possível processar o convite."` ao acessar como **"Seu Zé"** com um código de convite válido.
- **Configurações → Convites (Admin):**
  - Informar **tempo de expiração** no momento da criação do convite (ex.: 1 hora, 24 horas, 7 dias, 30 dias ou data/hora personalizada).
  - Exibir data/status de expiração na listagem e rejeitar convites expirados no servidor com mensagem clara em pt-BR.
  - Garantir **botão para copiar o código** de cada convite ativo com feedback visual de confirmação (`Copiado`).

**Fora:**
- Alterações no modelo de dados financeiros do usuário "Seu Zé" (coberto na Spec 026).
- Envio automático de e-mail com o convite.

## Glossário

- **Convite expirado:** código de convite cuja data/hora `expires_at` já foi ultrapassada no servidor (UTC), não podendo mais ser usado para entrar como "Seu Zé" nem para criar conta.

## US-1 — Melhorias de usabilidade na tela de Login

Como usuário, quero visualizar a senha digitada e acessar facilmente as opções "Convite" e "Esqueci minha senha" lado a lado para ter um login mais claro e rápido.

**Critérios de aceite**
- [ ] O campo de senha na tela de Login (e no formulário de criação de conta via convite) possui botão para alternar entre ocultar (`type="password"`) e exibir (`type="text"`) a senha, acessível por teclado e com `aria-label` claro.
- [ ] As ações **`Convite`** (anteriormente `"Tenho um código de convite"`) e **`Esqueci minha senha`** são exibidas **lado a lado** na tela de Login.
- [ ] Não existe botão `[Demo (Seu Zé)]` solto ou sem função na tela de Login.

## US-2 — Fluxo de Acesso por Convite com 2 opções e correção de erros

Como convidado, quero informar meu código de convite e escolher entre **Entrar** ou **Criar conta** lado a lado, recebendo mensagens claras em caso de erro e conseguindo entrar como "Seu Zé" com um convite válido.

**Critérios de aceite**
- [ ] Ao abrir o acesso por convite, existem **apenas 2 opções** de ação, exibidas em botões **lado a lado**: **`Entrar`** (acesso como "Seu Zé") e **`Criar conta`**.
- [ ] Ao informar um código inválido ou curto demais, a interface exibe apenas a mensagem tratada em pt-BR (ex.: `"Informe um código de convite válido."`), nunca um array JSON cru do Zod.
- [ ] Ao informar um convite válido e ativo e acionar **`Entrar`**, o usuário é autenticado corretamente como **"Seu Zé"** e redirecionado para a Home, sem o erro `"Não foi possível processar o convite."`.
- [ ] Ao tentar usar um convite expirado, o servidor rejeita com mensagem clara em pt-BR (ex.: `"Este código de convite expirou."`).

## US-3 — Expiração de convites e botão de copiar código em Configurações

Como administrador (`daniloschleu@gmail.com`), quero definir o tempo de expiração ao criar um convite e copiar o código com um clique para controlar o acesso temporário de convidados.

**Critérios de aceite**
- [ ] Ao criar um novo convite em Configurações, o administrador informa o **tempo de expiração** (obrigatório, com atalhos rápidos como 24h / 7 dias / 30 dias e opção customizada).
- [ ] A tabela/lista de convites exibe a data/hora de expiração (em `America/Fortaleza`) e indica visualmente quando um convite está **Expirado**.
- [ ] Cada convite listado possui um botão dedicado para **copiar o código** para a área de transferência com feedback visual de sucesso.

## Requisitos não funcionais

- **Segurança:** validação de expiração (`expires_at > now()`) feita obrigatoriamente no servidor (`api/invites.ts`) e reforçada no banco; `service_role` nunca exposta no cliente.
- **Acessibilidade:** toggle de senha operável por teclado com `aria-pressed` / `aria-label` atualizado.

## Premissas adotadas

1. Convites já existentes antes desta migração permanecem válidos ou recebem expiração padrão configurada na migração sem quebrar registros antigos.
2. O botão **`Entrar`** no fluxo de convite corresponde ao acesso demonstração **"Seu Zé"**.

## Histórico

- 0.1 — Rascunho inicial.
- 0.1 (aprovada) — Aprovada pelo usuário em 06/12/2026.
