# Tarefas 020 — Temas de Gradiente (Coleção Folder Papers)

Cada tarefa cabe em um PR pequeno. `[P]` = pode rodar em paralelo. `Dep:` = depende de.
Formato obrigatório: `- [ ] **T-NN Título.** Descrição. *Dep:* T-XX. *Pronto:* critério verificável.`

## Fase 0 — Fundação (Catálogo e Motor de Temas)

- [x] **T-01 Criar catálogo tipado dos 20 temas de gradiente.** Adicionar `src/app/gradientThemes.ts` com os 20 temas (`ultraviolet` até `absinthe`), suas 4 paradas de cor exatas (`0%`, `33%`, `67%`, `100%`), classificação `colorScheme` (`light` | `dark`) e helper `isGradientThemeId`. *Pronto:* testes unitários validam os 20 IDs únicos, os 80 códigos hexadecimais exatos da spec e a função `isGradientThemeId`.
- [x] **T-02 Estender `ThemeProvider` e tokens CSS para os 20 temas.** Atualizar `src/app/themeContext.ts`, `src/app/ThemeProvider.tsx` e `src/index.css` para suportar seleção, persistência em `localStorage`, fallback para `system`, aplicação de `data-theme` / `.dark` / `colorScheme` e paletas CSS dos 20 temas. *Dep:* T-01. *Pronto:* critérios da US-1 verificados em `ThemeProvider.test.tsx` e teste unitário de contraste WCAG AA verde para todos os 20 temas.

## Fase 1 — Seletor Visual em Configurações (US-2)

- [x] **T-03 Criar seletor visual de temas de gradiente em Configurações → Aparência.** Implementar `src/features/settings/components/GradientThemePicker.tsx` com grade responsiva, prévia das 4 cores (gradiente + swatches), estado ativo (`aria-pressed`) e navegação por teclado, e integrá-lo na aba `aparencia` de `SettingsPage.tsx`. *Dep:* T-02. *Pronto:* critérios da US-2 verificados em `GradientThemePicker.test.tsx` e `SettingsPage.test.tsx`, e `npm run check` verde.
