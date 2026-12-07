import { useQuery } from "@tanstack/react-query";
import { listBills, type BillWithCategory } from "@/features/bills/api/billsApi";
import { BILLS_QUERY_KEY } from "@/features/bills/hooks/useBills";
import { todayIsoFortaleza } from "@/features/bills/schemas/billSchema";

export type DueAlertReason = "debit_today" | "due_today" | "overdue";

export interface DueAlertItem {
  bill: BillWithCategory;
  reason: DueAlertReason;
}

export const DUE_ALERT_REASON_LABELS: Record<DueAlertReason, string> = {
  debit_today: "Débito em conta hoje",
  due_today: "Vence hoje",
  overdue: "Vencida",
};

export function classifyDueAlerts(
  bills: ReadonlyArray<BillWithCategory>,
  today = todayIsoFortaleza(),
): DueAlertItem[] {
  const alerts: DueAlertItem[] = [];
  for (const bill of bills) {
    if (bill.status === "paid") continue;
    if (bill.due_date < today) {
      alerts.push({ bill, reason: "overdue" });
    } else if (bill.due_date === today) {
      alerts.push({
        bill,
        reason: bill.payment_type === "debit" ? "debit_today" : "due_today",
      });
    }
  }
  return alerts;
}

export function useDueAlerts(enabled = true) {
  return useQuery({
    queryKey: [...BILLS_QUERY_KEY, "due-alerts"],
    queryFn: async () => {
      const pendingBills = await listBills({ status: "pending" });
      return classifyDueAlerts(pendingBills);
    },
    enabled,
    staleTime: 60_000,
  });
}
