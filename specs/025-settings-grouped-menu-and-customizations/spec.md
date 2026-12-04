# Spec 025 — Configurações: Menu Agrupado (Sistema, Home, Despesas, Renda, Chat), Filtros de Tempo e Perguntas Rápidas

**Status:** implementada · **Versão:** 0.1 · **Foco:** o quê e por quê (sem decisões de implementação)

## Objetivo

Reorganizar a tela de **Configurações** (`/configuracoes`) em cinco grupos claros — **Sistema**, **Home**, **Despesas**, **Renda** e **Chat** — alocando os menus já existentes nos seus respectivos grupos, pré-selecionando a primeira opção de **Sistema** ao abrir a tela, e adicionando dois novos gerenciamentos configuráveis pelo usuário: **Filtros de tempo da Home** e **Perguntas rápidas do Chat** (com CRUD e ordenação).

## Escopo

**Dentro:**
- **Menu lateral agrupado em Configurações:**
  - **Sistema**
    - **Aparência** (primeira opção do grupo **Sistema**, **pré-selecionada por padrão** ao acessar `/configuracoes` sem parâmetro de aba).
  - **Home**
    - **Filtros de tempo** (CRUD de filtros de período exibidos na tela inicial).
  - **Despesas**
    - **Categorias**
    - **Lojas**
    - **Bancos**
    - **Modelos pré-definidos**
  - **Renda**
    - **Tipos de renda** (gerenciamento + ordenação dos tipos de renda, integrado à Spec 021).
  - **Chat**
    - **Perguntas rápidas** (CRUD + ordenação das perguntas rápidas exibidas na tela de Chat).
- **Submenu Home — CRUD de filtros de tempo:**
  - Opção base **Mês atual** (`1` mês) sempre disponível (protegida contra exclusão).
  - Pré-cadastro automático por usuário (via migração/seed e onboarding `handle_new_user`) de **6 meses** (`6`) e **12 meses** (`12`, exibido como `1 ano` / `12 meses`).
  - Permite criar, editar e excluir filtros personalizados (nome + quantidade de meses inteira positiva, ex.: `3 meses`, `24 meses`), refletindo imediatamente no filtro de período da Home (Spec 024).
- **Submenu Chat — Gerenciar perguntas rápidas:**
  - Pré-cadastro automático por usuário com as perguntas rápidas iniciais existentes no Chat.
  - CRUD completo (criar, editar, excluir com confirmação) e **ordenação** (mover para cima / mover para baixo, persistida em `sort_order`).
  - A tela `/chat` passa a listar as perguntas rápidas configuradas pelo usuário respeitando a ordem salva.

**Fora:**
- Alteração nos modelos de LLM ou na lógica de envio de mensagens do Chat.
- Permissões multiusuário ou compartilhamento de configurações entre contas.

## Glossário

- **Filtro de tempo (Home):** registro por usuário que define um rótulo (ex.: `"6 meses"`, `"1 ano"`) e uma quantidade de meses (`months_count`) exibida no filtro de período da tela inicial.
- **Pergunta rápida (Chat):** sugestão clicável exibida na tela de Chat para iniciar rapidamente uma consulta ou lançamento.

## US-1 — Menu de Configurações agrupado com primeira opção de Sistema pré-selecionada

Como usuário, quero encontrar as configurações organizadas por área (Sistema, Home, Despesas, Renda e Chat), abrindo diretamente na primeira opção de Sistema.

**Critérios de aceite**
- [ ] A barra lateral de `/configuracoes` exibe os grupos **Sistema**, **Home**, **Despesas**, **Renda** e **Chat** com os respectivos itens internos (`Aparência` em Sistema; `Filtros de tempo` em Home; `Categorias`, `Lojas`, `Bancos`, `Modelos pré-definidos` em Despesas; `Tipos de renda` em Renda; `Perguntas rápidas` em Chat).
- [ ] Ao acessar `/configuracoes` sem parâmetro `?aba=`, a primeira opção de **Sistema** (**Aparência**) vem pré-selecionada.
- [ ] Redirecionamentos existentes (ex.: `/categorias` → `/configuracoes?aba=categorias`) continuam funcionando normalmente.

## US-2 — Submenu Home: CRUD de filtros de tempo da tela inicial

Como usuário, quero gerenciar os filtros de tempo disponíveis na Home (tendo Mês atual, 6 meses e 12 meses pré-cadastrados) para personalizar os horizontes de análise financeira.

**Critérios de aceite**
- [ ] Cada usuário inicia (e recebe via migração/backfill) os filtros padrão: **Mês atual** (`1` mês, padrão/protegido), **6 meses** (`6` meses) e **12 meses** (`12` meses).
- [ ] Em **Configurações → Home → Filtros de tempo**, o usuário pode criar, editar e excluir filtros de tempo (validando rótulo não vazio e quantidade de meses inteira > 0, sem duplicar quantidade de meses para o mesmo usuário).
- [ ] O filtro **Mês atual** (`1` mês) não pode ser excluído.
- [ ] Alterações refletem imediatamente no seletor de período da tela inicial (Home).
- [ ] Isolamento total por usuário via RLS na tabela de filtros de tempo.

## US-3 — Submenu Chat: Gerenciar e ordenar perguntas rápidas

Como usuário, quero criar, editar, excluir e ordenar as perguntas rápidas do Chat para deixar meus comandos mais frequentes no topo.

**Critérios de aceite**
- [ ] Cada usuário inicia (e recebe via migração/backfill) as perguntas rápidas padrão do Chat.
- [ ] Em **Configurações → Chat → Perguntas rápidas**, o usuário pode criar, editar, excluir (com confirmação) e reordenar (`sort_order`) suas perguntas rápidas.
- [ ] Na tela `/chat`, as perguntas rápidas exibidas são carregadas da configuração do usuário na ordem exata definida em Configurações.
- [ ] Isolamento total por usuário via RLS na tabela de perguntas rápidas.

## US-4 — Submenu Renda: Gerenciar e ordenar tipos de renda

Como usuário, quero gerenciar e ordenar meus tipos de renda dentro de Configurações → Renda, mantendo sincronia com a tela de Rendas.

**Critérios de aceite**
- [ ] **Configurações → Renda → Tipos de renda** permite listar, criar, excluir tipos personalizados e definir a ordem de exibição (`sort_order`), refletindo imediatamente no `<select>` da tela de Rendas.

## Requisitos não funcionais

- **Segurança (RLS):** novas tabelas (`home_period_filters` e `chat_quick_prompts`) devem ter RLS habilitada com políticas `select/insert/update/delete` restritas a `user_id = (select auth.uid())`.
- **Acessibilidade e responsividade:** menu lateral agrupado acessível por teclado (`aria-current="page"`) e adaptável ao mobile sem overflow quebrado.
- **Validação única:** schemas Zod dedicados validando formulários e serviços.

## Premissas adotadas

1. **Bancos** permanece no grupo **Despesas** (junto com Categorias, Lojas e Modelos pré-definidos), mantendo todos os cadastros já existentes facilmente acessíveis.
2. O filtro de 12 meses pré-cadastrado terá `months_count = 12` e rótulo `"1 ano (12 meses)"` (editável pelo usuário).

## Histórico

- 0.1 — Rascunho inicial.
