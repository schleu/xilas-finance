import { AlertTriangle, CheckCircle2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useMarkBillAsPaid } from "@/features/bills/hooks/useBills";
import {
  DUE_ALERT_REASON_LABELS,
  type DueAlertItem,
} from "@/features/bills/hooks/useDueAlerts";
import { PAYMENT_TYPE_LABELS } from "@/features/bills/schemas/billSchema";
import { formatDateBR } from "@/lib/dates";
import { formatBRL } from "@/lib/money";

interface DueAlertsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  alerts: DueAlertItem[];
}

export function DueAlertsModal({ open, onOpenChange, alerts }: DueAlertsModalProps) {
  const markPaidMutation = useMarkBillAsPaid();
  const [payingId, setPayingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleMarkPaid = async (billId: string) => {
    setError(null);
    setPayingId(billId);
    try {
      await markPaidMutation.mutateAsync({ id: billId });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Não foi possível marcar a conta como paga.",
      );
    } finally {
      setPayingId(null);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-amber-600 dark:text-amber-400" aria-hidden="true" />
            Alertas de contas ({alerts.length})
          </DialogTitle>
          <DialogDescription>
            Contas em débito em conta para hoje, vencendo hoje ou vencidas.
          </DialogDescription>
        </DialogHeader>

        {error && (
          <p role="alert" className="rounded-md border border-destructive/40 bg-destructive/10 p-2.5 text-sm text-destructive">
            {error}
          </p>
        )}

        {alerts.length === 0 ? (
          <p className="py-4 text-center text-sm text-muted-foreground">
            Nenhuma conta em alerta no momento. Tudo em dia!
          </p>
        ) : (
          <ul aria-label="Lista de alertas de contas" className="divide-y rounded-md border">
            {alerts.map(({ bill, reason }) => {
              const isPaying = payingId === bill.id;
              return (
                <li
                  key={bill.id}
                  className="flex flex-col gap-2 p-3 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold">
                        {bill.company || bill.description}
                      </span>
                      <span
                        className={
                          reason === "overdue"
                            ? "rounded-full bg-destructive/15 px-2 py-0.5 text-xs font-medium text-destructive"
                            : "rounded-full bg-amber-500/15 px-2 py-0.5 text-xs font-medium text-amber-700 dark:text-amber-300"
                        }
                      >
                        {DUE_ALERT_REASON_LABELS[reason]}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {bill.description} · {bill.category_name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Modo de pagamento:{" "}
                      <strong className="font-medium text-foreground">
                        {PAYMENT_TYPE_LABELS[bill.payment_type]}
                      </strong>{" "}
                      · Vencimento: {formatDateBR(bill.due_date)}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-2 sm:justify-end">
                    <span className="font-semibold tabular-nums">
                      {formatBRL(bill.amount_cents)}
                    </span>
                    <Button
                      type="button"
                      size="sm"
                      disabled={isPaying}
                      onClick={() => void handleMarkPaid(bill.id)}
                    >
                      <CheckCircle2 className="mr-1 h-3.5 w-3.5" aria-hidden="true" />
                      {isPaying ? "Salvando..." : "Pago"}
                    </Button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}

        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
