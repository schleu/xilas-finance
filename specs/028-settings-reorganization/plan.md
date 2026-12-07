# Plano técnico 028 — Configurações: Reorganização de Menus, Bancos (Método), Categorias de Renda e Modelos

Deriva de `spec.md` e `specs/constitution.md`.

## 1. Arquitetura e decisões

| Tema | Decisão | Motivo |
|---|---|---|
| Grupo do menu | Renomear label do grupo `"Sistema"` para `"Configurações Gerais"` e mover item `bancos` em `SettingsPage.tsx` | Centraliza configurações transversais sem quebrar URL `?aba=bancos` |
| Métodos do banco | Adicionar coluna `supports_credit boolean not null default false` (mantendo `supports_debit` / `is_direct_debit` existente) em `public.banks` | Preserva dados existentes de débito e habilita exibir Débito, Crédito ou ambos |
| Categorias de renda | Permitir `UPDATE` de nome em todas as linhas do usuário em `income_types` e remover bloqueio de UI baseado em `is_default` | Atende US-3 sem alterar schema destrutivamente |
| Título "Modelos" | Atualizar rótulos em `SettingsPage.tsx` e `BillPresetsSection.tsx` | Consistência visual com Despesas (Spec 031) |

## 2. Modelo de dados

- Migração em `supabase/migrations/`:
  - `ALTER TABLE public.banks ADD COLUMN IF NOT EXISTS supports_credit boolean NOT NULL DEFAULT false;`
  - Verificar política RLS de `UPDATE` em `public.income_types` para garantir que o usuário possa editar o nome de qualquer linha com `user_id = (select auth.uid())` (independente de `is_default`).

## 3. Segurança (RLS)

- `public.banks` e `public.income_types` mantêm RLS ativa com `user_id = (select auth.uid())`.
- Nenhuma política permite acesso cruzado entre usuários.

## 4. Contratos (API, funções, ferramentas)

- `src/features/banks/schemas/bankSchema.ts`: incluir booleano para método Crédito (além de Débito).
- `src/features/banks/api/banksApi.ts` e `BanksSection.tsx`: enviar/ler ambos os flags e renderizar coluna **"Método"** (`Débito`, `Crédito`, `Débito, Crédito` ou `—`).
- `src/features/incomes/api/incomesApi.ts` e `IncomeTypesSection.tsx`: adicionar `updateIncomeType(id, name)`, remover restrição de edição/badge `"Padrão"` e renomear seção para **"Categorias"**.

## 5. Riscos e mitigações

- **Rendas existentes referenciando nome de `income_type`:** se `incomes` armazena `income_type_id` (FK), editar o nome em `income_types` atualiza automaticamente; se armazena texto, sincronizar ou validar em `incomesApi.ts` durante a implementação.

## 6. Mapeamento spec → plano

| Spec | Onde é atendida |
|---|---|
| US-1 | `src/features/settings/components/SettingsPage.tsx` |
| US-2 | `supabase/migrations/*_banks_credit_method.sql`, `src/features/banks/schemas/bankSchema.ts`, `src/features/banks/components/BanksSection.tsx` |
| US-3 | `src/features/incomes/api/incomesApi.ts`, `src/features/incomes/components/IncomeTypesSection.tsx`, `src/features/settings/components/SettingsPage.tsx` |
| US-4 | `src/features/settings/components/SettingsPage.tsx`, `src/features/bills/components/BillPresetsSection.tsx` |
