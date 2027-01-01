import type { BillItemInput } from "@/features/bills/schemas/billItemSchema";
import { parseApiErrorResponse } from "@/lib/apiError";

export interface ParsedNfeResponse {
  uf?: "CE" | "BA";
  marketName: string | null;
  issuedDate: string | null;
  totalCents: number | null;
  items: BillItemInput[];
}

export async function parseNfeUrl(
  url: string,
  accessToken?: string,
): Promise<ParsedNfeResponse> {
  const response = await fetch("/api/nfe/parse", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
    },
    body: JSON.stringify({ url: url.trim() }),
  });

  if (!response.ok) {
    throw await parseApiErrorResponse(response, "Não foi possível importar os dados da NFC-e.");
  }

  const data = (await response.json()) as Partial<ParsedNfeResponse>;
  return {
    uf: data.uf,
    marketName: data.marketName ?? null,
    issuedDate: data.issuedDate ?? null,
    totalCents: typeof data.totalCents === "number" ? data.totalCents : null,
    items: Array.isArray(data.items) ? data.items : [],
  };
}
