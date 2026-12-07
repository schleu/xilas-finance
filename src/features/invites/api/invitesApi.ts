import type { PostgrestError } from "@supabase/supabase-js";
import {
  createInviteInputSchema,
  inviteCodeSchema,
  inviteSignupSchema,
  type InviteSignupInput,
} from "@/features/invites/schemas/inviteSchemas";
import { getSupabase } from "@/lib/supabase";

export interface InviteCode {
  id: string;
  code: string;
  created_by: string;
  is_active: boolean;
  demo_uses: number;
  signup_uses: number;
  revoked_at: string | null;
  expires_at: string | null;
  created_at: string;
}

const INVITE_SELECT =
  "id, code, created_by, is_active, demo_uses, signup_uses, revoked_at, expires_at, created_at";

function generateRandomCode(): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const part = (len: number) =>
    Array.from({ length: len }, () => alphabet[Math.floor(Math.random() * alphabet.length)]).join(
      "",
    );
  return `XILAS-${part(4)}-${part(4)}`;
}

function toPortugueseInviteError(error: PostgrestError): Error {
  if (error.code === "42501") {
    return new Error("Apenas o administrador pode gerenciar códigos de convite.");
  }
  return new Error("Não foi possível concluir a operação no convite. Tente novamente.");
}

export async function listInviteCodes(): Promise<InviteCode[]> {
  const { data, error } = await getSupabase()
    .from("invite_codes")
    .select(INVITE_SELECT)
    .order("created_at", { ascending: false });
  if (error) throw toPortugueseInviteError(error);
  return (data ?? []) as InviteCode[];
}

export async function createInviteCode(input: { expires_at: string }): Promise<InviteCode> {
  const parsed = createInviteInputSchema.safeParse(input);
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message ?? "Informe a data de expiração do convite.");
  }
  const code = generateRandomCode();
  const { data, error } = await getSupabase()
    .from("invite_codes")
    .insert({ code, expires_at: parsed.data.expires_at })
    .select(INVITE_SELECT)
    .single();
  if (error) throw toPortugueseInviteError(error);
  return data as InviteCode;
}

export async function revokeInviteCode(id: string): Promise<void> {
  const { error } = await getSupabase()
    .from("invite_codes")
    .update({ is_active: false, revoked_at: new Date().toISOString() })
    .eq("id", id);
  if (error) throw toPortugueseInviteError(error);
}

interface InviteSessionResponse {
  session?: { access_token: string; refresh_token: string };
  error?: string;
}

export async function loginDemoWithInvite(code: string): Promise<void> {
  const parsedCode = inviteCodeSchema.safeParse(code);
  if (!parsedCode.success) {
    throw new Error(parsedCode.error.issues[0]?.message ?? "Informe um código de convite válido.");
  }

  const response = await fetch("/api/invites", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action: "demo_login", code: parsedCode.data }),
  });

  const payload = (await response.json().catch(() => ({}))) as InviteSessionResponse;
  if (!response.ok || !payload.session) {
    throw new Error(payload.error || "Código de convite inválido ou expirado.");
  }

  const { error } = await getSupabase().auth.setSession(payload.session);
  if (error) {
    throw new Error("Não foi possível iniciar a sessão de demonstração.");
  }
}

export async function registerWithInvite(
  input: Omit<InviteSignupInput, "action">,
): Promise<void> {
  const parsed = inviteSignupSchema.safeParse({ action: "register", ...input });
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message ?? "Verifique os dados informados.");
  }

  const response = await fetch("/api/invites", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(parsed.data),
  });

  const payload = (await response.json().catch(() => ({}))) as InviteSessionResponse;
  if (!response.ok || !payload.session) {
    throw new Error(payload.error || "Não foi possível criar a conta com este convite.");
  }

  const { error } = await getSupabase().auth.setSession(payload.session);
  if (error) {
    throw new Error("Conta criada, mas não foi possível autenticar automaticamente. Faça login.");
  }
}
