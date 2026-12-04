import { useCallback, useEffect, useState, type ReactNode } from "react";
import { GRADIENT_TOKEN_CSS_MAP, getGradientTheme } from "./gradientThemes";
import {
  THEME_STORAGE_KEY,
  ThemeContext,
  getSystemTheme,
  isThemePreference,
  type ResolvedTheme,
  type ThemePreference,
} from "./themeContext";

function readStoredTheme(): ThemePreference {
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    return isThemePreference(stored) ? stored : "system";
  } catch {
    return "system";
  }
}

function applyThemeToDocument(resolved: ResolvedTheme) {
  const root = document.documentElement;
  const gradient = getGradientTheme(resolved);

  if (gradient) {
    root.dataset.theme = gradient.id;
    root.classList.toggle("dark", gradient.colorScheme === "dark");
    root.classList.remove("desert");
    root.style.colorScheme = gradient.colorScheme;
    for (const [tokenKey, cssVar] of GRADIENT_TOKEN_CSS_MAP) {
      root.style.setProperty(cssVar, gradient.tokens[tokenKey]);
    }
    return;
  }

  delete root.dataset.theme;
  for (const [, cssVar] of GRADIENT_TOKEN_CSS_MAP) {
    root.style.removeProperty(cssVar);
  }
  root.classList.toggle("dark", resolved === "dark");
  root.classList.toggle("desert", resolved === "desert");
  root.style.colorScheme = resolved === "dark" ? "dark" : "light";
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<ThemePreference>(readStoredTheme);
  const [systemTheme, setSystemTheme] = useState<ResolvedTheme>(getSystemTheme);

  const resolvedTheme: ResolvedTheme = theme === "system" ? systemTheme : theme;

  useEffect(() => {
    applyThemeToDocument(resolvedTheme);
  }, [resolvedTheme]);

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return;
    }
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const handleChange = (event: MediaQueryListEvent) => {
      setSystemTheme(event.matches ? "dark" : "light");
    };
    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, []);

  const setTheme = useCallback((next: ThemePreference) => {
    setThemeState(next);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // Ignore storage quota/privacy mode errors
    }
  }, []);

  return (
    <ThemeContext.Provider value={{ theme, resolvedTheme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}
