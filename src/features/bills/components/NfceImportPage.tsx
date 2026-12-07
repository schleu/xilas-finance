import {
  ArrowLeft,
  Check,
  Download,
  Pencil,
  Plus,
  QrCode,
  Save,
  Trash2,
  X,
} from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { IconTooltipButton } from "@/components/ui/icon-tooltip-button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { MoneyInput } from "@/components/ui/money-input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { replaceBillItems } from "@/features/bills/api/billItemsApi";
import { QrCodeScannerModal } from "@/features/bills/components/QrCodeScannerModal";
import { useCreateBill } from "@/features/bills/hooks/useBills";
import { normalizeBillText } from "@/features/bills/lib/duplicateBill";
import {
  BILL_ITEM_CATEGORIES,
  BILL_ITEM_CATEGORY_LABELS,
  BILL_ITEM_UNITS,
  type BillItemCategory,
  type BillItemInput,
  type BillItemUnit,
} from "@/features/bills/schemas/billItemSchema";
import {
  PAYMENT_TYPES,
  PAYMENT_TYPE_LABELS,
  billSchema,
  todayIsoFortaleza,
  type PaymentType,
} from "@/features/bills/schemas/billSchema";
import { useCategories } from "@/features/categories/hooks/useCategories";
import { useStores } from "@/features/stores/hooks/useStores";
import {
  centsToBRInput,
  formatBRL,
  formatCentsForInput,
  parseBRLToCents,
} from "@/lib/money";
import { useIsMobileDevice } from "@/lib/useIsMobileDevice";

interface NfceDraftItem {
  localId: string;
  description: string;
  item_category: BillItemCategory;
  quantity: number;
  unit: BillItemUnit;
  unit_price_cents: number;
  total_cents: number;
}

export function NfceImportPage() {
  const { session } = useAuth();
  const navigate = useNavigate();
  const isMobileDevice = useIsMobileDevice();
  const { data: categories = [] } = useCategories();
  const { data: stores = [] } = useStores();
  const createBillMutation = useCreateBill();

  const [nfeUrl, setNfeUrl] = useState("");
  const [showQrModal, setShowQrModal] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  // Bill fields (status is always "paid" and date is purchase date)
  const [description, setDescription] = useState("");
  const [company, setCompany] = useState("");
  const [storeId, setStoreId] = useState<string | null>(null);
  const [categoryId, setCategoryId] = useState("");
  const [purchaseDate, setPurchaseDate] = useState(todayIsoFortaleza);
  const [paymentType, setPaymentType] = useState<PaymentType>("pix");
  const [amountText, setAmountText] = useState("");
  const [items, setItems] = useState<NfceDraftItem[]>([]);

  // Inline item editor state
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [editDescription, setEditDescription] = useState("");
  const [editCategory, setEditCategory] = useState<BillItemCategory>("other");
  const [editQuantity, setEditQuantity] = useState("1");
  const [editUnit, setEditUnit] = useState<BillItemUnit>("un");
  const [editUnitPriceText, setEditUnitPriceText] = useState("0,00");
  const [editTotalText, setEditTotalText] = useState("0,00");

  const supermarketCategory = categories.find(
    (c) => normalizeBillText(c.name) === "supermercado",
  );
  const resolvedCategoryId = categoryId || supermarketCategory?.id || categories[0]?.id || "";
  const itemsTotalCents = items.reduce((sum, item) => sum + item.total_cents, 0);

  const importFromUrl = async (targetUrl: string) => {
    const trimmed = targetUrl.trim();
    if (!trimmed) {
      setImportError("Informe a URL da NFC-e para importar.");
      return;
    }
    setImportError(null);
    setSaveError(null);
    setIsImporting(true);
    try {
      const response = await fetch("/api/nfe/parse", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(session?.access_token ? { Authorization: `Bearer ${session.access_token}` } : {}),
        },
        body: JSON.stringify({ url: trimmed }),
      });

      const data = (await response.json()) as {
        error?: string;
        marketName?: string | null;
        issuedDate?: string | null;
        totalCents?: number | null;
        items?: BillItemInput[];
      };

      if (!response.ok) {
        throw new Error(data.error ?? "Não foi possível importar os dados da NFC-e.");
      }

      if (data.marketName) {
        const matchedStore = stores.find(
          (s) => normalizeBillText(s.name) === normalizeBillText(data.marketName!),
        );
        setCompany(matchedStore?.name ?? data.marketName);
        setStoreId(matchedStore?.id ?? null);
        setDescription(`Compra ${matchedStore?.name ?? data.marketName}`);
      } else if (!description.trim()) {
        setDescription("Compra NFC-e");
      }

      if (supermarketCategory) {
        setCategoryId(supermarketCategory.id);
      }
      if (data.issuedDate) {
        setPurchaseDate(data.issuedDate);
      }

      const nextItems: NfceDraftItem[] = Array.isArray(data.items)
        ? data.items.map((item, idx) => ({
            localId: `nfce-item-${Date.now()}-${idx}`,
            description: item.description,
            item_category: item.item_category,
            quantity: item.quantity,
            unit: item.unit,
            unit_price_cents: item.unit_price_cents,
            total_cents: item.total_cents,
          }))
        : [];
      setItems(nextItems);

      const computedTotal =
        data.totalCents ??
        nextItems.reduce((sum, item) => sum + item.total_cents, 0);
      if (computedTotal > 0) {
        setAmountText(formatCentsForInput(computedTotal));
      }
    } catch (error) {
      setImportError(
        error instanceof Error ? error.message : "Não foi possível importar a NFC-e.",
      );
    } finally {
      setIsImporting(false);
    }
  };

  const handleQrDetected = (url: string) => {
    setShowQrModal(false);
    setNfeUrl(url);
    void importFromUrl(url);
  };

  const startEditItem = (item: NfceDraftItem) => {
    setEditingItemId(item.localId);
    setEditDescription(item.description);
    setEditCategory(item.item_category);
    setEditQuantity(String(item.quantity).replace(".", ","));
    setEditUnit(item.unit);
    setEditUnitPriceText(centsToBRInput(item.unit_price_cents));
    setEditTotalText(centsToBRInput(item.total_cents));
  };

  const cancelEditItem = () => {
    setEditingItemId(null);
  };

  const saveEditItem = (localId: string) => {
    const qty = Number(editQuantity.replace(",", "."));
    const safeQty = Number.isFinite(qty) && qty > 0 ? qty : 1;
    const unitCents = parseBRLToCents(editUnitPriceText) ?? 0;
    const totalCents = parseBRLToCents(editTotalText) ?? Math.round(safeQty * unitCents);

    setItems((prev) =>
      prev.map((item) =>
        item.localId === localId
          ? {
              ...item,
              description: editDescription.trim() || item.description,
              item_category: editCategory,
              quantity: safeQty,
              unit: editUnit,
              unit_price_cents: unitCents,
              total_cents: totalCents,
            }
          : item,
      ),
    );
    setEditingItemId(null);
  };

  const deleteItem = (localId: string) => {
    setItems((prev) => prev.filter((item) => item.localId !== localId));
    if (editingItemId === localId) setEditingItemId(null);
  };

  const addManualItem = () => {
    const newItem: NfceDraftItem = {
      localId: `nfce-manual-${Date.now()}`,
      description: "Novo item",
      item_category: "food",
      quantity: 1,
      unit: "un",
      unit_price_cents: 0,
      total_cents: 0,
    };
    setItems((prev) => [...prev, newItem]);
    startEditItem(newItem);
  };

  const handleSaveBill = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaveError(null);

    const parsedCents = parseBRLToCents(amountText);
    const totalCents = parsedCents && parsedCents > 0 ? parsedCents : itemsTotalCents;

    const parsed = billSchema.safeParse({
      description: description.trim() || (company ? `Compra ${company}` : ""),
      company: company || null,
      store_id: storeId,
      category_id: resolvedCategoryId,
      amount_cents: totalCents,
      payment_type: paymentType,
      bank: null,
      agency: null,
      account_number: null,
      due_date: purchaseDate,
      reference_month: purchaseDate.slice(0, 7),
      status: "paid",
      paid_at: purchaseDate,
      nfe_url: nfeUrl.trim() || null,
    });

    if (!parsed.success) {
      setSaveError(parsed.error.issues[0]?.message ?? "Verifique os dados da compra.");
      return;
    }

    try {
      const created = await createBillMutation.mutateAsync({ input: parsed.data });
      if (created?.id && items.length > 0) {
        const validItems: BillItemInput[] = items
          .filter((it) => it.description.trim().length > 0 && it.total_cents > 0)
          .map((it) => ({
            description: it.description.trim(),
            item_category: it.item_category,
            quantity: it.quantity,
            unit: it.unit,
            unit_price_cents: it.unit_price_cents,
            total_cents: it.total_cents,
          }));
        if (validItems.length > 0) {
          await replaceBillItems(created.id, validItems);
        }
      }
      navigate("/despesas");
    } catch (error) {
      setSaveError(
        error instanceof Error ? error.message : "Não foi possível salvar a despesa da NFC-e.",
      );
    }
  };

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="mb-1">
            <Button asChild variant="ghost" size="sm" className="-ml-2">
              <Link to="/despesas">
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Voltar para Despesas
              </Link>
            </Button>
          </div>
          <h1 className="text-2xl font-semibold">Cadastro por NFC-e</h1>
          <p className="text-sm text-muted-foreground">
            Leia o QR Code no celular ou informe a URL da nota fiscal no computador. A despesa é
            salva como <strong>Paga</strong> na data da compra.
          </p>
        </div>

        <Button type="button" variant={isMobileDevice ? "default" : "outline"} onClick={() => setShowQrModal(true)}>
          <QrCode className="h-4 w-4" aria-hidden="true" />
          Ler QR Code
        </Button>
      </div>

      {showQrModal && (
        <QrCodeScannerModal
          onDetected={handleQrDetected}
          onClose={() => setShowQrModal(false)}
        />
      )}

      <Card>
        <CardHeader>
          <CardTitle>Importar NFC-e</CardTitle>
          <CardDescription>
            Cole o endereço da NFC-e (SEFAZ CE ou BA) ou utilize o leitor de QR Code.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex flex-wrap items-end gap-2">
            <div className="flex-1 min-w-[240px] space-y-1.5">
              <Label htmlFor="nfce-url">URL da NFC-e</Label>
              <Input
                id="nfce-url"
                type="url"
                value={nfeUrl}
                onChange={(e) => setNfeUrl(e.target.value)}
                placeholder="https://nfce.sefaz.ce.gov.br/..."
              />
            </div>
            <Button
              type="button"
              disabled={isImporting}
              onClick={() => void importFromUrl(nfeUrl)}
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              {isImporting ? "Importando..." : "Importar URL"}
            </Button>
          </div>

          {importError && (
            <p role="alert" className="text-sm text-destructive">
              {importError}
            </p>
          )}
        </CardContent>
      </Card>

      <form onSubmit={(e) => void handleSaveBill(e)} className="space-y-6" noValidate>
        <Card>
          <CardHeader>
            <CardTitle>Dados da compra</CardTitle>
            <CardDescription>
              Status definido automaticamente como <strong>Pago</strong> com a data da compra.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="space-y-1.5">
              <Label htmlFor="nfce-description">Descrição *</Label>
              <Input
                id="nfce-description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Ex.: Compra Assaí"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="nfce-company">Estabelecimento / Empresa</Label>
              <Input
                id="nfce-company"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="Ex.: Assaí Atacadista"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="nfce-date">Data da compra *</Label>
              <Input
                id="nfce-date"
                type="date"
                value={purchaseDate}
                onChange={(e) => setPurchaseDate(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="nfce-category">Categoria *</Label>
              <select
                id="nfce-category"
                className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
                value={resolvedCategoryId}
                onChange={(e) => setCategoryId(e.target.value)}
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="nfce-payment">Forma de pagamento *</Label>
              <select
                id="nfce-payment"
                className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
                value={paymentType}
                onChange={(e) => setPaymentType(e.target.value as PaymentType)}
              >
                {PAYMENT_TYPES.filter((t) => t !== "debit").map((type) => (
                  <option key={type} value={type}>
                    {PAYMENT_TYPE_LABELS[type]}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="nfce-total">Valor total (R$) *</Label>
              <MoneyInput
                id="nfce-total"
                value={amountText}
                onValueChange={(formatted) => setAmountText(formatted)}
                placeholder="0,00"
              />
            </div>

            <div className="sm:col-span-2 lg:col-span-3 flex items-center gap-2 text-xs text-muted-foreground">
              <span className="inline-flex rounded-full bg-income-soft px-2.5 py-0.5 font-medium text-income">
                Status: Pago
              </span>
              <span>Data de pagamento vinculada automaticamente à data da compra.</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle>Itens da NFC-e ({items.length})</CardTitle>
              <CardDescription>
                Soma dos itens: <strong>{formatBRL(itemsTotalCents)}</strong>
              </CardDescription>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {itemsTotalCents > 0 && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setAmountText(formatCentsForInput(itemsTotalCents))}
                >
                  Usar soma no total
                </Button>
              )}
              <Button type="button" variant="outline" size="sm" onClick={addManualItem}>
                <Plus className="h-4 w-4" aria-hidden="true" />
                Adicionar item
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {items.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted-foreground">
                Nenhum item importado ainda. Importe uma NFC-e acima ou adicione itens manualmente.
              </p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Descrição</TableHead>
                    <TableHead>Categoria</TableHead>
                    <TableHead>Qtd / Un.</TableHead>
                    <TableHead className="text-right">Valor unit.</TableHead>
                    <TableHead className="text-right">Total</TableHead>
                    <TableHead className="text-right">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {items.map((item) => {
                    const isEditing = editingItemId === item.localId;
                    return (
                      <TableRow key={item.localId}>
                        <TableCell className="font-medium">
                          {isEditing ? (
                            <Input
                              aria-label="Editar descrição do item"
                              value={editDescription}
                              onChange={(e) => setEditDescription(e.target.value)}
                              className="h-8"
                            />
                          ) : (
                            item.description
                          )}
                        </TableCell>
                        <TableCell>
                          {isEditing ? (
                            <select
                              aria-label="Editar categoria do item"
                              className="h-8 rounded-md border border-input bg-background px-2 text-xs"
                              value={editCategory}
                              onChange={(e) => setEditCategory(e.target.value as BillItemCategory)}
                            >
                              {BILL_ITEM_CATEGORIES.map((cat) => (
                                <option key={cat} value={cat}>
                                  {BILL_ITEM_CATEGORY_LABELS[cat]}
                                </option>
                              ))}
                            </select>
                          ) : (
                            BILL_ITEM_CATEGORY_LABELS[item.item_category]
                          )}
                        </TableCell>
                        <TableCell className="whitespace-nowrap">
                          {isEditing ? (
                            <div className="flex items-center gap-1">
                              <Input
                                aria-label="Editar quantidade do item"
                                value={editQuantity}
                                onChange={(e) => setEditQuantity(e.target.value)}
                                className="h-8 w-16"
                              />
                              <select
                                aria-label="Editar unidade do item"
                                className="h-8 rounded-md border border-input bg-background px-1.5 text-xs"
                                value={editUnit}
                                onChange={(e) => setEditUnit(e.target.value as BillItemUnit)}
                              >
                                {BILL_ITEM_UNITS.map((u) => (
                                  <option key={u} value={u}>
                                    {u}
                                  </option>
                                ))}
                              </select>
                            </div>
                          ) : (
                            `${item.quantity} ${item.unit}`
                          )}
                        </TableCell>
                        <TableCell className="text-right whitespace-nowrap">
                          {isEditing ? (
                            <MoneyInput
                              aria-label="Editar valor unitário do item"
                              value={editUnitPriceText}
                              onValueChange={(formatted) => setEditUnitPriceText(formatted)}
                              className="ml-auto h-8 w-24 text-right"
                            />
                          ) : (
                            formatBRL(item.unit_price_cents)
                          )}
                        </TableCell>
                        <TableCell className="text-right font-semibold whitespace-nowrap">
                          {isEditing ? (
                            <MoneyInput
                              aria-label="Editar total do item"
                              value={editTotalText}
                              onValueChange={(formatted) => setEditTotalText(formatted)}
                              className="ml-auto h-8 w-24 text-right"
                            />
                          ) : (
                            formatBRL(item.total_cents)
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="inline-flex items-center justify-end gap-1">
                            {isEditing ? (
                              <>
                                <IconTooltipButton
                                  label="Salvar item"
                                  icon={<Check className="h-4 w-4 text-income" aria-hidden="true" />}
                                  onClick={() => saveEditItem(item.localId)}
                                />
                                <IconTooltipButton
                                  label="Cancelar edição do item"
                                  icon={<X className="h-4 w-4" aria-hidden="true" />}
                                  onClick={cancelEditItem}
                                />
                              </>
                            ) : (
                              <>
                                <IconTooltipButton
                                  label={`Editar item ${item.description}`}
                                  icon={<Pencil className="h-4 w-4" aria-hidden="true" />}
                                  onClick={() => startEditItem(item)}
                                />
                                <IconTooltipButton
                                  label={`Deletar item ${item.description}`}
                                  icon={<Trash2 className="h-4 w-4 text-destructive" aria-hidden="true" />}
                                  onClick={() => deleteItem(item.localId)}
                                />
                              </>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        {saveError && (
          <p role="alert" className="rounded-md border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">
            {saveError}
          </p>
        )}

        <div className="flex justify-end gap-2">
          <Button asChild type="button" variant="outline">
            <Link to="/despesas">Cancelar</Link>
          </Button>
          <Button type="submit" disabled={createBillMutation.isPending}>
            <Save className="h-4 w-4" aria-hidden="true" />
            {createBillMutation.isPending ? "Salvando..." : "Salvar despesa NFC-e"}
          </Button>
        </div>
      </form>
    </section>
  );
}
