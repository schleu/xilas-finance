# Xilas Finance

Controle financeiro pessoal: contas, categorias, recorrência automática, rendas, importação CSV/NFC-e e resumo mensal com gráficos.

**Stack:** React, TypeScript (strict), Tailwind, shadcn/ui, TanStack Query, Zod, Supabase (Postgres + Auth + RLS + pg_cron) · **Deploy:** Vercel · **Código:** GitHub

## Spec-Driven Development (SDD)

Nada é implementado sem spec aprovada e tarefa. Leia nesta ordem:

1. [`specs/constitution.md`](specs/constitution.md): princípios
2. [`specs/001-core/spec.md`](specs/001-core/spec.md): o quê e por quê
3. [`specs/001-core/plan.md`](specs/001-core/plan.md): arquitetura, modelo de dados e contratos
4. [`specs/001-core/tasks.md`](specs/001-core/tasks.md): tarefas e progresso
5. [`AGENTS.md`](AGENTS.md): regras para agents e humanos
6. [`specs/README.md`](specs/README.md): ciclo de vida das specs

## Setup local

Pré-requisitos: Node.js `>= 20` e Docker (para rodar o Supabase local).

```bash
npm install
cp .env.example .env.local   # preencha as variáveis abaixo
npm run db:start             # sobe o Supabase local (Postgres, Auth, Studio)
npm run db:reset             # aplica todas as migrações em supabase/migrations/
npm run dev                  # inicia o app em http://localhost:5173
```

### Comandos úteis

```bash
npm run check                # specs + typecheck + lint + testes (Vitest)
npm run check:specs          # valida a estrutura e portões do SDD
npm run build                # typecheck + build de produção
npx supabase test db         # executa a suíte pgTAP (RLS, funções e recorrência)
npm run db:lint              # valida o schema SQL
npm run db:push              # aplica migrações no projeto Supabase remoto
```

Para adicionar componentes shadcn/ui: `npx shadcn@latest add <componente>`.

## Variáveis de ambiente

Copie `.env.example` para `.env.local` (desenvolvimento) e configure as mesmas chaves na Vercel (Preview e Production).

### Cliente (públicas — prefixo `VITE_FINANCE_`)

| Variável | Descrição |
|---|---|
| `VITE_FINANCE_SUPABASE_URL` | URL do projeto Supabase |
| `VITE_FINANCE_SUPABASE_ANON_KEY` | Chave pública `anon` do Supabase (segurança garantida por RLS) |

### Servidor (Vercel Functions — **nunca** use `VITE_`)

| Variável | Obrigatória | Descrição |
|---|---|---|
| `FINANCE_SUPABASE_URL` | Sim | URL do projeto Supabase usada por `/api/nfe/parse` |
| `FINANCE_SUPABASE_ANON_KEY` | Sim | Chave `anon` usada junto ao JWT do usuário autenticado (nunca `service_role`) |
| `FINANCE_API_RATE_LIMIT_MAX` | Não | Limite de requisições por usuário na janela (padrão: `20`) |
| `FINANCE_API_RATE_LIMIT_WINDOW_SECONDS` | Não | Duração da janela em segundos (padrão: `3600` = 1h) |

> **Nunca** exponha `service_role` ou segredos de servidor no cliente, nem versione `.env` ou `.env.local`.

## Segurança e proteções automáticas

- **RLS ativa em todas as tabelas**, verificada por testes pgTAP (`supabase/tests/`) e auditoria automatizada (`api/securityAudit.test.ts`).
- **Rate limit distribuído no Postgres:** `/api/nfe/parse` usa a RPC atômica `check_api_rate_limit` sobre `public.api_rate_limits` (com fallback em memória apenas se a RPC estiver indisponível localmente).
- **Dados bancários protegidos:** banco, agência e conta são mascarados na listagem e nunca registrados em logs.
- **Erros padronizados:** todas as chamadas de API e Supabase retornam mensagens amigáveis em pt-BR via `src/lib/apiError.ts`.
- **CI / SDD PR:** `npm run check` e o workflow `SDD PR` validam tipos, lint, testes e atualização de `tasks.md` em todo Pull Request.
