import * as React from "react";
import { Input } from "@/components/ui/input";
import { formatCentsForInput, parseDigitsToCents } from "@/lib/money";

export interface MoneyInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "value" | "onChange" | "type"> {
  value: string;
  onValueChange: (formatted: string, cents: number) => void;
}

/**
 * Input monetário pt-BR com vírgula automática (centavos -> reais).
 * Digitar "1" -> "0,01"; "12" -> "0,12"; "123" -> "1,23"; "123456" -> "1.234,56".
 */
export const MoneyInput = React.forwardRef<HTMLInputElement, MoneyInputProps>(
  ({ value, onValueChange, placeholder = "0,00", ...props }, ref) => {
    const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
      const raw = event.target.value;
      const digitsOnly = raw.replace(/\D/g, "");
      if (!digitsOnly) {
        onValueChange("", 0);
        return;
      }
      const cents = parseDigitsToCents(digitsOnly);
      if (cents === 0) {
        onValueChange("0,00", 0);
        return;
      }
      onValueChange(formatCentsForInput(cents), cents);
    };

    return (
      <Input
        ref={ref}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        placeholder={placeholder}
        value={value}
        onChange={handleChange}
        {...props}
      />
    );
  },
);
MoneyInput.displayName = "MoneyInput";
