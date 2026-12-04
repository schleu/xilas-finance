import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Bank } from "@/features/banks/api/banksApi";
import type { Category } from "@/features/categories/api/categoriesApi";
import { CsvImportDialog } from "./CsvImportDialog";

const insertMock = vi.fn();
const selectMock = vi.fn();

vi.mock("@/lib/supabase", () => ({
  getSupabase: () => ({
    from: () => ({
      insert: (rows: unknown[]) => {
        insertMock(rows);
        return {
          select: () => selectMock(rows),
        };
      },
    }),
  }),
}));

const categories: Category[] = [
  {
    id: "11111111-1111-4111-8111-111111111111",
    user_id: "u1",
    name: "Fixa",
    is_default: true,
    created_at: "2026-11-27T00:00:00Z",
  },
  {
    id: "33333333-3333-4333-8333-333333333333",
    user_id: "u1",
    name: "Variável",
    is_default: true,
    created_at: "2026-11-27T00:00:00Z",
  },
];

const banks: Bank[] = [
  {
    id: "44444444-4444-4444-8444-444444444444",
    user_id: "u1",
    name: "Banco do Brasil",
    has_debit_account: true,
    agency: "0001",
    account_number: "12345-6",
    has_credit_card: false,
    credit_card_label: null,
    credit_card_due_day: null,
    created_at: "2026-11-27T00:00:00Z",
    updated_at: "2026-11-27T00:00:00Z",
  },
];

const FULL_SAMPLE_CSV = [
  "descricao;empresa;categoria;valor;vencimento;tipo_pagamento;status;banco",
  "Internet fibra;Vivo;Fixa;100;26/11/2026;pix;paga;",
  "Internet fibra;Vivo;Variável;40;26/10/2026;pix;paga;",
  "Gás encanado;Ultragaz;Variável;R$\u00A021,22;10/12/2026;debito;Pago;Banco do brasil",
  "Gás encanado;Ultragaz;Variável;\u00A050,24;10/01/2027;debito;pendente;Banco do brasil",
  "Água;Cacege;Variável;R$169.27;07/12/2026;debito;pendente;Banco do brasil",
  "Água;Cacege;Variável;R$234.83;31/10/2026;debito;pendente;Banco do brasil",
  "Luz;Enel;Variável;188.56;01/12/2026;debito;pendente;Banco do brasil",
  "Luz;Enel;Variável;240,76;01/12/2026;debito;pendente;Banco do brasil",
].join("\r\n");

describe("CsvImportDialog (010 / bulk insert consistency)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    selectMock.mockImplementation((rows: unknown[]) =>
      Promise.resolve({
        data: rows.map((_, i) => ({ id: `id-${i}` })),
        error: null,
      }),
    );
  });

  it("envia todos os 8 registros com chaves homogêneas para o Supabase ao importar o arquivo de exemplo", async () => {
    const user = userEvent.setup();
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });

    render(
      <QueryClientProvider client={queryClient}>
        <CsvImportDialog
          open
          mode="bills"
          categories={categories}
          banks={banks}
          onClose={vi.fn()}
        />
      </QueryClientProvider>,
    );

    const file = new File([FULL_SAMPLE_CSV], "modelo-despesas.csv", { type: "text/csv" });
    // Polyfill File.arrayBuffer for jsdom if missing
    if (typeof file.arrayBuffer !== "function") {
      Object.defineProperty(file, "arrayBuffer", {
        value: async () => new TextEncoder().encode(FULL_SAMPLE_CSV).buffer,
      });
    }

    const input = screen.getByLabelText(/arquivo \(csv, xls ou xlsx\)/i);
    await user.upload(input, file);

    const confirmBtn = await screen.findByRole("button", { name: /confirmar importação \(8\)/i });
    await user.click(confirmBtn);

    await waitFor(() => {
      expect(insertMock).toHaveBeenCalledTimes(1);
    });

    const sentRows = insertMock.mock.calls[0]![0] as Array<Record<string, unknown>>;
    expect(sentRows).toHaveLength(8);

    // Garante que todas as linhas possuem exatamente as mesmas chaves (evita erro/drop no PostgREST)
    const firstKeys = Object.keys(sentRows[0]!).sort();
    for (const row of sentRows) {
      expect(Object.keys(row).sort()).toEqual(firstKeys);
    }

    expect(await screen.findByText(/8 registro\(s\) importado\(s\) com sucesso/i)).toBeInTheDocument();
  });
});
