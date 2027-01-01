# Spec 033 — Limpeza, Segurança (Upstash Redis), Code-Splitting e Padronização de Erros

**Status:** implementada · **Versão:** 1.1 · **Foco:** o quê e por quê (sem decisões de implementação)

## Objetivo

Reduzir superfície de ataque e tamanho do bundle removendo `xlsx`, o módulo de **Chat/LLM** e o fluxo de **Convites / "Seu Zé" / `/definir-senha`**, adicionando **rate limiting distribuído no próprio Supabase Postgres** nas APIs serverless, padronizando o **tratamento de erros da API** em pt-BR (incluindo Error Boundary) e aplicando **code-splitting** e **clean code** (remoção de código morto e duplicações).

## Escopo

**Dentro:**
- Remoção completa da dependência `xlsx` (importação passa a ser somente CSV).
- Remoção completa do fluxo de **códigos de convite**, usuário demonstração **"Seu Zé"** e rota **`/definir-senha`** (código, API, testes, migração de drop e specs antigas).
- Remoção completa do módulo de **Chat / LLM** (frontend, API, Edge Function, testes, migração de drop e specs antigas).
- Rate limiting distribuído via **Supabase Postgres** (RPC atômica + tabela com RLS) em `/api/nfe/parse`, sem dependências externas nem contas extras.
- Tratamento padronizado e amigável de erros de API/Postgres em pt-BR em todos os serviços de `src/features/*/api/*.ts`, além de `AppErrorBoundary` na raiz.
- Code-splitting das rotas com `React.lazy` + `Suspense`, tuning do `QueryClient`, eliminação de warnings de lint (`react-refresh/only-export-components`) e remoção de código morto/duplicado.

**Fora:**
- Alterações nos fluxos de negócio da Home (skeleton/textos dinâmicos) e atomicidade da recorrência (serão discutidos em outra spec).

## Glossário

- **Rate limiter distribuído:** controle de taxa de requisições compartilhado entre instâncias serverless via Upstash Redis.
- **Erro amigável:** mensagem clara em pt-BR sem expor stack trace, códigos internos ou mensagens cruas do Postgres.

## US-1 — Remoção de `xlsx` (importação somente CSV)

Como responsável pelo projeto, quero remover a biblioteca vulnerável `xlsx` mantendo apenas importação CSV validada para eliminar a vulnerabilidade alta em produção e reduzir o bundle.

**Critérios de aceite**
- [ ] `xlsx` e `cn` não estão mais em `package.json`.
- [ ] `CsvImportDialog` aceita apenas `.csv` e exibe mensagens claras em pt-BR para formatos não suportados.
- [ ] `npm audit --omit=dev` não reporta vulnerabilidades.

## US-2 — Remoção de convites, "Seu Zé" e `/definir-senha`

Como responsável pelo projeto, quero remover o fluxo de códigos de convite, usuário demonstração "Seu Zé" e rota `/definir-senha` para simplificar autenticação e eliminar uso desnecessário de `service_role`.

**Critérios de aceite**
- [ ] Não existem mais `src/features/invites/`, `api/invites.ts`, `scripts/seed-demo-user.mjs`, `SetPasswordPage.tsx`, rota `/definir-senha` nem aba "Convites" em Configurações.
- [ ] `LoginPage` exibe apenas login por e-mail/senha (com toggle de senha) e "Esqueci minha senha".
- [ ] Existe migração SQL para remover `invite_codes` e `is_invite_admin()`.
- [ ] Specs 026 e 027 removidas.

## US-3 — Remoção do Chat / LLM

Como responsável pelo projeto, quero remover todo o módulo de Chat e integrações com LLM para reduzir complexidade, superfície de ataque e peso do repositório.

**Critérios de aceite**
- [ ] Não existem mais `src/features/chat/`, `api/chat.ts`, `api/_llm/`, `supabase/functions/chat/`, rota `/chat` nem aba "Chat" em Configurações.
- [ ] `AppLayout` exibe apenas os 4 links principais (Início, Despesas, Rendas, Configurações).
- [ ] Existe migração SQL para remover `chat_messages`, `chat_conversations`, `chat_quick_prompts` e remover o seed de `chat_quick_prompts` de `handle_new_user()`.
- [ ] Specs 004, 008, 015 e `research-llm.md` removidas.

## US-4 — Rate limit distribuído no Supabase Postgres

Como responsável pela segurança, quero proteger `/api/nfe/parse` com rate limiting distribuído e atômico no próprio Supabase Postgres para evitar abuso entre instâncias serverless sem depender de serviços externos.

**Critérios de aceite**
- [ ] `/api/nfe/parse` aplica rate limit por usuário autenticado via RPC `check_api_rate_limit` e retorna HTTP `429` com mensagem amigável quando excedido.
- [ ] A tabela `public.api_rate_limits` tem RLS ativa permitindo apenas `SELECT` próprio; escrita direta é bloqueada e feita apenas pela RPC `SECURITY DEFINER`.
- [ ] Se a RPC estiver indisponível ou não houver cliente Supabase, usa fallback em memória.
- [ ] Nenhuma dependência `@upstash/*` permanece em `package.json`.

## US-5 — Tratamento unificado de erros da API e Error Boundary

Como usuário, quero ver mensagens claras em pt-BR sempre que uma chamada falhar ou a aplicação não estiver configurada, nunca erros técnicos crus ou tela em branco.

**Critérios de aceite**
- [ ] Existe helper único `src/lib/apiError.ts` com mapeamento amigável de erros PostgREST, HTTP e rede.
- [ ] Todos os arquivos `src/features/*/api/*.ts` tratam erros via `mapPostgrestError` sem expor `error.message` cru do Postgres.
- [ ] Existe `AppErrorBoundary` envolvendo o app com fallback acessível em pt-BR e botão para recarregar.

## US-6 — Code-splitting, performance e Clean Code

Como usuário e mantenedor, quero carregamento inicial mais leve e código sem duplicações ou artefatos mortos.

**Critérios de aceite**
- [ ] Todas as rotas de página usam `React.lazy` + `Suspense`.
- [ ] `QueryClient` configurado com `staleTime` e `refetchOnWindowFocus: false`.
- [ ] Helpers de autenticação Supabase do backend centralizados em `api/_auth.ts` e chamadas `/api/nfe/parse` centralizadas em `src/features/bills/api/nfeApi.ts`.
- [ ] Código morto (`CardInvoiceEntriesSection.tsx`, `PlaceholderPage.tsx`, helpers legados de fatura em `billItemsApi.ts`) removido.
- [ ] `eslint` termina com **0 erros e 0 warnings**.

## Requisitos não funcionais

- **Segurança (Constituição §3 e §4):** nenhuma chave de servidor em `src/` ou `VITE_`; regex de auditoria RLS atualizada para cobrir `CREATE TABLE IF NOT EXISTS`.
- **Acessibilidade:** fallback de carregamento (`Suspense`) e `AppErrorBoundary` com `role="status"` / `role="alert"`.
- **Qualidade:** `npm run check` e `npm run build` verdes.

## Premissas adotadas

1. O usuário aprovou explicitamente a remoção física (incluindo migração `DROP TABLE` e exclusão das specs antigas) de Chat e Convites, bem como a remoção de `/definir-senha`.
2. O usuário aprovou esta spec (`Status: aprovada`) para execução imediata das tarefas.

## Histórico

- 1.0 — Criada e aprovada pelo usuário para execução das melhorias priorizadas (itens 2, 3 e 5).
- 1.1 — Substituído Upstash Redis por rate limit distribuído atômico no Supabase Postgres (`public.api_rate_limits` + RPC `check_api_rate_limit`), evitando compartilhamento de cota gratuita com outro projeto.
