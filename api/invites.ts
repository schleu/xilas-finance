import { createClient } from "@supabase/supabase-js";
import { inviteRequestSchema } from "../src/features/invites/schemas/inviteSchemas.js";
import { SlidingWindowRateLimiter } from "./_llm/rateLimit.js";

const inviteRateLimiter = new SlidingWindowRateLimiter(20, 60 * 60 * 1000);

interface ApiRequest {
  method?: string;
  headers: Record<string, string | string[] | undefined>;
  body?: unknown;
}

interface ApiResponse {
  status(code: number): ApiResponse;
  json(body: unknown): void;
  setHeader?(name: string, value: string): void;
}

export interface InviteRow {
  id: string;
  code: string;
  is_active: boolean;
  demo_uses: number;
  signup_uses: number;
  expires_at?: string | null;
}

export interface InvitesHandlerDeps {
  findActiveInvite: (code: string) => Promise<InviteRow | null>;
  incrementInviteUsage: (
    id: string,
    field: "demo_uses" | "signup_uses",
    current: number,
  ) => Promise<void>;
  signInDemoUser: () => Promise<{ access_token: string; refresh_token: string }>;
  createAndSignInUser: (input: {
    display_name: string;
    email: string;
    password: string;
  }) => Promise<{ access_token: string; refresh_token: string }>;
}

function defaultDeps(): InvitesHandlerDeps {
  const url = process.env.FINANCE_SUPABASE_URL || process.env.VITE_FINANCE_SUPABASE_URL;
  const serviceRoleKey = process.env.FINANCE_SUPABASE_SERVICE_ROLE_KEY;
  const anonKey =
    process.env.FINANCE_SUPABASE_ANON_KEY || process.env.VITE_FINANCE_SUPABASE_ANON_KEY;
  const demoEmail = (
    process.env.FINANCE_DEMO_USER_EMAIL || "seuze@demo.xilas.local"
  ).toLowerCase();
  const demoPassword = process.env.FINANCE_DEMO_USER_PASSWORD;

  if (!url || !serviceRoleKey) {
    throw new Error("Configuração de convites ausente no servidor.");
  }

  const adminClient = createClient(url, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const authClient = createClient(url, anonKey || serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  return {
    async findActiveInvite(code) {
      const { data, error } = await adminClient
        .from("invite_codes")
        .select("id, code, is_active, demo_uses, signup_uses, expires_at")
        .eq("code", code)
        .eq("is_active", true)
        .maybeSingle();
      if (error) {
        throw new Error("Não foi possível consultar o código de convite.");
      }
      return (data as InviteRow | null) ?? null;
    },

    async incrementInviteUsage(id, field, current) {
      await adminClient
        .from("invite_codes")
        .update({ [field]: current + 1 })
        .eq("id", id);
    },

    async signInDemoUser() {
      if (demoPassword) {
        const { data, error } = await authClient.auth.signInWithPassword({
          email: demoEmail,
          password: demoPassword,
        });
        if (!error && data.session) {
          return {
            access_token: data.session.access_token,
            refresh_token: data.session.refresh_token,
          };
        }
      }

      // Fallback via admin magiclink + verifyOtp (works even if demo password env is unset or rotated)
      const { data: linkData, error: linkError } = await adminClient.auth.admin.generateLink({
        type: "magiclink",
        email: demoEmail,
      });

      const hashedToken = linkData?.properties?.hashed_token;
      if (linkError || !hashedToken) {
        throw new Error("Não foi possível iniciar a sessão do usuário Seu Zé.");
      }

      const { data: verified, error: verifyError } = await authClient.auth.verifyOtp({
        token_hash: hashedToken,
        type: "magiclink",
      });

      if (verifyError || !verified.session) {
        throw new Error("Não foi possível iniciar a sessão do usuário Seu Zé.");
      }

      return {
        access_token: verified.session.access_token,
        refresh_token: verified.session.refresh_token,
      };
    },

    async createAndSignInUser({ display_name, email, password }) {
      const { error: createError } = await adminClient.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: { display_name },
      });
      if (createError) {
        if (/already|registered|exists/i.test(createError.message)) {
          throw new Error("Já existe uma conta cadastrada com este e-mail.");
        }
        throw new Error("Não foi possível criar sua conta. Tente novamente.");
      }

      const { data: signInData, error: signInError } = await authClient.auth.signInWithPassword({
        email,
        password,
      });
      if (signInError || !signInData.session) {
        throw new Error("Conta criada, mas não foi possível iniciar sessão automaticamente.");
      }
      return {
        access_token: signInData.session.access_token,
        refresh_token: signInData.session.refresh_token,
      };
    },
  };
}

function getClientKey(headers: Record<string, string | string[] | undefined>): string {
  const forwarded = headers["x-forwarded-for"];
  const raw = Array.isArray(forwarded) ? forwarded[0] : forwarded;
  return `invites:${(raw || "unknown").split(",")[0]?.trim() || "unknown"}`;
}

export function createInvitesHandler(depsFactory: () => InvitesHandlerDeps = defaultDeps) {
  return async function invitesHandler(req: ApiRequest, res: ApiResponse) {
    if (req.method !== "POST") {
      res.status(405).json({ error: "Método não permitido." });
      return;
    }

    const limit = inviteRateLimiter.check(getClientKey(req.headers));
    if (!limit.allowed) {
      res.status(429).json({ error: "Muitas tentativas. Aguarde um instante e tente novamente." });
      return;
    }

    const rawBody = typeof req.body === "string" ? safeJsonParse(req.body) : req.body;
    const parsed = inviteRequestSchema.safeParse(rawBody);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Dados inválidos." });
      return;
    }

    try {
      const deps = depsFactory();
      const invite = await deps.findActiveInvite(parsed.data.code);
      if (!invite || !invite.is_active) {
        res.status(403).json({ error: "Código de convite inválido ou revogado." });
        return;
      }

      if (invite.expires_at && Date.parse(invite.expires_at) <= Date.now()) {
        res.status(403).json({ error: "Este código de convite expirou." });
        return;
      }

      if (parsed.data.action === "demo_login") {
        const session = await deps.signInDemoUser();
        await deps.incrementInviteUsage(invite.id, "demo_uses", invite.demo_uses);
        res.status(200).json({ session, mode: "demo" });
        return;
      }

      const session = await deps.createAndSignInUser({
        display_name: parsed.data.display_name,
        email: parsed.data.email,
        password: parsed.data.password,
      });
      await deps.incrementInviteUsage(invite.id, "signup_uses", invite.signup_uses);
      res.status(201).json({ session, mode: "register" });
    } catch (error) {
      const message =
        error instanceof Error && error.message
          ? error.message
          : "Não foi possível processar o convite.";
      res.status(400).json({ error: message });
    }
  };
}

function safeJsonParse(input: string): unknown {
  try {
    return JSON.parse(input);
  } catch {
    return null;
  }
}

export default createInvitesHandler();
