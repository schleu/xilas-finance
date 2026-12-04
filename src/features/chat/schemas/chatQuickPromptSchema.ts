import { z } from "zod";

export const chatQuickPromptSchema = z.object({
  prompt: z
    .string()
    .trim()
    .min(1, "Informe o texto da pergunta rápida.")
    .max(200, "Máximo de 200 caracteres."),
});

export type ChatQuickPromptInput = z.output<typeof chatQuickPromptSchema>;
