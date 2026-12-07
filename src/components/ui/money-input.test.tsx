import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it } from "vitest";
import { MoneyInput } from "./money-input";

function Harness() {
  const [val, setVal] = useState("");
  const [cents, setCents] = useState(0);
  return (
    <div>
      <label htmlFor="price">Valor</label>
      <MoneyInput
        id="price"
        value={val}
        onValueChange={(formatted, c) => {
          setVal(formatted);
          setCents(c);
        }}
      />
      <span data-testid="cents">{cents}</span>
    </div>
  );
}

describe("MoneyInput (Spec 029 / US-1)", () => {
  it("preenche centavos e depois reais automaticamente com vírgula", async () => {
    const user = userEvent.setup();
    render(<Harness />);

    const input = screen.getByLabelText("Valor") as HTMLInputElement;

    await user.type(input, "1");
    expect(input.value).toBe("0,01");
    expect(screen.getByTestId("cents")).toHaveTextContent("1");

    await user.type(input, "2");
    expect(input.value).toBe("0,12");

    await user.type(input, "3");
    expect(input.value).toBe("1,23");

    await user.type(input, "456");
    expect(input.value).toBe("1.234,56");
    expect(screen.getByTestId("cents")).toHaveTextContent("123456");
  });

  it("ignora caracteres não numéricos e desloca com Backspace", async () => {
    const user = userEvent.setup();
    render(<Harness />);

    const input = screen.getByLabelText("Valor") as HTMLInputElement;
    await user.type(input, "abc50");
    expect(input.value).toBe("0,50");

    await user.keyboard("{Backspace}");
    expect(input.value).toBe("0,05");
    expect(screen.getByTestId("cents")).toHaveTextContent("5");
  });
});
