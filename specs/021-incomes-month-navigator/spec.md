# Spec 021 — Rendas: Filtro de Mês, Ordenação Inicial, Ações em Ícones, Ordem de Tipos e Modal Ágil

**Status:** implementada · **Versão:** 0.2 · **Foco:** o quê e por quê (sem decisões de implementação)

## Objetivo

Aprimorar a usabilidade da tela de **Rendas** (`/rendas`) e do componente compartilhado de navegação de mês (`MonthNavigator`): exibir as rendas já ordenadas por data no primeiro acesso, mostrar o controle de mês de referência apenas quando o filtro de mês estiver aplicado (com tooltip indicando o mês nos botões laterais), compactar os botões de ação em ícones com tooltip, permitir ordenar os tipos de renda exibidos no seletor e agilizar cadastros consecutivos no modal de **Nova renda**.

## Escopo

**Dentro:**
- **Filtro de mês de referência (`MonthNavigator`) em Rendas (e melhorias compartilhadas do componente):**
  - Adicionar o controle `MonthNavigator` na tela de **Rendas** no mesmo padrão visual de **Despesas**.
  - Exibir o `MonthNavigator` na tela **somente quando o filtro de mês estiver aplicado** (ao abrir a tela pela primeira vez, não há filtro de mês ativo e todas as rendas cadastradas aparecem ordenadas pela data).
  - Nos botões laterais (`Mês anterior` e `Próximo mês`) do `MonthNavigator`, exibir **tooltip mostrando o nome do mês correspondente** (ex.: `Novembro de 2026` / `Janeiro de 2027`).
  - Sincronização bidirecional entre `MonthNavigator`, o campo **Mês** dentro do modal **Filtros** e **Limpar filtros** (que limpa o filtro de mês e oculta o `MonthNavigator`).
- **Ordenação inicial por data:**
  - No primeiro acesso à tela de **Rendas**, a tabela inicia ordenada pela coluna **Data** (`received_date`, mais recentes primeiro).
- **Botões em ícone com tooltip na barra superior de Rendas:**
  - **Importar** exibido apenas como ícone com tooltip (`aria-label="Importar"`).
  - **Nova renda** exibido apenas como ícone com tooltip (`aria-label="Nova renda"`).
- **Tipos de renda com ordem customizável:**
  - Permitir definir e salvar a ordem dos tipos de renda (ex.: botões mover para cima/baixo ou ordenação explícita), refletindo exatamente essa ordem no `<select>` de **Tipo de renda** do formulário de renda e nos filtros.
- **Modal Nova renda:**
  - Botão **Cancelar** posicionado à **esquerda** no rodapé do modal e botão de confirmação (**Cadastrar renda** / **Salvar renda**) à **direita**.
  - Opção no modal de criação (ex.: checkbox **"Cadastrar outra renda em seguida"** / **"Reabrir modal após cadastrar"**) que, quando marcada, limpa os campos e mantém/reabre o modal automaticamente após salvar com sucesso.

**Fora:**
- Alteração de schema de `incomes` para adicionar coluna `reference_month` (continua usando `received_date`, conforme Spec 005).
- Botões de ícone e QR Code específicos da tela de Despesas (cobertos na Spec 023).
- Movimentação da seção de Tipos de renda para o submenu lateral de Configurações → Renda (coberta na Spec 025, compartilhando o mesmo mecanismo de ordenação).

## Glossário

- **Mês de referência (em Rendas):** mês/ano (`YYYY-MM`) correspondente à data de recebimento (`received_date`).
- **Ordem dos tipos de renda:** sequência numérica (`sort_order`) definida pelo usuário para ordenar as opções no `<select>` de Tipo de renda.

## US-1 — Filtro de mês condicional com tooltips e ordenação inicial por data em Rendas

Como usuário, quero ver minhas rendas ordenadas pela data logo ao abrir a tela e exibir o navegador de mês (com tooltip do mês nos botões laterais) apenas quando eu aplicar um filtro de mês.

**Critérios de aceite**
- [ ] No primeiro acesso à tela `/rendas`, nenhum filtro de mês está ativo, o controle `MonthNavigator` não é exibido e todas as rendas cadastradas aparecem ordenadas pela coluna **Data** (`received_date`, descendente), com indicador visual de ordenação e `aria-sort="descending"` na coluna Data.
- [ ] Ao selecionar um mês no modal **Filtros** e aplicar, o controle `MonthNavigator` passa a ser exibido na tela (alinhado à direita, igual a Despesas) e a lista é filtrada pelo mês escolhido.
- [ ] Os botões laterais (`Mês anterior` e `Próximo mês`) do `MonthNavigator` exibem um tooltip com o nome formatado do mês de destino (ex.: `Novembro de 2026`, `Janeiro de 2027`) ao passar o mouse ou focar via teclado.
- [ ] Clicar no texto do mês no `MonthNavigator` abre o selecionador de mês/ano; alterar o mês atualiza imediatamente a tabela, o total filtrado e o campo **Mês** no modal **Filtros**.
- [ ] Clicar em **Limpar filtros** limpa o filtro de mês (restaurando a listagem completa ordenada por data) e volta a ocultar o `MonthNavigator`.

## US-2 — Botões de ação apenas com ícone e tooltip em Rendas

Como usuário, quero uma barra superior mais limpa na tela de Rendas, com os botões Importar e Nova renda exibidos apenas como ícones com tooltip explicativo.

**Critérios de aceite**
- [ ] Na barra de ações da tela `/rendas`, os botões **Importar** e **Nova renda** são exibidos apenas como ícones, com tooltip visível no hover/foco e `aria-label` acessível (`"Importar"` e `"Nova renda"`).

## US-3 — Ordenação customizável de Tipos de renda

Como usuário, quero definir a ordem em que meus tipos de renda aparecem para que os mais usados fiquem no topo do seletor ao cadastrar uma nova renda.

**Critérios de aceite**
- [ ] Cada tipo de renda possui uma ordem persistida por usuário no banco de dados (`sort_order`).
- [ ] Na interface de gerenciamento de **Tipos de renda**, o usuário consegue reordenar os tipos (ex.: mover para cima / mover para baixo) e a nova ordem é salva imediatamente.
- [ ] O `<select>` de **Tipo de renda** no modal de Nova/Editar renda e no modal de Filtros exibe os tipos respeitando a ordem definida pelo usuário.
- [ ] A alteração respeita RLS (usuário só altera a ordem dos próprios tipos de renda).

## US-4 — Modal Nova renda: Cancelar à esquerda e reabrir após cadastrar

Como usuário, quero que o botão Cancelar fique à esquerda no modal de Nova renda e ter a opção de reabrir o modal automaticamente após cadastrar para lançar várias rendas seguidas sem cliques extras.

**Critérios de aceite**
- [ ] No rodapé do modal de **Nova / Editar renda**, o botão **Cancelar** fica alinhado à esquerda e o botão **Cadastrar renda** / **Salvar renda** fica alinhado à direita (`justify-between`).
- [ ] Ao criar uma nova renda, o modal exibe uma opção (checkbox) **"Reabrir modal após cadastrar"** (desmarcada por padrão).
- [ ] Quando a opção está marcada e o usuário salva uma nova renda com sucesso, o formulário é limpo (mantendo a preferência marcada) e o modal permanece aberto / reabre pronto para o próximo cadastro.
- [ ] Quando a opção está desmarcada (ou no modo de edição), o modal fecha normalmente após salvar.

## Requisitos não funcionais

- **Segurança (RLS):** qualquer alteração de ordenação em `income_types` deve operar exclusivamente sob as políticas RLS existentes (`user_id = auth.uid()`).
- **Acessibilidade:** tooltips nos botões de ícone e nos botões laterais do `MonthNavigator` devem funcionar por hover e foco de teclado; botões de reordenação devem ter `aria-label` claro.
- **Integridade financeira:** valores permanecem em centavos inteiros.

## Premissas adotadas

1. No pedido do usuário dentro da seção **Tela de renda**, a menção a "nova despesa" nos botões com tooltip refere-se a **Nova renda** (equivalente da tela de Rendas).
2. A ordenação inicial padrão pela data é descendente (`received_date desc`, mais recentes primeiro), permitindo ao usuário inverter clicando no cabeçalho da coluna.

## Histórico

- 0.1 — Rascunho inicial (MonthNavigator em Rendas).
- 0.2 — Incorporadas regras de visibilidade condicional do filtro de mês, tooltips nos botões laterais, ordenação inicial por data, botões ícone+tooltip, ordenação de tipos de renda e melhorias do modal Nova renda.
