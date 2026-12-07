# Spec 031 — Agrupamento Mensal em Tabelas (Rendas e Despesas) e Melhorias de UX em Despesas

**Status:** implementada · **Versão:** 0.1 · **Foco:** o quê e por quê (sem decisões de implementação)

## Objetivo

Melhorar a leitura e a produtividade nas telas de **Rendas** e **Despesas**: separar lançamentos em **tabelas distintas por mês** com divisores visuais destacados quando o mês mudar, adicionar **Filtro Período (modo atalho)**, **filtro por empresa** e **linhas zebradas** na tabela de Despesas, além de simplificar o formulário de **Nova despesa** com título **"Modelos"** e botão para **limpar formulário**.

## Escopo

**Dentro:**
- **Rendas — Tabela separada por mês:**
  - Quando houver mudança de mês nos registros exibidos (ou ao exibir lançamentos agrupados por mês), renderizar um **indicativo visual destacado** com cor e nome do mês (ex.: `-- Fevereiro 2026 --`) seguido de uma **tabela distinta para cada mês**.
- **Despesas — Nova despesa:**
  - Alterar o título da seção de modelos pré-definidos para **`Modelos`**.
  - Adicionar botão **`Limpar formulário`** que reseta todos os campos preenchidos para o estado inicial.
- **Despesas — Tabela:**
  - Adicionar **filtro por empresa** (ex.: água, luz, gás, lojas/empresas cadastradas ou associadas às despesas).
  - Aplicar **linhas zebradas** na tabela: linhas pares com cor um pouco mais escura que as ímpares (ex.: `#ffffff` nas ímpares e `#d3cfcf` ou tom suave equivalente de alto contraste nas pares no tema claro, com adaptação equivalente no tema escuro).
  - Quando o mês mudar, adicionar **indicativo visual destacado** com cor e nome do mês (ex.: `-- Fevereiro 2026 --`) e renderizar **tabelas distintas para cada mês**.
- **Despesas — Filtro período:**
  - Adicionar o componente reutilizável **`PeriodFilter`** (Spec 029) em **modo atalho** (`mode="shortcut"`) na tela de Despesas, permitindo visualizar 1 mês, 6 meses, 12 meses ou opções cadastradas em Configurações, integrando-se diretamente com o agrupamento em tabelas distintas por mês.

**Fora:**
- Criação do componente `PeriodFilter` (Spec 029).
- Remoção do conceito de Fatura e página dedicada de NFC-e (Spec 032).

## Glossário

- **Separador mensal:** barra/cabeçalho visual com cor diferenciada indicando o mês/ano (ex.: `-- Fevereiro 2026 --`) que precede a tabela independente daquele mês.
- **Filtro por empresa:** filtro na listagem de Despesas que restringe os lançamentos exibidos a uma empresa/fornecedor/loja específica (ex.: Cagece/Água, Enel/Luz, Gás, supermercados, etc.).

## US-1 — Tabelas distintas por mês com separador visual em Rendas

Como usuário, quero ver minhas rendas organizadas em tabelas distintas por mês com um indicativo claro do nome do mês (ex.: `-- Fevereiro 2026 --`) sempre que o mês mudar, facilitando a leitura visual.

**Critérios de aceite**
- [ ] Na tela de **Rendas**, os lançamentos são agrupados por mês e exibidos em **tabelas distintas para cada mês**.
- [ ] Antes da tabela de cada mês (sempre que o mês mudar), é exibido um **indicativo visual** com cor destacada contendo o nome do mês e o ano por extenso em pt-BR (ex.: `-- Fevereiro 2026 --`).

## US-2 — Melhorias no formulário de Nova despesa ("Modelos" e Limpar formulário)

Como usuário, quero ver o título conciso "Modelos" e ter um botão para limpar rapidamente o formulário de Nova despesa quando desistir de um preenchimento ou trocar de lançamento.

**Critérios de aceite**
- [ ] No formulário de **Nova despesa**, a seção anteriormente chamada `"Modelos pré-definidos"` exibe o título **`Modelos`**.
- [ ] Existe um botão **`Limpar formulário`** (ou `Limpar`) que limpa todos os campos digitados (descrição, valor, vencimento, empresa, categoria, pagamento, observações, etc.) retornando ao estado inicial.

## US-3 — Filtro por empresa, zebra striping, tabelas por mês e Filtro Período em Despesas

Como usuário, quero filtrar despesas por período (em modo atalho) e por empresa, visualizar linhas pares e ímpares com cores distintas e ver tabelas separadas por mês com cabeçalho destacado.

**Critérios de aceite**
- [ ] A tela de **Despesas** exibe o componente reutilizável **`PeriodFilter`** em **modo atalho** (`mode="shortcut"`), carregando as despesas de todos os meses do período selecionado.
- [ ] A tela de **Despesas** possui um **filtro por empresa** listando as empresas/lojas disponíveis (ex.: água, luz, gás e demais empresas cadastradas/usadas) e filtrando a listagem em tempo real.
- [ ] Na tabela de **Despesas**, linhas pares possuem cor de fundo diferenciada (mais escura que as ímpares, mantendo legibilidade e contraste em temas claro e escuro).
- [ ] Quando há mais de um mês nos resultados (ou a cada mudança de mês), é exibido o **indicativo mensal** destacado com cor e nome do mês (ex.: `-- Fevereiro 2026 --`) e **tabelas distintas para cada mês**.

## Requisitos não funcionais

- **Acessibilidade e contraste (Constituição §10):** cores das linhas pares/ímpares e do separador mensal devem manter contraste legível (WCAG AA) tanto no modo claro quanto no modo escuro.
- **Desempenho:** agrupamento mensal em memória eficiente sem re-renderizações desnecessárias; consultas por período indexadas por `user_id` e data/mês de referência.

## Premissas adotadas

1. O agrupamento mensal em Despesas utiliza o mês de referência (`reference_month`, Spec 009) quando presente, ou o mês de `due_date`.
2. O separador mensal usa formatação pt-BR com inicial maiúscula (ex.: `-- Fevereiro 2026 --`).

## Histórico

- 0.1 — Rascunho inicial.
- 0.1 (aprovada) — Aprovada pelo usuário em 06/12/2026.
