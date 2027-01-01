import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export function extractBearerToken(
  headers: Record<string, string | string[] | undefined>,
): string | null {
  const raw = headers.authorization ?? headers.Authorization;
  const header = Array.isArray(raw) ? raw[0] : raw;
  if (!header) return null;
  const match = /^Bearer\s+(.+)$/i.exec(header.trim());
  return match?.[1]?.trim() || null;
}

export function createUserSupabase(jwt: string): SupabaseClient {
  const url = process.env.FINANCE_SUPABASE_URL ?? process.env.VITE_FINANCE_SUPABASE_URL;
  const anonKey =
    process.env.FINANCE_SUPABASE_ANON_KEY ?? process.env.VITE_FINANCE_SUPABASE_ANON_KEY;
  if (!url || !anonKey) {
    throw new Error("Configuração Supabase ausente no servidor.");
  }
  return createClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { headers: { Authorization: `Bearer ${jwt}` } },
  });
}
