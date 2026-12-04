import { ArrowDown, ArrowUp, Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { IconTooltipButton } from "@/components/ui/icon-tooltip-button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { TableSkeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { ChatQuickPrompt } from "@/features/chat/api/chatQuickPromptsApi";
import {
  useChatQuickPrompts,
  useCreateChatQuickPrompt,
  useDeleteChatQuickPrompt,
  useReorderChatQuickPrompts,
  useUpdateChatQuickPrompt,
} from "@/features/chat/hooks/useChatQuickPrompts";
import { chatQuickPromptSchema } from "@/features/chat/schemas/chatQuickPromptSchema";

export function ChatQuickPromptsSection() {
  const { data: prompts = [], isLoading, error: loadError } = useChatQuickPrompts();
  const createMutation = useCreateChatQuickPrompt();
  const updateMutation = useUpdateChatQuickPrompt();
  const deleteMutation = useDeleteChatQuickPrompt();
  const reorderMutation = useReorderChatQuickPrompts();

  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<ChatQuickPrompt | null>(null);
  const [deleting, setDeleting] = useState<ChatQuickPrompt | null>(null);
  const [promptText, setPromptText] = useState("");
  const [actionError, setActionError] = useState<string | null>(null);

  const openCreate = () => {
    setEditing(null);
    setPromptText("");
    setActionError(null);
    setShowModal(true);
  };

  const openEdit = (item: ChatQuickPrompt) => {
    setEditing(item);
    setPromptText(item.prompt);
    setActionError(null);
    setShowModal(true);
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setActionError(null);

    const parsed = chatQuickPromptSchema.safeParse({ prompt: promptText });
    if (!parsed.success) {
      setActionError(parsed.error.issues[0]?.message ?? "Informe o texto da pergunta.");
      return;
    }

    try {
      if (editing) {
        await updateMutation.mutateAsync({ id: editing.id, prompt: parsed.data.prompt });
      } else {
        await createMutation.mutateAsync({
          prompt: parsed.data.prompt,
          sortOrder: prompts.length,
        });
      }
      setShowModal(false);
    } catch (error) {
      setActionError(
        error instanceof Error ? error.message : "Não foi possível salvar a pergunta rápida.",
      );
    }
  };

  const handleMove = async (index: number, delta: -1 | 1) => {
    const targetIndex = index + delta;
    if (targetIndex < 0 || targetIndex >= prompts.length) return;
    setActionError(null);
    const next = [...prompts];
    const [moved] = next.splice(index, 1);
    if (!moved) return;
    next.splice(targetIndex, 0, moved);
    try {
      await reorderMutation.mutateAsync(next.map((item) => item.id));
    } catch (error) {
      setActionError(
        error instanceof Error ? error.message : "Não foi possível reordenar as perguntas.",
      );
    }
  };

  const handleDelete = async (id: string) => {
    setActionError(null);
    try {
      await deleteMutation.mutateAsync(id);
      setDeleting(null);
    } catch (error) {
      setActionError(
        error instanceof Error ? error.message : "Não foi possível excluir a pergunta rápida.",
      );
    }
  };

  return (
    <Card>
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
        <div>
          <CardTitle>Perguntas rápidas do Chat</CardTitle>
          <CardDescription>
            Cadastre, edite, remova e ordene os atalhos de perguntas exibidos na tela de Chat.
          </CardDescription>
        </div>
        <Button type="button" size="sm" onClick={openCreate}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          Nova pergunta
        </Button>
      </CardHeader>
      <CardContent className="space-y-4">
        {loadError && (
          <p role="alert" className="text-sm text-destructive">
            Não foi possível carregar as perguntas rápidas.
          </p>
        )}

        {actionError && !showModal && (
          <p role="alert" className="text-sm text-destructive">
            {actionError}
          </p>
        )}

        {isLoading ? (
          <TableSkeleton rows={3} columns={3} label="Carregando perguntas rápidas..." />
        ) : prompts.length === 0 ? (
          <p className="py-4 text-center text-sm text-muted-foreground">
            Nenhuma pergunta rápida cadastrada ainda.
          </p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-12">#</TableHead>
                <TableHead>Pergunta</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {prompts.map((item, index) => (
                <TableRow key={item.id}>
                  <TableCell className="text-muted-foreground tabular-nums">{index + 1}</TableCell>
                  <TableCell className="font-medium">{item.prompt}</TableCell>
                  <TableCell className="text-right">
                    <div className="inline-flex items-center justify-end gap-1">
                      <IconTooltipButton
                        label={`Mover pergunta ${index + 1} para cima`}
                        icon={<ArrowUp className="h-4 w-4" aria-hidden="true" />}
                        disabled={index === 0 || reorderMutation.isPending}
                        onClick={() => void handleMove(index, -1)}
                      />
                      <IconTooltipButton
                        label={`Mover pergunta ${index + 1} para baixo`}
                        icon={<ArrowDown className="h-4 w-4" aria-hidden="true" />}
                        disabled={index === prompts.length - 1 || reorderMutation.isPending}
                        onClick={() => void handleMove(index, 1)}
                      />
                      <IconTooltipButton
                        label={`Editar pergunta ${index + 1}`}
                        icon={<Pencil className="h-4 w-4" aria-hidden="true" />}
                        onClick={() => openEdit(item)}
                      />
                      <IconTooltipButton
                        label={`Excluir pergunta ${index + 1}`}
                        icon={<Trash2 className="h-4 w-4 text-destructive" aria-hidden="true" />}
                        onClick={() => setDeleting(item)}
                      />
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}

        <Dialog open={showModal} onOpenChange={setShowModal}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>
                {editing ? "Editar pergunta rápida" : "Nova pergunta rápida"}
              </DialogTitle>
              <DialogDescription>
                Esse texto aparecerá como botão clicável na tela inicial do Chat.
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4" noValidate>
              <div className="space-y-1.5">
                <Label htmlFor="chat-quick-prompt-text">Pergunta *</Label>
                <Input
                  id="chat-quick-prompt-text"
                  value={promptText}
                  onChange={(e) => setPromptText(e.target.value)}
                  placeholder="Ex.: Quanto gastei em supermercado este mês?"
                />
              </div>

              {actionError && (
                <p role="alert" className="text-sm text-destructive">
                  {actionError}
                </p>
              )}

              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setShowModal(false)}>
                  Cancelar
                </Button>
                <Button
                  type="submit"
                  disabled={createMutation.isPending || updateMutation.isPending}
                >
                  {editing ? "Salvar" : "Adicionar pergunta"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        <Dialog
          open={Boolean(deleting)}
          onOpenChange={(open) => {
            if (!open) setDeleting(null);
          }}
        >
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Excluir pergunta rápida</DialogTitle>
              <DialogDescription>
                Deseja excluir a pergunta <strong>{deleting?.prompt}</strong>?
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDeleting(null)}>
                Cancelar
              </Button>
              <Button
                type="button"
                variant="destructive"
                disabled={deleteMutation.isPending}
                onClick={() => deleting && void handleDelete(deleting.id)}
              >
                Confirmar exclusão
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );
}
