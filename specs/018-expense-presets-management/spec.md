# Spec 018 — Modelos Pré-definidos de Despesas (Ícones com Tooltip, Reset e Gestão em Configurações)

**Status:** implementada · **Versão:** 0.2 · **Foco:** o quê e por quê (sem decisões de implementação)

## Objetivo

Tornar os **modelos pré-definidos de despesas** mais compactos, confiáveis e personalizáveis: exibindo-os como **ícones com tooltip** no formulário de nova despesa, limpando completamente os campos e configurações anteriores ao trocar de modelo, garantindo que Água, Luz e Gás preencham categoria **Fixa** com pagamento **Pix ou Débito**, e permitindo ao usuário **gerenciar (criar, editar e excluir)** seus próprios modelos pré-definidos em Configurações.

## Escopo

**Dentro:**
- **Modelos pré-definidos como ícones com tooltip no formulário de Despesas:**
  - Exibir cada modelo pré-definido como botão de ícone compacto com tooltip indicando o nome do modelo (ex.: `Água · Cagece`, `Luz · Enel`, `Gás · Ultragaz`, `Fatura Cartão de Crédito · Nubank`).
  - **Reset completo ao trocar de modelo:** ao clicar em um modelo pré-definido, limpar previamente descrição, empresa/loja (`store_id`), categoria, valor, pagamento, banco/agência/conta (`bank_id`), status, recorrência e subitens antes de aplicar os valores do novo modelo.
  - **Regras padrão de Água, Luz e Gás:**
    - Categoria padrão: **Fixa**.
    - Pagamento permitido/padrão: **Pix** ou **Débito em conta** (iniciando com o pagamento configurado no modelo — padrão `pix` ou `debit`).
- **Gerenciamento de modelos pré-definidos em Configurações:**
  - Nova aba **Modelos pré-definidos** no submenu de Configurações.
  - Tabela listando os modelos cadastrados do usuário (padrão + personalizados) com modal de criação/edição e exclusão com confirmação, seguindo o padrão visual da Spec 013.
  - Cada modelo permite configurar: nome/rótulo, ícone, descrição padrão, empresa/loja padrão, categoria padrão e tipo de pagamento padrão (`pix`, `debit`, `credit`).
  - Novos usuários (e backfill para usuários existentes) recebem os 4 modelos padrão (Água/Cagece, Luz/Enel, Gás/Ultragaz, Fatura Cartão de Crédito/Nubank).

**Fora:**
- Alteração de subitens aninhados de fatura de cartão (Spec 019).

## US-1 — Modelos pré-definidos em ícones com tooltip e reset completo ao trocar

Como usuário, quero selecionar modelos pré-definidos por ícones com tooltip no formulário de nova despesa, com limpeza automática dos campos anteriores ao trocar de modelo.

**Critérios de aceite**
- [ ] No formulário de criação de despesa, os modelos pré-definidos são exibidos como botões de ícone com tooltip (e `aria-label` com o nome do modelo).
- [ ] Ao clicar em um modelo pré-definido e depois clicar em outro, todos os campos e configurações do modelo anterior (incluindo banco, agência, conta, loja vinculada e categoria) são limpos antes de aplicar o novo modelo.
- [ ] Os modelos padrão **Água (Cagece)**, **Luz (Enel)** e **Gás (Ultragaz)** selecionam automaticamente a categoria **Fixa** e o tipo de pagamento **Pix** ou **Débito** (conforme configurado no modelo).
- [ ] O modelo padrão **Fatura Cartão de Crédito (Nubank)** seleciona automaticamente a categoria **Cartão de Crédito** (quando existir) e pagamento **Cartão de Crédito**.

## US-2 — Gerenciar modelos pré-definidos em Configurações

Como usuário, quero cadastrar, editar e excluir meus modelos pré-definidos de despesas em Configurações para que apareçam automaticamente no formulário de nova despesa.

**Critérios de aceite**
- [ ] A página de Configurações exibe a aba **Modelos pré-definidos** no submenu lateral (`?aba=modelos`).
- [ ] A seção exibe os modelos em tabela (Ícone/Nome, Descrição, Empresa/Loja, Categoria, Pagamento, Ações) com botões de Editar e Excluir em ícones com tooltip.
- [ ] Clicar em "Novo modelo" (ou Editar) abre um modal para definir nome, ícone, descrição, empresa/loja, categoria e pagamento padrão, validado com Zod.
- [ ] Alterações nos modelos refletem imediatamente no formulário de Nova despesa.
- [ ] A tabela no Supabase possui RLS isolando os modelos por `user_id`.

## Requisitos não funcionais

- **Segurança/privacidade:** tabela `bill_presets` com RLS ativa (`user_id = auth.uid()`) e testes de isolamento entre usuários.
- **Acessibilidade:** ícones com tooltip por hover/foco e `aria-label`.

## Histórico

- 0.1 — Rascunho inicial.
