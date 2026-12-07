# Spec 028 — Configurações: Reorganização de Menus, Bancos (Método), Categorias de Renda e Modelos

**Status:** implementada · **Versão:** 0.1 · **Foco:** o quê e por quê (sem decisões de implementação)

## Objetivo

Refinar a organização e nomenclatura da tela de **Configurações** (`/configuracoes`): renomear o grupo **Sistema** para **Configurações Gerais** trazendo **Bancos** para dentro dele, melhorar a tabela de **Bancos** para exibir claramente os métodos suportados (**Débito** e/ou **Crédito**), transformar **Tipos de renda** em **Categorias** totalmente editáveis (sem trava de padrão) e simplificar o título de **Modelos pré-definidos** para **Modelos**.

## Escopo

**Dentro:**
- **Menu lateral de Configurações:**
  - Renomear grupo **`Sistema`** para **`Configurações Gerais`**, contendo:
    - **Aparência** (pré-selecionada por padrão ao abrir `/configuracoes`)
    - **Bancos** (movido de **Despesas** para **Configurações Gerais**)
    - **Convites** (visível apenas para o administrador `daniloschleu@gmail.com`)
- **Configurações Gerais → Bancos (Tabela):**
  - Substituir a coluna `"Débito em conta"` por **`"Método"`**.
  - Exibir os métodos habilitados do banco: `"Débito"`, `"Crédito"` ou ambos (`"Débito, Crédito"`) quando o banco possuir os dois métodos habilitados.
  - Permitir configurar no cadastro/edição do banco se ele suporta **Débito**, **Crédito** ou ambos.
- **Renda → Categorias (antigo "Tipos de renda"):**
  - Alterar o título no menu e na seção de `"Tipos de renda"` para **`"Categorias"`**.
  - Remover o conceito de item "padrão" bloqueado: **todas** as opções de categorias de renda podem ser **editadas** (além de reordenadas e excluídas).
- **Despesas → Modelos (antigo "Modelos pré-definidos"):**
  - Alterar o título no menu e na seção de `"Modelos pré-definidos"` para **`"Modelos"`**.

**Fora:**
- Alteração na tela de Home ou filtros de tempo (cobertos nas Specs 029 e 030).
- Alteração no formulário de Nova Despesa (título "Modelos" e botão limpar estão na Spec 031).

## Glossário

- **Configurações Gerais:** grupo principal do menu lateral de Configurações que reúne **Aparência**, **Bancos** e **Convites** (admin).
- **Método (Banco):** indicação de quais meios de pagamento um banco cadastrado oferece (**Débito**, **Crédito** ou ambos).

## US-1 — Grupo "Configurações Gerais" contendo Aparência, Bancos e Convites

Como usuário, quero encontrar **Bancos** dentro de **Configurações Gerais** (junto com Aparência e, para o admin, Convites) pois bancos são usados em múltiplas áreas do aplicativo.

**Critérios de aceite**
- [ ] O grupo lateral anteriormente chamado `Sistema` passa a se chamar **`Configurações Gerais`**.
- [ ] **Bancos** é exibido dentro de **`Configurações Gerais`** e removido do grupo **Despesas**.
- [ ] Ao abrir `/configuracoes` sem `?aba=`, a primeira opção (**Aparência**) continua pré-selecionada.
- [ ] Links existentes com `?aba=bancos` continuam abrindo a seção **Bancos** normalmente.

## US-2 — Coluna "Método" (Débito e/ou Crédito) na tabela de Bancos

Como usuário, quero ver na tabela de Bancos a coluna **Método** indicando se o banco opera com **Débito**, **Crédito** ou ambos.

**Critérios de aceite**
- [ ] Na tabela de Bancos, a coluna `"Débito em conta"` é substituída por **`"Método"`**.
- [ ] No formulário de criação/edição de banco, o usuário pode marcar **Débito** e/ou **Crédito**.
- [ ] Quando o banco possui apenas Débito, exibe **`Débito`**; apenas Crédito, exibe **`Crédito`**; ambos, exibe **`Débito, Crédito`** (ou badges equivalentes com ambos visíveis); nenhum, exibe **`—`**.

## US-3 — Renda → Categorias sem trava de padrão e totalmente editáveis

Como usuário, quero gerenciar as **Categorias** de renda podendo editar qualquer opção existente, sem itens travados como "padrão".

**Critérios de aceite**
- [ ] Em **Configurações → Renda**, o item de menu e o título da seção passam a ser **`Categorias`** (substituindo `"Tipos de renda"`).
- [ ] Não é exibida marcação ou trava de `"Padrão"` que impeça editar ou gerenciar opções existentes.
- [ ] Todas as categorias de renda cadastradas pelo usuário podem ser **editadas** (alteração de nome), reordenadas e excluídas, refletindo imediatamente na tela de Rendas.

## US-4 — Renomear "Modelos pré-definidos" para "Modelos" em Configurações

Como usuário, quero ver o título conciso **`Modelos`** no menu e na seção de Configurações → Despesas.

**Critérios de aceite**
- [ ] Em **Configurações → Despesas**, o submenu e o título da seção passam a ser **`Modelos`** (substituindo `"Modelos pré-definidos"`).

## Requisitos não funcionais

- **Segurança (RLS):** qualquer alteração na tabela `banks` ou `income_types` preserva integralmente as políticas RLS existentes (`user_id = (select auth.uid())`).
- **Retrocompatibilidade:** bancos já cadastrados com débito habilitado preservam o valor de débito após a migração; rendas existentes vinculadas a categorias editadas mantêm consistência.

## Premissas adotadas

1. O rótulo da tabela `income_types` no banco permanece `income_types` para evitar migração destrutiva de chaves estrangeiras; a renomeação para **"Categorias"** ocorre na interface e nos rótulos pt-BR.
2. Caso uma categoria de renda em uso por lançamentos existentes seja editada, o nome atualizado reflete nas listagens; se o usuário tentar excluir uma categoria em uso, a política atual de integridade/aviso é preservada.

## Histórico

- 0.1 — Rascunho inicial.
- 0.1 (aprovada) — Aprovada pelo usuário em 06/12/2026.
