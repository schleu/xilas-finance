# Tarefas 015 — Chat Estilo ChatGPT, Atalhos Permanentes e Provedor OrcaRouter (Modelos Gratuitos)

Cada tarefa cabe em um PR pequeno. `[P]` = pode rodar em paralelo. `Dep:` = depende de.
Formato obrigatório: `- [ ] **T-NN Título.** Descrição. *Dep:* T-XX. *Pronto:* critério verificável.`

## Fase 0 — Fundação (Catálogo OrcaRouter na Edge Function)

- [x] **T-01 Adicionar suporte ao provedor OrcaRouter (apenas modelos gratuitos) em `catalog.ts`.** Implementar `ORCAROUTER_BASE_URL`, suporte a `ORCAROUTER_API_KEY`, filtro fail-closed de modelos gratuitos e combinação sem colisão com OpenRouter em `supabase/functions/chat/catalog.ts`, integrando em `supabase/functions/chat/index.ts`. *Pronto:* critérios da US-3 verificados em `supabase/functions/chat/catalog.test.ts` (incluindo rejeição de modelos pagos e ausência de vazamento de chave).

## Fase 1 — Interface do Chat estilo ChatGPT (US-1 e US-2)

- [x] **T-02 Reestruturar `ChatPage` com menu lateral esquerdo (Nova conversa e Histórico).** Substituir o painel retrátil de histórico no topo por uma sidebar à esquerda estilo ChatGPT (fixa no desktop, retrátil no mobile), carregando o histórico automaticamente, destacando a conversa ativa e permitindo criar/excluir conversas. *Pronto:* critérios da US-1 verificados em `ChatPage.test.tsx`.
- [x] **T-03 Manter mensagens de atalho sempre disponíveis e integrar seleção de modelo no composer.** Exibir `QUICK_PROMPTS` de forma permanente (mesmo após o início da conversa) e mover o seletor de modelo para a barra de atalhos integrada à caixa de texto do chat. *Dep:* T-02. *Pronto:* critérios da US-2 verificados em `ChatPage.test.tsx` e `npm run check` verde.
