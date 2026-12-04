import { describe, expect, it } from "vitest";
import {
  buildBillDuplicateKey,
  findDuplicateBill,
  normalizeBillText,
} from "./duplicateBill";

describe("duplicateBill (014 / T-01)", () => {
  it("normaliza acentos, caixa e espaços extras na descrição", () => {
    expect(normalizeBillText("  Água   Cagece ")).toBe("agua cagece");
    expect(normalizeBillText("agua cagece")).toBe("agua cagece");
  });

  it("gera a mesma chave para mês de referência YYYY-MM, YYYY-MM-01 ou inferido do vencimento", () => {
    const k1 = buildBillDuplicateKey({
      description: "Água",
      amount_cents: 12050,
      due_date: "2026-11-15",
      reference_month: "2026-11-01",
    });
    const k2 = buildBillDuplicateKey({
      description: "  agua ",
      amount_cents: 12050,
      due_date: "2026-11-15",
      reference_month: "2026-11",
    });
    const k3 = buildBillDuplicateKey({
      description: "AGUA",
      amount_cents: 12050,
      due_date: "2026-11-15",
      reference_month: null,
    });
    expect(k1).toBe(k2);
    expect(k2).toBe(k3);
  });

  it("identifica duplicidade ignorando o próprio registro em edição", () => {
    const existing = [
      {
        id: "bill-1",
        description: "Luz",
        amount_cents: 25000,
        due_date: "2026-11-10",
        reference_month: "2026-11-01",
      },
    ];

    expect(
      findDuplicateBill(
        {
          description: "luz",
          amount_cents: 25000,
          due_date: "2026-11-10",
          reference_month: "2026-11",
        },
        existing,
      ),
    ).toEqual(existing[0]);

    expect(
      findDuplicateBill(
        {
          description: "luz",
          amount_cents: 25000,
          due_date: "2026-11-10",
          reference_month: "2026-11",
        },
        existing,
        "bill-1",
      ),
    ).toBeUndefined();

    expect(
      findDuplicateBill(
        {
          description: "luz",
          amount_cents: 26000,
          due_date: "2026-11-10",
          reference_month: "2026-11",
        },
        existing,
      ),
    ).toBeUndefined();
  });
});
