import type { SupabaseClient } from "@supabase/supabase-js";
import { describe, expect, it, vi } from "vitest";
import {
  InMemorySlidingWindowLimiter,
  createPostgresRateLimiter,
  parseWindowToMs,
} from "./_rateLimit";

function mockSupabaseRpc(result: { data?: unknown; error?: unknown }) {
  const rpc = vi.fn().mockResolvedValue(result);
  return {
    client: { rpc } as unknown as SupabaseClient,
    rpc,
  };
}

describe("api/_rateLimit", () => {
  it("converte strings de janela para milissegundos", () => {
    expect(parseWindowToMs("30 s")).toBe(30_000);
    expect(parseWindowToMs("15 m")).toBe(900_000);
    expect(parseWindowToMs("1 h")).toBe(3_600_000);
    expect(parseWindowToMs("invalid")).toBe(3_600_000);
  });

  it("aplica janela deslizante no fallback em memória", async () => {
    const limiter = new InMemorySlidingWindowLimiter(2, 1000);

    const first = await limiter.check("user-1", undefined, 1000);
    const second = await limiter.check("user-1", undefined, 1200);
    const third = await limiter.check("user-1", undefined, 1500);
    const afterWindow = await limiter.check("user-1", undefined, 2100);

    expect(first.allowed).toBe(true);
    expect(second.allowed).toBe(true);
    expect(third.allowed).toBe(false);
    expect(third.remaining).toBe(0);
    expect(afterWindow.allowed).toBe(true);
  });

  it("consulta a RPC check_api_rate_limit no Supabase Postgres quando o cliente é informado", async () => {
    const resetAt = "2027-01-01T14:00:00.000Z";
    const { client, rpc } = mockSupabaseRpc({
      data: [{ allowed: true, remaining: 19, reset_at: resetAt }],
      error: null,
    });

    const limiter = createPostgresRateLimiter({
      action: "nfe_parse",
      maxRequests: 20,
      windowSeconds: 3600,
    });

    const result = await limiter.check("nfe:u1", client);
    expect(rpc).toHaveBeenCalledWith("check_api_rate_limit", {
      p_action: "nfe_parse",
      p_limit: 20,
      p_window_seconds: 3600,
    });
    expect(result).toEqual({
      allowed: true,
      remaining: 19,
      resetAtMs: Date.parse(resetAt),
    });
  });

  it("retorna bloqueado (allowed=false) quando a RPC indica limite excedido", async () => {
    const resetAt = "2027-01-01T14:00:00.000Z";
    const { client } = mockSupabaseRpc({
      data: [{ allowed: false, remaining: 0, reset_at: resetAt }],
      error: null,
    });

    const limiter = createPostgresRateLimiter({
      action: "nfe_parse",
      maxRequests: 2,
      windowSeconds: 3600,
    });

    const result = await limiter.check("nfe:u1", client);
    expect(result.allowed).toBe(false);
    expect(result.remaining).toBe(0);
  });

  it("usa fallback em memória quando a RPC falha ou não há cliente Supabase", async () => {
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
    const { client } = mockSupabaseRpc({
      data: null,
      error: new Error("function check_api_rate_limit does not exist"),
    });

    const limiter = createPostgresRateLimiter({
      action: "nfe_parse",
      maxRequests: 1,
      windowSeconds: 60,
    });

    const first = await limiter.check("nfe:u2", client);
    const second = await limiter.check("nfe:u2", client);
    expect(first.allowed).toBe(true);
    expect(second.allowed).toBe(false);
    expect(warnSpy).toHaveBeenCalledTimes(2);
    warnSpy.mockRestore();

    const noClientLimiter = createPostgresRateLimiter({
      action: "nfe_parse",
      maxRequests: 1,
      windowSeconds: 60,
    });
    expect((await noClientLimiter.check("nfe:u3")).allowed).toBe(true);
    expect((await noClientLimiter.check("nfe:u3")).allowed).toBe(false);
  });
});
