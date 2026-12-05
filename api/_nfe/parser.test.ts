import { describe, expect, it } from "vitest";
import {
  buildSefazCeApiRequest,
  NfeParseError,
  parseSefazHtml,
  validateAndDetectSefazUrl,
} from "./parser";

const SAMPLE_SEFAZ_HTML = `
<html><body>
  <div id="u20" class="txtTopo">ASSAI ATACADISTA FORTALEZA</div>
  <div>Emissão: 27/11/2026 14:30:00</div>
  <table>
    <tr id="Item + 1">
      <td>
        <span class="txtTit">SABAO EM PO OMO 1KG</span>
        <span class="Rqtd">Qtde.: 1</span>
        <span class="RUN">UN: KG</span>
        <span class="RvlUnit">Vl. Unit.: 15,90</span>
      </td>
      <td><span class="valor">15,90</span></td>
    </tr>
    <tr id="Item + 2">
      <td>
        <span class="txtTit">BANANA PRATA</span>
        <span class="Rqtd">Qtde.: 2,5</span>
        <span class="RUN">UN: KG</span>
        <span class="RvlUnit">Vl. Unit.: 6,00</span>
      </td>
      <td><span class="valor">15,00</span></td>
    </tr>
  </table>
  <span class="totalNumb txtMax">30,90</span>
</body></html>
`;

describe("SEFAZ CE/BA NFC-e parser (007 / T-05)", () => {
  it("aceita URLs oficiais da SEFAZ-CE e SEFAZ-BA e bloqueia domínios externos (anti-SSRF)", () => {
    expect(validateAndDetectSefazUrl("https://nfce.sefaz.ce.gov.br/pages/ShowNFCe.html?p=123").uf).toBe("CE");
    expect(validateAndDetectSefazUrl("https://nfe.sefaz.ba.gov.br/servicos/nfce/default.aspx?p=123").uf).toBe("BA");

    expect(() => validateAndDetectSefazUrl("http://127.0.0.1/internal")).toThrow(NfeParseError);
    expect(() => validateAndDetectSefazUrl("https://evil.example.com/sefaz")).toThrow(NfeParseError);
  });

  it("extrai mercado, data, total e subitens em centavos inteiros classificando categorias", () => {
    const parsed = parseSefazHtml(SAMPLE_SEFAZ_HTML, "CE");
    expect(parsed.uf).toBe("CE");
    expect(parsed.marketName).toBe("ASSAI ATACADISTA FORTALEZA");
    expect(parsed.issuedDate).toBe("2026-11-27");
    expect(parsed.totalCents).toBe(3090);
    expect(parsed.items).toHaveLength(2);
    expect(parsed.items[0]).toMatchObject({
      description: "SABAO EM PO OMO 1KG",
      item_category: "cleaning",
      quantity: 1,
      unit: "kg",
      unit_price_cents: 1590,
      total_cents: 1590,
    });
    expect(parsed.items[1]).toMatchObject({
      description: "BANANA PRATA",
      item_category: "produce",
      quantity: 2.5,
      unit: "kg",
      unit_price_cents: 600,
      total_cents: 1500,
    });
  });

  it("detecta CAPTCHA sem tentar contornar e retorna erro estruturado", () => {
    const captchaHtml = `<html><body><div class="g-recaptcha" data-sitekey="abc"></div></body></html>`;
    expect(() => parseSefazHtml(captchaHtml, "BA")).toThrow(/CAPTCHA/i);
  });

  it("monta requisição POST correta para a API da SEFAZ-CE (ShowNFCe.html v3, v2 e v1)", () => {
    const v3Url = new URL(
      "http://nfce.sefaz.ce.gov.br/pages/ShowNFCe.html?p=23261106057223052996650260000235271260997020|3|1",
    );
    expect(buildSefazCeApiRequest(v3Url)).toEqual({
      endpoint: "http://nfce.sefaz.ce.gov.br/nfce/api/notasFiscal/qrcodev3/",
      body: {
        chave_acesso: "23261106057223052996650260000235271260997020",
        versao_qrcode: "3",
        tipo_ambiente: "1",
      },
    });

    const v3HomologUrl = new URL(
      "https://nfceh.sefaz.ce.gov.br/pages/ShowNFCe.html?p=23261106057223052996650260000235271260997020%7C3%7C2",
    );
    expect(buildSefazCeApiRequest(v3HomologUrl)).toEqual({
      endpoint: "https://nfceh.sefaz.ce.gov.br/nfce/api/notasFiscal/qrcodev3/",
      body: {
        chave_acesso: "23261106057223052996650260000235271260997020",
        versao_qrcode: "3",
        tipo_ambiente: "2",
      },
    });

    const v2Url = new URL(
      "http://nfce.sefaz.ce.gov.br/pages/ShowNFCe.html?p=23261106057223052996650260000235271260997020|2|1|1|ABCDEF1234",
    );
    expect(buildSefazCeApiRequest(v2Url)).toEqual({
      endpoint: "http://nfce.sefaz.ce.gov.br/nfce/api/notasFiscal/qrcodev2/",
      body: {
        chave_acesso: "23261106057223052996650260000235271260997020",
        versao_qrcode: "2",
        tipo_ambiente: "1",
        identificador_csc: "1",
        codigo_hash: "ABCDEF1234",
      },
    });

    const otherUrl = new URL("https://nfe.sefaz.ba.gov.br/servicos/nfce/default.aspx?p=123");
    expect(buildSefazCeApiRequest(otherUrl)).toBeNull();
  });

  it("interpreta fragmento HTML real retornado pela API da SEFAZ-CE (com <strong>, &nbsp; e preços com 1 casa decimal)", () => {
    const realSefazCeFragment = `
      <div data-role="content">
        <div class="txtCenter">
          <div class="txtTopo" id="u20">SENDAS DISTRIBUIDORA S/A</div>
          <div class="text">CNPJ:06.057.223/0529-96</div>
        </div>
        <table id="tabResult">
          <tr id="Item + 1">
            <td valign="top">
              <span class="txtTit">CEBOLA NAC kg</span>
              <span class="RCod">(Código:7832)</span>
              <span class="Rqtd"><strong>Qtde.:</strong>1,57</span>
              <span class="RUN"><strong>UN: </strong>Kg</span>
              <span class="RvlUnit"><strong>Vl. Unit.:</strong>&nbsp;9,49</span>
            </td>
            <td class="txtTit noWrap" valign="top" align="right">
              Vl. Total<span class="valor">14,89</span>
            </td>
          </tr>
          <tr id="Item + 2">
            <td valign="top">
              <span class="txtTit">ALHO A GRANEL kg</span>
              <span class="RCod">(Código:8123)</span>
              <span class="Rqtd"><strong>Qtde.:</strong>0,31</span>
              <span class="RUN"><strong>UN: </strong>Kg</span>
              <span class="RvlUnit"><strong>Vl. Unit.:</strong>&nbsp;9,7</span>
            </td>
            <td class="txtTit noWrap" valign="top" align="right">
              Vl. Total<span class="valor">3,00</span>
            </td>
          </tr>
        </table>
        <div id="linhaTotal"><label>Valor total R$:</label><span class="totalNumb">317,61</span></div>
        <div id="linhaTotal"><label>Descontos R$:</label><span class="totalNumb">2,48</span></div>
        <div class="linhaShade" id="linhaTotal"><label>Valor a pagar R$:</label><span class="totalNumb txtMax">315,13</span></div>
        <li>
          <strong> Emissão: </strong>26/11/2026 20:49:28- Via Consumidor
        </li>
      </div>
    `;

    const parsed = parseSefazHtml(realSefazCeFragment, "CE");
    expect(parsed.marketName).toBe("SENDAS DISTRIBUIDORA S/A");
    expect(parsed.issuedDate).toBe("2026-11-26");
    expect(parsed.totalCents).toBe(31513);
    expect(parsed.items).toHaveLength(2);
    expect(parsed.items[0]).toMatchObject({
      description: "CEBOLA NAC kg",
      quantity: 1.57,
      unit: "kg",
      unit_price_cents: 949,
      total_cents: 1489,
    });
    expect(parsed.items[1]).toMatchObject({
      description: "ALHO A GRANEL kg",
      quantity: 0.31,
      unit: "kg",
      unit_price_cents: 970,
      total_cents: 300,
    });
  });
});
