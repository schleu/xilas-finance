# Spec 016 — Paleta de Cores (Gastos vs Rendas), Cursor Pointer e Modal de Tipos de Renda

**Status:** implementada · **Versão:** 0.1 · **Foco:** o quê e por quê (sem decisões de implementação)

## Objetivo

Refinar o acabamento visual e a legibilidade financeira do aplicativo: garantir `cursor: pointer` em todos os botões interativos ao passar o mouse, transformar a seção de **Tipos de renda** em um modal dedicado (limpando a tela de Rendas) e aplicar novas paletas de cores dedicadas para os temas Claro e Escuro que diferenciem de forma clara e imediata o que é **gasto/despesa** do que é **renda/entrada**.

## Escopo

**Dentro:**
- **Cursor pointer global em botões:**
  - Todos os botões habilitados (componentes `Button`, botões nativos e elementos clicáveis de ação) exibem `cursor: pointer` no hover; botões desabilitados mantêm `cursor: not-allowed` / padrão desabilitado.
- **Rendas — Tipos de renda em modal:**
  - Remover o card fixo "Tipos de renda" do rodapé da tela de Rendas.
  - Adicionar um botão **Tipos de renda** na barra de ações da tela de Rendas que abre um modal acessível para listar, cadastrar e excluir tipos de renda personalizados.
- **Paletas de cores nos temas Claro e Escuro com diferenciação semântica Gasto vs Renda:**
  - **Tema Claro** baseado na paleta:
    - `#FEFAE0` (fundo principal)
    - `#F9EBC7` (superfícies/cards/muted)
    - `#5F6F52` (primária e destaque de **Renda / positivo**)
    - `#A9B388` (suporte / acento suave de **Renda**)
    - `#B99470` (bordas / neutro quente / suporte)
    - `#C4661F` (destaque de **Despesa / Gasto**)
    - `#783D19` (texto forte / gasto crítico / contraste escuro)
  - **Tema Escuro** baseado na paleta:
    - `#12181F` (fundo principal)
    - `#F2F4F3` (texto principal / foreground)
    - `#0C5459` (superfície/acento teal)
    - `#1E6B3D` (destaque de **Renda / positivo**)
    - `#BBD8F2` (primária clara / destaque informativo)
    - `#B87514` (destaque de **Despesa / Gasto / alerta**)
  - Aplicação consistente dos tokens semânticos de **Renda** e **Despesa** em Dashboard (cards de resumo e gráficos), Despesas (valores/status) e Rendas (resumo do mês e valores na tabela).

**Fora:**
- Alteração de regras de negócio de Despesas (Spec 014) ou layout do Chat (Spec 015).

## US-1 — Cursor pointer em botões no hover

Como usuário, quero ver o cursor de mãozinha (`pointer`) ao passar o mouse sobre qualquer botão interativo para ter retorno visual claro de clicabilidade.

**Critérios de aceite**
- [ ] Todos os botões habilitados (`button:not(:disabled)` e componente `Button`) aplicam `cursor: pointer` no hover.
- [ ] Botões desabilitados não exibem `cursor: pointer`.

## US-2 — Tipos de renda exibidos em modal

Como usuário, quero gerenciar meus tipos de renda dentro de um modal acionado por um botão na tela de Rendas, mantendo a página principal limpa e focada nos lançamentos.

**Critérios de aceite**
- [ ] O card fixo "Tipos de renda" não é mais exibido diretamente no corpo da tela de Rendas.
- [ ] Existe um botão **Tipos de renda** na tela de Rendas que abre um modal acessível (fechável por botão ou `Escape`).
- [ ] Dentro do modal, o usuário visualiza os tipos existentes (padrão e personalizados), pode adicionar um novo tipo e excluir tipos personalizados, com feedback de erro caso ocorra falha.

## US-3 — Nova paleta de cores (Tema Claro e Tema Escuro) com distinção Gasto vs Renda

Como usuário, quero distinguir visualmente com rapidez o que é gasto e o que é renda, usando a paleta terrosa/oliva no tema claro e a paleta azul-petróleo/verde/âmbar no tema escuro.

**Critérios de aceite**
- [ ] O tema claro (`:root`) utiliza as cores definidas (`#FEFAE0`, `#F9EBC7`, `#5F6F52`, `#A9B388`, `#B99470`, `#C4661F`, `#783D19`) nos tokens CSS do tema e nos tokens semânticos de renda e despesa.
- [ ] O tema escuro (`.dark`) utiliza as cores definidas (`#12181F`, `#F2F4F3`, `#0C5459`, `#1E6B3D`, `#BBD8F2`, `#B87514`) nos tokens CSS do tema e nos tokens semânticos de renda e despesa.
- [ ] Valores, ícones, badges e séries de gráficos de **Renda** usam o token semântico de renda (verde oliva `#5F6F52` no claro / verde `#1E6B3D` com legibilidade adequada no escuro).
- [ ] Valores, ícones, badges e séries de gráficos de **Despesa/Gasto** usam o token semântico de despesa (terracota `#C4661F` / `#783D19` no claro / âmbar `#B87514` no escuro).
- [ ] Todos os textos, valores e botões mantêm contraste legível nos dois temas.

## Requisitos não funcionais

- **Acessibilidade:** contraste mínimo adequado (WCAG AA) entre texto e fundo em ambos os temas; modal de Tipos de renda com focus trap e fechamento por `Escape`.
- **Consistência visual:** centralizar cores em variáveis CSS (`src/index.css`) evitando classes hardcoded espalhadas (`text-emerald-600`, etc.) onde houver token semântico.

## Histórico

- 0.1 — Rascunho inicial.
