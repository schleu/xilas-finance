import { z } from "zod";

export const INVITE_ADMIN_EMAIL = "daniloschleu@gmail.com";

export function isInviteAdminEmail(email: string | null | undefined): boolean {
  return (email ?? "").trim().toLowerCase() === INVITE_ADMIN_EMAIL;
}

export function getFriendlyErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof z.ZodError) {
    return error.issues[0]?.message ?? fallback;
  }
  if (error instanceof Error && error.message.trim().length > 0) {
    return error.message;
  }
  if (
    typeof error === "object" &&
    error !== null &&
    "message" in error &&
    typeof (error as { message: unknown }).message === "string" &&
    (error as { message: string }).message.trim().length > 0
  ) {
    return (error as { message: string }).message;
  }
  return fallback;
}

export const inviteCodeSchema = z
  .string()
  .trim()
  .toUpperCase()
  .min(6, "Informe um código de convite válido.")
  .max(32, "Código de convite inválido.");

export const createInviteInputSchema = z.object({
  expires_at: z
    .string()
    .min(1, "Informe a data de expiração do convite.")
    .refine((value) => !Number.isNaN(Date.parse(value)), "Data de expiração inválida.")
    .refine(
      (value) => Date.parse(value) > Date.now(),
      "A data de expiração deve ser no futuro.",
    ),
});

export const inviteDemoLoginSchema = z.object({
  action: z.literal("demo_login"),
  code: inviteCodeSchema,
});

export const inviteSignupSchema = z.object({
  action: z.literal("register"),
  code: inviteCodeSchema,
  display_name: z
    .string()
    .trim()
    .min(2, "Informe seu nome.")
    .max(80, "Máximo de 80 caracteres."),
  email: z.string().trim().toLowerCase().email("Informe um e-mail válido."),
  password: z.string().min(8, "A senha deve ter pelo menos 8 caracteres."),
});

export const inviteRequestSchema = z.discriminatedUnion("action", [
  inviteDemoLoginSchema,
  inviteSignupSchema,
]);

export type CreateInviteInput = z.output<typeof createInviteInputSchema>;
export type InviteDemoLoginInput = z.output<typeof inviteDemoLoginSchema>;
export type InviteSignupInput = z.output<typeof inviteSignupSchema>;
