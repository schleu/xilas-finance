# Spec 020 — Temas de Gradiente (Coleção Folder Papers)

**Status:** implementada · **Versão:** 0.2 · **Foco:** o quê e por quê (sem decisões de implementação)

## Objetivo

Ampliar as opções de personalização visual do Xilas Finance adicionando os **20 temas da coleção Folder Papers** ao sistema de temas, permitindo que o usuário escolha e pré-visualize qualquer uma das paletas em **Configurações → Aparência**, mantendo legibilidade (contraste WCAG AA), clareza semântica de receitas/despesas e persistência da preferência no navegador.

## Escopo

**Dentro:**
- Catálogo com os 20 temas nomeados e suas 4 paradas de cor (`0%`, `33%`, `67%`, `100%`):

| # | Tema | ID | 0% | 33% | 67% | 100% |
|---|---|---|---|---|---|---|
| 01 | Ultraviolet | `ultraviolet` | `#1C023E` | `#6307AD` | `#8327EA` | `#E551C2` |
| 02 | Rose | `rose` | `#0B0B1E` | `#3A2A8C` | `#E0577E` | `#FFC58F` |
| 03 | Dusk | `dusk` | `#0D1B4C` | `#6D4CE8` | `#FF7A59` | `#FFD29D` |
| 04 | Sunset | `sunset` | `#14002E` | `#5A189A` | `#FF6D00` | `#FFD60A` |
| 05 | Tangerine | `tangerine` | `#FE4801` | `#FB6001` | `#FDAE01` | `#FEDB91` |
| 06 | Amber | `amber` | `#691502` | `#FEA403` | `#FECA2B` | `#F8FAEE` |
| 07 | Candy | `candy` | `#A18CD1` | `#FBC2EB` | `#FF9A9E` | `#FAD0C4` |
| 08 | Blush | `blush` | `#4250D8` | `#4096E4` | `#CDD7E0` | `#FDA5F0` |
| 09 | Reef | `reef` | `#015C88` | `#02C4A1` | `#91E0F7` | `#F0C0FD` |
| 10 | Lagoon | `lagoon` | `#03045E` | `#0077B6` | `#00B4D8` | `#CAF0F8` |
| 11 | Neon | `neon` | `#0A0A12` | `#7C3AED` | `#EC4899` | `#22D3EE` |
| 12 | Ember | `ember` | `#5A0104` | `#FE0102` | `#FD9503` | `#FDE9D6` |
| 13 | Peach | `peach` | `#9D8189` | `#F4ACB7` | `#FFCAD4` | `#FFE5D9` |
| 14 | Sky | `sky` | `#2A5CE6` | `#5B83EB` | `#8EAAF0` | `#FFFFFF` |
| 15 | Mint | `mint` | `#04140F` | `#0B3D2E` | `#2DD4A3` | `#E6FFF7` |
| 16 | Horizon | `horizon` | `#0A0D14` | `#0C3A78` | `#2F8FD8` | `#EFC794` |
| 17 | Lime | `lime` | `#0B0B0B` | `#1C2A06` | `#C9F31D` | `#F6FFD9` |
| 18 | Orchid | `orchid` | `#704495` | `#FE2785` | `#FE687D` | `#CFD1DD` |
| 19 | Citrus | `citrus` | `#2B3378` | `#0278C2` | `#F0FEA6` | `#FFED03` |
| 20 | Absinthe | `absinthe` | `#024516` | `#06D4CB` | `#D1E77D` | `#F6CCE9` |

- Aplicação imediata do tema selecionado em todo o aplicativo e persistência no `localStorage`.
- Coexistência com os temas base (`light`, `dark`, `system` e eventual `desert` da Spec 017).
- Seletor visual na aba **Configurações → Aparência** exibindo prévia das cores de cada tema e destaque para o tema ativo.
- Preservação de legibilidade (WCAG AA) em superfícies, textos, botões, gráficos e indicadores semânticos de receita/despesa.

**Fora:**
- Sincronização da preferência de tema no banco de dados (Supabase) entre dispositivos.
- Editor ou criação de temas personalizados pelo usuário.
- Alteração de fluxos financeiros, formulários de lançamentos ou chatbot.

## Glossário

- **Tema de gradiente:** paleta nomeada composta por 4 paradas hexadecimais (`0%`, `33%`, `67%`, `100%`) mapeada para os tokens visuais da interface.
- **Tema base:** opções padrão do sistema (`light`, `dark`, `system` e `desert`).

## US-1 — Aplicar e persistir qualquer um dos 20 temas de gradiente

Como usuário, quero que o sistema suporte e aplique qualquer um dos 20 temas de gradiente mantendo minha escolha salva ao recarregar a página.

**Critérios de aceite**
- [ ] Todos os 20 temas da tabela do escopo estão registrados com seus identificadores únicos e suas 4 paradas de cor exatas (`0%`, `33%`, `67%`, `100%`).
- [ ] Ao selecionar um tema de gradiente, o aplicativo aplica os tokens visuais correspondentes imediatamente, sem recarregar a página, mantendo `color-scheme` (`light` ou `dark`) coerente com a luminosidade do fundo do tema.
- [ ] A escolha é persistida no `localStorage` e restaurada automaticamente ao recarregar o aplicativo.
- [ ] Valores inválidos ou corrompidos no `localStorage` fazem fallback seguro para `system`.
- [ ] Os temas base existentes (`light`, `dark`, `system`) continuam funcionando sem regressão.

## US-2 — Selecionar temas de gradiente em Configurações → Aparência

Como usuário, quero visualizar os 20 temas de gradiente com suas cores em Configurações → Aparência para escolher facilmente o visual do meu aplicativo.

**Critérios de aceite**
- [ ] A aba **Configurações → Aparência** exibe os temas base e uma seção dedicada com os 20 temas de gradiente em grade responsiva.
- [ ] Cada opção exibe o nome do tema, uma prévia visual das 4 cores (faixa gradiente e/ou swatches) e indicação clara quando estiver selecionada (`aria-pressed="true"`).
- [ ] A seleção funciona via clique e teclado (Tab + Enter/Space) com foco visível.
- [ ] Todos os 20 temas mantêm contraste legível (WCAG AA) entre texto principal e fundo, bem como nos cards e botões primários.

## Requisitos não funcionais

- **Acessibilidade:** contraste mínimo WCAG AA (4.5:1 para texto normal, 3:1 para componentes/títulos grandes) em todos os 20 temas; labels acessíveis em todos os botões de tema.
- **Responsividade:** grade de seleção mobile-first (2 colunas no mobile, expandindo em telas maiores) sem overflow horizontal.
- **Desempenho:** aplicação instantânea via variáveis CSS no elemento raiz, sem flicker perceptível.

## Premissas adotadas

- A persistência permanece no `localStorage` (mesma chave `xilas-theme`), seguindo o padrão das Specs 002 e 017.
- Cada tema de gradiente define internamente se sua base é clara (`light`) ou escura (`dark`) para compatibilidade com utilitários `dark:` do Tailwind e garantia de contraste WCAG AA.
- Tokens semânticos de receita (`--income`) e despesa (`--expense`) mantêm contraste adequado em todos os temas.

## Histórico

- 0.1 — Rascunho inicial com catálogo dos 20 temas da coleção Folder Papers.
