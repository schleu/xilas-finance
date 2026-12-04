import { ChevronDown, ChevronRight, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  BILL_ENTRY_TYPES,
  BILL_ENTRY_TYPE_LABELS,
  BILL_ITEM_UNITS,
  type BillEntryType,
  type BillItemInput,
  type BillItemUnit,
  type BillPurchaseEntryInput,
} from "@/features/bills/schemas/billItemSchema";
import { centsToBRInput, formatBRL, parseBRLToCents } from "@/lib/money";

export type DraftProductItem = {
  localId: string;
  description: string;
  quantityText: string;
  unit: BillItemUnit;
  unitPriceText: string;
  totalText: string;
};

export type DraftPurchaseEntry = {
  localId: string;
  item_type: BillEntryType;
  description: string;
  purchase_date: string;
  totalText: string;
  nfe_url: string;
  products: DraftProductItem[];
};

function parseQty(text: string): number {
  const n = Number(text.replace(",", ".").trim());
  return Number.isFinite(n) && n > 0 ? n : 0;
}

export function draftPurchaseEntriesToInputs(
  entries: DraftPurchaseEntry[],
): BillPurchaseEntryInput[] {
  const result: BillPurchaseEntryInput[] = [];
  for (const entry of entries) {
    const desc = entry.description.trim();
    const products: BillItemInput[] = [];
    for (const prod of entry.products) {
      const pDesc = prod.description.trim();
      const qty = parseQty(prod.quantityText);
      const unitCents = parseBRLToCents(prod.unitPriceText);
      const totalCents = parseBRLToCents(prod.totalText);
      if (!pDesc || qty <= 0 || !unitCents || !totalCents) continue;
      products.push({
        description: pDesc,
        item_category: entry.item_type === "supermarket" ? "food" : "other",
        quantity: qty,
        unit: prod.unit,
        unit_price_cents: unitCents,
        total_cents: totalCents,
        item_type: entry.item_type,
        purchase_date: entry.purchase_date || null,
        nfe_url: entry.nfe_url || null,
        parent_item_id: null,
      });
    }

    const productsSum = products.reduce((sum, p) => sum + p.total_cents, 0);
    const totalCents = parseBRLToCents(entry.totalText) ?? (productsSum > 0 ? productsSum : null);
    if (!desc || !totalCents) continue;

    result.push({
      item_type: entry.item_type,
      description: desc,
      purchase_date: entry.purchase_date || null,
      total_cents: totalCents,
      nfe_url: entry.nfe_url || null,
      products,
    });
  }
  return result;
}

type Props = {
  entries: DraftPurchaseEntry[];
  onEntriesChange: (entries: DraftPurchaseEntry[]) => void;
  onApplySumToInvoiceTotal: (sumCents: number) => void;
};

export function CardInvoiceEntriesSection({
  entries,
  onEntriesChange,
  onApplySumToInvoiceTotal,
}: Props) {
  const [expandedId, setExpandedId] = useState<string | null>(entries[0]?.localId ?? null);

  const addEntry = () => {
    const next: DraftPurchaseEntry = {
      localId: `entry-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      item_type: "supermarket",
      description: "",
      purchase_date: "",
      totalText: "",
      nfe_url: "",
      products: [],
    };
    onEntriesChange([...entries, next]);
    setExpandedId(next.localId);
  };

  const updateEntry = (localId: string, patch: Partial<DraftPurchaseEntry>) => {
    onEntriesChange(entries.map((e) => (e.localId === localId ? { ...e, ...patch } : e)));
  };

  const removeEntry = (localId: string) => {
    onEntriesChange(entries.filter((e) => e.localId !== localId));
  };

  const addProduct = (entryId: string) => {
    const newProd: DraftProductItem = {
      localId: `prod-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      description: "",
      quantityText: "1",
      unit: "un",
      unitPriceText: "",
      totalText: "",
    };
    onEntriesChange(
      entries.map((e) =>
        e.localId === entryId ? { ...e, products: [...e.products, newProd] } : e,
      ),
    );
  };

  const updateProduct = (
    entryId: string,
    prodId: string,
    patch: Partial<DraftProductItem>,
  ) => {
    onEntriesChange(
      entries.map((entry) => {
        if (entry.localId !== entryId) return entry;
        const nextProducts = entry.products.map((prod) => {
          if (prod.localId !== prodId) return prod;
          const updated = { ...prod, ...patch };
          if ("quantityText" in patch || "unitPriceText" in patch) {
            const qty = parseQty(updated.quantityText);
            const unitCents = parseBRLToCents(updated.unitPriceText);
            if (qty > 0 && unitCents) {
              updated.totalText = centsToBRInput(Math.round(qty * unitCents));
            }
          }
          return updated;
        });
        const sumCents = nextProducts.reduce(
          (acc, p) => acc + (parseBRLToCents(p.totalText) ?? 0),
          0,
        );
        return {
          ...entry,
          products: nextProducts,
          totalText: sumCents > 0 ? centsToBRInput(sumCents) : entry.totalText,
        };
      }),
    );
  };

  const removeProduct = (entryId: string, prodId: string) => {
    onEntriesChange(
      entries.map((entry) =>
        entry.localId === entryId
          ? { ...entry, products: entry.products.filter((p) => p.localId !== prodId) }
          : entry,
      ),
    );
  };

  const entriesSumCents = entries.reduce(
    (acc, entry) => acc + (parseBRLToCents(entry.totalText) ?? 0),
    0,
  );

  return (
    <div className="space-y-3 rounded-md border bg-muted/20 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-sm font-medium">Subitens da fatura (compras e produtos)</p>
          <p className="text-xs text-muted-foreground">
            Agrupe compras por tipo (*supermercado, Amazon, etc.) e detalhe os produtos de cada
            compra.
          </p>
        </div>
        <Button type="button" variant="outline" size="sm" onClick={addEntry}>
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          Adicionar compra
        </Button>
      </div>

      {entries.length > 0 && (
        <div className="space-y-2">
          {entries.map((entry) => {
            const isExpanded = expandedId === entry.localId;
            return (
              <div key={entry.localId} className="rounded-md border bg-background p-3 space-y-3">
                <div className="grid gap-2 sm:grid-cols-12 sm:items-end">
                  <div className="sm:col-span-4 space-y-1">
                    <Label htmlFor={`entry-type-${entry.localId}`} className="text-xs">
                      Tipo da compra
                    </Label>
                    <select
                      id={`entry-type-${entry.localId}`}
                      className="h-8 w-full rounded-md border border-input bg-background px-2 text-xs"
                      value={entry.item_type}
                      onChange={(e) =>
                        updateEntry(entry.localId, {
                          item_type: e.target.value as BillEntryType,
                        })
                      }
                    >
                      {BILL_ENTRY_TYPES.map((t) => (
                        <option key={t} value={t}>
                          {BILL_ENTRY_TYPE_LABELS[t]}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="sm:col-span-4 space-y-1">
                    <Label htmlFor={`entry-desc-${entry.localId}`} className="text-xs">
                      Estabelecimento / Compra
                    </Label>
                    <Input
                      id={`entry-desc-${entry.localId}`}
                      className="h-8 text-xs"
                      value={entry.description}
                      onChange={(e) =>
                        updateEntry(entry.localId, { description: e.target.value })
                      }
                      placeholder="Ex.: Assaí, Amazon"
                    />
                  </div>

                  <div className="sm:col-span-2 space-y-1">
                    <Label htmlFor={`entry-total-${entry.localId}`} className="text-xs">
                      Total (R$)
                    </Label>
                    <Input
                      id={`entry-total-${entry.localId}`}
                      className="h-8 text-xs"
                      inputMode="decimal"
                      value={entry.totalText}
                      onChange={(e) =>
                        updateEntry(entry.localId, { totalText: e.target.value })
                      }
                      placeholder="0,00"
                    />
                  </div>

                  <div className="sm:col-span-2 flex items-center justify-end gap-1">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      aria-label={isExpanded ? "Recolher produtos" : "Expandir produtos"}
                      onClick={() => setExpandedId(isExpanded ? null : entry.localId)}
                    >
                      {isExpanded ? (
                        <ChevronDown className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <ChevronRight className="h-4 w-4" aria-hidden="true" />
                      )}
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      aria-label="Remover compra"
                      onClick={() => removeEntry(entry.localId)}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" aria-hidden="true" />
                    </Button>
                  </div>
                </div>

                {isExpanded && (
                  <div className="space-y-2 border-t pt-2 pl-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-muted-foreground">
                        Produtos desta compra ({entry.products.length})
                      </span>
                      <Button
                        type="button"
                        variant="outline"
                        size="xs"
                        onClick={() => addProduct(entry.localId)}
                      >
                        <Plus className="h-3 w-3" aria-hidden="true" />
                        Adicionar produto
                      </Button>
                    </div>

                    {entry.products.map((prod) => (
                      <div
                        key={prod.localId}
                        className="grid gap-1.5 sm:grid-cols-12 sm:items-center"
                      >
                        <Input
                          aria-label="Descrição do produto"
                          className="h-7 text-xs sm:col-span-4"
                          value={prod.description}
                          onChange={(e) =>
                            updateProduct(entry.localId, prod.localId, {
                              description: e.target.value,
                            })
                          }
                          placeholder="Produto (ex.: Arroz)"
                        />
                        <Input
                          aria-label="Quantidade"
                          className="h-7 text-xs sm:col-span-2"
                          inputMode="decimal"
                          value={prod.quantityText}
                          onChange={(e) =>
                            updateProduct(entry.localId, prod.localId, {
                              quantityText: e.target.value,
                            })
                          }
                          placeholder="Qtd"
                        />
                        <select
                          aria-label="Unidade"
                          className="h-7 rounded-md border border-input bg-background px-1.5 text-xs sm:col-span-1"
                          value={prod.unit}
                          onChange={(e) =>
                            updateProduct(entry.localId, prod.localId, {
                              unit: e.target.value as BillItemUnit,
                            })
                          }
                        >
                          {BILL_ITEM_UNITS.map((u) => (
                            <option key={u} value={u}>
                              {u}
                            </option>
                          ))}
                        </select>
                        <Input
                          aria-label="Valor unitário"
                          className="h-7 text-xs sm:col-span-2"
                          inputMode="decimal"
                          value={prod.unitPriceText}
                          onChange={(e) =>
                            updateProduct(entry.localId, prod.localId, {
                              unitPriceText: e.target.value,
                            })
                          }
                          placeholder="Un. R$"
                        />
                        <Input
                          aria-label="Total do produto"
                          className="h-7 text-xs sm:col-span-2"
                          inputMode="decimal"
                          value={prod.totalText}
                          onChange={(e) =>
                            updateProduct(entry.localId, prod.localId, {
                              totalText: e.target.value,
                            })
                          }
                          placeholder="Total"
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          aria-label="Remover produto"
                          onClick={() => removeProduct(entry.localId, prod.localId)}
                        >
                          <Trash2 className="h-3.5 w-3.5 text-destructive" aria-hidden="true" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}

          {entriesSumCents > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
              <span className="font-medium">
                Soma das compras: <strong>{formatBRL(entriesSumCents)}</strong>
              </span>
              <Button
                type="button"
                variant="outline"
                size="xs"
                onClick={() => onApplySumToInvoiceTotal(entriesSumCents)}
              >
                Usar soma como valor da fatura
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
