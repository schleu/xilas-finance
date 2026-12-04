import { createContext, useContext } from "react";
import { isGradientThemeId, type GradientThemeId } from "./gradientThemes";

export type BaseThemePreference = "light" | "desert" | "dark" | "system";
export type ThemePreference = BaseThemePreference | GradientThemeId;
export type ResolvedTheme = "light" | "desert" | "dark" | GradientThemeId;

export const THEME_STORAGE_KEY = "xilas-theme";

export interface ThemeContextValue {
  theme: ThemePreference;
  resolvedTheme: ResolvedTheme;
  setTheme: (theme: ThemePreference) => void;
}

export const ThemeContext = createContext<ThemeContextValue | null>(null);

export function isThemePreference(value: string | null): value is ThemePreference {
  return (
    value === "light" ||
    value === "desert" ||
    value === "dark" ||
    value === "system" ||
    isGradientThemeId(value)
  );
}

export function getSystemTheme(): ResolvedTheme {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return "light";
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error("useTheme deve ser usado dentro de ThemeProvider.");
  }
  return ctx;
}
