# Constituição — Xilas Finance

Princípios que valem para toda spec, plano e tarefa. Mudou um princípio? Atualize aqui primeiro.

## Stack

- **Frontend:** React + TypeScript (strict), Tailwind, shadcn/ui
- **Backend/dados:** Supabase (Postgres, Auth, Row Level Security)
- **Rate limit:** controle atômico distribuído no próprio Supabase Postgres (`public.api_rate_limits` + RPC `check_api_rate_limit`), com fallback em memória para desenvolvimento/CI
- **Hospedagem:** Vercel (previews por PR, produção na `main`)
- **Versionamento:** GitHub, branches curtas, Conventional Commits

## Princípios

1. **Spec primeiro.** Nenhuma feature é implementada sem spec aprovada em `specs/`. Código diverge da spec? Corrija a spec ou o código, nunca deixe os dois desalinhados.
2. **Dinheiro nunca é float.** Valores monetários são armazenados como inteiros em centavos (ou `numeric` no Postgres) e formatados só na UI.
3. **Segurança por padrão.** RLS ativo em todas as tabelas; cada linha pertence a um `user_id`. Dados bancários (banco, agência, conta) são tratados como sensíveis e nunca registrados em logs.
4. **Chaves só no servidor.** Segredos (`service_role` e quaisquer credenciais de servidor) ficam em variáveis de ambiente da Vercel, nunca no bundle do cliente.
5. **Erros tratados e amigáveis.** Erros de API, rede e Postgres são convertidos em mensagens claras em pt-BR por um helper único (`src/lib/apiError.ts`), sem expor detalhes internos na interface.
6. **Validação única.** Os mesmos schemas Zod validam formulários e endpoints da API.
7. **Componentes simples.** Preferir componentes shadcn existentes; lógica de dados em hooks/serviços, não em componentes de UI.
8. **Testável.** Cada critério de aceite da spec vira pelo menos um teste (unitário, de componente ou e2e).
9. **Pequeno e verificável.** Tarefas cabem em um PR pequeno e têm um critério de pronto objetivo.
10. **Acessível e responsivo.** Mobile-first; contraste e navegação por teclado nos componentes interativos.

## Governança do SDD

- Ordem de autoridade: constituição > spec > plano > tarefas > código.
- Só humanos aprovam specs (`Status: aprovada`) e alteram esta constituição; agents propõem.
- Toda mudança de código de comportamento aponta para uma tarefa (`T-NN`) e uma spec (`Spec:` / `Task:` no PR).
- Regras operacionais para agents estão em `AGENTS.md`; o verificador é `npm run check:specs`.

## Convenções

- Pastas: `src/features/<feature>/{components,hooks,api,schemas}`
- Nomes de tabela em `snake_case`, plural; migrações versionadas em `supabase/migrations`
- Idioma da UI: pt-BR; código e commits em inglês
- Moeda padrão: BRL; datas em `America/Fortaleza` na exibição, UTC no banco

## Definição de pronto

- Critérios de aceite da spec atendidos e testados
- Sem erros de TypeScript/lint; build da Vercel verde
- RLS verificada para qualquer tabela nova ou alterada
- Spec e plano atualizados se algo mudou
