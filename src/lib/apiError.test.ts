import { describe, expect, it } from "vitest";
import { z } from "zod";
import {
  getFriendlyErrorMessage,
  mapPostgrestError,
  parseApiErrorResponse,
} from "./apiError";

describe("apiError helpers", () => {
  it("mapeia códigos conhecidos do PostgREST sem vazar mensagens técnicas", () => {
    const uniqueErr = mapPostgrestError(
      { code: "23505" },
      { fallback: "Falha genérica.", unique: "Registro duplicado." },
    );
    expect(uniqueErr.message).toBe("Registro duplicado.");

    const fkErr = mapPostgrestError(
      { code: "23503" },
      { fallback: "Falha genérica.", foreignKey: "Item em uso." },
    );
    expect(fkErr.message).toBe("Item em uso.");

    const checkErr = mapPostgrestError(
      { code: "23514" },
      { fallback: "Falha genérica.", check: "Dados inválidos." },
    );
    expect(checkErr.message).toBe("Dados inválidos.");

    const rlsErr = mapPostgrestError({ code: "42501" }, { fallback: "Falha genérica." });
    expect(rlsErr.message).toMatch(/não tem permissão/i);

    const notFoundErr = mapPostgrestError(
      { code: "PGRST116" },
      { fallback: "Falha genérica.", notFound: "Não encontrado." },
    );
    expect(notFoundErr.message).toBe("Não encontrado.");

    const unknownErr = mapPostgrestError({ code: "XX000" }, { fallback: "Falha genérica." });
    expect(unknownErr.message).toBe("Falha genérica.");
  });

  it("trata ZodError, TypeError de rede e fallback em getFriendlyErrorMessage", () => {
    const zodResult = z.string().min(5, "Mínimo de 5 caracteres.").safeParse("abc");
    expect(zodResult.success).toBe(false);
    if (!zodResult.success) {
      expect(getFriendlyErrorMessage(zodResult.error, "Erro.")).toBe("Mínimo de 5 caracteres.");
    }

    expect(getFriendlyErrorMessage(new TypeError("Failed to fetch"), "Erro.")).toMatch(
      /sem conexão com o servidor/i,
    );
    expect(getFriendlyErrorMessage(new Error("Mensagem clara"), "Erro.")).toBe("Mensagem clara");
    expect(getFriendlyErrorMessage(null, "Erro padrão")).toBe("Erro padrão");
  });

  it("extrai mensagem de erro HTTP de JSON ou mapeia por status", async () => {
    const jsonResp = new Response(JSON.stringify({ error: "Limite atingido." }), {
      status: 429,
      headers: { "Content-Type": "application/json" },
    });
    expect((await parseApiErrorResponse(jsonResp, "Falha.")).message).toBe("Limite atingido.");

    const plainResp = new Response("Internal error", { status: 504 });
    expect((await parseApiErrorResponse(plainResp, "Falha.")).message).toMatch(
      /demorou para responder/i,
    );

    const unknownResp = new Response(null, { status: 418 });
    expect((await parseApiErrorResponse(unknownResp, "Falha personalizada.")).message).toBe(
      "Falha personalizada.",
    );
  });
});
