# Spec 024 — Tela de Início: Skeleton nos Cards e Filtro de Período (Mês Atual, 6 Meses, 1 Ano)

**Status:** implementada · **Versão:** 0.1 · **Foco:** o quê e por quê (sem decisões de implementação)

## Objetivo

Melhorar o feedback visual e a capacidade analítica da **Tela de Início (Home)**: exibir placeholders em estilo **Skeleton** diretamente nos cards enquanto os dados carregam e permitir filtrar as informações da Home por horizonte de tempo (**Mês atual**, **6 meses**, **1 ano / 12 meses** e períodos personalizados configurados em Configurações → Home).

## Escopo

**Dentro:**
- **Carregamento Skeleton nos cards da Home:**
  - Cards de resumo (**Total gasto**, **Total pendente**, **Atrasadas**, **Total de rendas** e **Saldo**) exibem skeletons individuais no formato de cada card durante o carregamento.
  - Cards de gráficos (**Gastos por categoria** e **Evolução mensal**) e **Próximos vencimentos** exibem skeletons correspondentes enquanto carregam.
- **Filtro de período na Home:**
  - Seletor de período visível no topo da Home com as opções padrão: **Mês atual** (1 mês), **6 meses** e **1 ano (12 meses)** — consumindo os filtros de tempo gerenciáveis em Configurações → Home (Spec 025).
  - Quando **Mês atual** está selecionado, o usuário pode navegar entre meses individuais pelo `MonthNavigator` (mantendo o comportamento atual).
  - Quando um período multi-mês (ex.: **6 meses** ou **12 meses**) está selecionado, os cards de resumo (**Total gasto**, **Total pendente**, **Atrasadas**, **Total de rendas**, **Saldo**), o gráfico **Gastos por categoria** e o gráfico **Evolução mensal** agregam os dados exatamente do intervalo de meses selecionado (terminando no mês de referência atual).

**Fora:**
- CRUD de filtros de tempo em Configurações → Home (definido na Spec 025; esta spec consome a tabela/lista de filtros com fallback para os padrões `1`, `6`, `12` meses).
- Exportação de relatórios ou projeções futuras.

## Glossário

- **Período da Home:** janela temporal selecionada pelo usuário na tela inicial (`1` mês = Mês atual, `6` meses, `12` meses = 1 ano, ou outro valor cadastrado em Configurações → Home).

## US-1 — Carregamento Skeleton nos cards da Home

Como usuário, quero ver skeletons nos cards da Home enquanto os números e gráficos são carregados para evitar textos soltos e saltos bruscos de layout.

**Critérios de aceite**
- [ ] Enquanto os dados de resumo estão carregando, a Home renderiza os cards de resumo com placeholders Skeleton (título + valor + subtítulo) mantendo a mesma grade responsiva.
- [ ] Enquanto os gráficos e os próximos vencimentos carregam, seus respectivos cards exibem skeletons com `role="status"` e rótulo acessível (`sr-only`).

## US-2 — Filtro de período na Home (Mês atual, 6 meses, 1 ano e períodos configurados)

Como usuário, quero alternar rapidamente entre Mês atual, 6 meses e 1 ano (ou outros períodos cadastrados) na Home para acompanhar tanto o mês corrente quanto minha evolução consolidada.

**Critérios de aceite**
- [ ] A Home exibe um filtro de período iniciando em **Mês atual**, contendo ao menos as opções **Mês atual**, **6 meses** e **1 ano** (além de eventuais períodos personalizados cadastrados em Configurações → Home).
- [ ] Ao selecionar **6 meses** ou **1 ano (12 meses)**, os cards de resumo (Total gasto, Total pendente, Atrasadas, Total de rendas e Saldo), o gráfico de **Gastos por categoria** e o gráfico de **Evolução mensal** atualizam seus totais para refletir o intervalo selecionado.
- [ ] Os valores continuam calculados em centavos inteiros no Postgres e formatados em BRL na interface, respeitando isolamento por usuário (RLS).
- [ ] Ao voltar para **Mês atual**, a Home exibe novamente os valores do mês selecionado no `MonthNavigator`.

## Requisitos não funcionais

- **Privacidade/segurança:** novas funções SQL de agregação por período (`period_summary`, `period_income_summary`) devem usar `security invoker` e filtrar por `user_id = (select auth.uid())`, preservando 100% da RLS.
- **Precisão monetária:** somatórios sempre em centavos inteiros (`bigint`/`integer`), nunca `float`.
- **Acessibilidade:** filtro de período operável por teclado com rótulo claro e `aria-pressed` ou `<select>` acessível.

## Premissas adotadas

1. O intervalo de `N` meses considera os `N` meses consecutivos encerrando no mês selecionado (ex.: para `6 meses` com referência `2026-12`, o intervalo é de `2026-07-01` a `2026-12-31`).
2. Enquanto a tabela de filtros configuráveis (Spec 025) não tiver registros customizados ou antes da sua criação, a Home oferece por padrão `Mês atual (1)`, `6 meses (6)` e `1 ano (12)`.

## Histórico

- 0.1 — Rascunho inicial.
