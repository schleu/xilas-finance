# Spec 022 — Logomarca, Padrão de Loading Skeleton e Animações de Entrada/Saída

**Status:** implementada · **Versão:** 0.1 · **Foco:** o quê e por quê (sem decisões de implementação)

## Objetivo

Dar identidade visual própria ao **Xilas Finance** com uma logomarca vetorial exibida na Home e na aba do navegador (favicon), padronizar todos os estados de carregamento no estilo **Skeleton** (substituindo textos genéricos de "Carregando...") e adicionar animações sutis de entrada e saída para **cards** e **tabelas**, elevando a percepção de fluidez e acabamento do aplicativo.

## Escopo

**Dentro:**
- **Logomarca do projeto:**
  - Criação de logomarca vetorial (SVG) com identidade financeira moderna, legível em fundos claros, escuros e temas de gradiente.
  - Exibição da logomarca na **Home** (e no cabeçalho de marca do aplicativo).
  - Configuração da logomarca como **favicon** na aba do navegador (`index.html`).
- **Padrão de loading Skeleton:**
  - Componente reutilizável `Skeleton` com efeito sutil de pulso (`animate-pulse`) respeitando as cores do tema ativo.
  - Aplicação do padrão Skeleton nos estados de carregamento de tabelas (Despesas, Rendas, Configurações) e cards (Home e seções auxiliares), substituindo mensagens simples de texto `"Carregando..."`.
- **Animações de entrada e saída (Design):**
  - Efeitos suaves de entrada (fade + leve deslocamento vertical) e transição de saída em **cards** e **tabelas** (e linhas/estados de tabela), respeitando integralmente `prefers-reduced-motion: reduce`.

**Fora:**
- Alterações de regras de negócio de Home, Despesas, Rendas ou Chat.
- Filtro de período da Home (Spec 024) e reorganização de Configurações (Spec 025).

## Glossário

- **Skeleton:** placeholder visual que simula o formato do conteúdo (linhas de tabela, títulos e valores de cards) enquanto os dados são carregados.

## US-1 — Logomarca do Xilas Finance na Home e na aba do navegador

Como usuário, quero ver a logomarca do Xilas Finance na página inicial e na aba do navegador para identificar facilmente o aplicativo.

**Critérios de aceite**
- [ ] Existe uma logomarca vetorial (SVG) dedicada ao Xilas Finance com contraste adequado nos temas claro, deserto, escuro e gradiente.
- [ ] A página inicial (Home) e o cabeçalho exibem a logomarca junto à identidade do Xilas Finance com texto alternativo acessível.
- [ ] O arquivo `index.html` referencia o favicon da logomarca para exibição na aba do navegador.

## US-2 — Padrão global de carregamento estilo Skeleton

Como usuário, quero ver placeholders em estilo Skeleton enquanto tabelas e cards carregam para ter uma experiência mais fluida e previsível sem saltos bruscos de layout.

**Critérios de aceite**
- [ ] Existe um componente reutilizável `Skeleton` (e composições auxiliares para tabela e card) usando tokens de cor do tema ativo.
- [ ] Durante o carregamento em **Despesas**, **Rendas**, **Configurações** (Categorias, Lojas, Bancos, Pré-definidos) e **Home**, a interface renderiza skeletons mantendo `role="status"` e texto acessível (`sr-only`) para leitores de tela.

## US-3 — Efeitos de entrada e saída em cards e tabelas

Como usuário, quero transições suaves de entrada e saída em cards e tabelas para que mudanças de tela, filtros e estados pareçam mais naturais e polidas.

**Critérios de aceite**
- [ ] Cards e containers de tabela aplicam animação sutil de entrada ao montar ou trocar de estado (skeleton → conteúdo / estado vazio → tabela).
- [ ] Transições respeitam `@media (prefers-reduced-motion: reduce)`, desabilitando deslocamentos/animações quando o usuário prefere movimento reduzido.
- [ ] As animações não causam overflow horizontal nem atrapalham cliques ou testes automatizados.

## Requisitos não funcionais

- **Acessibilidade:** `prefers-reduced-motion: reduce` obrigatório; skeletons devem expor `aria-busy="true"` / `role="status"` com rótulo acessível.
- **Desempenho:** animações apenas em propriedades compostas (`opacity`, `transform`) via CSS, sem bibliotecas pesadas.

## Premissas adotadas

1. A logomarca será criada em SVG puro (ícone geométrico/monograma `X` com acento financeiro) para nitidez em qualquer resolução e fácil uso como `favicon.svg` e componente React `<BrandLogo />`.

## Histórico

- 0.1 — Rascunho inicial.
