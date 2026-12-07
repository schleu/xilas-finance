# Spec 029 — Inputs de Dinheiro com Máscara Automática e Componente Reutilizável de Filtro Período

**Status:** implementada · **Versão:** 0.1 · **Foco:** o quê e por quê (sem decisões de implementação)

## Objetivo

Padronizar duas interações transversais do Xilas Finance:
1. **Inputs de dinheiro** com máscara automática da direita para a esquerda (preenchendo centavos e depois reais com vírgula automática), evitando erros de digitação e garantindo precisão em centavos inteiros em todo o aplicativo.
2. **Componente reutilizável de Filtro Período**, baseado no filtro da Home, com exibição compacta por quantidade de meses, tooltip singular/plural, **modo atalho** e **modo default** (com data início e data fim), pronto para uso na Home, em Despesas e em futuras telas.

## Escopo

**Dentro:**
- **Componente reutilizável `MoneyInput` (Inputs de dinheiro):**
  - Formatação automática em BRL com vírgula decimal (e separador de milhar `.` quando aplicável).
  - Digitação da direita para a esquerda (estilo caixa/banco): ao digitar dígitos numéricos, preenche primeiro os **centavos** e depois os **reais** (ex.: digitar `5` → `0,05`; `50` → `0,50`; `500` → `5,00`; `123456` → `1.234,56`).
  - Tecla `Backspace` remove o último dígito deslocando os centavos corretamente.
  - Suporte a colar valores formatados (ex.: `1.250,90` ou `1250.90`).
  - Valor interno sempre representado em **centavos inteiros** (nunca `float`, Constituição §2).
  - Aplicado nos formulários financeiros do app (Despesas, Rendas, Modelos e itens/NFC-e).
- **Componente reutilizável `PeriodFilter` (Filtro período):**
  - Baseado no filtro de período já existente na Home (Spec 024).
  - **Exibição compacta vs aberta:**
    - Quando fechado/exibindo opções de atalho em formato compacto, mostra apenas a **quantidade de meses** (ex.: `1`, `6`, `12`).
    - Quando selecionado/aberto, exibe o **texto completo** (ex.: `Mês atual`, `6 meses`, `12 meses` / rótulo cadastrado).
  - **Tooltip:** exibe `(x mês)` no singular quando `x = 1` e `(x meses)` no plural quando `x > 1`.
  - **Dois modos de exibição:**
    - **Modo atalho (`shortcut`):** exibe apenas os atalhos de período (Mês atual, 6 meses, 12 meses e opções cadastradas nas configurações).
    - **Modo default (`default`):** exibe os campos de **Data início** e **Data fim** além dos atalhos (Mês atual, 6 meses, 12 meses e opções cadastradas nas configurações).
  - **Integração com Home:** a tela inicial passa a utilizar este componente reutilizável (em modo default, permitindo também intervalo por data início/fim).

**Fora:**
- Adição do Filtro Período na tela de Despesas (coberta na Spec 031, que consome este componente em modo atalho).
- CRUD de filtros em Configurações → Home (já existe na Spec 025; este componente apenas consome essas opções).

## Glossário

- **Máscara centavos→reais:** entrada monetária onde apenas dígitos são aceitos e o número inteiro resultante representa centavos, formatado continuamente com 2 casas decimais e vírgula.
- **Modo atalho:** variação compacta do `PeriodFilter` contendo somente os atalhos de meses (Mês atual, 6 meses, 12 meses e configurados).
- **Modo default:** variação completa do `PeriodFilter` contendo atalhos e seleção manual de **Data início** e **Data fim**.

## US-1 — Inputs de dinheiro com vírgula automática (centavos → reais)

Como usuário, quero digitar valores monetários sem precisar digitar vírgula manualmente, preenchendo centavos e depois reais automaticamente, para lançar despesas e rendas mais rápido e sem erros.

**Critérios de aceite**
- [ ] Ao digitar dígitos em qualquer input de dinheiro (`MoneyInput`), a vírgula aparece automaticamente preenchendo centavos primeiro e depois reais (`1` → `0,01`, `12` → `0,12`, `123` → `1,23`, `123456` → `1.234,56`).
- [ ] Pressionar `Backspace` desloca corretamente o valor para a direita até `0,00` (ou vazio quando aplicável).
- [ ] Caracteres não numéricos digitados são ignorados sem corromper o valor.
- [ ] O valor emitido pelo componente é sempre um inteiro em centavos (ou string formatada convertível exatamente sem `float`).
- [ ] Os formulários de Despesas, Rendas e Modelos utilizam o componente `MoneyInput`.

## US-2 — Componente reutilizável Filtro Período (modo default e modo atalho)

Como usuário, quero um filtro de período consistente com atalhos compactos, tooltip claro e opção de data início/fim para analisar períodos financeiros em diferentes telas.

**Critérios de aceite**
- [ ] O componente `PeriodFilter` aceita `mode="default"` (mostra **Data início**, **Data fim** e atalhos) e `mode="shortcut"` (mostra **apenas os atalhos**).
- [ ] Os atalhos incluem **Mês atual** (`1`), **6 meses** (`6`), **12 meses** (`12`) e todas as opções adicionais cadastradas em **Configurações → Home → Filtros de tempo**.
- [ ] No estado compacto/botões de atalho, exibe apenas a quantidade de meses; ao selecionar, exibe o texto completo da opção escolhida.
- [ ] Cada opção de atalho possui **tooltip** formatado exatamente como `(1 mês)` no singular e `(x meses)` no plural (ex.: `(6 meses)`, `(12 meses)`).
- [ ] No modo `default`, selecionar uma **Data início** e **Data fim** válidas (`início <= fim`) aplica o intervalo personalizado; datas invertidas são validadas com mensagem amigável.
- [ ] A tela **Home** utiliza o componente `PeriodFilter` reutilizável.

## Requisitos não funcionais

- **Precisão monetária (Constituição §2):** toda conversão no `MoneyInput` opera exclusivamente com inteiros (`cents`), sem aritmética `float`.
- **Acessibilidade e responsividade (Constituição §10):** `inputMode="numeric"` no `MoneyInput` para abrir teclado numérico no celular; tooltips e botões do `PeriodFilter` acessíveis via teclado.

## Premissas adotadas

1. No `PeriodFilter`, quando o usuário escolhe um intervalo manual (Data início e Data fim) na Home, os cards de resumo e gráficos agregam os lançamentos compreendidos exatamente entre `startDate` e `endDate`.

## Histórico

- 0.1 — Rascunho inicial.
- 0.1 (aprovada) — Aprovada pelo usuário em 06/12/2026.
