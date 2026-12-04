# Spec 017 — Temas (Claro, Deserto, Escuro), Botão de Tema no Topo, Rodapé Social e Refinos de Layout

**Status:** implementada · **Versão:** 0.2 · **Foco:** o quê e por quê (sem decisões de implementação)

## Objetivo

Ampliar a personalização visual do Xilas Finance com **três temas nomeados** (Claro, Deserto e Escuro + Sistema), trazer um botão rápido de alternância claro/escuro apenas em ícone ao lado do usuário no menu principal, adicionar um rodapé com links para as redes sociais do autor e aplicar refinos pontuais de layout na Home, em Despesas e em Configurações.

## Escopo

**Dentro:**
- **Temas (Claro, Deserto, Escuro e Sistema):**
  - **Tema Deserto** (`desert`): preserva a paleta terrosa/oliva (`#5F6F52`, `#A9B388`, `#FEFAE0`, `#F9EBC7`, `#B99470`, `#C4661F`, `#783D19`).
  - **Tema Claro** (`light`): nova paleta clara azul/esmeralda (`#c6eaff`, `#0bb2ff`, `#e8eaf0`, `#e9fcfb`, `#1c1930`, `#0f2000`, `#1E6B3D`).
  - **Tema Escuro** (`dark`): paleta escura (`#12181F`, `#F2F4F3`, `#0C5459`, `#1E6B3D`, `#BBD8F2`, `#B87514`) com contraste reforçado nos títulos dos cards da Home.
  - **Sistema** (`system`): acompanha a preferência claro/escuro do sistema operacional.
- **Menu principal (topo):**
  - Botão de tema ao lado do avatar/nome do usuário, exibido **apenas como ícone** (Sol / Lua) com tooltip, alternando entre modo claro e escuro.
- **Rodapé com redes sociais:**
  - Rodapé discreto no layout principal com links externos seguros (`target="_blank" rel="noopener noreferrer"`) e ícones para:
    - LinkedIn (`https://www.linkedin.com/in/daniloschleu/`)
    - Portfólio (`https://portfolio-danilo-schleu.netlify.app/`)
    - GitHub (`https://github.com/schleu`)
- **Refinos de layout:**
  - **Home:** títulos dos cards de resumo com peso `bold` (`700`) e contraste reforçado no tema escuro.
  - **Despesas:**
    - Filtro de mês alinhado à direita.
    - Remoção do texto/cabeçalho `"Lançamentos"` acima da tabela.
    - Botão `"Limpar filtros"` fora do modal exibido **apenas como ícone com tooltip** (mantendo `aria-label="Limpar filtros"`).
  - **Configurações:**
    - Opção **Aparência** posicionada como o **primeiro item** do submenu lateral.

**Fora:**
- Gerenciamento de modelos pré-definidos em Configurações (Spec 018).
- Subitens aninhados de fatura de cartão e regra de supermercado (Spec 019).

## US-1 — Três temas (Claro, Deserto, Escuro) e botão de tema em ícone no topo

Como usuário, quero escolher entre os temas Claro, Deserto, Escuro e Sistema em Configurações e alternar rapidamente entre claro e escuro por um botão de ícone ao lado do meu avatar no topo.

**Critérios de aceite**
- [ ] `ThemeProvider` e `ThemeToggle` suportam as opções `light` (Claro), `desert` (Deserto), `dark` (Escuro) e `system` (Sistema), persistindo a escolha no `localStorage`.
- [ ] O tema **Deserto** aplica a paleta `#5F6F52`, `#A9B388`, `#FEFAE0`, `#F9EBC7`, `#B99470`, `#C4661F`, `#783D19`.
- [ ] O tema **Claro** aplica a paleta `#c6eaff`, `#0bb2ff`, `#e8eaf0`, `#e9fcfb`, `#1c1930`, `#0f2000`, `#1E6B3D`.
- [ ] O tema **Escuro** aplica a paleta `#12181F`, `#F2F4F3`, `#0C5459`, `#1E6B3D`, `#BBD8F2`, `#B87514`.
- [ ] O cabeçalho principal exibe um botão **apenas com ícone** (Sol/Lua) e tooltip ao lado do avatar do usuário para alternar rapidamente entre modo claro e escuro.

## US-2 — Rodapé com links para redes sociais

Como visitante/usuário, quero acessar as redes sociais e o portfólio do autor pelo rodapé do aplicativo.

**Critérios de aceite**
- [ ] O layout principal exibe um rodapé com links acessíveis para LinkedIn (`https://www.linkedin.com/in/daniloschleu/`), Portfólio (`https://portfolio-danilo-schleu.netlify.app/`) e GitHub (`https://github.com/schleu`).
- [ ] Todos os links abrem em nova aba com `rel="noopener noreferrer"` e possuem `aria-label` claro.

## US-3 — Refinos de layout na Home, em Despesas e em Configurações

Como usuário, quero títulos mais legíveis nos cards da Home, uma tela de Despesas mais limpa e Aparência como primeira opção em Configurações.

**Critérios de aceite**
- [ ] Na **Home**, os títulos dos cards possuem `font-bold` (`700`) e alto contraste no tema escuro (`dark:text-foreground`).
- [ ] Em **Despesas**, o filtro de mês fica alinhado à direita, o título `"Lançamentos"` não é mais exibido acima da tabela e o botão `"Limpar filtros"` fora do modal aparece apenas como ícone com tooltip (`aria-label="Limpar filtros"`).
- [ ] Em **Configurações**, a opção **Aparência** aparece como o primeiro item do submenu lateral.

## Requisitos não funcionais

- **Acessibilidade:** contraste WCAG AA nos três temas; botões de ícone com tooltip e `aria-label`.
- **Responsividade:** rodapé e botão de tema no topo adaptam-se sem quebrar no mobile.

## Histórico

- 0.1 — Rascunho inicial.
