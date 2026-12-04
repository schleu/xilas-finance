import { z } from "zod";

export const SUPERMARKET_PAYMENT_METHODS = [
  "credit",
  "debit_card",
  "food_voucher",
  "meal_voucher",
  "pix",
  "cash",
] as const;
export type SupermarketPaymentMethod = (typeof SUPERMARKET_PAYMENT_METHODS)[number];

export const SUPERMARKET_PAYMENT_LABELS: Record<SupermarketPaymentMethod, string> = {
  credit: "Cartão de crédito",
  debit_card: "Cartão de débito",
  food_voucher: "Vale-alimentação",
  meal_voucher: "Vale-refeição",
  pix: "Pix",
  cash: "Dinheiro",
};

export const BILL_ITEM_CATEGORIES = [
  "food",
  "cleaning",
  "hygiene",
  "beverages",
  "produce",
  "bakery_butcher",
  "other",
] as const;
export type BillItemCategory = (typeof BILL_ITEM_CATEGORIES)[number];

export const BILL_ITEM_CATEGORY_LABELS: Record<BillItemCategory, string> = {
  food: "Alimento",
  cleaning: "Limpeza",
  hygiene: "Higiene",
  beverages: "Bebidas",
  produce: "Hortifruti",
  bakery_butcher: "Padaria/Açougue",
  other: "Outros",
};

export const BILL_ITEM_UNITS = ["un", "kg", "g", "l", "ml", "pct"] as const;
export type BillItemUnit = (typeof BILL_ITEM_UNITS)[number];

export const BILL_ENTRY_TYPES = ["supermarket", "store", "other"] as const;
export type BillEntryType = (typeof BILL_ENTRY_TYPES)[number];

export const BILL_ENTRY_TYPE_LABELS: Record<BillEntryType, string> = {
  supermarket: "*supermercado (Supermercado / Mercado / Padaria)",
  store: "Loja (ex.: Amazon)",
  other: "Outro",
};

const isoDateOptional = z
  .union([z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Informe uma data válida."), z.literal(""), z.null()])
  .optional()
  .transform((value) => (value ? value : null));

export const billItemSchema = z.object({
  description: z
    .string()
    .trim()
    .min(1, "Informe a descrição do subitem.")
    .max(160, "Máximo de 160 caracteres."),
  item_category: z.enum(BILL_ITEM_CATEGORIES).default("other"),
  quantity: z.number().positive("Quantidade deve ser maior que zero."),
  unit: z.enum(BILL_ITEM_UNITS).default("un"),
  unit_price_cents: z
    .number()
    .int("Valor unitário deve estar em centavos inteiros.")
    .positive("Valor unitário deve ser maior que zero."),
  total_cents: z
    .number()
    .int("Valor total deve estar em centavos inteiros.")
    .positive("Valor total deve ser maior que zero."),
  item_type: z.enum(BILL_ENTRY_TYPES).optional(),
  purchase_date: z
    .union([z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Informe uma data válida."), z.literal(""), z.null()])
    .optional(),
  nfe_url: z.string().trim().nullable().optional(),
  parent_item_id: z.string().uuid().nullable().optional(),
});

export type BillItemInput = z.output<typeof billItemSchema>;

export const billPurchaseEntrySchema = z.object({
  item_type: z.enum(BILL_ENTRY_TYPES).default("store"),
  description: z
    .string()
    .trim()
    .min(1, "Informe a descrição da compra.")
    .max(160, "Máximo de 160 caracteres."),
  purchase_date: isoDateOptional,
  total_cents: z
    .number()
    .int("Valor total deve estar em centavos inteiros.")
    .positive("Valor total deve ser maior que zero."),
  nfe_url: z.string().trim().nullable().optional(),
  products: z.array(billItemSchema).default([]),
});

export type BillPurchaseEntryInput = z.output<typeof billPurchaseEntrySchema>;

const SUPERMARKET_KEYWORDS = ["supermercado", "mercado", "padaria"];

export function isSupermarketExpense(params: {
  categoryName?: string | null;
  description?: string | null;
  company?: string | null;
  storeSubtype?: string | null;
}): boolean {
  if (params.storeSubtype === "supermarket") return true;
  const haystacks = [params.categoryName, params.description, params.company]
    .filter(Boolean)
    .map((v) =>
      v!
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase(),
    );
  return haystacks.some((text) => SUPERMARKET_KEYWORDS.some((kw) => text.includes(kw)));
}
