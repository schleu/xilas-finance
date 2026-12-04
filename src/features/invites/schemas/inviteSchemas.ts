import { z } from "zod";

export const INVITE_ADMIN_EMAIL = "daniloschleu@gmail.com";

export function isInviteAdminEmail(email: string | null | undefined): boolean {
  return (email ?? "").trim().toLowerCase() === INVITE_ADMIN_EMAIL;
}

export const inviteCodeSchema = z
  .string()
  .trim()
  .toUpperCase()
  .min(6, "Informe um código de convite válido.")
  .max(32, "Código de convite inválido.");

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

export type InviteDemoLoginInput = z.output<typeof inviteDemoLoginSchema>;
export type InviteSignupInput = z.output<typeof inviteSignupSchema>;
