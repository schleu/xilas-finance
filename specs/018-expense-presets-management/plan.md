# Plano técnico 018 — Modelos Pré-definidos de Despesas (Ícones com Tooltip, Reset e Gestão em Configurações)

Deriva de `spec.md` e `specs/constitution.md`.

## 1. Arquitetura e decisões

| Tema | Decisão | Motivo |
|---|---|---|
| Persistência de modelos | Criar tabela `public.bill_presets` no Postgres com RLS (`user_id = auth.uid()`), seed dos 4 modelos padrão no `handle_new_user()` e backfill para usuários existentes. | Permite gerenciamento completo em Configurações sincronizado entre dispositivos, mantendo segurança por RLS. |
| Catálogo de ícones | Definir enum/mapa fechado de ícones Lucide seguros (`droplets`, `zap`, `flame`, `credit-card`, `home`, `wifi`, `shopping-cart`, `car`, `heart`, `tag`) em `src/features/bills/schemas/billPresetSchema.ts`. | Evita strings arbitrárias e garante renderização previsível nos botões com tooltip. |
| Reset ao trocar modelo | Em `BillForm`, ao aplicar um preset, resetar explicitamente `description`, `company`, `storeId`, `categoryId`, `amountText`, `paymentType`, `bankId`, `bank`, `agency`, `accountNumber`, `dueDate` (hoje), `referenceMonth` (mês atual), `status` (`pending`), `paidAt`, `recurring`, `nfeUrl` e `subItems` antes de aplicar os campos do preset. | Impede vazamento de estado entre modelos (ex.: dados de débito ou cartão ficando presos após trocar de modelo). |
| Validação única | Criar `billPresetSchema` com Zod em `src/features/bills/schemas/billPresetSchema.ts`, reutilizado no modal de Configurações e na API. | Segue o Princípio 6 da Constituição. |

## 2. Modelo de dados

Tabela `public.bill_presets`:
- `id uuid primary key default gen_random_uuid()`
- `user_id uuid not null references auth.users(id) on delete cascade default auth.uid()`
- `label text not null` (1..80 chars)
- `icon text not null default 'tag'`
- `description text not null` (1..120 chars)
- `company text`
- `category_id uuid references public.categories(id) on delete set null`
- `payment_type public.payment_type not null default 'pix'`
- `is_default boolean not null default false`
- `created_at timestamptz not null default now()`
- `updated_at timestamptz not null default now()`

## 3. Segurança (RLS)

- `alter table public.bill_presets enable row level security;`
- Políticas `select`, `insert`, `update`, `delete` restritas a `user_id = (select auth.uid())`.
- Validar que `category_id`, quando informado, pertence ao usuário autenticado.

## 4. Contratos (API, funções, ferramentas)

- `src/features/bills/api/billPresetsApi.ts`: `listBillPresets`, `createBillPreset`, `updateBillPreset`, `deleteBillPreset`.
- `src/features/bills/hooks/useBillPresets.ts`: hooks React Query (`BILL_PRESETS_QUERY_KEY`).
- `src/features/bills/components/BillPresetsSection.tsx`: seção de gerenciamento em Configurações.

## 5. Riscos e mitigações

| Risco | Mitigação |
|---|---|
| Usuário ainda sem a migration aplicada em ambiente local/testes | Fallback gracioso no `BillForm`: se `presets` não for passado ou estiver vazio, continuar exibindo os 4 modelos padrão locais sem quebrar a tela. |

## 6. Mapeamento spec → plano

| Spec | Onde é atendida |
|---|---|
| US-1 | `src/features/bills/components/BillForm.tsx`, `src/features/bills/schemas/billPresetSchema.ts` |
| US-2 | `supabase/migrations/*_bill_presets.sql`, `src/features/bills/api/billPresetsApi.ts`, `src/features/bills/hooks/useBillPresets.ts`, `src/features/bills/components/BillPresetsSection.tsx`, `src/features/settings/components/SettingsPage.tsx` |
