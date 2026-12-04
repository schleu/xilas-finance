import { Pencil, Plus, Trash2 } from "lucide-react";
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
import {
  DEFAULT_HOME_PERIOD_FILTERS,
  type HomePeriodFilter,
} from "@/features/settings/api/homePeriodFiltersApi";
import {
  useCreateHomePeriodFilter,
  useDeleteHomePeriodFilter,
  useHomePeriodFilters,
  useUpdateHomePeriodFilter,
} from "@/features/settings/hooks/useHomePeriodFilters";
import { homePeriodFilterSchema } from "@/features/settings/schemas/homePeriodFilterSchema";

export function HomePeriodFiltersSection() {
  const { data: filters = [], isLoading, error: loadError } = useHomePeriodFilters();
  const createMutation = useCreateHomePeriodFilter();
  const updateMutation = useUpdateHomePeriodFilter();
  const deleteMutation = useDeleteHomePeriodFilter();

  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<HomePeriodFilter | null>(null);
  const [deleting, setDeleting] = useState<HomePeriodFilter | null>(null);
  const [label, setLabel] = useState("");
  const [monthsText, setMonthsText] = useState("");
  const [actionError, setActionError] = useState<string | null>(null);

  const displayedFilters =
    filters.length > 0
      ? filters
      : DEFAULT_HOME_PERIOD_FILTERS.map((f) => ({
          ...f,
          user_id: "",
          created_at: "",
        }));

  const openCreate = () => {
    setEditing(null);
    setLabel("");
    setMonthsText("");
    setActionError(null);
    setShowModal(true);
  };

  const openEdit = (item: HomePeriodFilter) => {
    setEditing(item);
    setLabel(item.label);
    setMonthsText(String(item.months_count));
    setActionError(null);
    setShowModal(true);
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setActionError(null);

    const parsed = homePeriodFilterSchema.safeParse({
      label,
      months_count: Number(monthsText),
    });

    if (!parsed.success) {
      setActionError(parsed.error.issues[0]?.message ?? "Verifique os campos.");
      return;
    }

    try {
      if (editing) {
        await updateMutation.mutateAsync({ id: editing.id, input: parsed.data });
      } else {
        await createMutation.mutateAsync({ input: parsed.data, sortOrder: filters.length });
      }
      setShowModal(false);
    } catch (error) {
      setActionError(
        error instanceof Error ? error.message : "Não foi possível salvar o filtro de tempo.",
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
        error instanceof Error ? error.message : "Não foi possível excluir o filtro de tempo.",
      );
    }
  };

  return (
    <Card>
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
        <div>
          <CardTitle>Filtros de tempo da Home</CardTitle>
          <CardDescription>
            Configure os períodos exibidos no filtro da tela inicial (Mês atual, 6 meses, 12 meses e outros).
          </CardDescription>
        </div>
        <Button type="button" size="sm" onClick={openCreate}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          Novo filtro
        </Button>
      </CardHeader>
      <CardContent className="space-y-4">
        {loadError && (
          <p role="alert" className="text-sm text-destructive">
            Não foi possível carregar os filtros de tempo.
          </p>
        )}

        {actionError && !showModal && (
          <p role="alert" className="text-sm text-destructive">
            {actionError}
          </p>
        )}

        {isLoading ? (
          <TableSkeleton rows={3} columns={3} label="Carregando filtros de tempo..." />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Rótulo</TableHead>
                <TableHead>Meses</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {displayedFilters.map((item) => {
                const isLocked = item.is_default || item.months_count === 1;
                const isPersisted = Boolean(item.user_id);
                return (
                  <TableRow key={item.id}>
                    <TableCell className="font-medium">
                      {item.label}
                      {isLocked && (
                        <span className="ml-2 rounded-full bg-secondary px-2 py-0.5 text-[11px] text-secondary-foreground">
                          Fixo
                        </span>
                      )}
                    </TableCell>
                    <TableCell>
                      {item.months_count === 1 ? "1 mês" : `${item.months_count} meses`}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="inline-flex items-center justify-end gap-1">
                        {isPersisted && (
                          <IconTooltipButton
                            label={`Editar filtro ${item.label}`}
                            icon={<Pencil className="h-4 w-4" aria-hidden="true" />}
                            onClick={() => openEdit(item)}
                          />
                        )}
                        {isPersisted && !isLocked && (
                          <IconTooltipButton
                            label={`Excluir filtro ${item.label}`}
                            icon={<Trash2 className="h-4 w-4 text-destructive" aria-hidden="true" />}
                            onClick={() => setDeleting(item)}
                          />
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}

        <Dialog open={showModal} onOpenChange={setShowModal}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>
                {editing ? "Editar filtro de tempo" : "Novo filtro de tempo"}
              </DialogTitle>
              <DialogDescription>
                Defina o nome e a quantidade de meses do período exibido na Home.
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4" noValidate>
              <div className="space-y-1.5">
                <Label htmlFor="home-period-label">Rótulo *</Label>
                <Input
                  id="home-period-label"
                  value={label}
                  onChange={(e) => setLabel(e.target.value)}
                  placeholder="Ex.: 3 meses, 1 ano"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="home-period-months">Quantidade de meses *</Label>
                <Input
                  id="home-period-months"
                  type="number"
                  min={1}
                  max={120}
                  value={monthsText}
                  onChange={(e) => setMonthsText(e.target.value)}
                  disabled={Boolean(editing && (editing.is_default || editing.months_count === 1))}
                  placeholder="Ex.: 3"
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
                  {editing ? "Salvar" : "Adicionar filtro"}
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
              <DialogTitle>Excluir filtro de tempo</DialogTitle>
              <DialogDescription>
                Deseja excluir o filtro <strong>{deleting?.label}</strong>?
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
