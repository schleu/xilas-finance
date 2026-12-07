import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import * as useAuthModule from "@/features/auth/hooks/useAuth";
import * as billItemsApi from "@/features/bills/api/billItemsApi";
import * as billsApi from "@/features/bills/api/billsApi";
import * as categoriesApi from "@/features/categories/api/categoriesApi";
import * as storesApi from "@/features/stores/api/storesApi";
import { NfceImportPage } from "./NfceImportPage";

vi.mock("@/features/auth/hooks/useAuth", () => ({
  useAuth: vi.fn(),
}));
vi.mock("@/features/categories/api/categoriesApi", () => ({
  listCategories: vi.fn(),
}));
vi.mock("@/features/stores/api/storesApi", () => ({
  listStores: vi.fn(),
}));
vi.mock("@/features/bills/api/billsApi", () => ({
  createBill: vi.fn(),
}));
vi.mock("@/features/bills/api/billItemsApi", () => ({
  replaceBillItems: vi.fn(),
}));

describe("NfceImportPage (Spec 032 / US-2 e US-3)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useAuthModule.useAuth).mockReturnValue({
      session: { access_token: "tok", user: { id: "u1" } },
    } as unknown as ReturnType<typeof useAuthModule.useAuth>);
    vi.mocked(categoriesApi.listCategories).mockResolvedValue([
      {
        id: "11111111-1111-4111-8111-111111111111",
        user_id: "u1",
        name: "Supermercado",
        is_default: true,
        created_at: "2026-12-01T00:00:00Z",
      },
    ]);
    vi.mocked(storesApi.listStores).mockResolvedValue([
      {
        id: "22222222-2222-4222-8222-222222222222",
        user_id: "u1",
        name: "Assaí",
        store_type: "physical",
        store_subtype: "supermarket",
        is_default: true,
        created_at: "2026-12-01T00:00:00Z",
      },
    ]);
    vi.mocked(billsApi.createBill).mockResolvedValue({
      id: "bill-nfce-1",
    } as unknown as Awaited<ReturnType<typeof billsApi.createBill>>);
    vi.mocked(billItemsApi.replaceBillItems).mockResolvedValue(undefined);
  });

  it("importa URL da NFC-e, exibe tabela de itens com editar/deletar e salva como Pago na data da compra", async () => {
    const user = userEvent.setup();
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        marketName: "Assaí",
        issuedDate: "2026-12-05",
        totalCents: 3500,
        items: [
          {
            description: "Arroz 5kg",
            item_category: "food",
            quantity: 1,
            unit: "un",
            unit_price_cents: 2500,
            total_cents: 2500,
          },
          {
            description: "Detergente",
            item_category: "cleaning",
            quantity: 2,
            unit: "un",
            unit_price_cents: 500,
            total_cents: 1000,
          },
        ],
      }),
    } as Response);

    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter>
          <NfceImportPage />
        </MemoryRouter>
      </QueryClientProvider>,
    );

    await user.type(
      screen.getByLabelText(/url da nfc-e/i),
      "https://nfce.sefaz.ce.gov.br/nota/123",
    );
    await user.click(screen.getByRole("button", { name: /importar url/i }));

    expect(await screen.findByText("Arroz 5kg")).toBeInTheDocument();
    expect(screen.getByText("Detergente")).toBeInTheDocument();
    expect(screen.getByText(/status: pago/i)).toBeInTheDocument();

    // Editar item
    await user.click(screen.getByRole("button", { name: /editar item arroz 5kg/i }));
    const descInput = screen.getByLabelText(/editar descrição do item/i);
    await user.clear(descInput);
    await user.type(descInput, "Arroz Integral 5kg");
    await user.click(screen.getByRole("button", { name: /salvar item/i }));
    expect(screen.getByText("Arroz Integral 5kg")).toBeInTheDocument();

    // Deletar item
    await user.click(screen.getByRole("button", { name: /deletar item detergente/i }));
    expect(screen.queryByText("Detergente")).not.toBeInTheDocument();

    // Salvar despesa como Paga com a data da compra
    await user.click(screen.getByRole("button", { name: /salvar despesa nfc-e/i }));

    await waitFor(() => {
      expect(billsApi.createBill).toHaveBeenCalledWith(
        expect.objectContaining({
          status: "paid",
          due_date: "2026-12-05",
          paid_at: "2026-12-05",
        }),
        expect.anything(),
      );
    });
  });
});
