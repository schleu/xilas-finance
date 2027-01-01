import {
  type BillItemCategory,
  type BillItemInput,
  type BillItemUnit,
} from "@/features/bills/schemas/billItemSchema";
import { parseBRLToCents } from "@/lib/money";

export interface DraftSubItem {
  localId: string;
  description: string;
  item_category: BillItemCategory;
  quantityText: string;
  unit: BillItemUnit;
  unitPriceText: string;
  totalText: string;
}

export function draftSubItemsToInputs(items: DraftSubItem[]): BillItemInput[] {
  const result: BillItemInput[] = [];
  for (const item of items) {
    const desc = item.description.trim();
    const qty = Number(item.quantityText.replace(",", "."));
    const unitCents = parseBRLToCents(item.unitPriceText);
    const totalCents = parseBRLToCents(item.totalText);
    if (!desc || !Number.isFinite(qty) || qty <= 0 || !unitCents || !totalCents) continue;
    result.push({
      description: desc,
      item_category: item.item_category,
      quantity: qty,
      unit: item.unit,
      unit_price_cents: unitCents,
      total_cents: totalCents,
    });
  }
  return result;
}
