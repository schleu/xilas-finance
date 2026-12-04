import { AlertTriangle, CircleCheck, Clock, Plus } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { BrandLogo } from "@/components/ui/brand-logo";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { MonthNavigator } from "@/components/ui/month-navigator";
import { CardSkeleton } from "@/components/ui/skeleton";
import { useBills } from "@/features/bills/hooks/useBills";
import { currentMonthFortaleza } from "@/features/bills/schemas/billSchema";
import {
  useMonthlyEvolution,
  useMonthlySummary,
  usePeriodIncomeSummary,
  useSpendingByCategory,
} from "@/features/dashboard/hooks/useDashboard";
import { DEFAULT_HOME_PERIOD_FILTERS } from "@/features/settings/api/homePeriodFiltersApi";
import { useHomePeriodFilters } from "@/features/settings/hooks/useHomePeriodFilters";
import { formatMonthYearPT } from "@/lib/dates";
import { formatBRL } from "@/lib/money";
import { MonthlyEvolutionChart } from "./MonthlyEvolutionChart";
import { SpendingByCategoryChart } from "./SpendingByCategoryChart";
import { UpcomingBillsCard } from "./UpcomingBillsCard";

export function DashboardPage() {
  const currentMonth = currentMonthFortaleza();
  const [selectedMonth, setSelectedMonth] = useState(currentMonth);
  const [periodMonths, setPeriodMonths] = useState(1);

  const periodFiltersQuery = useHomePeriodFilters();
  const periodOptions =
    periodFiltersQuery.data && periodFiltersQuery.data.length > 0
      ? periodFiltersQuery.data
      : DEFAULT_HOME_PERIOD_FILTERS;

  const summaryQuery = useMonthlySummary(selectedMonth, periodMonths);
  const incomeSummaryQuery = usePeriodIncomeSummary(selectedMonth, periodMonths);
  const categoryQuery = useSpendingByCategory(selectedMonth, periodMonths);
  const evolutionQuery = useMonthlyEvolution(selectedMonth, Math.max(6, periodMonths));
  const pendingBillsQuery = useBills({ month: selectedMonth, status: "pending" });

  const monthLabel = formatMonthYearPT(selectedMonth);
  const activePeriodLabel =
    periodOptions.find((item) => item.months_count === periodMonths)?.label ??
    (periodMonths === 1 ? "Mês atual" : `${periodMonths} meses`);
  const summary = summaryQuery.data;
  const pendingBills = pendingBillsQuery.data ?? [];

  const isMonthEmpty =
    periodMonths === 1 &&
    !summaryQuery.isLoading &&
    !summaryQuery.isError &&
    !pendingBillsQuery.isLoading &&
    !pendingBillsQuery.isError &&
    (summary?.paid_total_cents ?? 0) === 0 &&
    (summary?.pending_total_cents ?? 0) === 0 &&
    pendingBills.length === 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <BrandLogo size={36} />
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Início</h1>
            <p className="text-sm text-muted-foreground">
              {periodMonths === 1
                ? "Resumo financeiro do mês de referência."
                : `Resumo financeiro consolidado (${activePeriodLabel}).`}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div
            role="group"
            aria-label="Filtro de período da Home"
            className="inline-flex flex-wrap items-center gap-1 rounded-lg border bg-card p-1"
          >
            {periodOptions.map((option) => {
              const isSelected = option.months_count === periodMonths;
              return (
                <Button
                  key={option.id}
                  type="button"
                  size="sm"
                  variant={isSelected ? "default" : "ghost"}
                  aria-pressed={isSelected}
                  onClick={() => setPeriodMonths(option.months_count)}
                >
                  {option.label}
                </Button>
              );
            })}
          </div>

          <MonthNavigator
            month={selectedMonth}
            currentMonth={currentMonth}
            onChange={setSelectedMonth}
          />
        </div>
      </div>

      {summaryQuery.isError && (
        <div
          role="alert"
          className="rounded-md border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          Não foi possível carregar o resumo do mês.{" "}
          {summaryQuery.error instanceof Error ? summaryQuery.error.message : ""}
        </div>
      )}

      {summaryQuery.isLoading ? (
        <section
          aria-label="Carregando resumo do mês"
          className="grid gap-4 sm:grid-cols-3"
        >
          <CardSkeleton label="Carregando resumo do mês..." />
          <CardSkeleton label="Carregando total pendente..." />
          <CardSkeleton label="Carregando atrasados..." />
          <CardSkeleton label="Carregando total de rendas..." />
          <CardSkeleton label="Carregando saldo..." />
        </section>
      ) : (
        <section
          aria-label="Resumo do mês"
          className="grid gap-4 sm:grid-cols-3"
        >
          <Card className="border-expense/30">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between gap-2">
                <CardTitle className="text-sm font-bold text-foreground dark:text-foreground">
                  Total gasto
                </CardTitle>
                <CircleCheck
                  className="h-4 w-4 text-expense"
                  aria-hidden="true"
                />
              </div>
              <CardDescription>Somente lançamentos pagos no mês</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold tracking-tight text-expense">
                {formatBRL(summary?.paid_total_cents ?? 0)}
              </p>
            </CardContent>
          </Card>

          <Card className="border-expense/20">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between gap-2">
                <CardTitle className="text-sm font-bold text-foreground dark:text-foreground">
                  Total pendente
                </CardTitle>
                <Clock
                  className="h-4 w-4 text-expense"
                  aria-hidden="true"
                />
              </div>
              <CardDescription>Lançamentos ainda não pagos</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold tracking-tight text-expense">
                {formatBRL(summary?.pending_total_cents ?? 0)}
              </p>
            </CardContent>
          </Card>

          <Card
            className={
              (summary?.overdue_count ?? 0) > 0 ? "border-destructive/50" : undefined
            }
          >
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between gap-2">
                <CardTitle className="text-sm font-bold text-foreground dark:text-foreground">
                  Atrasados
                </CardTitle>
                <AlertTriangle
                  className={
                    (summary?.overdue_count ?? 0) > 0
                      ? "h-4 w-4 text-destructive"
                      : "h-4 w-4 text-muted-foreground"
                  }
                  aria-hidden="true"
                />
              </div>
              <CardDescription>Pendentes com vencimento passado</CardDescription>
            </CardHeader>
            <CardContent>
              <p
                className={
                  (summary?.overdue_count ?? 0) > 0
                    ? "text-2xl font-bold tracking-tight text-destructive"
                    : "text-2xl font-bold tracking-tight"
                }
              >
                {summary?.overdue_count ?? 0}
              </p>
            </CardContent>
          </Card>

          <Card className="border-income/30">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-bold text-foreground dark:text-foreground">
                Total de rendas
              </CardTitle>
              <CardDescription>Entradas registradas no mês</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold tracking-tight text-income">
                {formatBRL(incomeSummaryQuery.data?.total_income_cents ?? 0)}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-bold text-foreground dark:text-foreground">
                Saldo do mês
              </CardTitle>
              <CardDescription>Rendas menos despesas pagas</CardDescription>
            </CardHeader>
            <CardContent>
              {(() => {
                const balanceCents =
                  (incomeSummaryQuery.data?.total_income_cents ?? 0) -
                  (summary?.paid_total_cents ?? 0);
                return (
                  <p
                    className={
                      balanceCents < 0
                        ? "text-2xl font-bold tracking-tight text-expense"
                        : "text-2xl font-bold tracking-tight text-income"
                    }
                  >
                    {formatBRL(balanceCents)}
                  </p>
                );
              })()}
            </CardContent>
          </Card>
        </section>
      )}

      {isMonthEmpty ? (
        <Card>
          <CardHeader className="text-center">
            <CardTitle>Nenhuma despesa registrada em {monthLabel}</CardTitle>
            <CardDescription>
              Cadastre sua primeira despesa para acompanhar gastos, vencimentos e gráficos do mês.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex justify-center">
            <Button asChild>
              <Link to="/despesas">
                <Plus className="mr-1.5 h-4 w-4" aria-hidden="true" />
                Registrar primeira despesa
              </Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <>
          <section
            aria-label="Gráficos de gastos"
            className="grid gap-4 lg:grid-cols-2"
          >
            <SpendingByCategoryChart
              data={categoryQuery.data ?? []}
              isLoading={categoryQuery.isLoading}
              isError={categoryQuery.isError}
              error={categoryQuery.error}
            />
            <MonthlyEvolutionChart
              data={evolutionQuery.data ?? []}
              isLoading={evolutionQuery.isLoading}
              isError={evolutionQuery.isError}
              error={evolutionQuery.error}
            />
          </section>

          <UpcomingBillsCard
            bills={pendingBills}
            isLoading={pendingBillsQuery.isLoading}
            isError={pendingBillsQuery.isError}
            error={pendingBillsQuery.error}
          />
        </>
      )}
    </div>
  );
}
