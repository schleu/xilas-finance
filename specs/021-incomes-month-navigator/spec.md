# Spec 021 — Filtro de Mês de Referência na Tela de Rendas

**Status:** rascunho · **Versão:** 0.1 · **Foco:** o quê e por quê (sem decisões de implementação)

## Objetivo

Exibir o controle rápido de navegação de mês diretamente na tela de **Rendas** (`/rendas`), no mesmo padrão visual e funcional da tela de **Despesas**, para que o usuário veja imediatamente qual mês está sendo filtrado e consiga navegar entre meses (ou saltar para qualquer mês/ano) sem precisar abrir o modal de Filtros.

## Escopo

**Dentro:**
- Exibição do navegador de mês (`< Mês Ano >`, selecionador clicável de mês/ano e atalho **Mês atual**) diretamente na tela de **Rendas**, alinhado à direita logo abaixo do cabeçalho/barra de ações, no mesmo padrão de **Despesas**.
- Sincronização bidirecional entre o navegador de mês externo, o campo **Mês** dentro do modal **Filtros** e o botão **Limpar filtros**.
- Atualização imediata da tabela de lançamentos e do **Total filtrado** ao trocar o mês.

**Fora:**
- Alteração de schema do banco de dados ou criação de nova coluna em `incomes` (o mês de referência das rendas continua sendo o mês da data de recebimento `received_date`, conforme Spec 005).
- Alteração nos modais de cadastro/edição, importação ou tipos de renda.
- Alteração na tela de Despesas ou na Homepage.

## Glossário

- **Mês de referência (em Rendas):** mês/ano (`YYYY-MM`) correspondente à data de recebimento (`received_date`) da renda, utilizado para filtrar a listagem mensal.

## US-1 — Navegação rápida de mês na tela de Rendas

Como usuário, quero visualizar e alternar o mês de referência diretamente na tela de Rendas (igual à tela de Despesas) para consultar rapidamente minhas rendas de qualquer mês sem abrir o modal de Filtros.

**Critérios de aceite**
- [ ] A tela de **Rendas** exibe o controle de navegação de mês fora do modal de Filtros, alinhado à direita, com botão **Mês anterior**, texto do mês/ano selecionado (ex.: `Dezembro de 2026`), botão **Próximo mês** e atalho **Mês atual** quando outro mês estiver selecionado.
- [ ] Clicar no texto do mês/ano abre o selecionador de mês que permite escolher diretamente qualquer mês e ano.
- [ ] Alterar o mês pelo controle externo atualiza imediatamente a listagem de rendas, o total filtrado e o valor do campo **Mês** dentro do modal **Filtros** (e vice-versa).
- [ ] Acionar **Limpar filtros** restaura o mês selecionado para o mês atual (`America/Fortaleza`), refletindo imediatamente no controle de navegação de mês.

## Requisitos não funcionais

- **Acessibilidade:** controle navegável por teclado, com `aria-label` nos botões de navegação e fechamento do selecionador por `Escape` ou clique fora.
- **Responsividade:** layout mobile-first alinhado à direita sem quebra ou overflow horizontal.
- **Consistência visual:** reutilizar o mesmo padrão de navegação de mês já adotado em **Despesas** e na **Homepage**.

## Premissas adotadas

1. O mês de referência das rendas continua sendo derivado de `received_date` (Spec 005, Premissa 1), mantendo o filtro mensal existente (`listIncomes({ month })`) sem mudanças no banco de dados.

## Histórico

- 0.1 — Rascunho inicial.

