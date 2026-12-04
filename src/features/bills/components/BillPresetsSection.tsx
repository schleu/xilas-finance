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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { BillPresetRecord } from "@/features/bills/api/billPresetsApi";
import {
  useBillPresets,
  useCreateBillPreset,
  useDeleteBillPreset,
  useUpdateBillPreset,
} from "@/features/bills/hooks/useBillPresets";
import { renderPresetIcon } from "@/features/bills/lib/presetIcons";
import {
  BILL_PRESET_ICONS,
  BILL_PRESET_ICON_LABELS,
  billPresetSchema,
  type BillPresetIconName,
} from "@/features/bills/schemas/billPresetSchema";
import {
  PAYMENT_TYPES,
  PAYMENT_TYPE_LABELS,
  type PaymentType,
} from "@/features/bills/schemas/billSchema";
import { useCategories } from "@/features/categories/hooks/useCategories";
import { useStores } from "@/features/stores/hooks/useStores";

export function BillPresetsSection() {
  const { data: presets = [], isLoading, error: loadError } = useBillPresets();
  const { data: categories = [] } = useCategories();
  const { data: stores = [] } = useStores();
  const createMutation = useCreateBillPreset();
  const updateMutation = useUpdateBillPreset();
  const deleteMutation = useDeleteBillPreset();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingPreset, setEditingPreset] = useState<BillPresetRecord | null>(null);
  const [deletingPreset, setDeletingPreset] = useState<BillPresetRecord | null>(null);

  const [label, setLabel] = useState("");
  const [icon, setIcon] = useState<BillPresetIconName>("tag");
  const [description, setDescription] = useState("");
  const [company, setCompany] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [paymentType, setPaymentType] = useState<PaymentType>("pix");
  const [formError, setFormError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const categoryNameById = new Map(categories.map((c) => [c.id, c.name]));

  const openCreate = () => {
    setEditingPreset(null);
    setLabel("");
    setIcon("tag");
    setDescription("");
    setCompany("");
    setCategoryId(categories[0]?.id ?? "");
    setPaymentType("pix");
    setFormError(null);
    setModalOpen(true);
  };

  const openEdit = (preset: BillPresetRecord) => {
    setEditingPreset(preset);
    setLabel(preset.label);
    setIcon(preset.icon);
    setDescription(preset.description);
    setCompany(preset.company ?? "");
    setCategoryId(preset.category_id ?? "");
    setPaymentType(preset.payment_type);
    setFormError(null);
    setModalOpen(true);
  };

  const handleSave = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);
    const parsed = billPresetSchema.safeParse({
      label,
      icon,
      description,
      company,
      category_id: categoryId || null,
      payment_type: paymentType,
    });
    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message ?? "Verifique os campos informados.");
      return;
    }

    try {
      if (editingPreset) {
        await updateMutation.mutateAsync({ id: editingPreset.id, input: parsed.data });
      } else {
        await createMutation.mutateAsync(parsed.data);
      }
      setModalOpen(false);
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "Não foi possível salvar o modelo.");
    }
  };

  const handleDelete = async (id: string) => {
    setActionError(null);
    try {
      await deleteMutation.mutateAsync(id);
      setDeletingPreset(null);
    } catch (error) {
      setActionError(
        error instanceof Error ? error.message : "Não foi possível excluir o modelo.",
      );
    }
  };

  return (
    <Card>
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3">
        <div>
          <CardTitle>Modelos pré-definidos</CardTitle>
          <CardDescription>
            Crie atalhos para despesas frequentes exibidos no formulário de nova despesa.
          </CardDescription>
        </div>
        <Button type="button" onClick={openCreate}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          Novo modelo
        </Button>
      </CardHeader>

      <CardContent className="space-y-4">
        {actionError && (
          <p role="alert" className="rounded-md border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">
            {actionError}
          </p>
        )}
        {loadError && (
          <p role="alert" className="text-sm text-destructive">
            Não foi possível carregar os modelos pré-definidos.
          </p>
        )}

        {isLoading ? (
          <p role="status" className="text-sm text-muted-foreground">
            Carregando modelos...
          </p>
        ) : presets.length === 0 ? (
          <p className="py-4 text-center text-sm text-muted-foreground">
            Nenhum modelo pré-definido cadastrado.
          </p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nome</TableHead>
                <TableHead>Descrição</TableHead>
                <TableHead>Empresa / Loja</TableHead>
                <TableHead>Categoria</TableHead>
                <TableHead>Pagamento</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {presets.map((preset) => (
                <TableRow key={preset.id}>
                  <TableCell className="font-medium">
                    <span className="inline-flex items-center gap-2">
                      {renderPresetIcon(preset.icon)}
                      <span>{preset.label}</span>
                    </span>
                  </TableCell>
                  <TableCell>{preset.description}</TableCell>
                  <TableCell>{preset.company ?? "—"}</TableCell>
                  <TableCell>
                    {preset.category_id ? (categoryNameById.get(preset.category_id) ?? "—") : "—"}
                  </TableCell>
                  <TableCell>{PAYMENT_TYPE_LABELS[preset.payment_type]}</TableCell>
                  <TableCell className="text-right">
                    <div className="inline-flex items-center gap-1">
                      <IconTooltipButton
                        label={`Editar ${preset.label}`}
                        icon={<Pencil className="h-4 w-4" aria-hidden="true" />}
                        onClick={() => openEdit(preset)}
                      />
                      <IconTooltipButton
                        label={`Excluir ${preset.label}`}
                        icon={<Trash2 className="h-4 w-4 text-destructive" aria-hidden="true" />}
                        onClick={() => setDeletingPreset(preset)}
                      />
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {editingPreset ? "Editar modelo pré-definido" : "Novo modelo pré-definido"}
            </DialogTitle>
            <DialogDescription>
              Configure os valores preenchidos automaticamente ao clicar no ícone do modelo.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={(e) => void handleSave(e)} className="space-y-4" noValidate>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="preset-label">Nome do modelo *</Label>
                <Input
                  id="preset-label"
                  maxLength={80}
                  value={label}
                  onChange={(e) => setLabel(e.target.value)}
                  placeholder="Ex.: Internet · Vivo"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="preset-icon">Ícone *</Label>
                <select
                  id="preset-icon"
                  className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
                  value={icon}
                  onChange={(e) => setIcon(e.target.value as BillPresetIconName)}
                >
                  {BILL_PRESET_ICONS.map((iconKey) => (
                    <option key={iconKey} value={iconKey}>
                      {BILL_PRESET_ICON_LABELS[iconKey]}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="preset-payment">Tipo de pagamento *</Label>
                <select
                  id="preset-payment"
                  className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
                  value={paymentType}
                  onChange={(e) => setPaymentType(e.target.value as PaymentType)}
                >
                  {PAYMENT_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {PAYMENT_TYPE_LABELS[type]}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="preset-description">Descrição padrão *</Label>
                <Input
                  id="preset-description"
                  maxLength={120}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Ex.: Internet"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="preset-company">Empresa / Loja padrão</Label>
                <Input
                  id="preset-company"
                  list="preset-stores-list"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="Opcional"
                />
                <datalist id="preset-stores-list">
                  {stores.map((s) => (
                    <option key={s.id} value={s.name} />
                  ))}
                </datalist>
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="preset-category">Categoria padrão</Label>
                <select
                  id="preset-category"
                  className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                >
                  <option value="">Sem categoria padrão</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {formError && (
              <p role="alert" className="text-sm text-destructive">
                {formError}
              </p>
            )}

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
                Cancelar
              </Button>
              <Button
                type="submit"
                disabled={createMutation.isPending || updateMutation.isPending}
              >
                Salvar modelo
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog
        open={Boolean(deletingPreset)}
        onOpenChange={(open) => {
          if (!open) setDeletingPreset(null);
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Excluir modelo pré-definido</DialogTitle>
            <DialogDescription>
              Deseja realmente excluir o modelo <strong>{deletingPreset?.label}</strong>?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setDeletingPreset(null)}>
              Cancelar
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={deleteMutation.isPending}
              onClick={() => deletingPreset && void handleDelete(deletingPreset.id)}
            >
              Confirmar exclusão
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
}
