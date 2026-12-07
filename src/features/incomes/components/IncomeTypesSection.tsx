import { ArrowDown, ArrowUp, Check, Pencil, Trash2, X } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { IconTooltipButton } from "@/components/ui/icon-tooltip-button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { TableSkeleton } from "@/components/ui/skeleton";
import {
  useCreateIncomeType,
  useDeleteIncomeType,
  useIncomeTypes,
  useReorderIncomeTypes,
  useUpdateIncomeType,
} from "@/features/incomes/hooks/useIncomes";
import { incomeTypeSchema } from "@/features/incomes/schemas/incomeSchema";

interface IncomeTypesManagerProps {
  embedded?: boolean;
}

export function IncomeTypesManager({ embedded = false }: IncomeTypesManagerProps) {
  const { data: incomeTypes = [], isLoading } = useIncomeTypes();
  const createTypeMutation = useCreateIncomeType();
  const updateTypeMutation = useUpdateIncomeType();
  const deleteTypeMutation = useDeleteIncomeType();
  const reorderMutation = useReorderIncomeTypes();

  const [newTypeName, setNewTypeName] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState("");
  const [actionError, setActionError] = useState<string | null>(null);

  const handleCreateType = async (event: React.FormEvent) => {
    event.preventDefault();
    setActionError(null);
    const parsed = incomeTypeSchema.safeParse({ name: newTypeName });
    if (!parsed.success) {
      setActionError(parsed.error.issues[0]?.message ?? "Nome inválido.");
      return;
    }
    try {
      await createTypeMutation.mutateAsync({
        name: parsed.data.name,
        sortOrder: incomeTypes.length,
      });
      setNewTypeName("");
    } catch (error) {
      setActionError(
        error instanceof Error ? error.message : "Não foi possível criar a categoria de renda.",
      );
    }
  };

  const startEdit = (id: string, currentName: string) => {
    setActionError(null);
    setEditingId(id);
    setEditingName(currentName);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditingName("");
  };

  const handleSaveEdit = async (id: string) => {
    setActionError(null);
    const parsed = incomeTypeSchema.safeParse({ name: editingName });
    if (!parsed.success) {
      setActionError(parsed.error.issues[0]?.message ?? "Nome inválido.");
      return;
    }
    try {
      await updateTypeMutation.mutateAsync({ id, name: parsed.data.name });
      cancelEdit();
    } catch (error) {
      setActionError(
        error instanceof Error ? error.message : "Não foi possível atualizar a categoria de renda.",
      );
    }
  };

  const handleMove = async (index: number, delta: -1 | 1) => {
    const targetIndex = index + delta;
    if (targetIndex < 0 || targetIndex >= incomeTypes.length) return;
    setActionError(null);
    const nextOrder = [...incomeTypes];
    const [moved] = nextOrder.splice(index, 1);
    if (!moved) return;
    nextOrder.splice(targetIndex, 0, moved);
    try {
      await reorderMutation.mutateAsync(nextOrder.map((t) => t.id));
    } catch (error) {
      setActionError(
        error instanceof Error ? error.message : "Não foi possível reordenar as categorias.",
      );
    }
  };

  const handleDelete = async (id: string) => {
    setActionError(null);
    try {
      await deleteTypeMutation.mutateAsync(id);
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "Erro ao excluir categoria.");
    }
  };

  const content = (
    <div className="space-y-4">
      <form onSubmit={(e) => void handleCreateType(e)} className="flex flex-wrap gap-2">
        <Label htmlFor="new-income-type" className="sr-only">
          Nova categoria de renda
        </Label>
        <Input
          id="new-income-type"
          className="flex-1"
          value={newTypeName}
          onChange={(e) => setNewTypeName(e.target.value)}
          placeholder="Ex.: Dividendos, Aluguel recebido"
        />
        <Button type="submit" size="sm" disabled={createTypeMutation.isPending}>
          Adicionar categoria
        </Button>
      </form>

      {actionError && (
        <p role="alert" className="text-sm text-destructive">
          {actionError}
        </p>
      )}

      {isLoading ? (
        <TableSkeleton rows={3} columns={2} label="Carregando categorias de renda..." />
      ) : (
        <ul className="divide-y rounded-md border" aria-label="Lista de categorias de renda">
          {incomeTypes.map((type, index) => {
            const isEditing = editingId === type.id;
            return (
              <li
                key={type.id}
                className="flex items-center justify-between gap-2 px-3 py-2 text-sm"
              >
                <div className="flex flex-1 items-center gap-2 min-w-0">
                  <span className="text-xs font-medium text-muted-foreground tabular-nums">
                    {index + 1}.
                  </span>
                  {isEditing ? (
                    <Input
                      aria-label={`Editar nome da categoria ${type.name}`}
                      value={editingName}
                      onChange={(e) => setEditingName(e.target.value)}
                      className="h-8 max-w-xs"
                    />
                  ) : (
                    <span className="font-medium truncate">{type.name}</span>
                  )}
                </div>

                <div className="inline-flex items-center gap-1">
                  {isEditing ? (
                    <>
                      <IconTooltipButton
                        label={`Salvar ${type.name}`}
                        icon={<Check className="h-3.5 w-3.5 text-income" aria-hidden="true" />}
                        disabled={updateTypeMutation.isPending}
                        onClick={() => void handleSaveEdit(type.id)}
                      />
                      <IconTooltipButton
                        label="Cancelar edição"
                        icon={<X className="h-3.5 w-3.5" aria-hidden="true" />}
                        onClick={cancelEdit}
                      />
                    </>
                  ) : (
                    <>
                      <IconTooltipButton
                        label={`Editar categoria ${type.name}`}
                        icon={<Pencil className="h-3.5 w-3.5" aria-hidden="true" />}
                        onClick={() => startEdit(type.id, type.name)}
                      />
                      <IconTooltipButton
                        label={`Mover ${type.name} para cima`}
                        icon={<ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />}
                        disabled={index === 0 || reorderMutation.isPending}
                        onClick={() => void handleMove(index, -1)}
                      />
                      <IconTooltipButton
                        label={`Mover ${type.name} para baixo`}
                        icon={<ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />}
                        disabled={index === incomeTypes.length - 1 || reorderMutation.isPending}
                        onClick={() => void handleMove(index, 1)}
                      />
                      <IconTooltipButton
                        label={`Excluir categoria ${type.name}`}
                        icon={<Trash2 className="h-3.5 w-3.5 text-destructive" aria-hidden="true" />}
                        disabled={deleteTypeMutation.isPending}
                        onClick={() => void handleDelete(type.id)}
                      />
                    </>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );

  if (embedded) return content;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Categorias</CardTitle>
        <CardDescription>
          Gerencie, edite e ordene as categorias exibidas no seletor de Nova renda.
        </CardDescription>
      </CardHeader>
      <CardContent>{content}</CardContent>
    </Card>
  );
}
