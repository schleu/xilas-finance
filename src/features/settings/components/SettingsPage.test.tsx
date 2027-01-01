import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ThemeProvider } from "@/app/ThemeProvider";
import * as banksApi from "@/features/banks/api/banksApi";
import * as billPresetsApi from "@/features/bills/api/billPresetsApi";
import * as categoriesApi from "@/features/categories/api/categoriesApi";
import * as incomesApi from "@/features/incomes/api/incomesApi";
import * as homePeriodFiltersApi from "@/features/settings/api/homePeriodFiltersApi";
import * as storesApi from "@/features/stores/api/storesApi";
import { SettingsPage } from "./SettingsPage";

vi.mock("@/features/bills/api/billPresetsApi", () => ({
  listBillPresets: vi.fn(),
  createBillPreset: vi.fn(),
  updateBillPreset: vi.fn(),
  deleteBillPreset: vi.fn(),
}));

vi.mock("@/features/categories/api/categoriesApi", () => ({
  listCategories: vi.fn(),
  createCategory: vi.fn(),
  renameCategory: vi.fn(),
  countBillsInCategory: vi.fn(),
  deleteCategory: vi.fn(),
}));
vi.mock("@/features/stores/api/storesApi", () => ({
  listStores: vi.fn(),
  createStore: vi.fn(),
  updateStore: vi.fn(),
  deleteStore: vi.fn(),
}));
vi.mock("@/features/banks/api/banksApi", () => ({
  listBanks: vi.fn(),
  createBank: vi.fn(),
  updateBank: vi.fn(),
  deleteBank: vi.fn(),
}));
vi.mock("@/features/incomes/api/incomesApi", () => ({
  listIncomeTypes: vi.fn(),
  createIncomeType: vi.fn(),
  updateIncomeType: vi.fn(),
  deleteIncomeType: vi.fn(),
  reorderIncomeTypes: vi.fn(),
}));
vi.mock("@/features/settings/api/homePeriodFiltersApi", async (importOriginal) => {
  const actual =
    await importOriginal<typeof import("@/features/settings/api/homePeriodFiltersApi")>();
  return {
    ...actual,
    listHomePeriodFilters: vi.fn(),
    createHomePeriodFilter: vi.fn(),
    updateHomePeriodFilter: vi.fn(),
    deleteHomePeriodFilter: vi.fn(),
  };
});

describe("SettingsPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.localStorage.clear();
    document.documentElement.classList.remove("dark");

    vi.mocked(billPresetsApi.listBillPresets).mockResolvedValue([
      {
        id: "p1",
        user_id: "u1",
        label: "Água · Cagece",
        icon: "droplets",
        description: "Água",
        company: "Cagece",
        category_id: "c1",
        payment_type: "pix",
        is_default: true,
        created_at: "2026-11-26T00:00:00Z",
        updated_at: "2026-11-26T00:00:00Z",
      },
    ]);
    vi.mocked(categoriesApi.listCategories).mockResolvedValue([
      { id: "c1", user_id: "u1", name: "Fixa", is_default: true, created_at: "2026-11-26T00:00:00Z" },
    ]);
    vi.mocked(storesApi.listStores).mockResolvedValue([
      {
        id: "s1",
        user_id: "u1",
        name: "Amazon",
        store_type: "online",
        store_subtype: null,
        is_default: true,
        created_at: "2026-11-26T00:00:00Z",
      },
    ]);
    vi.mocked(banksApi.listBanks).mockResolvedValue([
      {
        id: "b1",
        user_id: "u1",
        name: "Nubank",
        has_debit_account: true,
        agency: "0001",
        account_number: "991234",
        has_credit_card: true,
        credit_card_label: "Ultravioleta",
        credit_card_due_day: 10,
        created_at: "2026-11-26T00:00:00Z",
        updated_at: "2026-11-26T00:00:00Z",
      },
    ]);
    vi.mocked(incomesApi.listIncomeTypes).mockResolvedValue([
      {
        id: "it1",
        user_id: "u1",
        name: "Salário",
        is_default: true,
        sort_order: 0,
        created_at: "2026-11-26T00:00:00Z",
      },
    ]);
    vi.mocked(homePeriodFiltersApi.listHomePeriodFilters).mockResolvedValue([
      {
        id: "hf1",
        user_id: "u1",
        label: "Mês atual",
        months_count: 1,
        is_default: true,
        sort_order: 0,
        created_at: "2026-11-26T00:00:00Z",
      },
      {
        id: "hf2",
        user_id: "u1",
        label: "6 meses",
        months_count: 6,
        is_default: false,
        sort_order: 1,
        created_at: "2026-11-26T00:00:00Z",
      },
      {
        id: "hf3",
        user_id: "u1",
        label: "1 ano (12 meses)",
        months_count: 12,
        is_default: false,
        sort_order: 2,
        created_at: "2026-11-26T00:00:00Z",
      },
    ]);
  });

  it("exibe menu agrupado sem Convites nem Chat, com Aparência pré-selecionada e alterna abas", async () => {
    const user = userEvent.setup();
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });

    render(
      <QueryClientProvider client={queryClient}>
        <ThemeProvider>
          <MemoryRouter initialEntries={["/configuracoes"]}>
            <SettingsPage />
          </MemoryRouter>
        </ThemeProvider>
      </QueryClientProvider>,
    );

    expect(screen.getByRole("button", { name: /^aparência$/i })).toHaveAttribute(
      "aria-current",
      "page",
    );
    const darkBtn = await screen.findByRole("button", { name: "Tema Escuro" });
    await user.click(darkBtn);
    expect(document.documentElement.classList.contains("dark")).toBe(true);

    expect(screen.queryByRole("button", { name: /^convites$/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /perguntas rápidas/i })).not.toBeInTheDocument();

    const nav = screen.getByRole("navigation", { name: /submenu de configurações/i });
    expect(within(nav).getByText("Configurações Gerais")).toBeInTheDocument();
    expect(within(nav).getByText("Home")).toBeInTheDocument();
    expect(within(nav).getByText("Despesas")).toBeInTheDocument();
    expect(within(nav).getByText("Renda")).toBeInTheDocument();
    expect(within(nav).queryByText("Chat")).not.toBeInTheDocument();

    const categoriasButtons = screen.getAllByRole("button", { name: /^categorias$/i });
    expect(categoriasButtons).toHaveLength(2);
    await user.click(categoriasButtons[0]!);
    expect(await screen.findByText("Fixa")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /^lojas$/i }));
    expect(await screen.findByText("Amazon")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /^bancos$/i }));
    expect(await screen.findByText("Nubank")).toBeInTheDocument();
    expect(screen.getByRole("columnheader", { name: /^método$/i })).toBeInTheDocument();
    expect(screen.getByText("Débito, Crédito")).toBeInTheDocument();
    expect(screen.getByText(/••••1234/)).toBeInTheDocument();
    expect(screen.queryByText(/991234/)).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /filtros de tempo/i }));
    expect(await screen.findByText("1 ano (12 meses)")).toBeInTheDocument();

    await user.click(categoriasButtons[1]!);
    expect(await screen.findByText("Salário")).toBeInTheDocument();
    expect(screen.queryByText("Padrão")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: /editar categoria salário/i })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /^modelos$/i }));
    expect(await screen.findByText("Água · Cagece")).toBeInTheDocument();
  });
});
