import type { SupabaseClient } from "@supabase/supabase-js";

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetAtMs: number;
}

export interface ApiRateLimiter {
  check(key: string, supabase?: SupabaseClient): Promise<RateLimitResult>;
}

const DEFAULT_MAX_REQUESTS = 20;
const DEFAULT_WINDOW_SECONDS = 3600;
const DEFAULT_WINDOW_MS = DEFAULT_WINDOW_SECONDS * 1000;

export function parseWindowToMs(window: string): number {
  const match = /^\s*(\d+)\s*(ms|s|m|h|d)\s*$/i.exec(window);
  if (!match) return DEFAULT_WINDOW_MS;
  const amount = Number(match[1]);
  const unit = match[2]!.toLowerCase();
  if (!Number.isFinite(amount) || amount <= 0) return DEFAULT_WINDOW_MS;
  switch (unit) {
    case "ms":
      return amount;
    case "s":
      return amount * 1000;
    case "m":
      return amount * 60 * 1000;
    case "h":
      return amount * 60 * 60 * 1000;
    case "d":
      return amount * 24 * 60 * 60 * 1000;
    default:
      return DEFAULT_WINDOW_MS;
  }
}

export class InMemorySlidingWindowLimiter implements ApiRateLimiter {
  private readonly hits = new Map<string, number[]>();
  private readonly maxRequests: number;
  private readonly windowMs: number;

  constructor(maxRequests = DEFAULT_MAX_REQUESTS, windowMs = DEFAULT_WINDOW_MS) {
    this.maxRequests = maxRequests;
    this.windowMs = windowMs;
  }

  async check(key: string, _supabase?: SupabaseClient, nowMs: number = Date.now()): Promise<RateLimitResult> {
    void _supabase;
    const cutoff = nowMs - this.windowMs;
    const recent = (this.hits.get(key) ?? []).filter((ts) => ts > cutoff);

    if (recent.length >= this.maxRequests) {
      const oldest = recent[0] ?? nowMs;
      this.hits.set(key, recent);
      return {
        allowed: false,
        remaining: 0,
        resetAtMs: oldest + this.windowMs,
      };
    }

    recent.push(nowMs);
    this.hits.set(key, recent);
    return {
      allowed: true,
      remaining: Math.max(0, this.maxRequests - recent.length),
      resetAtMs: (recent[0] ?? nowMs) + this.windowMs,
    };
  }

  reset() {
    this.hits.clear();
  }
}

export interface CreatePostgresRateLimiterOptions {
  action?: string;
  maxRequests?: number;
  windowSeconds?: number;
  env?: Record<string, string | undefined>;
  fallbackLimiter?: InMemorySlidingWindowLimiter;
}

interface RateLimitRpcRow {
  allowed: boolean;
  remaining: number;
  reset_at: string;
}

export function createPostgresRateLimiter(
  options: CreatePostgresRateLimiterOptions = {},
): ApiRateLimiter {
  const env = options.env ?? process.env;
  const parsedEnvMax = Number(env.FINANCE_API_RATE_LIMIT_MAX);
  const maxRequests =
    options.maxRequests ??
    (Number.isFinite(parsedEnvMax) && parsedEnvMax > 0
      ? Math.floor(parsedEnvMax)
      : DEFAULT_MAX_REQUESTS);

  const parsedEnvWindow = Number(env.FINANCE_API_RATE_LIMIT_WINDOW_SECONDS);
  const windowSeconds =
    options.windowSeconds ??
    (Number.isFinite(parsedEnvWindow) && parsedEnvWindow > 0
      ? Math.floor(parsedEnvWindow)
      : DEFAULT_WINDOW_SECONDS);

  const action = options.action?.trim() || "api_default";
  const fallback =
    options.fallbackLimiter ?? new InMemorySlidingWindowLimiter(maxRequests, windowSeconds * 1000);

  return {
    async check(key: string, supabase?: SupabaseClient): Promise<RateLimitResult> {
      if (!supabase) {
        return fallback.check(key);
      }

      try {
        const { data, error } = await supabase.rpc("check_api_rate_limit", {
          p_action: action,
          p_limit: maxRequests,
          p_window_seconds: windowSeconds,
        });

        if (error) {
          throw error;
        }

        const row = (Array.isArray(data) ? data[0] : data) as RateLimitRpcRow | undefined;
        if (!row || typeof row.allowed !== "boolean") {
          throw new Error("Unexpected RPC response format.");
        }

        const resetMs = Date.parse(row.reset_at);
        return {
          allowed: row.allowed,
          remaining: Number.isFinite(Number(row.remaining)) ? Math.max(0, Number(row.remaining)) : 0,
          resetAtMs: Number.isFinite(resetMs) ? resetMs : Date.now() + windowSeconds * 1000,
        };
      } catch (error) {
        console.warn(
          "Supabase Postgres rate limit unavailable; using in-memory fallback.",
          error instanceof Error ? error.message : String(error),
        );
        return fallback.check(key);
      }
    },
  };
}
