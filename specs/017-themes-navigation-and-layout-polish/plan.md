# Plano técnico 017 — Temas (Claro, Deserto, Escuro), Botão de Tema no Topo, Rodapé Social e Refinos de Layout

Deriva de `spec.md` e `specs/constitution.md`.

## 1. Arquitetura e decisões

| Tema | Decisão | Motivo |
|---|---|---|
| Suporte a 3 temas | Estender `ThemePreference = "light" \| "desert" \| "dark" \| "system"` e `ResolvedTheme = "light" \| "desert" \| "dark"` em `src/app/themeContext.ts` e `ThemeProvider.tsx`, aplicando classe `.dark` ou `.desert` em `document.documentElement` e `colorScheme` (`dark` para escuro, `light` para claro e deserto). | Mantém compatibilidade com `@custom-variant dark (&:is(.dark *))` do Tailwind e isola a paleta Deserto em `.desert` no `src/index.css`. |
| Paletas CSS | Mover a paleta terrosa/oliva atual de `:root` para `.desert`, definir a nova paleta azul/esmeralda (`#c6eaff`, `#0bb2ff`, `#e8eaf0`, `#e9fcfb`, `#1c1930`, `#0f2000`, `#1E6B3D`) em `:root` e manter `.dark` com contraste aprimorado. | Garante troca instantânea sem recarregar a página e preserva tokens semânticos `--income` / `--expense`. |
| Botão de tema no topo | Adicionar `IconTooltipButton` (Sol/Lua) ao lado do avatar em `src/app/AppLayout.tsx`, alternando entre `dark` e `light` (ou último tema claro ativo). | Mantém o cabeçalho limpo apenas com ícone e tooltip acessível. |
| Rodapé social | Adicionar `<footer>` no final de `src/app/AppLayout.tsx` (com layout `flex min-h-screen flex-col` e `<main className="flex-1">`) contendo links com ícones para LinkedIn, Portfólio e GitHub. | Mantém o rodapé sempre ancorado na base da página em todas as rotas autenticadas. |
| Refinos Home / Despesas / Configurações | Aplicar `font-bold text-foreground` nos `CardTitle` da `DashboardPage`, alinhar `MonthNavigator` com `justify-end`, remover `<CardHeader>` com `"Lançamentos"` e trocar botão `"Limpar filtros"` por `IconTooltipButton` em `BillsPage`, e mover `aparencia` para o índice 0 de `TABS` em `SettingsPage`. | Alterações cirúrgicas sem impacto em lógica de negócio. |

## 2. Modelo de dados

Sem alterações de banco de dados.

## 3. Segurança (RLS)

Sem alterações de RLS. Links externos usam `rel="noopener noreferrer"`.

## 4. Contratos (API, funções, ferramentas)

- `ThemePreference = "light" | "desert" | "dark" | "system"` em `src/app/themeContext.ts`.

## 5. Riscos e mitigações

| Risco | Mitigação |
|---|---|
| Testes existentes (`ThemeProvider.test.tsx`, `ThemeToggle.test.tsx`, `SettingsPage.test.tsx`, `BillsPage.test.tsx`) esperarem o comportamento anterior | Atualizar os testes correspondentes junto com cada tarefa mantendo cobertura de regressão. |

## 6. Mapeamento spec → plano

| Spec | Onde é atendida |
|---|---|
| US-1 | `src/index.css`, `src/app/themeContext.ts`, `src/app/ThemeProvider.tsx`, `src/app/ThemeToggle.tsx`, `src/app/AppLayout.tsx` |
| US-2 | `src/app/AppLayout.tsx` |
| US-3 | `src/features/dashboard/components/DashboardPage.tsx`, `src/features/bills/components/BillsPage.tsx`, `src/features/settings/components/SettingsPage.tsx` |
