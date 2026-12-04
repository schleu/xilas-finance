import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { GRADIENT_THEMES } from "@/app/gradientThemes";
import { ThemeProvider } from "@/app/ThemeProvider";
import { THEME_STORAGE_KEY } from "@/app/themeContext";
import { GradientThemePicker } from "./GradientThemePicker";

describe("GradientThemePicker (020-gradient-themes / US-2)", () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.documentElement.classList.remove("dark", "desert");
    delete document.documentElement.dataset.theme;
  });

  it("renderiza os 20 temas e aplica/persiste a escolha via clique e teclado", async () => {
    const user = userEvent.setup();

    render(
      <ThemeProvider>
        <GradientThemePicker />
      </ThemeProvider>,
    );

    const buttons = screen.getAllByRole("button");
    expect(buttons).toHaveLength(GRADIENT_THEMES.length);

    const ultravioletBtn = screen.getByRole("button", { name: "Tema Ultraviolet" });
    await user.click(ultravioletBtn);
    expect(ultravioletBtn).toHaveAttribute("aria-pressed", "true");
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe("ultraviolet");
    expect(document.documentElement.dataset.theme).toBe("ultraviolet");
    expect(document.documentElement.classList.contains("dark")).toBe(true);

    const skyBtn = screen.getByRole("button", { name: "Tema Sky" });
    skyBtn.focus();
    await user.keyboard("{Enter}");
    expect(skyBtn).toHaveAttribute("aria-pressed", "true");
    expect(ultravioletBtn).toHaveAttribute("aria-pressed", "false");
    expect(document.documentElement.dataset.theme).toBe("sky");
    expect(document.documentElement.classList.contains("dark")).toBe(false);
  });
});
