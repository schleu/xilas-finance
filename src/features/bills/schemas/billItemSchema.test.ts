import { describe, expect, it } from "vitest";
import {
  billPurchaseEntrySchema,
  isSupermarketExpense,
} from "./billItemSchema";

describe("billItemSchema & nested entries (019 / T-02)", () => {
  it("valida um subitem de compra nível 1 com produtos nível 2 em centavos inteiros", () => {
    const parsed = billPurchaseEntrySchema.parse({
      item_type: "supermarket",
      description: "Assaí 15/11",
      purchase_date: "2026-11-15",
      total_cents: 2100,
      products: [
        {
          description: "Arroz",
          item_category: "food",
          quantity: 1,
          unit: "kg",
          unit_price_cents: 500,
          total_cents: 500,
        },
        {
          description: "Carne",
          item_category: "bakery_butcher",
          quantity: 2,
          unit: "kg",
          unit_price_cents: 500,
          total_cents: 1000,
        },
        {
          description: "Biscoito",
          item_category: "food",
          quantity: 3,
          unit: "pct",
          unit_price_cents: 200,
          total_cents: 600,
        },
      ],
    });

    expect(parsed.item_type).toBe("supermarket");
    expect(parsed.products).toHaveLength(3);
    expect(parsed.products.reduce((acc, p) => acc + p.total_cents, 0)).toBe(2100);
  });

  it("identifica despesas *supermercado (supermercado, mercado e padaria)", () => {
    expect(isSupermarketExpense({ categoryName: "Supermercado" })).toBe(true);
    expect(isSupermarketExpense({ description: "Compra na Padaria Central" })).toBe(true);
    expect(isSupermarketExpense({ company: "Mercado São José" })).toBe(true);
    expect(isSupermarketExpense({ storeSubtype: "supermarket" })).toBe(true);
    expect(isSupermarketExpense({ categoryName: "Fixa", description: "Internet" })).toBe(false);
  });
});
