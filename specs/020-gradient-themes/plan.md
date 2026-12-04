# Plano técnico 020 — Temas de Gradiente (Coleção Folder Papers)

Deriva de `spec.md` e `specs/constitution.md`.

## 1. Arquitetura e decisões

| Tema | Decisão | Motivo |
|---|---|---|
| Catálogo centralizado | Criar `src/app/gradientThemes.ts` exportando `GRADIENT_THEMES` (lista imutável dos 20 temas com `id`, `name`, `colorScheme: "light" \| "dark"`, `stops: readonly [string, string, string, string]` e tokens CSS derivados) e helper `isGradientThemeId`. | Fonte única de verdade para o provider, seletor visual, validação de `localStorage` e testes de contraste. |
| Extensão do contexto de tema | Estender `ThemePreference` e `ResolvedTheme` em `src/app/themeContext.ts` para aceitar os 20 `GradientThemeId` além dos temas base (`light`, `dark`, `system`). | Mantém a mesma API `useTheme()` e a mesma chave `THEME_STORAGE_KEY` (`xilas-theme`) sem quebrar consumidores existentes. |
| Aplicação no DOM | Em `ThemeProvider.tsx`, definir `document.documentElement.dataset.theme = resolvedTheme` (removendo quando for tema base padrão), aplicar a classe `.dark` quando o tema resolvido tiver `colorScheme === "dark"`, e ajustar `root.style.colorScheme`. | Preserva `@custom-variant dark (&:is(.dark *))` do Tailwind e permite estilização limpa por `[data-theme="<id>"]` em `src/index.css`. |
| Mapeamento de tokens CSS | Definir blocos `[data-theme="<id>"]` em `src/index.css` derivando `--background`, `--card`, `--popover`, `--foreground`, `--primary`, `--secondary`, `--muted`, `--accent`, `--border`, `--ring` e `--chart-1..5` a partir das 4 paradas do tema, preservando contraste WCAG AA e tokens `--income` / `--expense`. | Troca instantânea sem JS inline complexo e sem custo de re-renderização de árvore. |
| Seletor visual | Criar `src/features/settings/components/GradientThemePicker.tsx` e renderizá-lo na aba `aparencia` de `SettingsPage.tsx` abaixo do `ThemeToggle` dos temas base. | Mantém `ThemeToggle` compacto para temas base e oferece visualização rica (gradiente + 4 swatches + nome) para os 20 temas. |

## 2. Modelo de dados

Sem alterações de banco de dados. A preferência continua persistida apenas no `localStorage` (`xilas-theme`).

## 3. Segurança (RLS)

Sem alterações de RLS ou endpoints. Nenhum dado sensível envolvido.

## 4. Contratos (API, funções, ferramentas)

- `GradientThemeId`: união literal dos 20 IDs (`"ultraviolet" | "rose" | "dusk" | "sunset" | "tangerine" | "amber" | "candy" | "blush" | "reef" | "lagoon" | "neon" | "ember" | "peach" | "sky" | "mint" | "horizon" | "lime" | "orchid" | "citrus" | "absinthe"`).
- `GradientThemeDefinition`: `{ id: GradientThemeId; name: string; colorScheme: "light" | "dark"; stops: readonly [string, string, string, string] }`.
- `ThemePreference = "light" | "dark" | "system" | GradientThemeId` (compatível com eventual inclusão de `"desert"` da Spec 017).

## 5. Riscos e mitigações

| Risco | Mitigação |
|---|---|
| Baixo contraste em temas muito vibrantes ou claros (ex.: `tangerine`, `candy`, `peach`, `citrus`, `lime`) | Classificar `colorScheme` explicitamente por tema, derivar superfícies/textos com alto contraste e adicionar teste unitário verificando razão de contraste WCAG AA para os 20 temas. |
| Conflito futuro com a Spec 017 (`desert`) | Usar `data-theme` para temas de gradiente e manter `isThemePreference` extensível sem acoplamento rígido. |
| Quebra em testes existentes de `ThemeProvider` / `ThemeToggle` / `SettingsPage` | Manter intactos os rótulos e comportamento dos temas base (`Claro`, `Escuro`, `Sistema`) e adicionar novos testes dedicados. |

## 6. Mapeamento spec → plano

| Spec | Onde é atendida |
|---|---|
| US-1 | `src/app/gradientThemes.ts`, `src/app/themeContext.ts`, `src/app/ThemeProvider.tsx`, `src/index.css` |
| US-2 | `src/features/settings/components/GradientThemePicker.tsx`, `src/features/settings/components/SettingsPage.tsx` |
