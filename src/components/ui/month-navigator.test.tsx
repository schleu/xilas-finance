import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { MonthNavigator } from "./month-navigator";

describe("MonthNavigator (014 / T-02)", () => {
  it("navega por setas, exibe Mês atual quando diferente e abre selecionador ao clicar no texto", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    render(<MonthNavigator month="2026-11" currentMonth="2026-11" onChange={onChange} />);

    expect(screen.queryByRole("button", { name: /mês atual/i })).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /mês anterior/i }));
    expect(onChange).toHaveBeenCalledWith("2026-10");

    await user.click(screen.getByRole("button", { name: /selecionar mês/i }));
    const dialog = screen.getByRole("dialog", { name: /selecionador de mês/i });
    expect(within(dialog).getByText("2026")).toBeInTheDocument();

    await user.click(within(dialog).getByRole("button", { name: /ano anterior/i }));
    expect(within(dialog).getByText("2025")).toBeInTheDocument();

    await user.click(within(dialog).getByRole("button", { name: "Mar" }));
    expect(onChange).toHaveBeenCalledWith("2025-03");
    expect(screen.queryByRole("dialog", { name: /selecionador de mês/i })).not.toBeInTheDocument();
  });

  it("exibe atalho Mês atual quando outro mês está selecionado", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    render(<MonthNavigator month="2026-08" currentMonth="2026-11" onChange={onChange} />);

    await user.click(screen.getByRole("button", { name: /mês atual/i }));
    expect(onChange).toHaveBeenCalledWith("2026-11");
  });

  it("exibe o nome do mês anterior e próximo nos botões laterais (Spec 021 / US-1)", () => {
    render(<MonthNavigator month="2026-11" currentMonth="2026-11" onChange={vi.fn()} />);

    const prevButton = screen.getByRole("button", { name: /mês anterior/i });
    const nextButton = screen.getByRole("button", { name: /próximo mês/i });
    expect(prevButton).toHaveAttribute("title", "Outubro de 2026");
    expect(nextButton).toHaveAttribute("title", "Dezembro de 2026");
  });
});
