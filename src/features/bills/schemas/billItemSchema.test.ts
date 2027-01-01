import { describe, expect, it } from "vitest";
import { billItemSchema, isSupermarketExpense } from "./billItemSchema";

describe("billItemSchema", () => {
  it("valida um item de compra em centavos inteiros", () => {
    const parsed = billItemSchema.parse({
      description: "Arroz 5kg",
      item_category: "food",
      quantity: 2,
      unit: "kg",
      unit_price_cents: 500,
      total_cents: 1000,
    });

    expect(parsed.description).toBe("Arroz 5kg");
    expect(parsed.unit_price_cents).toBe(500);
    expect(parsed.total_cents).toBe(1000);
  });

  it("identifica despesas *supermercado (supermercado, mercado e padaria)", () => {
    expect(isSupermarketExpense({ categoryName: "Supermercado" })).toBe(true);
    expect(isSupermarketExpense({ description: "Compra na Padaria Central" })).toBe(true);
    expect(isSupermarketExpense({ company: "Mercado São José" })).toBe(true);
    expect(isSupermarketExpense({ storeSubtype: "supermarket" })).toBe(true);
    expect(isSupermarketExpense({ categoryName: "Fixa", description: "Internet" })).toBe(false);
  });
});
