# Plano técnico 026 — Usuário Demonstração ("Seu Zé") e Geração de Códigos de Convite pelo Admin

Deriva de `spec.md` e `specs/constitution.md`.

## 1. Arquitetura e decisões

| Tema | Decisão | Motivo |
|---|---|---|
| Tabela `invite_codes` | Criar `public.invite_codes` com `code` único, `created_by`, `is_active`, `used_count`, `revoked_at`, `created_at` e RLS permitindo acesso direto apenas quando `lower(coalesce((select auth.jwt()) ->> 'email', '')) = 'daniloschleu@gmail.com'`. | Garante no banco de dados (além da UI e API) que somente o admin pode ler, criar ou revogar códigos. |
| Operações de convidado no servidor | Criar Edge Function / Vercel Function dedicada (`supabase/functions/invites/index.ts` ou `api/invites/*.ts`) usando `FINANCE_SUPABASE_SERVICE_ROLE_KEY` apenas no servidor para: (a) autenticar como "Seu Zé" mediante código válido; (b) criar nova conta via `auth.admin.createUser` mediante código válido. | Respeita integralmente a Constituição §4 (`service_role` nunca no bundle do cliente) e mantém o cadastro público fechado (só funciona com código válido). |
| Login como "Seu Zé" | Armazenar `FINANCE_DEMO_USER_EMAIL` (ex.: `seuze@demo.xilas.local`) e `FINANCE_DEMO_USER_PASSWORD` (ou gerar sessão via `auth.admin.generateLink({ type: 'magiclink' })` + `verifyOtp`) exclusivamente no servidor; o cliente nunca conhece a senha do "Seu Zé". | Impede acesso à conta demonstração sem um código de convite válido e permite revogação instantânea pelo admin. |
| Seed idempotente do "Seu Zé" | Criar script/função de seed (`scripts/seed-demo-user.mjs` e/ou migração/RPC admin) que cria/localiza o usuário "Seu Zé" e insere dados fictícios realistas relativos aos últimos 3 meses (despesas, rendas, bancos fictícios) de forma idempotente. | Permite criar e reexecutar o ambiente demo em qualquer instância Supabase sem duplicar dados. |
| UI em Configurações e Login | Em `SettingsPage.tsx` (grupo **Sistema**), exibir item **Convites** (`InvitesSection.tsx`) apenas quando `isAdminEmail(session?.user?.email)` for verdadeiro. Em `LoginPage.tsx`, adicionar modo `"invite"` com escolha entre **"Entrar como Seu Zé (Demonstração)"** e **"Criar minha conta"**. | Experiência direta e clara para admin e convidado. |

## 2. Modelo de dados

Nova migração em `supabase/migrations/`:
- `public.invite_codes`:
  - `id uuid primary key default gen_random_uuid()`
  - `code text not null unique check (char_length(btrim(code)) between 6 and 32)`
  - `created_by uuid not null references auth.users (id) on delete cascade default auth.uid()`
  - `is_active boolean not null default true`
  - `demo_uses integer not null default 0`
  - `signup_uses integer not null default 0`
  - `revoked_at timestamptz`
  - `created_at timestamptz not null default now()`
- Índice `invite_codes_code_active_idx on public.invite_codes (code) where is_active = true`.

## 3. Segurança (RLS)

- `alter table public.invite_codes enable row level security;`
- Função auxiliar `public.is_invite_admin()` (`stable`, `security invoker`, `set search_path = ''`) retornando `lower(coalesce((select auth.jwt()) ->> 'email', '')) = 'daniloschleu@gmail.com'`.
- Políticas `select`, `insert`, `update`, `delete` para `authenticated` condicionadas a `public.is_invite_admin()`.
- Endpoints públicos de consumo de convite aplicam validação Zod, normalização do código e rate limit por IP/código.

## 4. Contratos (API, funções, ferramentas)

- `src/features/invites/schemas/inviteSchemas.ts`: schemas Zod `inviteCodeSchema`, `inviteDemoLoginSchema`, `inviteSignupSchema`.
- `src/features/invites/api/invitesApi.ts`: `isAdminEmail(email)`, `listInviteCodes()`, `createInviteCode()`, `revokeInviteCode(id)`, `loginDemoWithInvite(code)`, `registerWithInvite(payload)`.
- `api/invites.ts` (ou Edge Function `supabase/functions/invites/index.ts`): `POST` com ação `demo_login` ou `register`, validando `invite_codes` via `service_role`.

## 5. Riscos e mitigações

- **Risco:** Usuário convidado tentar acessar ou gerar convites manipulando a URL `?aba=convites`.
  - **Mitigação:** `SettingsPage` ignora `aba=convites` para não-admin (redirecionando para `aparencia`) e a RLS do Postgres bloqueia qualquer operação em `invite_codes`.
- **Risco:** Dados do "Seu Zé" ficarem defasados com o passar dos meses.
  - **Mitigação:** O script de seed calcula dinamicamente as datas relativas aos últimos 3 meses a partir da data de execução e limpa/substitui os registros demo de forma idempotente.
- **Risco:** Vazamento de `service_role` ou credenciais demo no frontend.
  - **Mitigação:** Manter `FINANCE_SUPABASE_SERVICE_ROLE_KEY` e credenciais demo apenas em variáveis de servidor (sem prefixo `VITE_`), validado por `api/securityAudit.test.ts`.

## 6. Mapeamento spec → plano

| Spec | Onde é atendida |
|---|---|
| US-1 | `scripts/seed-demo-user.mjs` (criação do usuário "Seu Zé" e seed idempotente dos últimos 3 meses em centavos inteiros) |
| US-2 | Migração `invite_codes` + RLS `is_invite_admin()`, `src/features/invites/*`, `InvitesSection.tsx` e `SettingsPage.tsx` |
| US-3 | Endpoint servidor de convites (`api/invites.ts` / Edge Function), `inviteSchemas.ts` e novo modo `"invite"` em `src/features/auth/components/LoginPage.tsx` |
