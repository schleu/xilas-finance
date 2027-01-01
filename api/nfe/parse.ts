import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import { createUserSupabase as defaultCreateUserSupabase, extractBearerToken } from "../_auth.js";
import { createPostgresRateLimiter, type ApiRateLimiter } from "../_rateLimit.js";
import {
  buildSefazCeApiRequest,
  NfeParseError,
  parseSefazHtml,
  validateAndDetectSefazUrl,
} from "../_nfe/parser.js";

export interface NfeHttpRequest {
  method?: string;
  headers: Record<string, string | string[] | undefined>;
  body?: unknown;
}

export interface NfeHttpResponse {
  status(code: number): NfeHttpResponse;
  json(payload: unknown): void;
}

const bodySchema = z.object({
  url: z.string().trim().url("Informe uma URL válida."),
});

const defaultNfeRateLimiter = createPostgresRateLimiter({ action: "nfe_parse" });

function parseRequestBody(body: unknown): unknown {
  if (typeof body !== "string") return body;
  try {
    return JSON.parse(body);
  } catch {
    return null;
  }
}

export function createNfeParseHandler(deps?: {
  createUserSupabase?: (jwt: string) => SupabaseClient;
  fetchFn?: typeof fetch;
  rateLimiter?: ApiRateLimiter;
}) {
  const createUserSupabase = deps?.createUserSupabase ?? defaultCreateUserSupabase;
  const fetchFn = deps?.fetchFn ?? fetch;
  const rateLimiter = deps?.rateLimiter ?? defaultNfeRateLimiter;

  return async function handler(req: NfeHttpRequest, res: NfeHttpResponse): Promise<void> {
    if (req.method !== "POST") {
      res.status(405).json({ error: "Método não permitido. Use POST." });
      return;
    }

    const jwt = extractBearerToken(req.headers);
    if (!jwt) {
      res.status(401).json({ error: "Sessão ausente." });
      return;
    }

    let supabase: SupabaseClient;
    try {
      supabase = createUserSupabase(jwt);
    } catch {
      res.status(500).json({ error: "Configuração do servidor incompleta." });
      return;
    }

    const { data: userData, error: authError } = await supabase.auth.getUser(jwt);
    if (authError || !userData.user) {
      res.status(401).json({ error: "Sessão inválida." });
      return;
    }

    const limit = await rateLimiter.check(`nfe:${userData.user.id}`, supabase);
    if (!limit.allowed) {
      res.status(429).json({
        error: "Você atingiu o limite de importações de NFC-e por hora. Tente novamente mais tarde.",
        code: "RATE_LIMITED",
      });
      return;
    }

    const parsedBody = bodySchema.safeParse(parseRequestBody(req.body));
    if (!parsedBody.success) {
      res.status(400).json({ error: "Informe uma URL válida da NF-e/NFC-e." });
      return;
    }

    try {
      const { url, uf } = validateAndDetectSefazUrl(parsedBody.data.url);
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 10_000);
      try {
        const sefazCeApi = uf === "CE" ? buildSefazCeApiRequest(url) : null;
        let html: string;

        if (sefazCeApi) {
          const response = await fetchFn(sefazCeApi.endpoint, {
            method: "POST",
            headers: {
              "Content-Type": "application/json;charset=UTF-8",
              Accept: "application/json, text/plain, */*",
              "User-Agent": "XilasFinance/1.0",
            },
            body: JSON.stringify(sefazCeApi.body),
            signal: controller.signal,
          });
          if (!response.ok) {
            throw new NfeParseError(
              "FETCH_FAILED",
              "Não foi possível consultar a página da SEFAZ no momento.",
              502,
            );
          }
          const payload = (await response.json()) as {
            xml?: unknown;
            erro?: unknown;
          };
          if (typeof payload.xml === "string" && payload.xml.trim().length > 0) {
            html = payload.xml.slice(0, 500_000);
          } else if (typeof payload.erro === "string" && payload.erro.trim().length > 0) {
            throw new NfeParseError(
              "UNSUPPORTED_FORMAT",
              "A SEFAZ-CE não retornou os itens para esta NFC-e. Verifique o link ou cadastre manualmente.",
              422,
            );
          } else {
            throw new NfeParseError(
              "UNSUPPORTED_FORMAT",
              "Não foi possível reconhecer os itens nesta página da SEFAZ. Você pode cadastrar manualmente.",
              422,
            );
          }
        } else {
          const response = await fetchFn(url.toString(), {
            method: "GET",
            headers: { "User-Agent": "XilasFinance/1.0" },
            signal: controller.signal,
          });
          if (!response.ok) {
            throw new NfeParseError(
              "FETCH_FAILED",
              "Não foi possível consultar a página da SEFAZ no momento.",
              502,
            );
          }
          html = (await response.text()).slice(0, 500_000);
        }

        const result = parseSefazHtml(html, uf);
        res.status(200).json(result);
      } finally {
        clearTimeout(timer);
      }
    } catch (err) {
      if (err instanceof NfeParseError) {
        res.status(err.statusCode).json({ error: err.message, code: err.code });
        return;
      }
      if (err instanceof Error && err.name === "AbortError") {
        res.status(504).json({
          error: "A consulta à SEFAZ demorou demais. Tente novamente em instantes.",
          code: "FETCH_FAILED",
        });
        return;
      }
      res.status(502).json({
        error: "Não foi possível consultar a SEFAZ. Você pode cadastrar os itens manualmente.",
        code: "FETCH_FAILED",
      });
    }
  };
}

export default createNfeParseHandler();
