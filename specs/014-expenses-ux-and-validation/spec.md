# Spec 014 — Despesas: Filtro de Mês Rápido, QR Code, Pré-definidos e Validação de Duplicidade

**Status:** implementada · **Versão:** 0.1 · **Foco:** o quê e por quê (sem decisões de implementação)

## Objetivo

Agilizar o cadastro, a consulta e a importação de **Despesas** reduzindo cliques repetitivos e evitando lançamentos duplicados: trazendo o seletor de mês direto para o topo da tela (com abertura de selecionador ao clicar no texto do mês), um botão de leitura de QR Code de NFC-e diretamente na barra de ações, modelos pré-definidos de contas recorrentes no formulário, mês de referência padrão igual ao mês atual, preenchimento automático de agência/conta ao importar débito em conta de banco cadastrado e validação contra despesas duplicadas tanto no cadastro manual quanto na importação.

## Escopo

**Dentro:**
- **Filtro de Mês na tela de Despesas (e compartilhável com a Home):**
  - Navegação de mês visível fora do modal de Filtros, no mesmo estilo da Home (`< Mês Ano >` + atalho "Mês atual").
  - Ao clicar no texto do mês exibido (ex.: `Novembro 2026`), abrir um selecionador de mês que permita saltar diretamente para qualquer mês/ano.
  - Sincronização com o filtro de mês dentro do modal de Filtros e com o botão "Limpar filtros".
- **Botão de Leitura de QR Code em Despesas:**
  - Botão dedicado posicionado entre **Importar** e **Nova despesa** na barra superior da tela de Despesas.
  - Abre o leitor de QR Code de NFC-e; ao ler um cupom válido, consulta os dados da nota e abre o modal de **Nova despesa** pré-preenchido (categoria Supermercado, empresa/loja, valor total, data, URL da NF-e e subitens extraídos).
- **Adicionar Despesa (Formulário):**
  - Campo **Mês de referência** preenchido por padrão com o mês atual (`America/Fortaleza`) ao criar nova despesa.
  - Atalhos **pré-definidos** selecionáveis ao criar nova despesa para preencher rapidamente descrição, empresa/loja (e tipo de pagamento quando aplicável):
    - **Água** — `Cagece`
    - **Luz** — `Enel`
    - **Gás** — `Ultragaz`
    - **Fatura Cartão de Crédito** — `Nubank` (pagamento: Cartão de Crédito)
  - **Validação de despesa duplicada** antes de salvar, impedindo cadastro acidental de uma despesa já existente (exibindo alerta claro ao usuário).
- **Importar Despesas (CSV/XLS/XLSX):**
  - Para linhas com pagamento **Débito em conta**, validar o banco informado contra os bancos cadastrados; caso o banco exista e tenha agência e conta cadastradas, preencher automaticamente `bank_id`, `bank`, `agency` e `account_number`.
  - **Validação de despesa duplicada** na importação (tanto contra despesas já cadastradas do usuário quanto contra linhas repetidas dentro do próprio arquivo), destacando as duplicadas na prévia e impedindo sua reimportação.

**Fora:**
- Alteração de paleta de cores ou layout global (Spec 016).
- Alteração de regras de cálculo de NF-e no backend além do reaproveitamento do endpoint existente `/api/nfe/parse`.

## Glossário

- **Despesa duplicada:** lançamento do mesmo usuário com a mesma combinação normalizada de `descrição` (case-insensitive e sem acentos/espaços extras), `valor em centavos`, `vencimento` e `mês de referência` (ou, quando informada, mesma `empresa/loja`).
- **Pré-definido (template de despesa):** atalho visual no modal de nova despesa que preenche campos comuns sem salvar automaticamente, permitindo ajustes pelo usuário antes de confirmar.

## US-1 — Filtro de mês rápido com selecionador clicável em Despesas

Como usuário, quero navegar e selecionar o mês de despesas diretamente na tela (sem abrir o modal de Filtros), podendo clicar no nome do mês para escolher outro mês/ano rapidamente.

**Critérios de aceite**
- [ ] A tela de Despesas exibe um controle de navegação de mês fora do modal de Filtros, no mesmo padrão da Home (botão mês anterior, texto do mês/ano, botão próximo mês e atalho "Mês atual" quando outro mês estiver selecionado).
- [ ] Clicar no texto do mês (tanto em Despesas quanto na Home, se compartilhado) abre um selecionador de mês que permite escolher diretamente mês e ano.
- [ ] Alterar o mês no controle externo atualiza imediatamente a listagem de despesas e reflete no campo de mês do modal de Filtros (e vice-versa).
- [ ] O botão "Limpar filtros" restaura o mês selecionado para o mês atual.

## US-2 — Botão de leitura de QR Code na barra de ações de Despesas

Como usuário, quero acionar a leitura de QR Code de cupom fiscal diretamente da tela de Despesas, sem precisar abrir o formulário e escolher a categoria Supermercado antes.

**Critérios de aceite**
- [ ] Na barra superior da tela de Despesas, existe um botão **Ler QR Code** posicionado entre **Importar** e **Nova despesa**.
- [ ] Clicar no botão abre o modal leitor de QR Code (`QrCodeScannerModal`).
- [ ] Ao detectar um QR Code válido de NFC-e, o app consulta `/api/nfe/parse` e abre o modal de **Nova despesa** pré-preenchido com categoria "Supermercado" (quando existir), empresa/loja, valor total, data de vencimento, URL da NF-e e subitens extraídos.
- [ ] Caso a câmera não esteja disponível ou a consulta da NF-e falhe, o usuário recebe mensagem clara sem travar a tela e ainda pode prosseguir manualmente.

## US-3 — Formulário de Nova Despesa: mês de referência padrão, pré-definidos e validação de duplicidade

Como usuário, quero que o mês de referência já venha preenchido com o mês atual, ter atalhos para contas frequentes (Água, Luz, Gás, Fatura Cartão de Crédito) e ser avisado se tentar cadastrar uma despesa que já existe.

**Critérios de aceite**
- [ ] Ao abrir o modal de **Nova despesa**, o campo **Mês de referência** inicia preenchido com o mês atual (`YYYY-MM` em `America/Fortaleza`).
- [ ] Na criação de nova despesa, são exibidos atalhos pré-definidos para:
  - **Água** (`description: "Água"`, `company: "Cagece"`)
  - **Luz** (`description: "Luz"`, `company: "Enel"`)
  - **Gás** (`description: "Gás"`, `company: "Ultragaz"`)
  - **Fatura Cartão de Crédito** (`description: "Fatura Cartão de Crédito"`, `company: "Nubank"`, `payment_type: "credit"`)
- [ ] Ao clicar em um pré-definido, os campos correspondentes do formulário são preenchidos automaticamente (vinculando `store_id` ou `bank_id` quando houver loja/banco cadastrado correspondente), mantendo os campos editáveis.
- [ ] Ao tentar cadastrar uma despesa já existente (mesma descrição normalizada, valor, vencimento e mês de referência), o sistema bloqueia o salvamento e exibe mensagem clara informando que a despesa já existe.
- [ ] Ao editar uma despesa existente, a validação de duplicidade ignora o próprio registro em edição.

## US-4 — Importação de despesas: débito em conta com banco cadastrado e validação de duplicidade

Como usuário, quero que a importação de despesas em débito em conta aproveite automaticamente agência e conta do banco cadastrado e bloqueie despesas duplicadas antes de gravar.

**Critérios de aceite**
- [ ] Em linhas com pagamento **Débito em conta**, o importador busca o banco informado comparando o nome de forma normalizada (sem diferenciação de maiúsculas/acentos) entre os bancos cadastrados do usuário.
- [ ] Quando o banco existe e possui conta débito (agência e conta disponíveis), os campos `bank_id`, `bank`, `agency` e `account_number` são preenchidos automaticamente para a importação.
- [ ] Quando o banco não existe ou não possui agência/conta cadastradas, a linha é marcada como inválida com mensagem específica na coluna Banco.
- [ ] O importador valida se cada linha já existe entre as despesas cadastradas do usuário (e também se há linhas duplicadas dentro do próprio arquivo), sinalizando a linha como duplicada na tabela de prévia e impedindo sua importação duplicada.

## Requisitos não funcionais

- **Privacidade/segurança:** agência e conta preenchidas automaticamente na importação nunca são exibidas em claro em logs; permanecem protegidas por RLS.
- **Acessibilidade e responsividade:** o selecionador de mês clicável deve ser operável por teclado e leitor de tela; botões e chips pré-definidos devem se adaptar em telas mobile.
- **Integridade financeira:** valores permanecem em centavos inteiros.

## Premissas adotadas

1. Grafia da companhia de água adotada como **Cagece** (Companhia de Água e Esgoto do Ceará, coerente com o fuso `America/Fortaleza`); pode ser ajustada para `Cacege` caso o usuário prefira manter literal.
2. Critério de unicidade para duplicidade: `(descrição normalizada, amount_cents, due_date, reference_month)` por usuário. Caso o usuário deseje incluir ou remover algum campo da chave de duplicidade (ex.: permitir duas despesas iguais no mesmo dia ou comparar apenas descrição + mês de referência), ajustaremos na aprovação da spec.

## Histórico

- 0.1 — Rascunho inicial.
