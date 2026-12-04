import { Menu, MessageSquare, Plus, Send, Sparkles, Trash2, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { useCreateBill } from "@/features/bills/hooks/useBills";
import { todayIsoFortaleza } from "@/features/bills/schemas/billSchema";
import {
  fetchChatModels,
  sendChatMessage,
  type ChatModelOption,
} from "@/features/chat/api/chatApi";
import {
  appendChatMessages,
  createConversation,
  deleteConversation,
  getTodayConversation,
  listConversationMessages,
  listConversations,
  type ChatConversationRecord,
} from "@/features/chat/api/chatHistoryApi";
import {
  FALLBACK_QUICK_PROMPTS,
} from "@/features/chat/api/chatQuickPromptsApi";
import { BillProposalCard } from "@/features/chat/components/BillProposalCard";
import { useChatQuickPrompts } from "@/features/chat/hooks/useChatQuickPrompts";
import type { ChatMessageItem } from "@/features/chat/schemas/chatSchemas";
import { formatDateBR } from "@/lib/dates";
import { cn } from "@/lib/utils";

let messageCounter = 0;
function nextMessageId(): string {
  messageCounter += 1;
  return `msg-${messageCounter}`;
}

export function ChatPage() {
  const { session } = useAuth();
  const createBillMutation = useCreateBill();
  const { data: savedQuickPrompts } = useChatQuickPrompts();
  const quickPrompts =
    savedQuickPrompts && savedQuickPrompts.length > 0
      ? savedQuickPrompts.map((item) => item.prompt)
      : FALLBACK_QUICK_PROMPTS;

  const [models, setModels] = useState<ChatModelOption[]>([]);
  const [selectedModelId, setSelectedModelId] = useState<string>("");
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [conversations, setConversations] = useState<ChatConversationRecord[]>([]);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessageItem[]>([]);
  const [inputText, setInputText] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const [savingProposalId, setSavingProposalId] = useState<string | null>(null);
  const [proposalErrors, setProposalErrors] = useState<Record<string, string | null>>({});

  useEffect(() => {
    const token = session?.access_token;
    if (!token) return;
    let cancelled = false;

    void (async () => {
      try {
        const fetched = await fetchChatModels(token);
        if (!cancelled && fetched.length > 0) {
          setModels(fetched);
          const def = fetched.find((m) => m.isDefault) ?? fetched[0]!;
          setSelectedModelId(def.id);
        }
      } catch {
        // Ignore if model discovery fails
      }
    })();

    void (async () => {
      try {
        const list = await listConversations();
        if (!cancelled) {
          setConversations(list);
        }
      } catch {
        if (!cancelled) setConversations([]);
      }
    })();

    void (async () => {
      try {
        const todayIso = todayIsoFortaleza();
        const todayConv = await getTodayConversation(todayIso);
        if (!cancelled && todayConv) {
          setActiveConversationId(todayConv.id);
          const saved = await listConversationMessages(todayConv.id);
          if (!cancelled) {
            setMessages(
              saved.map((m) => ({
                id: m.id,
                role: m.role,
                content: m.content,
                proposedBill: m.proposed_bill ?? undefined,
                proposalStatus: m.proposed_bill ? "saved" : undefined,
              })),
            );
          }
        }
      } catch {
        // Gracefully fall back to ephemeral session when DB unavailable
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [session?.access_token]);

  const handleOpenConversation = async (conv: ChatConversationRecord) => {
    setChatError(null);
    setActiveConversationId(conv.id);
    setMobileSidebarOpen(false);
    try {
      const saved = await listConversationMessages(conv.id);
      setMessages(
        saved.map((m) => ({
          id: m.id,
          role: m.role,
          content: m.content,
          proposedBill: m.proposed_bill ?? undefined,
          proposalStatus: m.proposed_bill ? "saved" : undefined,
        })),
      );
    } catch {
      setMessages([]);
    }
  };

  const handleNewConversation = () => {
    setActiveConversationId(null);
    setMessages([]);
    setChatError(null);
    setMobileSidebarOpen(false);
  };

  const handleDeleteConversation = async (id: string) => {
    try {
      await deleteConversation(id);
      setConversations((prev) => prev.filter((c) => c.id !== id));
      if (activeConversationId === id) {
        setActiveConversationId(null);
        setMessages([]);
      }
    } catch {
      setChatError("Não foi possível excluir a conversa.");
    }
  };

  const submitMessage = async (rawText: string) => {
    const content = rawText.trim();
    if (!content || isSending) return;

    const accessToken = session?.access_token;
    if (!accessToken) {
      setChatError("Sessão expirada. Faça login novamente para usar o chat.");
      return;
    }

    setChatError(null);
    setInputText("");

    const userMessage: ChatMessageItem = {
      id: nextMessageId(),
      role: "user",
      content,
    };

    const nextHistory = [...messages, userMessage];
    setMessages(nextHistory);
    setIsSending(true);

    try {
      const response = await sendChatMessage(
        nextHistory.map((m) => ({ role: m.role, content: m.content })),
        accessToken,
        selectedModelId || undefined,
      );

      const assistantContent =
        response.reply ||
        (response.proposedBill
          ? "Confira o rascunho abaixo e clique em confirmar para salvar."
          : "Pronto!");

      const assistantMessage: ChatMessageItem = {
        id: nextMessageId(),
        role: "assistant",
        content: assistantContent,
        proposedBill: response.proposedBill,
        proposalStatus: response.proposedBill ? "pending" : undefined,
      };

      setMessages((prev) => [...prev, assistantMessage]);

      // Persist conversation & messages best-effort
      try {
        let convId = activeConversationId;
        if (!convId) {
          const created = await createConversation({
            title: content,
            conversation_date: todayIsoFortaleza(),
            model_id: selectedModelId || null,
          });
          convId = created.id;
          setActiveConversationId(convId);
          setConversations((prev) => [created, ...prev.filter((c) => c.id !== created.id)]);
        }
        await appendChatMessages(convId, [
          { role: "user", content, model_id: selectedModelId || null },
          {
            role: "assistant",
            content: assistantContent,
            model_id: response.modelId ?? (selectedModelId || null),
            used_fallback: response.usedFallback,
            proposed_bill: response.proposedBill ?? null,
          },
        ]);
      } catch {
        // Non-blocking persistence error
      }
    } catch (error) {
      setChatError(
        error instanceof Error
          ? error.message
          : "O assistente está temporariamente indisponível. Você pode usar o app manualmente.",
      );
    } finally {
      setIsSending(false);
    }
  };

  const handleConfirmProposal = async (message: ChatMessageItem) => {
    if (!message.proposedBill) return;
    setSavingProposalId(message.id);
    setProposalErrors((prev) => ({ ...prev, [message.id]: null }));

    try {
      const { category_name: _unusedName, recurring, ...billInput } = message.proposedBill;
      void _unusedName;
      await createBillMutation.mutateAsync({ input: billInput, recurring });
      setMessages((prev) =>
        prev.map((item) =>
          item.id === message.id ? { ...item, proposalStatus: "saved" } : item,
        ),
      );
    } catch (error) {
      setProposalErrors((prev) => ({
        ...prev,
        [message.id]:
          error instanceof Error ? error.message : "Não foi possível salvar a despesa proposta.",
      }));
    } finally {
      setSavingProposalId(null);
    }
  };

  const handleCancelProposal = (messageId: string) => {
    setMessages((prev) =>
      prev.map((item) =>
        item.id === messageId ? { ...item, proposalStatus: "cancelled" } : item,
      ),
    );
  };

  const handleTextareaKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void submitMessage(inputText);
    }
  };

  const sidebarContent = (
    <div className="flex h-full flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <Button
          type="button"
          variant="default"
          size="sm"
          className="flex-1 justify-start"
          onClick={handleNewConversation}
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Nova conversa
        </Button>
        {mobileSidebarOpen && (
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            className="md:hidden"
            aria-label="Fechar histórico"
            onClick={() => setMobileSidebarOpen(false)}
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </Button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto">
        <p className="mb-2 px-1 text-xs font-medium tracking-wide text-muted-foreground uppercase">
          Histórico
        </p>
        {conversations.length === 0 ? (
          <p className="px-1 text-xs text-muted-foreground">Nenhuma conversa anterior salva.</p>
        ) : (
          <ul aria-label="Histórico de conversas" className="space-y-1 text-sm">
            {conversations.map((conv) => {
              const isActive = activeConversationId === conv.id;
              return (
                <li
                  key={conv.id}
                  className={cn(
                    "group flex items-center gap-1 rounded-md px-2 py-1.5 transition-colors",
                    isActive
                      ? "bg-accent text-accent-foreground font-medium"
                      : "hover:bg-muted/70",
                  )}
                >
                  <button
                    type="button"
                    className="flex min-w-0 flex-1 items-center gap-2 text-left"
                    onClick={() => void handleOpenConversation(conv)}
                  >
                    <MessageSquare className="h-3.5 w-3.5 shrink-0 opacity-70" aria-hidden="true" />
                    <span className="min-w-0 flex-1 truncate">
                      <span className="block truncate">{conv.title}</span>
                      <span className="block text-[11px] text-muted-foreground">
                        {formatDateBR(conv.conversation_date)}
                      </span>
                    </span>
                  </button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-xs"
                    aria-label={`Excluir conversa ${conv.title}`}
                    onClick={() => void handleDeleteConversation(conv.id)}
                  >
                    <Trash2 className="h-3.5 w-3.5 text-destructive" aria-hidden="true" />
                  </Button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );

  return (
    <div className="flex min-h-[calc(100vh-8rem)] flex-col gap-4 md:flex-row">
      {/* Sidebar esquerda (desktop fixa, mobile retrátil) */}
      <aside
        aria-label="Menu do chat"
        className={cn(
          "rounded-xl border bg-card p-3 text-card-foreground md:flex md:w-64 md:shrink-0 md:flex-col",
          mobileSidebarOpen ? "block" : "hidden md:flex",
        )}
      >
        {sidebarContent}
      </aside>

      {/* Área principal da conversa */}
      <section className="flex min-w-0 flex-1 flex-col rounded-xl border bg-card text-card-foreground">
        <header className="flex items-center justify-between gap-2 border-b px-4 py-3">
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="icon-sm"
              className="md:hidden"
              aria-label="Abrir histórico"
              onClick={() => setMobileSidebarOpen((prev) => !prev)}
            >
              <Menu className="h-4 w-4" aria-hidden="true" />
            </Button>
            <div>
              <h1 className="text-base font-semibold tracking-tight">Chat</h1>
              <p className="text-xs text-muted-foreground">
                Adicione despesas, consulte vencimentos ou peça relatórios em linguagem natural.
              </p>
            </div>
          </div>
        </header>

        <div
          role="log"
          aria-label="Histórico da conversa"
          aria-live="polite"
          className="flex-1 space-y-4 overflow-y-auto px-4 py-5"
        >
          {messages.length === 0 ? (
            <div className="mx-auto flex max-w-lg flex-col items-center justify-center py-10 text-center">
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Sparkles className="h-5 w-5" aria-hidden="true" />
              </div>
              <h2 className="text-lg font-semibold">Como posso ajudar com suas finanças hoje?</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Use um dos atalhos abaixo ou digite sua pergunta.
              </p>
            </div>
          ) : (
            <div className="mx-auto max-w-3xl space-y-3">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={msg.role === "user" ? "flex justify-end" : "flex justify-start"}
                >
                  <div
                    className={
                      msg.role === "user"
                        ? "max-w-[85%] rounded-2xl bg-primary px-4 py-2.5 text-sm text-primary-foreground"
                        : "max-w-[85%] rounded-2xl border bg-background px-4 py-2.5 text-sm text-foreground"
                    }
                  >
                    <p className="whitespace-pre-wrap">{msg.content}</p>
                    {msg.proposedBill && msg.proposalStatus && (
                      <BillProposalCard
                        proposal={msg.proposedBill}
                        status={msg.proposalStatus}
                        isSaving={savingProposalId === msg.id}
                        error={proposalErrors[msg.id] ?? null}
                        onConfirm={() => void handleConfirmProposal(msg)}
                        onCancel={() => handleCancelProposal(msg.id)}
                      />
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {isSending && (
            <p role="status" className="mx-auto max-w-3xl text-xs text-muted-foreground">
              Assistente pensando...
            </p>
          )}
        </div>

        {/* Rodapé com atalhos sempre visíveis + composer estilo ChatGPT */}
        <div className="border-t bg-background/60 p-3 sm:p-4">
          <div className="mx-auto max-w-3xl space-y-2.5">
            {chatError && (
              <div
                role="alert"
                className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive"
              >
                {chatError}
              </div>
            )}

            {/* Mensagens de atalho sempre disponíveis */}
            <div
              role="group"
              aria-label="Mensagens de atalho"
              className="flex flex-wrap gap-1.5"
            >
              {quickPrompts.map((prompt) => (
                <Button
                  key={prompt}
                  type="button"
                  variant="outline"
                  size="xs"
                  disabled={isSending}
                  onClick={() => void submitMessage(prompt)}
                >
                  {prompt}
                </Button>
              ))}
            </div>

            {/* Caixa de texto estilo ChatGPT com seleção de modelo integrada */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void submitMessage(inputText);
              }}
              className="rounded-xl border border-input bg-background p-2 shadow-xs focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/30"
            >
              <Label htmlFor="chat-input" className="sr-only">
                Mensagem para o assistente
              </Label>
              <textarea
                id="chat-input"
                rows={2}
                value={inputText}
                disabled={isSending}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={handleTextareaKeyDown}
                placeholder="Ex.: Adicionar 200 em conta de água"
                className="w-full resize-none bg-transparent px-2 py-1 text-sm outline-none placeholder:text-muted-foreground disabled:opacity-50"
              />

              <div className="mt-1 flex flex-wrap items-center justify-between gap-2 border-t pt-2">
                <div className="flex items-center gap-2">
                  {models.length > 0 && (
                    <div className="flex items-center gap-1.5">
                      <Label htmlFor="chat-model-select" className="sr-only">
                        Modelo de LLM
                      </Label>
                      <select
                        id="chat-model-select"
                        aria-label="Modelo de LLM"
                        className="h-8 max-w-[220px] cursor-pointer rounded-md border border-input bg-muted/40 px-2 text-xs font-medium"
                        value={selectedModelId}
                        onChange={(e) => setSelectedModelId(e.target.value)}
                      >
                        {models.map((m) => (
                          <option key={m.id} value={m.id}>
                            {m.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>

                <Button type="submit" size="sm" disabled={isSending || !inputText.trim()}>
                  <Send className="h-4 w-4" aria-hidden="true" />
                  Enviar
                </Button>
              </div>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}
