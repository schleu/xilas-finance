# Spec 032 — Remoção do Conceito de Fatura e Página Própria de Cadastro via NFC-e

**Status:** implementada · **Versão:** 0.1 · **Foco:** o quê e por quê (sem decisões de implementação)

## Objetivo

Simplificar o domínio de despesas **removendo o conceito de Fatura de Cartão** do sistema (eliminando a obrigatoriedade de vincular supermercado a fatura e o cadastro aninhado de fatura com 2 níveis) e criar uma **página própria dedicada ao cadastro através de NFC-e**, com leitura de **QR Code no celular**, entrada de **URL no PC**, salvamento automático com **status pago e data da compra**, e **tabela de itens** permitindo editar e deletar cada item da nota.

## Escopo

**Dentro:**
- **Remoção do conceito de Fatura do sistema:**
  - Remover da interface de Despesas o fluxo/opção de criar ou gerenciar **Faturas de Cartão** com subitens de compra aninhados (Spec 019).
  - Remover a restrição que exigia vincular compras de `*supermercado` a uma fatura de cartão.
  - Despesas pagas no Cartão de Crédito ou Cartão Alimentação passam a ser lançamentos normais de despesa, sem vínculo obrigatório a fatura pai.
  - Preservar integralmente todas as despesas já cadastradas no banco (nenhum dado financeiro histórico é apagado).
- **Página própria de cadastro através de NFC-e (`/despesas/nfce`):**
  - Nova rota dedicada acessível a partir da tela de Despesas (e/ou menu).
  - **No celular:** permite utilizar o **leitor de QR Code** pela câmera do dispositivo para capturar a URL da NFC-e.
  - **No PC** (e também disponível como alternativa no celular): permite informar/colar a **URL da NFC-e** diretamente.
  - Ao importar a NFC-e (reutilizando o parser oficial SEFAZ CE/BA com allowlist anti-SSRF):
    - Preenche estabelecimento, data da compra, valor total e itens.
    - Define automaticamente **status = Pago** e **data da compra** (ambos visíveis e ajustáveis antes de salvar).
  - **Exibição dos itens da NFC-e em tabela:**
    - Lista todos os itens extraídos da NFC-e em formato de **tabela** (descrição, categoria, quantidade/unidade, valor unitário, valor total).
    - Permite **editar item** (alterar descrição, categoria, quantidade, unidade, valor unitário/total) diretamente na tabela/modal.
    - Permite **deletar item** da tabela (atualizando a soma/total de forma clara).
  - Permite também adicionar item manualmente caso algum item não tenha sido importado.
  - Ao confirmar, salva a despesa (como **Paga** na **data da compra**) junto com todos os itens confirmados em `bill_items`.

**Fora:**
- Quebra de CAPTCHA da SEFAZ ou integração com certificado digital A1/A3.
- Controle de estoque/despensa.

## Glossário

- **Página de NFC-e (`/despesas/nfce`):** tela dedicada para importar, revisar (editar/deletar itens em tabela) e salvar uma despesa a partir de uma Nota Fiscal de Consumidor Eletrônica.

## US-1 — Remoção do conceito de Fatura do sistema

Como usuário, quero registrar despesas de cartão e supermercado diretamente sem precisar criar ou vincular uma "Fatura", simplificando o uso diário do aplicativo.

**Critérios de aceite**
- [ ] Não existem mais controles na UI de Despesas para criar fatura com subitens aninhados nem obrigatoriedade de vincular compras de supermercado a uma fatura.
- [ ] É possível cadastrar normalmente uma despesa de supermercado ou de cartão de crédito/alimentação como despesa avulsa.
- [ ] Despesas já existentes no banco permanecem acessíveis e listadas normalmente sem perda de dados.

## US-2 — Página própria de cadastro via NFC-e (QR Code no celular e URL no PC)

Como usuário, quero acessar uma página própria para cadastrar despesas via NFC-e, lendo o QR Code no celular ou colando a URL no computador, já preenchendo status pago e data da compra.

**Critérios de aceite**
- [ ] Existe uma página dedicada (`/despesas/nfce`) acessível diretamente a partir da tela de **Despesas**.
- [ ] Em dispositivos móveis, a página oferece o **leitor de QR Code** pela câmera (com encerramento imediato da câmera ao ler ou fechar).
- [ ] No computador (e como fallback no celular), a página permite informar uma **URL** de NFC-e e acionar a importação.
- [ ] A despesa gerada a partir da NFC-e vem pré-configurada com **status `Pago`** e com a **data da compra** extraída da nota fiscal (editável antes de salvar).
- [ ] Ao salvar, a despesa e seus itens são persistidos no banco (em centavos inteiros, isolados por RLS) e o usuário recebe confirmação clara.

## US-3 — Tabela de itens da NFC-e com edição e exclusão de item

Como usuário, quero visualizar os itens importados da NFC-e em uma tabela podendo editar ou deletar qualquer item antes de salvar a despesa.

**Critérios de aceite**
- [ ] Os itens contidos na NFC-e são exibidos em formato de **tabela** com colunas claras (Descrição, Categoria, Quantidade/Unidade, Valor unitário, Valor total e Ações).
- [ ] O usuário consegue **editar qualquer item** da tabela (recalculando o total do item e a soma geral em centavos inteiros).
- [ ] O usuário consegue **deletar qualquer item** da tabela (atualizando imediatamente a soma dos itens).
- [ ] Todos os valores monetários dos itens usam o componente de dinheiro em centavos inteiros (sem `float`).

## Requisitos não funcionais

- **Segurança:** manter allowlist anti-SSRF (`*.sefaz.ce.gov.br`, `*.sefaz.ba.gov.br`) e JWT obrigatório em `api/nfe/parse.ts`; RLS preservada em `bills` e `bill_items`.
- **Precisão monetária (Constituição §2):** todos os preços unitários e totais de itens em centavos inteiros.
- **Responsividade:** tabela de itens adaptada para mobile (scroll horizontal suave ou layout responsivo sem quebrar ações de editar/deletar).

## Premissas adotadas

1. A remoção do conceito de Fatura desativa/remove os componentes e validações de fatura da aplicação (`CardInvoiceEntriesSection`, regras de vínculo obrigatório da Spec 019), sem dropar destrutivamente colunas/tabelas que possam conter histórico de usuários já cadastrados.
2. A página `/despesas/nfce` reutiliza `QrCodeScannerModal` e o endpoint existente `api/nfe/parse.ts`.

## Histórico

- 0.1 — Rascunho inicial.
- 0.1 (aprovada) — Aprovada pelo usuário em 06/12/2026.
