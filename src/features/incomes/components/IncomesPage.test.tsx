import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import * as banksApi from "@/features/banks/api/banksApi";
import * as incomesApi from "@/features/incomes/api/incomesApi";
import { IncomesPage } from "./IncomesPage";

vi.mock("@/features/banks/api/banksApi", () => ({
  listBanks: vi.fn(),
}));

vi.mock("@/features/incomes/api/incomesApi", () => ({
  listIncomeTypes: vi.fn(),
  createIncomeType: vi.fn(),
  deleteIncomeType: vi.fn(),
  reorderIncomeTypes: vi.fn(),
  listIncomes: vi.fn(),
  createIncome: vi.fn(),
  updateIncome: vi.fn(),
  deleteIncome: vi.fn(),
}));

describe("IncomesPage (005 & 012 / US-3)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(banksApi.listBanks).mockResolvedValue([
      {
        id: "33333333-3333-4333-8333-333333333333",
        user_id: "u1",
        name: "Nubank",
        has_debit_account: true,
        agency: "0001",
        account_number: "12345",
        has_credit_card: false,
        credit_card_label: null,
        credit_card_due_day: null,
        created_at: "2026-11-27T00:00:00Z",
        updated_at: "2026-11-27T00:00:00Z",
      },
    ]);
    vi.mocked(incomesApi.listIncomeTypes).mockResolvedValue([
      {
        id: "11111111-1111-4111-8111-111111111111",
        user_id: "u1",
        name: "Salário",
        is_default: true,
        created_at: "2026-11-27T00:00:00Z",
      },
      {
        id: "22222222-2222-4222-8222-222222222222",
        user_id: "u1",
        name: "Freela",
        is_default: true,
        created_at: "2026-11-27T00:00:00Z",
      },
    ]);
    vi.mocked(incomesApi.listIncomes).mockResolvedValue([
      {
        id: "inc-1",
        user_id: "u1",
        description: "Salário Novembro",
        amount_cents: 500000,
        received_date: "2026-11-05",
        nature: "fixed",
        income_type_id: "11111111-1111-4111-8111-111111111111",
        income_type_name: "Salário",
        bank_id: "33333333-3333-4333-8333-333333333333",
        bank_name: "Nubank",
        created_at: "2026-11-27T00:00:00Z",
        updated_at: "2026-11-27T00:00:00Z",
      },
    ]);
    vi.mocked(incomesApi.createIncome).mockResolvedValue({
      id: "inc-2",
      user_id: "u1",
      description: "Freela App",
      amount_cents: 125050,
      received_date: "2026-11-10",
      nature: "variable",
      income_type_id: "22222222-2222-4222-8222-222222222222",
      bank_id: "33333333-3333-4333-8333-333333333333",
      created_at: "2026-11-27T00:00:00Z",
      updated_at: "2026-11-27T00:00:00Z",
    });
  });

  it("abre modal para cadastrar nova renda com conversão ponto para vírgula e exibe tabela ordenável", async () => {
    const user = userEvent.setup();
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });

    render(
      <QueryClientProvider client={queryClient}>
        <IncomesPage />
      </QueryClientProvider>,
    );

    expect(await screen.findByRole("table")).toBeInTheDocument();
    expect(screen.getByText("Salário Novembro")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /nova renda/i }));
    const dialog = await screen.findByRole("dialog");

    await user.type(within(dialog).getByLabelText(/descrição/i), "Freela App");
    const amountInput = within(dialog).getByLabelText(/valor/i);
    await user.type(amountInput, "1250.50");
    await user.tab();
    expect(amountInput).toHaveValue("1.250,50");

    await user.selectOptions(
      within(dialog).getByLabelText(/banco depositado/i),
      "33333333-3333-4333-8333-333333333333",
    );
    await user.click(within(dialog).getByRole("button", { name: /cadastrar renda/i }));

    await waitFor(() => {
      expect(incomesApi.createIncome).toHaveBeenCalledWith(
        expect.objectContaining({
          description: "Freela App",
          amount_cents: 125050,
          bank_id: "33333333-3333-4333-8333-333333333333",
        }),
      );
    });
  });

  it("abre filtros em modal e permite limpar filtros", async () => {
    const user = userEvent.setup();
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });

    render(
      <QueryClientProvider client={queryClient}>
        <IncomesPage />
      </QueryClientProvider>,
    );

    await screen.findByText("Salário Novembro");
    await user.click(screen.getByRole("button", { name: /^filtros$/i }));

    const dialog = await screen.findByRole("dialog");
    await user.selectOptions(within(dialog).getByLabelText(/natureza/i), "variable");
    await user.click(within(dialog).getByRole("button", { name: /aplicar/i }));

    await waitFor(() => {
      expect(incomesApi.listIncomes).toHaveBeenLastCalledWith(
        expect.objectContaining({ nature: "variable" }),
      );
    });

    await user.click(screen.getByRole("button", { name: /limpar filtros/i }));
    await waitFor(() => {
      expect(incomesApi.listIncomes).toHaveBeenLastCalledWith(
        expect.objectContaining({ nature: "all" }),
      );
    });
  });

  it("exibe gerenciamento de tipos de renda em modal (Spec 016 / US-2)", async () => {
    const user = userEvent.setup();
    vi.mocked(incomesApi.createIncomeType).mockResolvedValue({
      id: "44444444-4444-4444-8444-444444444444",
      user_id: "u1",
      name: "Dividendos",
      is_default: false,
      created_at: "2026-11-28T00:00:00Z",
    });

    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(
      <QueryClientProvider client={queryClient}>
        <IncomesPage />
      </QueryClientProvider>,
    );

    await screen.findByText("Salário Novembro");
    expect(screen.queryByPlaceholderText(/dividendos/i)).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /tipos de renda/i }));
    const dialog = await screen.findByRole("dialog");
    expect(within(dialog).getByText("Salário")).toBeInTheDocument();

    await user.type(within(dialog).getByPlaceholderText(/dividendos/i), "Dividendos");
    await user.click(within(dialog).getByRole("button", { name: /adicionar categoria/i }));

    await waitFor(() => {
      expect(incomesApi.createIncomeType).toHaveBeenCalledWith("Dividendos", 2);
    });

    await user.click(within(dialog).getByRole("button", { name: /mover freela para cima/i }));
    await waitFor(() => {
      expect(incomesApi.reorderIncomeTypes).toHaveBeenCalledWith([
        "22222222-2222-4222-8222-222222222222",
        "11111111-1111-4111-8111-111111111111",
      ]);
    });
  });

  it("inicia ordenado por data, exibe MonthNavigator só ao filtrar mês e suporta reabrir modal (Spec 021)", async () => {
    const user = userEvent.setup();
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });

    render(
      <QueryClientProvider client={queryClient}>
        <IncomesPage />
      </QueryClientProvider>,
    );

    await screen.findByText("Salário Novembro");
    // MonthNavigator não aparece antes de aplicar filtro de mês
    expect(screen.queryByRole("navigation", { name: /navegação de mês/i })).not.toBeInTheDocument();
    // Coluna Data inicia ordenada descendentemente
    const dateHeader = screen.getByRole("columnheader", { name: /data/i });
    expect(dateHeader).toHaveAttribute("aria-sort", "descending");

    // Aplicar filtro de mês exibe MonthNavigator
    await user.click(screen.getByRole("button", { name: /^filtros$/i }));
    const filterDialog = await screen.findByRole("dialog");
    await user.type(within(filterDialog).getByLabelText(/^mês$/i), "2026-11");
    await user.click(within(filterDialog).getByRole("button", { name: /aplicar/i }));
    expect(screen.getByRole("navigation", { name: /navegação de mês/i })).toBeInTheDocument();

    // Limpar filtros oculta MonthNavigator novamente
    await user.click(screen.getByRole("button", { name: /limpar filtros/i }));
    expect(screen.queryByRole("navigation", { name: /navegação de mês/i })).not.toBeInTheDocument();

    // Reabrir modal após cadastrar mantém o modal aberto
    await user.click(screen.getByRole("button", { name: /nova renda/i }));
    const createDialog = await screen.findByRole("dialog");
    await user.type(within(createDialog).getByLabelText(/descrição/i), "Freela Extra");
    await user.type(within(createDialog).getByLabelText(/valor/i), "500,00");
    await user.click(within(createDialog).getByLabelText(/reabrir modal após cadastrar/i));
    await user.click(within(createDialog).getByRole("button", { name: /cadastrar renda/i }));

    await waitFor(() => {
      expect(incomesApi.createIncome).toHaveBeenCalled();
    });
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(within(screen.getByRole("dialog")).getByLabelText(/descrição/i)).toHaveValue("");
  });

  it("mantém separação mensal única ao ordenar por coluna diferente de data (Spec 031 / US-1)", async () => {
    const user = userEvent.setup();
    vi.mocked(incomesApi.listIncomes).mockResolvedValue([
      {
        id: "inc-dec-1",
        user_id: "u1",
        description: "Bônus Dezembro",
        amount_cents: 100000,
        received_date: "2026-12-20",
        nature: "variable",
        income_type_id: "22222222-2222-4222-8222-222222222222",
        income_type_name: "Freela",
        bank_id: "33333333-3333-4333-8333-333333333333",
        bank_name: "Nubank",
        created_at: "2026-12-20T00:00:00Z",
        updated_at: "2026-12-20T00:00:00Z",
      },
      {
        id: "inc-nov-1",
        user_id: "u1",
        description: "Salário Novembro",
        amount_cents: 300000,
        received_date: "2026-11-05",
        nature: "fixed",
        income_type_id: "11111111-1111-4111-8111-111111111111",
        income_type_name: "Salário",
        bank_id: "33333333-3333-4333-8333-333333333333",
        bank_name: "Nubank",
        created_at: "2026-11-05T00:00:00Z",
        updated_at: "2026-11-05T00:00:00Z",
      },
      {
        id: "inc-dec-2",
        user_id: "u1",
        description: "Salário Dezembro",
        amount_cents: 500000,
        received_date: "2026-12-05",
        nature: "fixed",
        income_type_id: "11111111-1111-4111-8111-111111111111",
        income_type_name: "Salário",
        bank_id: "33333333-3333-4333-8333-333333333333",
        bank_name: "Nubank",
        created_at: "2026-12-05T00:00:00Z",
        updated_at: "2026-12-05T00:00:00Z",
      },
    ]);

    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(
      <QueryClientProvider client={queryClient}>
        <IncomesPage />
      </QueryClientProvider>,
    );

    expect(await screen.findByText("Bônus Dezembro")).toBeInTheDocument();

    // Ordenar por Valor crescente (1000, 3000, 5000) não deve quebrar Dezembro em dois grupos
    await user.click(screen.getAllByRole("button", { name: /^valor$/i })[0]!);
    expect(screen.getAllByRole("heading", { level: 2 }).map((el) => el.textContent)).toEqual([
      "-- Dezembro 2026 --",
      "-- Novembro 2026 --",
    ]);

    const decRows = within(screen.getAllByRole("table")[0]!).getAllByRole("row").slice(1);
    expect(within(decRows[0]!).getByText("Bônus Dezembro")).toBeInTheDocument();
    expect(within(decRows[1]!).getByText("Salário Dezembro")).toBeInTheDocument();
  });
});
