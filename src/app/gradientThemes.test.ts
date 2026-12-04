import { describe, expect, it } from "vitest";
import {
  GRADIENT_THEMES,
  GRADIENT_THEME_IDS,
  getGradientTheme,
  isGradientThemeId,
} from "./gradientThemes";

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "");
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

function relativeLuminance(hex: string): number {
  const [r = 0, g = 0, b = 0] = hexToRgb(hex).map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(hexA: string, hexB: string): number {
  const l1 = relativeLuminance(hexA);
  const l2 = relativeLuminance(hexB);
  const [lighter, darker] = l1 >= l2 ? [l1, l2] : [l2, l1];
  return (lighter + 0.05) / (darker + 0.05);
}

describe("gradientThemes (020-gradient-themes / T-01 & T-02)", () => {
  it("contém exatamente 20 temas únicos com 4 paradas hex válidas", () => {
    expect(GRADIENT_THEMES).toHaveLength(20);
    expect(new Set(GRADIENT_THEMES.map((t) => t.id)).size).toBe(20);
    expect(GRADIENT_THEME_IDS).toHaveLength(20);

    for (const theme of GRADIENT_THEMES) {
      expect(theme.stops).toHaveLength(4);
      for (const stop of theme.stops) {
        expect(stop).toMatch(/^#[0-9A-F]{6}$/);
      }
      expect(isGradientThemeId(theme.id)).toBe(true);
      expect(getGradientTheme(theme.id)).toBe(theme);
    }

    expect(isGradientThemeId("unknown")).toBe(false);
    expect(isGradientThemeId(null)).toBe(false);
  });

  it("atende contraste WCAG AA (>= 4.5:1) em texto, card e botão primário para todos os 20 temas", () => {
    for (const theme of GRADIENT_THEMES) {
      const { tokens } = theme;
      expect(
        contrastRatio(tokens.foreground, tokens.background),
        `${theme.id}: foreground/background`,
      ).toBeGreaterThanOrEqual(4.5);
      expect(
        contrastRatio(tokens.cardForeground, tokens.card),
        `${theme.id}: cardForeground/card`,
      ).toBeGreaterThanOrEqual(4.5);
      expect(
        contrastRatio(tokens.primaryForeground, tokens.primary),
        `${theme.id}: primaryForeground/primary`,
      ).toBeGreaterThanOrEqual(4.5);
      expect(
        contrastRatio(tokens.mutedForeground, tokens.card),
        `${theme.id}: mutedForeground/card`,
      ).toBeGreaterThanOrEqual(4.5);
    }
  });
});
