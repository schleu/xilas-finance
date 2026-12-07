import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import * as billsApi from "@/features/bills/api/billsApi";
import type { BillWithCategory } from "@/features/bills/api/billsApi";
import { classifyDueAlerts } from "@/features/bills/hooks/useDueAlerts";
import { DueAlertsModal } from "./DueAlertsModal";

vi.mock("@/features/bills/api/billsApi", () => ({
  markBillAsPaid: vi.fn(),
}));

function makeBill(overrides: Partial<BillWithCategory> = {}): BillWithCategory {
  return {
    id: "b1",
    user_id: "u1",
    description: "Conta de energia",
    company: "Enel",
    category_id: "c1",
    category_name: "Fixa",
    amount_cents: 18500,
    payment_type: "debit",
    bank: "Nubank",
    agency: null,
    account_number: null,
    due_date: "2026-12-06",
    status: "pending",
    paid_at: null,
    created_at: "2026-12-01T00:00:00Z",
    updated_at: "2026-12-01T00:00:00Z",
    ...overrides,
  };
}

describe("DueAlertsModal & classifyDueAlerts (Spec 030 / US-1)", () => {
  it("classifica corretamente débito em conta hoje, vencimento hoje e vencidas", () => {
    const bills: BillWithCategory[] = [
      makeBill({ id: "debit", payment_type: "debit", due_date: "2026-12-06" }),
      makeBill({ id: "due", payment_type: "pix", due_date: "2026-12-06" }),
      makeBill({ id: "overdue", payment_type: "credit", due_date: "2026-12-01" }),
      makeBill({ id: "future", payment_type: "pix", due_date: "2026-12-20" }),
      makeBill({ id: "paid", status: "paid", due_date: "2026-12-01" }),
    ];

    const alerts = classifyDueAlerts(bills, "2026-12-06");
    expect(alerts.map((a) => [a.bill.id, a.reason])).toEqual([
      ["debit", "debit_today"],
      ["due", "due_today"],
      ["overdue", "overdue"],
    ]);
  });

  it("exibe conta, descrição, modo de pagamento, valor e permite marcar como Pago ou Cancelar", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    const bill = makeBill();
    vi.mocked(billsApi.markBillAsPaid).mockResolvedValueOnce({ ...bill, status: "paid" });

    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(
      <QueryClientProvider client={queryClient}>
        <DueAlertsModal
          open
          onOpenChange={onOpenChange}
          alerts={[{ bill, reason: "debit_today" }]}
        />
      </QueryClientProvider>,
    );

    expect(screen.getByText("Enel")).toBeInTheDocument();
    expect(screen.getByText(/conta de energia/i)).toBeInTheDocument();
    expect(screen.getByText("Débito em conta")).toBeInTheDocument();
    expect(screen.getByText(/R\$\s*185,00/)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /^pago$/i }));
    await waitFor(() => {
      expect(billsApi.markBillAsPaid).toHaveBeenCalledWith("b1", undefined);
    });

    await user.click(screen.getByRole("button", { name: /cancelar/i }));
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });
});
