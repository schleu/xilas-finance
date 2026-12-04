# Spec 023 — Despesas: Botões em Ícones, QR Code Mobile (Supermercado), Filtro Condicional e Ordenação Inicial

**Status:** implementada · **Versão:** 0.1 · **Foco:** o quê e por quê (sem decisões de implementação)

## Objetivo

Tornar a tela de **Despesas** (`/despesas`) mais limpa e coerente com a tela de Rendas: iniciar exibindo as despesas ordenadas pela data sem filtro de mês oculto (exibindo o `MonthNavigator` somente quando o filtro de mês estiver aplicado), compactar os botões **Importar**, **Nova despesa** e **Ler QR Code** para ícones com tooltip, e restringir a exibição de **Ler QR Code** apenas a dispositivos móveis (celular), deixando claro que o fluxo é dedicado ao lançamento de compras de **Supermercado**.

## Escopo

**Dentro:**
- **Filtro de mês condicional e ordenação inicial por data:**
  - No primeiro acesso à tela de **Despesas**, o filtro de mês não começa aplicado, o `MonthNavigator` permanece oculto e as despesas são exibidas ordenadas pela coluna **Vencimento** (`due_date`, mais recentes primeiro).
  - Ao aplicar um filtro de mês no modal **Filtros**, o `MonthNavigator` passa a aparecer alinhado à direita (com tooltips do mês nos botões laterais, conforme Spec 021).
  - Ao acionar **Limpar filtros**, o filtro de mês é removido e o `MonthNavigator` volta a ficar oculto.
- **Botões da barra superior apenas como ícones com tooltip:**
  - **Importar** (`aria-label="Importar"`)
  - **Nova despesa** (`aria-label="Nova despesa"`)
  - **Ler QR Code** (`aria-label="Ler QR Code (Supermercado)"`)
- **Ler QR Code apenas no celular e dedicado a Supermercado:**
  - O botão **Ler QR Code** só é renderizado quando o aplicativo detecta uso em **celular** (viewport móvel / dispositivo móvel).
  - O fluxo de leitura de QR Code de NFC-e destina-se exclusivamente a adicionar uma despesa da categoria **Supermercado**, pré-selecionando automaticamente a categoria **Supermercado** (e indicando claramente no modal/tooltip que se trata de cupom fiscal de supermercado).

**Fora:**
- Alteração do endpoint `/api/nfe/parse` ou do algoritmo de extração de itens da NFC-e.
- Alteração na tela de Rendas (Spec 021).

## Glossário

- **Dispositivo móvel (celular):** acesso em tela estreita/móvel ou user-agent de smartphone com suporte a câmera.

## US-1 — Filtro de mês condicional e ordenação inicial por data em Despesas

Como usuário, quero ver minhas despesas ordenadas pela data logo ao abrir a tela e exibir o navegador de mês apenas quando eu aplicar o filtro de mês.

**Critérios de aceite**
- [ ] No primeiro acesso a `/despesas`, o filtro de mês está vazio, o `MonthNavigator` não é renderizado e a tabela inicia ordenada pela coluna **Vencimento** (`due_date`, descendente) com `aria-sort="descending"`.
- [ ] Ao escolher um mês no modal **Filtros** e aplicar, o `MonthNavigator` é exibido na tela sincronizado com o filtro e lista apenas as despesas daquele mês.
- [ ] Ao clicar em **Limpar filtros**, o filtro de mês é limpo e o `MonthNavigator` é ocultado novamente.

## US-2 — Botões de ação apenas com ícone e tooltip em Despesas

Como usuário, quero uma barra superior compacta em Despesas com os botões Importar, Nova despesa e Ler QR Code exibidos apenas como ícones com tooltip.

**Critérios de aceite**
- [ ] Os botões **Importar**, **Nova despesa** e **Ler QR Code** (quando visível) exibem apenas ícones na barra de ações, com tooltip no hover/foco e `aria-label` correspondente.

## US-3 — Ler QR Code restrito ao celular e dedicado a Supermercado

Como usuário, quero que o botão Ler QR Code apareça apenas quando eu estiver no celular e já abra o fluxo focado em adicionar uma conta de Supermercado.

**Critérios de aceite**
- [ ] Em dispositivos desktop (não-celular), o botão **Ler QR Code** não é exibido na barra de ações de Despesas.
- [ ] Em dispositivos móveis (celular), o botão **Ler QR Code** é exibido apenas como ícone com tooltip indicando leitura de cupom de supermercado (`Ler QR Code (Supermercado)`).
- [ ] Ao concluir a leitura de um QR Code de NFC-e, o modal de **Nova despesa** abre com a categoria **Supermercado** pré-selecionada e os dados/itens do cupom preenchidos.

## Requisitos não funcionais

- **Acessibilidade:** todos os botões em ícone possuem `aria-label` e tooltip acessível por teclado.
- **Responsividade:** detecção mobile reativa ao redimensionamento de tela (`matchMedia`) combinada com detecção de dispositivo móvel para evitar falsos positivos em desktop.

## Premissas adotadas

1. A detecção de celular combinará media query de tela móvel (`(max-width: 767px)`) ou `pointer: coarse` / user-agent móvel por meio de um hook reutilizável (`useIsMobileDevice`), facilitando testes unitários.
2. A ordenação inicial pela data em Despesas usa `due_date` descendente (alinhada com Rendas).

## Histórico

- 0.1 — Rascunho inicial.
