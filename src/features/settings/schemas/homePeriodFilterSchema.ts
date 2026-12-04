import { z } from "zod";

export const homePeriodFilterSchema = z.object({
  label: z
    .string()
    .trim()
    .min(1, "Informe o rótulo do filtro.")
    .max(40, "Máximo de 40 caracteres."),
  months_count: z
    .number({ message: "Informe a quantidade de meses." })
    .int("Informe um número inteiro de meses.")
    .min(1, "Mínimo de 1 mês.")
    .max(120, "Máximo de 120 meses."),
});

export type HomePeriodFilterInput = z.output<typeof homePeriodFilterSchema>;
