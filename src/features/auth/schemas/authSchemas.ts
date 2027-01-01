import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().trim().pipe(z.email("Informe um e-mail válido.")),
  password: z.string().min(1, "Informe sua senha."),
});

export const resetPasswordSchema = z.object({
  email: z.string().trim().pipe(z.email("Informe um e-mail válido.")),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
