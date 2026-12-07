# Plano técnico 027 — Login, Acesso por Convite, Expiração e Correções do "Seu Zé"

Deriva de `spec.md` e `specs/constitution.md`.

## 1. Arquitetura e decisões

| Tema | Decisão | Motivo |
|---|---|---|
| Toggle de senha | Componente reutilizável ou input com botão `Eye`/`EyeOff` em `LoginPage.tsx` (e cadastro por convite) | Melhora usabilidade mantendo acessibilidade |
| Tratamento de erros Zod | Extrair `error.issues[0]?.message` (nunca `error.message` serializado de `ZodError`) na UI e na API | Evita exibir JSON cru `[ { "origin": "string", ... } ]` |
| Correção do login "Seu Zé" | Auditar e corrigir fluxo em `api/invites.ts` (validação de `expires_at`, geração de sessão/link mágico ou signIn do usuário demo e resposta HTTP) e consumo em `src/features/invites/api/invitesApi.ts` | Resolve o erro `"Não foi possível processar o convite."` com convite válido |
| Expiração de convite | Adicionar coluna `expires_at timestamptz` em `public.invite_codes` e seletor de expiração em `InvitesSection.tsx` | Garante controle temporal de convites validado no servidor |

## 2. Modelo de dados

- Migração em `supabase/migrations/`:
  - `ALTER TABLE public.invite_codes ADD COLUMN IF NOT EXISTS expires_at timestamptz;`
  - Validação no servidor (`api/invites.ts`): rejeitar convite se `expires_at IS NOT NULL AND expires_at <= now()`.

## 3. Segurança (RLS)

- Políticas RLS existentes em `public.invite_codes` (restritas a `lower(auth.jwt()->>'email') = 'daniloschleu@gmail.com'`) permanecem inalteradas.
- Validação de convite anônima, expiração e autenticação demo ocorrem exclusivamente em `api/invites.ts` usando `service_role` no servidor.

## 4. Contratos (API, funções, ferramentas)

- `src/features/invites/schemas/inviteSchemas.ts`:
  - `createInviteSchema`: incluir `expiresInHours` ou `expiresAt` validado com Zod.
  - Helper de formatação de erro Zod retornando apenas a primeira mensagem amigável em pt-BR.
- `api/invites.ts`:
  - `POST /api/invites` (admin): persiste `expires_at` calculado/validado.
  - `POST /api/invites` (ação demo / signup): valida `revoked_at IS NULL` e `expires_at > now()`, retorna erro 400 amigável se expirado, e corrige autenticação do usuário `"Seu Zé"`.

## 5. Riscos e mitigações

- **Erro silencioso na criação de sessão do "Seu Zé":** cobrir com teste unitário/integração em `api/invites.test.ts` validando o caminho feliz e o caminho de convite expirado.
- **Clipboard indisponível em navegadores sem HTTPS local:** tratar falha do `navigator.clipboard.writeText` com fallback amigável.

## 6. Mapeamento spec → plano

| Spec | Onde é atendida |
|---|---|
| US-1 | `src/features/auth/components/LoginPage.tsx` |
| US-2 | `src/features/auth/components/LoginPage.tsx`, `src/features/invites/api/invitesApi.ts`, `api/invites.ts` |
| US-3 | `supabase/migrations/*_invite_expiration.sql`, `src/features/invites/schemas/inviteSchemas.ts`, `src/features/invites/components/InvitesSection.tsx`, `api/invites.ts` |
