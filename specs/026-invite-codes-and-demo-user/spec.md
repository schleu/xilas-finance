# Spec 026 — Usuário Demonstração ("Seu Zé") e Geração de Códigos de Convite pelo Admin

**Status:** implementada · **Versão:** 0.1 · **Foco:** o quê e por quê (sem decisões de implementação)

## Objetivo

Permitir que o administrador (`daniloschleu@gmail.com`) gere **códigos de convite** diretamente na tela de **Configurações** para compartilhar o Xilas Finance de forma controlada. Quem recebe um código pode escolher entre **explorar o aplicativo com o usuário demonstração "Seu Zé"** (já populado com dados fictícios dos últimos 3 meses) ou **criar uma conta própria zerada** sem nenhum vínculo aos dados do "Seu Zé", mantendo o controle de geração de convites restrito exclusivamente ao administrador.

## Escopo

**Dentro:**
- **Usuário demonstração "Seu Zé" com dados fictícios dos últimos 3 meses:**
  - Usuário dedicado com nome de exibição **"Seu Zé"**.
  - Seed idempotente de dados fictícios cobrindo os **últimos 3 meses** (despesas pagas, pendentes e vencidas em diferentes categorias/formas de pagamento, rendas fixas e variáveis, bancos fictícios e modelos pré-definidos), tudo em centavos inteiros e isolado por RLS.
- **Gerenciamento de códigos de convite em Configurações (exclusivo do Admin):**
  - Nova opção **Convites** na tela de **Configurações** (no grupo **Sistema**), visível e funcional **apenas** para o administrador (`daniloschleu@gmail.com`).
  - Permite gerar novos códigos de convite (com botão de copiar código/link), listar códigos gerados (status ativo/usado/revogado, data de criação) e revogar códigos ativos.
  - Nenhum outro usuário (incluindo "Seu Zé" e contas criadas via convite) pode visualizar a opção ou gerar códigos de convite (bloqueio na UI, na API e via RLS no banco).
- **Acesso do convidado com código de convite na tela de Login (`/login`):**
  - Opção **"Entrar com código de convite"** permitindo ao convidado escolher entre:
    1. **Acessar como "Seu Zé" (Demonstração):** valida o código no servidor e autentica diretamente na conta **"Seu Zé"** para explorar os dados dos últimos 3 meses.
    2. **Criar minha conta:** valida o código no servidor e cria uma conta nova (nome, e-mail e senha) completamente isolada, sem qualquer vínculo com os dados do **"Seu Zé"**.

**Fora:**
- Painel multi-admin ou delegação de permissão de convite a outros usuários.
- Envio automático de e-mail transacional com o código (o admin copia e envia manualmente).
- Reset automático periódico dos dados do "Seu Zé" (pode ser executado manualmente via script/seed quando desejado).

## Glossário

- **Admin:** usuário autenticado cujo e-mail é exatamente `daniloschleu@gmail.com` (case-insensitive).
- **Código de convite:** token curto e aleatório gerado pelo Admin (ex.: `XILAS-XXXX-XXXX`) que autoriza acesso demonstração ("Seu Zé") ou criação de conta própria.
- **Usuário "Seu Zé":** conta de demonstração populada com 3 meses de movimentações fictícias.

## US-1 — Usuário demonstração "Seu Zé" com 3 meses de dados fictícios

Como administrador, quero ter um usuário chamado "Seu Zé" com dados fictícios realistas dos últimos 3 meses para que convidados possam testar todas as telas (Home, Despesas, Rendas, gráficos) imediatamente.

**Critérios de aceite**
- [ ] Existe um usuário no sistema com `display_name = "Seu Zé"`.
- [ ] O usuário **"Seu Zé"** possui lançamentos fictícios de **despesas** (pagas, pendentes e ao menos uma atrasada, em múltiplas categorias e formas de pagamento) e **rendas** (fixas e variáveis) distribuídos pelos **últimos 3 meses**.
- [ ] Todos os valores monetários são armazenados em centavos inteiros e todos os dados pertencem exclusivamente ao `user_id` do "Seu Zé" (isolados via RLS).
- [ ] O seed de dados do "Seu Zé" é idempotente (executar novamente não duplica lançamentos).

## US-2 — Geração e gestão de códigos de convite exclusiva do Admin em Configurações

Como administrador (`daniloschleu@gmail.com`), quero gerar, copiar e revogar códigos de convite em Configurações, garantindo que nenhum outro usuário possa gerar convites.

**Critérios de aceite**
- [ ] Na tela de **Configurações**, apenas o usuário autenticado com e-mail `daniloschleu@gmail.com` visualiza a seção **Convites**.
- [ ] O admin consegue gerar um novo código de convite aleatório, copiá-lo com um clique, visualizar o histórico de códigos gerados e revogar um código ativo.
- [ ] Usuários que não são `daniloschleu@gmail.com` (incluindo "Seu Zé" e contas criadas por convite) **não veem** a seção **Convites** e recebem bloqueio de permissão (RLS + servidor) se tentarem listar ou gerar códigos.

## US-3 — Convidado acessar como "Seu Zé" ou criar conta própria com código de convite

Como convidado com um código de convite válido, quero escolher entre testar o sistema usando a conta "Seu Zé" ou criar minha própria conta zerada.

**Critérios de aceite**
- [ ] Na tela de `/login`, o usuário pode informar um código de convite válido e escolher entre:
  - **Acessar demonstração (Seu Zé):** autentica no sistema como **"Seu Zé"** exibindo seus dados dos últimos 3 meses.
  - **Criar nova conta:** solicita nome, e-mail e senha, valida com Zod, cria uma conta própria nova e autentica o usuário com dados zerados (apenas seeds padrão do onboarding), sem nenhum acesso aos dados do **"Seu Zé"**.
- [ ] Códigos inválidos, inexistentes ou revogados são rejeitados com mensagem clara em pt-BR, sem expor detalhes internos.
- [ ] Toda operação privilegiada (validação de convite anônima, login demo e criação de conta) ocorre exclusivamente no servidor (`service_role` nunca exposta no cliente).

## Requisitos não funcionais

- **Segurança (Constituição §3 e §4):** `service_role` usada apenas em rotas/funções de servidor; RLS ativa na tabela `invite_codes` restringindo acesso direto apenas ao e-mail admin `daniloschleu@gmail.com`; validação de senha forte e rate limit básico nas rotas públicas de convite.
- **Privacidade:** dados fictícios do "Seu Zé" nunca usam dados bancários reais de terceiros.
- **Isolamento:** contas novas criadas via convite herdam 0 registros do "Seu Zé", garantido por RLS (`user_id = auth.uid()`).

## Premissas adotadas

1. O mesmo código de convite ativo pode ser usado pelo convidado para testar como "Seu Zé" e, se gostar, criar sua conta própria (ou o admin pode revogar o código a qualquer momento em Configurações).
2. A verificação de administrador usa comparação normalizada (`lower(email) = 'daniloschleu@gmail.com'`) tanto na política RLS quanto no servidor e na UI.

## Histórico

- 0.1 — Rascunho inicial.
