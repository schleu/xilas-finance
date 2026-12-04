# Spec 019 — Fatura de Cartão com Subitens Aninhados, Regra de Supermercado e Cadastro Simplificado

**Status:** implementada · **Versão:** 0.2 · **Foco:** o quê e por quê (sem decisões de implementação)

## Objetivo

Estruturar as compras feitas no cartão (**Cartão de Crédito** e **Cartão Alimentação / Alelo**) como **subitens organizados por tipo** dentro de uma fatura, permitindo que cada subitem de compra (como `*supermercado` ou `Amazon`) contenha seus próprios **subitens de produto** (quantidade, descrição, unidade, valor unitário e valor total), garantir que toda despesa de `*supermercado` pertença a uma fatura de cartão, e simplificar o fluxo de adicionar uma despesa.

## Escopo

**Dentro:**
- **Definição de `*supermercado`:** abrange supermercado, mercado e padaria.
- **Fatura de Cartão (Crédito e Alimentação/Alelo) com subitens em 2 níveis:**
  - Nível 1 — **Subitens da fatura (compras/lançamentos no cartão):** cada subitem possui tipo (ex.: `*supermercado`, loja online/física como `Amazon`, outros), descrição/estabelecimento, data da compra, valor total em centavos e (quando `*supermercado`) suporte a leitura de QR Code de NFC-e.
  - Nível 2 — **Subitens de produto dentro de um subitem da fatura:**
    - Exemplo `*supermercado`: `qtd 1, Arroz, kg, un R$ 5,00, total R$ 5,00`; `qtd 2, Carne, kg, un R$ 5,00, total R$ 10,00`; `qtd 3, Biscoito, pct, un R$ 2,00, total R$ 6,00`.
    - Exemplo `Amazon`: `qtd 1, Protetor solar, pct/un, un R$ 26,00, total R$ 26,00`.
- **Regra de `*supermercado` dentro de uma fatura de cartão:**
  - Toda despesa de `*supermercado` (supermercado / mercado / padaria) deve estar associada a uma fatura de cartão: **Alimentação (Alelo)** ou **Cartão de Crédito**.
- **Simplificação do cadastro de despesa:**
  - Reduzir a complexidade visual do modal de "Adicionar despesa" (a ser definido em conjunto com o usuário).

**Fora:**
- Temas e rodapé social (Spec 017).
- Gerenciamento de modelos pré-definidos (Spec 018).

## Glossário

- **`*supermercado`:** qualquer estabelecimento do grupo supermercado, mercado ou padaria.
- **Fatura de cartão:** despesa pai que agrupa compras do mês em um cartão de **Crédito** ou **Alimentação (Alelo)**.
- **Subitem de compra (Nível 1):** uma compra específica dentro da fatura (ex.: "Assaí 15/11" do tipo `*supermercado`, ou "Amazon 18/11" do tipo loja).
- **Subitem de produto (Nível 2):** item individual comprado dentro de um subitem de compra (quantidade, descrição, unidade, preço unitário e total em centavos).

## US-1 — Subitens em 2 níveis na Fatura de Cartão

Como usuário, quero registrar compras dentro da minha fatura de cartão (classificadas por tipo, como `*supermercado` ou `Amazon`) e detalhar os produtos dentro de cada compra para saber exatamente para onde foi o valor da fatura.

**Critérios de aceite**
- [ ] Uma despesa do tipo fatura de cartão (Crédito ou Alimentação/Alelo) permite adicionar, editar e remover **subitens de compra** (com tipo, descrição/loja, data e valor).
- [ ] Cada subitem de compra permite adicionar, editar e remover **subitens de produto** (quantidade, descrição, unidade `un/kg/g/l/ml/pct`, valor unitário e valor total em centavos).
- [ ] O valor total de um subitem de compra pode ser calculado/aplicado automaticamente pela soma de seus produtos, e o valor total da fatura pode ser atualizado pela soma dos subitens de compra.
- [ ] Os subitens de compra do tipo `*supermercado` continuam suportando importação de produtos via QR Code de NFC-e.

## US-2 — Toda despesa de `*supermercado` vinculada a uma fatura de cartão (Alimentação Alelo ou Crédito)

Como usuário, quero que toda compra de `*supermercado` (supermercado, mercado ou padaria) fique organizada dentro de uma fatura de cartão (Alimentação Alelo ou Crédito).

**Critérios de aceite**
- [ ] Ao cadastrar uma compra de `*supermercado` (inclusive via botão "Ler QR Code"), o usuário escolhe uma fatura existente do mês (Crédito ou Alimentação/Alelo), com opção de criar a fatura automaticamente caso ainda não exista.
- [ ] O sistema suporta faturas tanto de **Cartão de Crédito** (`credit`) quanto de **Cartão Alimentação / Alelo** (`food_voucher`, tipo de pagamento próprio).
- [ ] Não é possível salvar uma despesa avulsa de `*supermercado` sem vínculo a uma fatura de cartão (Alimentação Alelo ou Crédito).

## US-3 — Fluxo simplificado para adicionar uma despesa

Como usuário, quero que adicionar uma despesa comum seja rápido e com menos campos visíveis de uma vez, revelando opções avançadas apenas quando necessárias.

**Critérios de aceite**
- [ ] O formulário de "Adicionar despesa" opera em **Modo Rápido vs Completo**: exibe inicialmente os campos essenciais (Modelos pré-definidos, Descrição, Valor, Vencimento, Categoria e Forma de pagamento) e agrupa os campos secundários (Empresa/Loja, Mês de referência, Status/Data de pagamento, Recorrência e Observações/NFC-e) em uma seção colapsável **"Mais opções"**.

## Requisitos não funcionais

- **Integridade financeira:** todos os valores de fatura, subitens de compra e subitens de produto armazenados em centavos inteiros.
- **Privacidade/segurança:** todas as tabelas de subitens com RLS ativa por `user_id` e validação de pertencimento à fatura do próprio usuário.

## Decisões tomadas

1. **Vínculo de `*supermercado`:** ao cadastrar uma compra de `*supermercado` (inclusive via "Ler QR Code"), o usuário escolhe uma fatura existente do mês (Crédito ou Alimentação/Alelo), com criação automática caso ainda não exista.
2. **Simplificação do cadastro:** abordagem **Modo Rápido vs Completo** com seção **"Mais opções"** colapsada por padrão.
3. **Cartão Alimentação (Alelo):** modelado como tipo de pagamento próprio `food_voucher` (além de `pix`, `debit` e `credit`).

## Histórico

- 0.1 — Rascunho inicial com pontos em aberto para discussão.
- 0.2 — Perguntas em aberto resolvidas e spec aprovada pelo usuário.
