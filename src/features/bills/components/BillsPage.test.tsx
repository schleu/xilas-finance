import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import * as billsApi from "@/features/bills/api/billsApi";
import type { BillWithCategory } from "@/features/bills/api/billsApi";
import * as categoriesApi from "@/features/categories/api/categoriesApi";
import type { Category } from "@/features/categories/api/categoriesApi";
import { BillsPage } from "./BillsPage";

vi.mock("@/features/auth/hooks/useAuth", () => ({
  useAuth: () => ({ session: { access_token: "test-token" }, user: { id: "u1" } }),
}));

vi.mock("@/features/bills/api/billsApi", () => ({
  listBills: vi.fn(),
  createBill: vi.fn(),
  updateBill: vi.fn(),
  deleteBill: vi.fn(),
  markBillAsPaid: vi.fn(),
  stopRecurringRule: vi.fn(),
}));

vi.mock("@/features/categories/api/categoriesApi", () => ({
  listCategories: vi.fn(),
}));

vi.mock("@/features/stores/api/storesApi", () => ({
  listStores: vi.fn().mockResolvedValue([]),
}));

vi.mock("@/features/banks/api/banksApi", () => ({
  listBanks: vi.fn().mockResolvedValue([]),
}));

vi.mock("@/features/bills/api/billPresetsApi", () => ({
  listBillPresets: vi.fn().mockResolvedValue([]),
}));

const mockedBillsApi = vi.mocked(billsApi);
const mockedCategoriesApi = vi.mocked(categoriesApi);

const categories: Category[] = [
  {
    id: "11111111-1111-4111-8111-111111111111",
    user_id: "u1",
    name: "Fixa",
    is_default: true,
    created_at: "2026-11-26T00:00:00Z",
  },
  {
    id: "22222222-2222-4222-8222-222222222222",
    user_id: "u1",
    name: "Variável",
    is_default: true,
    created_at: "2026-11-26T00:00:00Z",
  },
];

const sampleBills: BillWithCategory[] = [
  {
    id: "bill-1",
    user_id: "u1",
    description: "Energia elétrica",
    company: "Enel",
    category_id: categories[0]!.id,
    category_name: "Fixa",
    amount_cents: 25000,
    payment_type: "debit",
    bank: "Banco do Brasil",
    agency: "991234",
    account_number: "885678",
    due_date: "2020-01-10",
    reference_month: "2020-01-01",
    status: "pending",
    paid_at: null,
    created_at: "2026-11-26T00:00:00Z",
    updated_at: "2026-11-26T00:00:00Z",
  },
  {
    id: "bill-2",
    user_id: "u1",
    description: "Internet fibra",
    company: null,
    category_id: categories[1]!.id,
    category_name: "Variável",
    amount_cents: 12050,
    payment_type: "pix",
    bank: null,
    agency: null,
    account_number: null,
    due_date: "2026-11-20",
    reference_month: "2026-11-01",
    status: "paid",
    paid_at: "2026-11-19",
    created_at: "2026-11-26T00:00:00Z",
    updated_at: "2026-11-26T00:00:00Z",
  },
];

function renderPage() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <BillsPage />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe("BillsPage (T-11 & 012 / US-2)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockedCategoriesApi.listCategories.mockResolvedValue(categories);
    mockedBillsApi.listBills.mockResolvedValue(sampleBills);
    mockedBillsApi.markBillAsPaid.mockResolvedValue(sampleBills[0]!);
    mockedBillsApi.deleteBill.mockResolvedValue(undefined);
    mockedBillsApi.createBill.mockResolvedValue(sampleBills[0]!);
    mockedBillsApi.updateBill.mockResolvedValue(sampleBills[0]!);
    mockedBillsApi.stopRecurringRule.mockResolvedValue(undefined);
  });

  it("exibe despesas em tabela por colunas com ordenação e agência/conta mascarados", async () => {
    const user = userEvent.setup();
    renderPage();

    expect(await screen.findByText("Energia elétrica")).toBeInTheDocument();
    const tables = screen.getAllByRole("table");
    expect(tables).toHaveLength(2);
    expect(screen.getByText("-- Novembro 2026 --")).toBeInTheDocument();
    expect(screen.getByText("-- Janeiro 2020 --")).toBeInTheDocument();
    expect(screen.getByText(/R\$\s*250,00/)).toBeInTheDocument();
    expect(screen.getByText(/10\/01\/2020/)).toBeInTheDocument();
    expect(screen.getByText("01/2020")).toBeInTheDocument();
    expect(screen.getByText("Atrasado")).toBeInTheDocument();

    expect(screen.getByText(/••••1234/)).toBeInTheDocument();
    expect(screen.getByText(/••••5678/)).toBeInTheDocument();
    expect(screen.queryByText(/991234/)).not.toBeInTheDocument();
    expect(screen.queryByText(/885678/)).not.toBeInTheDocument();

    // Ordenar por Valor crescente -> Internet fibra (120,50) vem primeiro
    await user.click(screen.getAllByRole("button", { name: /^valor$/i })[0]!);
    const firstTableRows = within(screen.getAllByRole("table")[0]!).getAllByRole("row").slice(1);
    expect(within(firstTableRows[0]!).getByText("Internet fibra")).toBeInTheDocument();
  });

  it("abre filtros em modal e permite limpar filtros", async () => {
    const user = userEvent.setup();
    renderPage();

    await screen.findByText("Energia elétrica");
    await user.click(screen.getByRole("button", { name: /^filtros$/i }));

    const dialog = await screen.findByRole("dialog");
    await user.selectOptions(within(dialog).getByLabelText(/filtrar por categoria/i), categories[0]!.id);
    await user.selectOptions(within(dialog).getByLabelText(/filtrar por status/i), "overdue");
    await user.click(within(dialog).getByRole("button", { name: /aplicar/i }));

    await waitFor(() => {
      expect(mockedBillsApi.listBills).toHaveBeenLastCalledWith(
        expect.objectContaining({
          categoryId: categories[0]!.id,
          status: "overdue",
        }),
      );
    });

    await user.click(screen.getByRole("button", { name: /limpar filtros/i }));
    await waitFor(() => {
      expect(mockedBillsApi.listBills).toHaveBeenLastCalledWith(
        expect.objectContaining({
          categoryId: undefined,
          status: "all",
        }),
      );
    });
  });

  it("marca conta pendente como paga via botão de ícone", async () => {
    const user = userEvent.setup();
    renderPage();

    const row = (await screen.findByText("Energia elétrica")).closest("tr")!;
    await user.click(within(row).getByRole("button", { name: /marcar como pago/i }));

    await waitFor(() => {
      expect(mockedBillsApi.markBillAsPaid).toHaveBeenCalledWith("bill-1", undefined);
    });
  });

  it("abre modal de edição com dados bancários completos e exige confirmação em modal ao excluir", async () => {
    const user = userEvent.setup();
    renderPage();

    const row = (await screen.findByText("Energia elétrica")).closest("tr")!;
    await user.click(within(row).getByRole("button", { name: /^editar$/i }));

    const editDialog = await screen.findByRole("dialog");
    expect(within(editDialog).getByLabelText(/^agência/i)).toHaveValue("991234");
    expect(within(editDialog).getByLabelText(/^conta/i)).toHaveValue("885678");

    await user.click(within(editDialog).getByRole("button", { name: /^cancelar$/i }));

    await user.click(within(row).getByRole("button", { name: /^excluir$/i }));
    expect(mockedBillsApi.deleteBill).not.toHaveBeenCalled();

    const deleteDialog = await screen.findByRole("dialog");
    await user.click(within(deleteDialog).getByRole("button", { name: /confirmar exclusão/i }));

    await waitFor(() => {
      expect(mockedBillsApi.deleteBill).toHaveBeenCalledWith("bill-1");
    });
  });

  it("exibe estado vazio claro quando não há contas", async () => {
    mockedBillsApi.listBills.mockResolvedValue([]);
    renderPage();

    expect(await screen.findByText(/nenhuma despesa encontrada/i)).toBeInTheDocument();
  });

  it("permite encerrar recorrência com confirmação preservando pagos (T-17 / US-2b)", async () => {
    const user = userEvent.setup();
    mockedBillsApi.listBills.mockResolvedValue([
      { ...sampleBills[0]!, recurring_rule_id: "rule-99" },
    ]);
    renderPage();

    const row = (await screen.findByText("Energia elétrica")).closest("tr")!;
    expect(within(row).getByText("Recorrente")).toBeInTheDocument();

    await user.click(within(row).getByRole("button", { name: /encerrar recorrência/i }));
    expect(mockedBillsApi.stopRecurringRule).not.toHaveBeenCalled();

    const stopDialog = await screen.findByRole("dialog");
    await user.click(within(stopDialog).getByRole("button", { name: /confirmar encerramento/i }));
    await waitFor(() => {
      expect(mockedBillsApi.stopRecurringRule).toHaveBeenCalledWith("rule-99");
    });
  });

  it("inicia ordenado por data, oculta QR Code no desktop e exibe MonthNavigator apenas após filtrar mês (Spec 023)", async () => {
    const user = userEvent.setup();
    renderPage();

    await screen.findByText("Energia elétrica");

    // No desktop, botão Ler QR Code não aparece
    expect(screen.queryByRole("button", { name: /ler qr code/i })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^importar$/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /nova despesa/i })).toBeInTheDocument();

    // Inicia ordenado por vencimento (desc) e sem MonthNavigator visível
    const dueHeaders = screen.getAllByRole("columnheader", { name: /vencimento/i });
    expect(dueHeaders[0]).toHaveAttribute("aria-sort", "descending");
    expect(screen.queryByRole("navigation", { name: /navegação de mês/i })).not.toBeInTheDocument();

    // Aplicar filtro de mês exibe MonthNavigator e permite selecionar outro mês
    await user.click(screen.getByRole("button", { name: /^filtros$/i }));
    const filterDialog = await screen.findByRole("dialog");
    await user.type(within(filterDialog).getByLabelText(/mês/i), "2026-11");
    await user.click(within(filterDialog).getByRole("button", { name: /aplicar/i }));

    await user.click(screen.getByRole("button", { name: /selecionar mês/i }));
    const pickerDialog = screen.getByRole("dialog", { name: /selecionador de mês/i });
    await user.click(within(pickerDialog).getByRole("button", { name: "Jan" }));

    await waitFor(() => {
      expect(mockedBillsApi.listBills).toHaveBeenLastCalledWith(
        expect.objectContaining({
          month: expect.stringMatching(/^\d{4}-01$/),
        }),
      );
    });

    // Limpar filtros volta a ocultar o MonthNavigator
    await user.click(screen.getByRole("button", { name: /limpar filtros/i }));
    expect(screen.queryByRole("navigation", { name: /navegação de mês/i })).not.toBeInTheDocument();
  });

  it("exibe botão Ler QR Code (Supermercado) entre Importar e Nova despesa no celular (Spec 023 / US-3)", async () => {
    const originalMatchMedia = window.matchMedia;
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: query === "(max-width: 767px)",
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));

    try {
      renderPage();
      await screen.findByText("Energia elétrica");

      const importBtn = screen.getByRole("button", { name: /^importar$/i });
      const qrBtn = screen.getByRole("button", { name: /ler qr code \(supermercado\)/i });
      const newBtn = screen.getByRole("button", { name: /nova despesa/i });
      expect(importBtn.compareDocumentPosition(qrBtn) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
      expect(qrBtn.compareDocumentPosition(newBtn) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    } finally {
      window.matchMedia = originalMatchMedia;
    }
  });

  it("mantém uma única tabela por mês de referência em ordem cronológica mesmo com vencimentos intercalados ou outra ordenação (Spec 031 / US-3)", async () => {
    const user = userEvent.setup();
    const interleavedBills: BillWithCategory[] = [
      {
        ...sampleBills[1]!,
        id: "b-dec-late",
        description: "Robsão",
        amount_cents: 10000,
        reference_month: "2026-12-01",
        due_date: "2026-12-28",
      },
      {
        ...sampleBills[1]!,
        id: "b-oct-dec-due",
        description: "Gás encanado",
        amount_cents: 2122,
        reference_month: "2026-10-01",
        due_date: "2026-12-10",
      },
      {
        ...sampleBills[1]!,
        id: "b-nov-dec-due",
        description: "Água",
        amount_cents: 16927,
        reference_month: "2026-11-01",
        due_date: "2026-12-07",
      },
      {
        ...sampleBills[1]!,
        id: "b-dec-early",
        description: "Aluguel",
        amount_cents: 77100,
        reference_month: "2026-12-01",
        due_date: "2026-12-05",
      },
      {
        ...sampleBills[1]!,
        id: "b-oct-nov-due",
        description: "Energia Outubro",
        amount_cents: 15000,
        reference_month: "2026-10-01",
        due_date: "2026-11-10",
      },
    ];
    mockedBillsApi.listBills.mockResolvedValue(interleavedBills);

    renderPage();

    expect(await screen.findByText("Gás encanado")).toBeInTheDocument();

    // Deve haver exatamente 3 tabelas (Dezembro, Novembro e Outubro), sem cabeçalhos duplicados
    const monthHeadings = screen.getAllByRole("heading", { level: 2 }).map((el) => el.textContent);
    expect(monthHeadings).toEqual([
      "-- Dezembro 2026 --",
      "-- Novembro 2026 --",
      "-- Outubro 2026 --",
    ]);

    const tables = screen.getAllByRole("table");
    expect(tables).toHaveLength(3);

    const decRows = within(tables[0]!).getAllByRole("row").slice(1);
    expect(decRows).toHaveLength(2);
    expect(within(decRows[0]!).getByText("Robsão")).toBeInTheDocument();
    expect(within(decRows[1]!).getByText("Aluguel")).toBeInTheDocument();

    const novRows = within(tables[1]!).getAllByRole("row").slice(1);
    expect(novRows).toHaveLength(1);
    expect(within(novRows[0]!).getByText("Água")).toBeInTheDocument();

    const octRows = within(tables[2]!).getAllByRole("row").slice(1);
    expect(octRows).toHaveLength(2);
    expect(within(octRows[0]!).getByText("Gás encanado")).toBeInTheDocument();
    expect(within(octRows[1]!).getByText("Energia Outubro")).toBeInTheDocument();

    // Ordenar por Valor crescente mantém os 3 grupos mensais intactos e ordena linhas dentro de cada mês
    await user.click(screen.getAllByRole("button", { name: /^valor$/i })[0]!);
    expect(screen.getAllByRole("heading", { level: 2 }).map((el) => el.textContent)).toEqual([
      "-- Dezembro 2026 --",
      "-- Novembro 2026 --",
      "-- Outubro 2026 --",
    ]);

    // Ordenar por Valor decrescente coloca Aluguel (771,00) antes de Robsão (100,00) em Dezembro
    await user.click(screen.getAllByRole("button", { name: /^valor$/i })[0]!);
    const decRowsDesc = within(screen.getAllByRole("table")[0]!).getAllByRole("row").slice(1);
    expect(within(decRowsDesc[0]!).getByText("Aluguel")).toBeInTheDocument();
    expect(within(decRowsDesc[1]!).getByText("Robsão")).toBeInTheDocument();

    // Ordenar por Mês Ref. crescente inverte a ordem dos grupos mensais
    await user.click(screen.getAllByRole("button", { name: /^mês ref\.$/i })[0]!);
    expect(screen.getAllByRole("heading", { level: 2 }).map((el) => el.textContent)).toEqual([
      "-- Outubro 2026 --",
      "-- Novembro 2026 --",
      "-- Dezembro 2026 --",
    ]);
  });
});
