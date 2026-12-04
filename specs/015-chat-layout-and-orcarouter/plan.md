# Plano técnico 015 — Chat Estilo ChatGPT, Atalhos Permanentes e Provedor OrcaRouter (Modelos Gratuitos)

Deriva de `spec.md` e `specs/constitution.md`.

## 1. Arquitetura e decisões

| Tema | Decisão | Motivo |
|---|---|---|
| Layout ChatGPT | Reestruturar `src/features/chat/components/ChatPage.tsx` em layout de 2 colunas (`grid` / `flex` com sidebar à esquerda ~260px no desktop e drawer/painel colapsável no mobile) + área principal de conversa com scroll e composer fixo no rodapé. | Alinha a UX ao padrão ChatGPT, mantendo histórico e "Nova conversa" sempre a um clique. |
| Carregamento automático do histórico | Carregar `listConversations()` no `useEffect` inicial de `ChatPage` e atualizar a lista quando uma nova conversa é criada ou excluída. | Na sidebar fixa, o histórico precisa aparecer imediatamente sem exigir clique prévio em um botão "Histórico". |
| Atalhos permanentes + Composer | Renderizar barra compacta de chips de `QUICK_PROMPTS` acima do composer (sempre visível, com scroll horizontal em mobile) e encapsular o campo de entrada + barra inferior de ações (seletor de modelo à esquerda, botão enviar à direita) dentro de um container estilizado de composer. | Mantém as mensagens de atalho sempre acessíveis e coloca o seletor de modelo dentro da caixa de texto. |
| Catálogo OrcaRouter (free only) | Estender `supabase/functions/chat/catalog.ts` com `ORCAROUTER_BASE_URL = "https://api.orcarouter.ai/v1"`, suporte a `ORCAROUTER_API_KEY` e filtro estrito `isFreeOrcaRouterModel` (aceitando somente modelos com custo `0` / tag `:free`), com fallback para lista padrão gratuita e possibilidade de override via `ORCAROUTER_FREE_MODELS` ou `FINANCE_LLM_MODELS`. | Garante zero risco de cobrança inesperada e respeita o Princípio 4a (provedor plugável). |
| Descoberta de modelos gratuitos do OrcaRouter | Adicionar função `fetchFreeOrcaRouterModels(apiKey, fetchFn)` com cache curto em memória (ex.: 5 min) consultando `GET https://api.orcarouter.ai/v1/models` e filtrando estritamente `prompt === 0 && completion === 0` (ou `:free`), com fallback para `DEFAULT_ORCAROUTER_FREE_MODELS` em caso de falha/timeout. | Como catálogos gratuitos mudam com frequência (Constituição 4a), evita lista quebrada mantendo garantia estrita de gratuidade. |

## 2. Modelo de dados

Sem alteração nas tabelas `chat_conversations` e `chat_messages`. O campo `model_id` já armazena o identificador do modelo utilizado.

## 3. Segurança (RLS)

- Mantém RLS existente em `chat_conversations` e `chat_messages`.
- `ORCAROUTER_API_KEY` fica apenas em variáveis de ambiente da Edge Function (`Deno.env`), nunca no bundle `VITE_*` nem no payload retornado ao cliente.
- Validação server-side em `resolveModelAttemptOrder` garante que apenas IDs presentes no catálogo gratuito carregado sejam executados.

## 4. Contratos (API, funções, ferramentas)

- `supabase/functions/chat/catalog.ts`:
  - `ORCAROUTER_BASE_URL = "https://api.orcarouter.ai/v1"`
  - `loadEdgeLlmCatalog(env)` passa a combinar modelos configurados via `FINANCE_LLM_MODELS` ou, na ausência deste, `OPENROUTER_API_KEY` + `ORCAROUTER_API_KEY` (com prefixo `orcarouter:` no `id` quando necessário para evitar colisão com OpenRouter).
  - `fetchFreeOrcaRouterModels(env, fetchFn?)` para descoberta segura apenas de modelos gratuitos.
- `GET /functions/v1/chat?action=models`: continua retornando `{ models: EdgePublicModelOption[] }` (sem alterações de contrato no frontend).

## 5. Riscos e mitigações

| Risco | Mitigação |
|---|---|
| Endpoint `/v1/models` do OrcaRouter retornar modelos pagos sem campo `pricing` explícito | Regra fail-closed: só aceitar um modelo dinâmico se o custo de prompt e completion for explicitamente `0` (numérico ou `"0"`) ou se o ID terminar em `:free`; caso nenhum passe no filtro, usar apenas a lista curada explicitamente marcada como gratuita. |
| Latência extra ao listar modelos na Edge Function | Timeout curto (3s) + cache em memória por instância + fallback imediato para lista estática gratuita. |
| Quebra de testes existentes em `ChatPage.test.tsx` | Manter `aria-label="Modelo de LLM"`, `role="log"`, botão "Nova conversa" e texto dos `QUICK_PROMPTS`, atualizando testes para o novo layout de sidebar e atalhos permanentes. |

## 6. Mapeamento spec → plano

| Spec | Onde é atendida |
|---|---|
| US-1 | `src/features/chat/components/ChatPage.tsx` (sidebar esquerda responsiva + carregamento automático de histórico) |
| US-2 | `src/features/chat/components/ChatPage.tsx` (barra permanente de atalhos + composer com seletor de modelo integrado) |
| US-3 | `supabase/functions/chat/catalog.ts`, `supabase/functions/chat/index.ts`, `supabase/functions/chat/catalog.test.ts` |
