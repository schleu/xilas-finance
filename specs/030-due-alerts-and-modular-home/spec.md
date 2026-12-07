# Spec 030 — Alertas de Vencimento/Débito, Home Modular e Tipo de Pagamento nos Próximos Vencimentos

**Status:** implementada · **Versão:** 0.1 · **Foco:** o quê e por quê (sem decisões de implementação)

## Objetivo

Trazer visibilidade proativa sobre contas que exigem atenção imediata por meio de um **modal de alertas** (débito em conta no dia, contas vencendo hoje e contas vencidas), tornar a **Home modular** permitindo ocultar e reexibir qualquer card tanto na própria Home quanto em Configurações (com persistência por usuário), e exibir o **tipo de pagamento** em **Próximos vencimentos**.

## Escopo

**Dentro:**
- **Gerar alertas (Modal global de alertas financeiros):**
  - Identifica automaticamente contas **não pagas** que se enquadram em:
    1. **Débito em conta no dia de debitar** (`payment_method = 'debit'` e `due_date = hoje`).
    2. **Contas na data de vencimento** (`due_date = hoje`).
    3. **Contas vencidas** (`due_date < hoje`).
  - Abre automaticamente **1 vez por sessão** ao entrar no aplicativo quando existir pelo menos 1 conta em alerta.
  - Exibe um **botão/ícone de alertas no cabeçalho** (com indicador de quantidade de alertas pendentes) para que o usuário possa reabrir o modal a qualquer momento.
  - Lista **todas as contas em alerta no mesmo modal**, exibindo para cada item:
    - **Conta** (título / nome da conta ou loja)
    - **Descrição** (categoria / detalhes)
    - **Modo de pagamento** (ex.: Débito em conta, PIX, Cartão de Crédito, etc.)
    - **Valor** (formatado em BRL)
    - Indicador do motivo do alerta (ex.: `Débito hoje`, `Vence hoje`, `Vencida`)
    - Botões **`Cancelar`** (fecha/dispensa sem alterar) e **`Pago`** (marca a conta como paga imediatamente e a remove da lista de alertas).
- **Home modular (ocultar/reexibir qualquer card):**
  - **Todos os cards** da Home podem ser ocultados ou reexibidos individualmente:
    - Cards de resumo (`Total gasto`, `Total pendente`, `Atrasadas`, `Total de rendas`, `Saldo`)
    - Gráficos (`Gastos por categoria`, `Evolução mensal`)
    - `Próximos vencimentos`
  - O usuário pode ocultar/reexibir cards de **duas formas sincronizadas**:
    1. Botão **`Personalizar`** diretamente na tela **Home**.
    2. Seção de visibilidade de cards em **Configurações → Home**.
  - Preferência persistida no banco de dados **por usuário** (com RLS), sincronizando entre celular e PC.
- **Próximos vencimentos (Home):**
  - Exibir o **tipo de pagamento** de cada conta listada no card **Próximos vencimentos** (ex.: PIX, Débito em conta, Cartão de Crédito, Vale Alimentação, etc.).

**Fora:**
- Notificações push nativas (Web Push / e-mail / WhatsApp).
- Reordenação drag-and-drop dos cards da Home (apenas ocultar/exibir nesta spec).

## Glossário

- **Alerta de conta:** pendência financeira que exige ação imediata do usuário (débito em conta no dia, vencimento no dia ou conta vencida).
- **Card modular da Home:** cada bloco visual independente exibido na tela inicial, identificado por uma chave fixa (ex.: `summary_total_spent`, `summary_pending`, `summary_overdue`, `summary_income`, `summary_balance`, `chart_category`, `chart_evolution`, `upcoming_bills`).

## US-1 — Modal de alertas de débito em conta, vencimento hoje e contas vencidas

Como usuário, quero ser alertado ao entrar no app (e poder reabrir os alertas pelo topo) sobre contas em débito no dia, vencendo hoje ou já vencidas, podendo marcá-las como pagas diretamente no modal.

**Critérios de aceite**
- [ ] Ao autenticar/entrar no aplicativo, se houver ao menos 1 conta não paga com débito em conta para hoje, vencimento hoje ou vencida (`due_date <= hoje` em `America/Fortaleza`), o modal de alertas abre automaticamente **uma vez por sessão**.
- [ ] O cabeçalho do aplicativo exibe um ícone/botão de alertas (com badge de contagem quando > 0) permitindo reabrir o modal manualmente a qualquer momento.
- [ ] Cada item listado no modal exibe: **conta**, **descrição**, **modo de pagamento**, **valor** (em BRL), rótulo de urgência (`Débito hoje`, `Vence hoje` ou `Vencida`) e os botões **`Cancelar`** e **`Pago`**.
- [ ] Clicar em **`Pago`** marca a conta como paga (`status = 'paid'`, `paid_at = hoje`), atualiza os dados da tela e remove o item da lista de alertas.
- [ ] Clicar em **`Cancelar`** fecha o modal sem alterar o status das contas.

## US-2 — Home modular com ocultação de cards na Home e em Configurações

Como usuário, quero ocultar qualquer card da tela inicial e gerenciá-los tanto na própria Home quanto em Configurações → Home, mantendo minha escolha salva na minha conta.

**Critérios de aceite**
- [ ] Todos os cards da Home (os 5 cards de resumo, os 2 gráficos e Próximos vencimentos) podem ser ocultados e reexibidos individualmente.
- [ ] Na **Home**, existe um controle **`Personalizar`** que permite marcar/desmarcar quais cards ficam visíveis imediatamente.
- [ ] Em **Configurações → Home**, existe o mesmo controle de visibilidade de cards da Home, refletindo a mesma preferência salva no banco.
- [ ] Ao recarregar a página ou acessar em outro dispositivo com o mesmo usuário, a seleção de cards ocultos/visíveis é preservada.
- [ ] Se todos os cards forem ocultados, a Home exibe um estado vazio amigável com botão para reativar cards.
- [ ] Isolamento total por usuário via RLS na tabela de preferências da Home.

## US-3 — Exibir tipo de pagamento em Próximos vencimentos

Como usuário, quero ver qual o tipo de pagamento de cada conta em **Próximos vencimentos** na Home para saber rapidamente se ela será debitada automaticamente, paga via PIX ou cartão.

**Critérios de aceite**
- [ ] Cada item listado no card **Próximos vencimentos** na Home exibe o **tipo de pagamento** (ex.: `PIX`, `Débito em conta`, `Cartão de Crédito`, `Cartão Alimentação` etc.) de forma clara e legível tanto no desktop quanto no mobile.

## Requisitos não funcionais

- **Segurança (RLS):** tabela de preferências de cards da Home com RLS ativa (`user_id = (select auth.uid())`) para `select/insert/update/delete`.
- **Datas (Constituição §Convenções):** comparação de "hoje" para alertas feita no fuso `America/Fortaleza`.
- **Privacidade:** nunca exibir dados bancários sensíveis (agência/conta) no modal de alertas — apenas o nome do modo de pagamento / banco.

## Premissas adotadas

1. O controle "1x por sessão" utiliza `sessionStorage` para não reabrir o modal repetidamente ao navegar entre páginas na mesma sessão, mas o botão no topo continua sempre disponível.
2. Por padrão (para usuários sem preferência salva), todos os cards da Home vêm visíveis.

## Histórico

- 0.1 — Rascunho inicial.
- 0.1 (aprovada) — Aprovada pelo usuário em 06/12/2026.
