import { afterEach, describe, expect, it, vi } from "vitest";
import { parseNfeUrl } from "./nfeApi";

describe("nfeApi", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("envia Authorization Bearer e normaliza resposta da NFC-e", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          uf: "CE",
          marketName: "Assaí",
          issuedDate: "2026-11-26",
          totalCents: 1500,
          items: [],
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      ),
    );

    const result = await parseNfeUrl(" https://nfce.sefaz.ce.gov.br/test ", "jwt-123");
    expect(fetchSpy).toHaveBeenCalledWith("/api/nfe/parse", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer jwt-123",
      },
      body: JSON.stringify({ url: "https://nfce.sefaz.ce.gov.br/test" }),
    });
    expect(result).toEqual({
      uf: "CE",
      marketName: "Assaí",
      issuedDate: "2026-11-26",
      totalCents: 1500,
      items: [],
    });
  });

  it("converte erro HTTP 429 em mensagem amigável em pt-BR", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(new Response(null, { status: 429 }));

    await expect(parseNfeUrl("https://nfce.sefaz.ce.gov.br/test")).rejects.toThrow(
      /muitas tentativas/i,
    );
  });
});
