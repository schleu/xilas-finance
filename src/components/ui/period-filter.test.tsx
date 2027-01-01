import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { PeriodFilter } from "./period-filter";
import { formatMonthsTooltip } from "./period-filter-utils";

describe("PeriodFilter (Spec 029 / US-2)", () => {
  it("formata tooltip no singular (1 mês) e plural (x meses)", () => {
    expect(formatMonthsTooltip(1)).toBe("(1 mês)");
    expect(formatMonthsTooltip(6)).toBe("(6 meses)");
    expect(formatMonthsTooltip(12)).toBe("(12 meses)");
  });

  it("exibe apenas a quantidade de meses nos atalhos não selecionados e texto completo no selecionado", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    render(
      <PeriodFilter
        mode="shortcut"
        value={{ type: "preset", monthsCount: 1 }}
        onChange={onChange}
      />,
    );

    expect(screen.getByRole("button", { name: /mês atual \(1 mês\)/i })).toHaveTextContent(
      "Mês atual",
    );
    const sixBtn = screen.getByRole("button", { name: /6 meses \(6 meses\)/i });
    expect(sixBtn).toHaveTextContent("6");
    expect(sixBtn).toHaveAttribute("title", "(6 meses)");

    // Modo shortcut não exibe data início/fim
    expect(screen.queryByLabelText(/data início/i)).not.toBeInTheDocument();

    await user.click(sixBtn);
    expect(onChange).toHaveBeenCalledWith({ type: "preset", monthsCount: 6 });
  });

  it("no modo default exibe Data início e Data fim e valida intervalo", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    render(
      <PeriodFilter
        mode="default"
        value={{ type: "preset", monthsCount: 1 }}
        onChange={onChange}
      />,
    );

    const startInput = screen.getByLabelText(/data início/i);
    const endInput = screen.getByLabelText(/data fim/i);

    await user.type(startInput, "2026-06-01");
    await user.type(endInput, "2026-05-01");
    expect(await screen.findByRole("alert")).toHaveTextContent(/data inicial deve ser menor/i);

    await user.clear(endInput);
    await user.type(endInput, "2026-08-31");
    expect(onChange).toHaveBeenCalledWith({
      type: "range",
      startDate: "2026-06-01",
      endDate: "2026-08-31",
    });
  });
});
