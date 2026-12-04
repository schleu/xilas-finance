import { describe, expect, it } from "vitest";
import {
  BILL_PRESET_ICONS,
  DEFAULT_BILL_PRESETS,
  billPresetSchema,
} from "./billPresetSchema";

describe("billPresetSchema (018-expense-presets-management / T-02)", () => {
  it("valida um modelo válido e normaliza campos opcionais vazios", () => {
    const parsed = billPresetSchema.parse({
      label: "  Internet · Vivo  ",
      icon: "wifi",
      description: "  Internet Fibra  ",
      company: "   ",
      category_id: "",
      payment_type: "debit",
    });

    expect(parsed).toEqual({
      label: "Internet · Vivo",
      icon: "wifi",
      description: "Internet Fibra",
      company: null,
      category_id: null,
      payment_type: "debit",
    });
  });

  it("rejeita nome vazio ou ícone fora do catálogo fechado", () => {
    const res = billPresetSchema.safeParse({
      label: "   ",
      icon: "invalid-icon",
      description: "",
      payment_type: "pix",
    });
    expect(res.success).toBe(false);
    expect(BILL_PRESET_ICONS).toContain("droplets");
    expect(DEFAULT_BILL_PRESETS).toHaveLength(4);
  });
});
