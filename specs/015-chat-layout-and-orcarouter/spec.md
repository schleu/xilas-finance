# Spec 015 — Chat Estilo ChatGPT, Atalhos Permanentes e Provedor OrcaRouter (Modelos Gratuitos)

**Status:** implementada · **Versão:** 0.1 · **Foco:** o quê e por quê (sem decisões de implementação)

## Objetivo

Modernizar a experiência do **Chat** aproximando-a do padrão familiar do ChatGPT — com menu lateral à esquerda para histórico e nova conversa, caixa de texto com atalhos integrados (incluindo seleção de modelo) e mensagens de atalho sempre disponíveis durante toda a conversa — além de adicionar suporte ao provedor **OrcaRouter** (`https://api.orcarouter.ai/v1`) oferecendo exclusivamente modelos gratuitos no catálogo do assistente.

## Escopo

**Dentro:**
- **Layout estilo ChatGPT:**
  - Menu lateral esquerdo fixo no desktop (e retrátil/drawer no mobile) contendo botão **Nova conversa** e lista do **Histórico** de conversas (com destaque da conversa ativa e botão para excluir).
  - Área principal focada na conversa, com lista de mensagens em scroll e barra de composição (composer) fixa na base.
  - **Atalhos na caixa de texto (composer):** seletor de modelo integrado diretamente na barra inferior da caixa de texto (substituindo o seletor solto no topo), ao lado do botão de envio.
- **Mensagens de atalho sempre disponíveis:**
  - Os prompts rápidos (ex.: "Quais despesas vencem esta semana?", "Quanto gastei por categoria este mês?", "Adicionar 200 em conta de água") permanecem visíveis e clicáveis tanto em conversas vazias quanto em conversas já iniciadas.
- **Provedor OrcaRouter (`https://api.orcarouter.ai/v1`) — apenas modelos gratuitos:**
  - Integração do endpoint OpenAI-compatível `https://api.orcarouter.ai/v1` no catálogo da Edge Function `chat`.
  - Exposição **estritamente** de modelos gratuitos do OrcaRouter (nenhum modelo pago pode aparecer ou ser invocado pelo cliente).
  - Coexistência plugável com OpenRouter e com `FINANCE_LLM_MODELS` (Princípio 4a da Constituição), mantendo fallback automático e segredos apenas no servidor.

**Fora:**
- Alteração de ferramentas de negócio do assistente (consulta/proposta de despesas) ou da regra "LLM propõe, usuário confirma".
- Alteração de paleta de cores global (Spec 016).

## US-1 — Menu lateral esquerdo (Nova conversa e Histórico) estilo ChatGPT

Como usuário, quero acessar o histórico de conversas e iniciar uma nova conversa em um menu lateral à esquerda, semelhante ao ChatGPT.

**Critérios de aceite**
- [ ] Em telas desktop, a página de Chat exibe um painel lateral à esquerda com o botão **Nova conversa** e a lista de conversas salvas (carregada automaticamente ao abrir o Chat).
- [ ] Em telas mobile, o menu lateral pode ser aberto/fechado por um botão dedicado sem obstruir a área de mensagens.
- [ ] Clicar em uma conversa no menu lateral carrega suas mensagens e marca o item como ativo; clicar em **Nova conversa** inicia uma sessão limpa.
- [ ] É possível excluir uma conversa diretamente pelo item no menu lateral, atualizando a lista imediatamente.

## US-2 — Mensagens de atalho sempre disponíveis e seleção de modelo na caixa de texto

Como usuário, quero ter as mensagens de atalho sempre acessíveis (mesmo após iniciar a conversa) e escolher o modelo de IA diretamente na barra de atalhos da caixa de texto.

**Critérios de aceite**
- [ ] As mensagens de atalho (`QUICK_PROMPTS`) permanecem visíveis e clicáveis mesmo quando já existem mensagens na conversa.
- [ ] Clicar em uma mensagem de atalho envia imediatamente o prompt (ou fica desabilitado enquanto `isSending === true`).
- [ ] O seletor de modelo de LLM fica integrado à caixa de texto (composer), abaixo ou ao lado do campo de mensagem, mantendo `aria-label="Modelo de LLM"` acessível.
- [ ] A caixa de texto suporta envio por `Enter` (e quebra de linha com `Shift+Enter`, se `textarea`, ou envio padrão por formulário).

## US-3 — Provedor OrcaRouter (`https://api.orcarouter.ai/v1`) apenas com modelos gratuitos

Como usuário/administrador, quero utilizar modelos gratuitos via `https://api.orcarouter.ai/v1` no seletor do Chat sem risco de acionar modelos pagos.

**Critérios de aceite**
- [ ] A Edge Function `chat` suporta configuração da chave `ORCAROUTER_API_KEY` (apenas no servidor) apontando para `https://api.orcarouter.ai/v1`.
- [ ] Apenas modelos gratuitos do OrcaRouter são incluídos no catálogo público (`GET /functions/v1/chat?action=models`) e aceitos no envio de mensagens (`POST`).
- [ ] Se `ORCAROUTER_API_KEY` e `OPENROUTER_API_KEY` estiverem ambos configurados, os modelos gratuitos de ambos os provedores ficam disponíveis no catálogo sem colisão de IDs (ou com prefixo/identificação clara).
- [ ] Tentativa de enviar um `modelId` fora do catálogo gratuito configurado retorna erro `400` sem chamar o provedor externo.
- [ ] A chave de API do OrcaRouter nunca é exposta em respostas HTTP, logs ou código do frontend.

## Requisitos não funcionais

- **Privacidade/segurança:** chaves apenas em secrets do Supabase (`ORCAROUTER_API_KEY`); dados bancários continuam nunca enviados ao LLM.
- **Acessibilidade e responsividade:** sidebar responsiva em mobile, foco gerenciado e contraste adequado nos dois temas.
- **Resiliência:** se o catálogo dinâmico (caso usado) ou um modelo gratuito do OrcaRouter retornar `429`/`5xx`, o fallback automático tenta o próximo modelo gratuito disponível.

## Premissas adotadas

1. No OrcaRouter (`https://api.orcarouter.ai/v1`), modelos gratuitos são identificados por lista padrão curada de modelos gratuitos e/ou filtro estrito de preço zero (`pricing.prompt === "0"` e `pricing.completion === "0"` ou sufixo `:free`) ao consultar `/v1/models` com cache em memória na Edge Function, garantindo que nenhum modelo pago seja exposto.

## Histórico

- 0.1 — Rascunho inicial.
