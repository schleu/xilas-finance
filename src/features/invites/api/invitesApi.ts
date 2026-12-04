import type { PostgrestError } from "@supabase/supabase-js";
import {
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
  created_at: string;
}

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
    .select("id, code, created_by, is_active, demo_uses, signup_uses, revoked_at, created_at")
    .order("created_at", { ascending: false });
  if (error) throw toPortugueseInviteError(error);
  return (data ?? []) as InviteCode[];
}

export async function createInviteCode(): Promise<InviteCode> {
  const code = generateRandomCode();
  const { data, error } = await getSupabase()
    .from("invite_codes")
    .insert({ code })
    .select("id, code, created_by, is_active, demo_uses, signup_uses, revoked_at, created_at")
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
  const normalizedCode = inviteCodeSchema.parse(code);
  const response = await fetch("/api/invites", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action: "demo_login", code: normalizedCode }),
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
  const parsed = inviteSignupSchema.parse({ action: "register", ...input });
  const response = await fetch("/api/invites", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(parsed),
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
