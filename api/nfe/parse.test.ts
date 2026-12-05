import type { SupabaseClient } from "@supabase/supabase-js";
import { describe, expect, it, vi } from "vitest";
import { createNfeParseHandler, type NfeHttpResponse } from "./parse";

function createMockSupabase(): SupabaseClient {
  return {
    auth: {
      getUser: vi.fn().mockResolvedValue({
        data: { user: { id: "user-1" } },
        error: null,
      }),
    },
  } as unknown as SupabaseClient;
}

function createMockRes() {
  let statusCode = 0;
  let body: unknown;
  const res: NfeHttpResponse = {
    status(code: number) {
      statusCode = code;
      return res;
    },
    json(payload: unknown) {
      body = payload;
    },
  };
  return { res, getStatus: () => statusCode, getBody: () => body };
}

const SEFAZ_CE_XML_FRAGMENT = `
<div data-role="content">
  <div class="txtTopo" id="u20">SENDAS DISTRIBUIDORA S/A</div>
  <table id="tabResult">
    <tr id="Item + 1">
      <td>
        <span class="txtTit">CEBOLA NAC kg</span>
        <span class="Rqtd"><strong>Qtde.:</strong>1,57</span>
        <span class="RUN"><strong>UN: </strong>Kg</span>
        <span class="RvlUnit"><strong>Vl. Unit.:</strong>&nbsp;9,49</span>
      </td>
      <td><span class="valor">14,89</span></td>
    </tr>
  </table>
  <div class="linhaShade" id="linhaTotal">
    <label>Valor a pagar R$:</label>
    <span class="totalNumb txtMax">315,13</span>
  </div>
  <li><strong> Emissão: </strong>26/11/2026 20:49:28- Via Consumidor</li>
</div>
`;

describe("POST /api/nfe/parse — SEFAZ-CE ShowNFCe.html (007 / US-4)", () => {
  it("consulta a API JSON qrcodev3 da SEFAZ-CE ao receber link ShowNFCe.html com pipes", async () => {
    const fetchFn = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ xml: SEFAZ_CE_XML_FRAGMENT }),
      text: async () => JSON.stringify({ xml: SEFAZ_CE_XML_FRAGMENT }),
    } as unknown as Response);

    const handler = createNfeParseHandler({
      createUserSupabase: () => createMockSupabase(),
      fetchFn,
    });

    const { res, getStatus, getBody } = createMockRes();
    await handler(
      {
        method: "POST",
        headers: { authorization: "Bearer valid-jwt" },
        body: {
          url: "http://nfce.sefaz.ce.gov.br/pages/ShowNFCe.html?p=23261106057223052996650260000235271260997020|3|1",
        },
      },
      res,
    );

    expect(getStatus()).toBe(200);
    expect(fetchFn).toHaveBeenCalledTimes(1);
    const [calledUrl, calledInit] = fetchFn.mock.calls[0] as [string, RequestInit];
    expect(calledUrl).toBe("http://nfce.sefaz.ce.gov.br/nfce/api/notasFiscal/qrcodev3/");
    expect(calledInit.method).toBe("POST");
    expect(JSON.parse(String(calledInit.body))).toEqual({
      chave_acesso: "23261106057223052996650260000235271260997020",
      versao_qrcode: "3",
      tipo_ambiente: "1",
    });

    expect(getBody()).toMatchObject({
      uf: "CE",
      marketName: "SENDAS DISTRIBUIDORA S/A",
      issuedDate: "2026-11-26",
      totalCents: 31513,
      items: [
        {
          description: "CEBOLA NAC kg",
          quantity: 1.57,
          unit: "kg",
          unit_price_cents: 949,
          total_cents: 1489,
        },
      ],
    });
  });

  it("retorna erro 422 estruturado quando a API da SEFAZ-CE responde com campo erro", async () => {
    const fetchFn = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ erro: "NFC-e não encontrada na base de dados." }),
    } as unknown as Response);

    const handler = createNfeParseHandler({
      createUserSupabase: () => createMockSupabase(),
      fetchFn,
    });

    const { res, getStatus, getBody } = createMockRes();
    await handler(
      {
        method: "POST",
        headers: { authorization: "Bearer valid-jwt" },
        body: {
          url: "http://nfce.sefaz.ce.gov.br/pages/ShowNFCe.html?p=23261106057223052996650260000235271260997020|3|1",
        },
      },
      res,
    );

    expect(getStatus()).toBe(422);
    expect(getBody()).toMatchObject({ code: "UNSUPPORTED_FORMAT" });
  });
});
