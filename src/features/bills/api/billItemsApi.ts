import {
  billItemSchema,
  billPurchaseEntrySchema,
  type BillEntryType,
  type BillItemCategory,
  type BillItemInput,
  type BillItemUnit,
  type BillPurchaseEntryInput,
} from "@/features/bills/schemas/billItemSchema";
import { getSupabase } from "@/lib/supabase";

export type BillItemRecord = {
  id: string;
  bill_id: string;
  user_id: string;
  parent_item_id: string | null;
  item_type: BillEntryType;
  purchase_date: string | null;
  nfe_url: string | null;
  description: string;
  item_category: BillItemCategory;
  quantity: number;
  unit: BillItemUnit;
  unit_price_cents: number;
  total_cents: number;
  created_at: string;
};

export type BillPurchaseEntryRecord = BillItemRecord & {
  products: BillItemRecord[];
};

const COLUMNS =
  "id, bill_id, user_id, parent_item_id, item_type, purchase_date, nfe_url, description, item_category, quantity, unit, unit_price_cents, total_cents, created_at";

function mapRow(row: Record<string, unknown>): BillItemRecord {
  return {
    ...(row as BillItemRecord),
    parent_item_id: (row.parent_item_id as string | null) ?? null,
    item_type: (row.item_type as BillEntryType) ?? "other",
    purchase_date: (row.purchase_date as string | null) ?? null,
    nfe_url: (row.nfe_url as string | null) ?? null,
    quantity: Number(row.quantity),
    unit_price_cents: Number(row.unit_price_cents),
    total_cents: Number(row.total_cents),
  };
}

export async function listBillItems(billId: string): Promise<BillItemRecord[]> {
  const { data, error } = await getSupabase()
    .from("bill_items")
    .select(COLUMNS)
    .eq("bill_id", billId)
    .order("created_at", { ascending: true });
  if (error) throw new Error("Não foi possível carregar os subitens da compra.");
  return ((data ?? []) as Array<Record<string, unknown>>).map(mapRow);
}

export async function listBillPurchaseEntries(billId: string): Promise<BillPurchaseEntryRecord[]> {
  const rows = await listBillItems(billId);
  const childrenByParent = new Map<string, BillItemRecord[]>();
  const roots: BillItemRecord[] = [];

  for (const row of rows) {
    if (row.parent_item_id) {
      const list = childrenByParent.get(row.parent_item_id) ?? [];
      list.push(row);
      childrenByParent.set(row.parent_item_id, list);
    } else {
      roots.push(row);
    }
  }

  return roots.map((root) => ({
    ...root,
    products: childrenByParent.get(root.id) ?? [],
  }));
}

export async function replaceBillItems(billId: string, items: BillItemInput[]): Promise<void> {
  const validated = items.map((item) => billItemSchema.parse(item));
  const { error: delError } = await getSupabase()
    .from("bill_items")
    .delete()
    .eq("bill_id", billId);
  if (delError) throw new Error("Não foi possível atualizar os subitens.");

  if (validated.length === 0) return;

  const { error: insError } = await getSupabase()
    .from("bill_items")
    .insert(validated.map((item) => ({ ...item, bill_id: billId })));
  if (insError) throw new Error("Não foi possível salvar os subitens.");
}

export async function appendBillPurchaseEntry(
  billId: string,
  entry: BillPurchaseEntryInput,
): Promise<BillItemRecord> {
  const parsed = billPurchaseEntrySchema.parse(entry);
  const { data: parentData, error: parentErr } = await getSupabase()
    .from("bill_items")
    .insert({
      bill_id: billId,
      parent_item_id: null,
      item_type: parsed.item_type,
      description: parsed.description,
      purchase_date: parsed.purchase_date ?? null,
      nfe_url: parsed.nfe_url ?? null,
      item_category: parsed.item_type === "supermarket" ? "food" : "other",
      quantity: 1,
      unit: "un",
      unit_price_cents: parsed.total_cents,
      total_cents: parsed.total_cents,
    })
    .select(COLUMNS)
    .single();

  if (parentErr || !parentData) {
    throw new Error("Não foi possível adicionar o subitem de compra na fatura.");
  }

  const parent = mapRow(parentData as Record<string, unknown>);

  if (parsed.products.length > 0) {
    const { error: prodErr } = await getSupabase()
      .from("bill_items")
      .insert(
        parsed.products.map((prod) => ({
          bill_id: billId,
          parent_item_id: parent.id,
          item_type: parsed.item_type,
          description: prod.description,
          item_category: prod.item_category,
          quantity: prod.quantity,
          unit: prod.unit,
          unit_price_cents: prod.unit_price_cents,
          total_cents: prod.total_cents,
        })),
      );
    if (prodErr) {
      throw new Error("Não foi possível salvar os produtos do subitem de compra.");
    }
  }

  return parent;
}

export async function replaceBillPurchaseEntries(
  billId: string,
  entries: BillPurchaseEntryInput[],
): Promise<void> {
  const { error: delError } = await getSupabase()
    .from("bill_items")
    .delete()
    .eq("bill_id", billId);
  if (delError) throw new Error("Não foi possível atualizar os subitens da fatura.");

  for (const entry of entries) {
    await appendBillPurchaseEntry(billId, entry);
  }
}
