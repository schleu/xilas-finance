import { AlertTriangle, CircleCheck, Clock, Plus, SlidersHorizontal } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { BrandLogo } from "@/components/ui/brand-logo";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { MonthNavigator } from "@/components/ui/month-navigator";
import { PeriodFilter, type PeriodFilterValue } from "@/components/ui/period-filter";
import { CardSkeleton } from "@/components/ui/skeleton";
import { useBills } from "@/features/bills/hooks/useBills";
import { currentMonthFortaleza } from "@/features/bills/schemas/billSchema";
import { HomeCardsVisibilityControl } from "@/features/dashboard/components/HomeCardsVisibilityControl";
import {
  getPeriodBounds,
  useMonthlyEvolution,
  useMonthlySummary,
  usePeriodIncomeSummary,
  useSpendingByCategory,
} from "@/features/dashboard/hooks/useDashboard";
import { useHiddenHomeCards } from "@/features/dashboard/hooks/useHomeCardPreferences";
import { HOME_CARD_IDS, type HomeCardId } from "@/features/dashboard/schemas/homeCardsSchema";
import { DEFAULT_HOME_PERIOD_FILTERS } from "@/features/settings/api/homePeriodFiltersApi";
import { useHomePeriodFilters } from "@/features/settings/hooks/useHomePeriodFilters";
import { formatDateBR, formatMonthYearPT } from "@/lib/dates";
import { formatBRL } from "@/lib/money";
import { MonthlyEvolutionChart } from "./MonthlyEvolutionChart";
import { SpendingByCategoryChart } from "./SpendingByCategoryChart";
import { UpcomingBillsCard } from "./UpcomingBillsCard";

export function DashboardPage() {
  const currentMonth = currentMonthFortaleza();
  const [selectedMonth, setSelectedMonth] = useState(currentMonth);
  const [periodValue, setPeriodValue] = useState<PeriodFilterValue>({
    type: "preset",
    monthsCount: 1,
  });
  const [customizeOpen, setCustomizeOpen] = useState(false);

  const periodFiltersQuery = useHomePeriodFilters();
  const periodOptions =
    periodFiltersQuery.data && periodFiltersQuery.data.length > 0
      ? periodFiltersQuery.data
      : DEFAULT_HOME_PERIOD_FILTERS;

  const { data: hiddenCards = [] } = useHiddenHomeCards();
  const isCardVisible = (id: HomeCardId) => !hiddenCards.includes(id);

  const bounds = getPeriodBounds(selectedMonth, periodValue);
  const summaryQuery = useMonthlySummary(selectedMonth, periodValue);
  const incomeSummaryQuery = usePeriodIncomeSummary(selectedMonth, periodValue);
  const categoryQuery = useSpendingByCategory(selectedMonth, periodValue);
  const evolutionQuery = useMonthlyEvolution(selectedMonth, Math.max(6, bounds.monthsCount));
  const pendingBillsQuery = useBills({ month: selectedMonth, status: "pending" });

  const monthLabel = formatMonthYearPT(selectedMonth);
  const activePeriodLabel =
    periodValue.type === "range"
      ? `${formatDateBR(periodValue.startDate)} a ${formatDateBR(periodValue.endDate)}`
      : (periodOptions.find((item) => item.months_count === periodValue.monthsCount)?.label ??
        (periodValue.monthsCount === 1 ? "Mês atual" : `${periodValue.monthsCount} meses`));

  const summary = summaryQuery.data;
  const pendingBills = pendingBillsQuery.data ?? [];

  const isMonthEmpty =
    bounds.isSingleMonth &&
    !summaryQuery.isLoading &&
    !summaryQuery.isError &&
    !pendingBillsQuery.isLoading &&
    !pendingBillsQuery.isError &&
    (summary?.paid_total_cents ?? 0) === 0 &&
    (summary?.pending_total_cents ?? 0) === 0 &&
    pendingBills.length === 0;

  const visibleSummaryCardsCount = [
    "summary_total_spent",
    "summary_pending",
    "summary_overdue",
    "summary_income",
    "summary_balance",
  ].filter((id) => isCardVisible(id as HomeCardId)).length;

  const visibleChartsCount = ["chart_category", "chart_evolution"].filter((id) =>
    isCardVisible(id as HomeCardId),
  ).length;

  const allCardsHidden = HOME_CARD_IDS.every((id) => !isCardVisible(id));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <BrandLogo size={36} />
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Início</h1>
            <p className="text-sm text-muted-foreground">
              {bounds.isSingleMonth
                ? "Resumo financeiro do mês de referência."
                : `Resumo financeiro consolidado (${activePeriodLabel}).`}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <PeriodFilter
            mode="default"
            value={periodValue}
            onChange={setPeriodValue}
            options={periodOptions}
            ariaLabel="Filtro de período da Home"
          />

          <MonthNavigator
            month={selectedMonth}
            currentMonth={currentMonth}
            onChange={setSelectedMonth}
          />

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setCustomizeOpen(true)}
          >
            <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
            Personalizar
          </Button>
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

      {allCardsHidden ? (
        <Card>
          <CardHeader className="text-center">
            <CardTitle>Todos os cards da Home estão ocultos</CardTitle>
            <CardDescription>
              Use o botão &ldquo;Personalizar&rdquo; para escolher quais cards deseja exibir na tela
              inicial.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex justify-center">
            <Button type="button" onClick={() => setCustomizeOpen(true)}>
              <SlidersHorizontal className="mr-1.5 h-4 w-4" aria-hidden="true" />
              Personalizar cards
            </Button>
          </CardContent>
        </Card>
      ) : (
        <>
          {visibleSummaryCardsCount > 0 &&
            (summaryQuery.isLoading ? (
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
              <section aria-label="Resumo do mês" className="grid gap-4 sm:grid-cols-3">
                {isCardVisible("summary_total_spent") && (
                  <Card className="border-expense/30">
                    <CardHeader className="pb-2">
                      <div className="flex items-center justify-between gap-2">
                        <CardTitle className="text-sm font-bold text-foreground dark:text-foreground">
                          Total gasto
                        </CardTitle>
                        <CircleCheck className="h-4 w-4 text-expense" aria-hidden="true" />
                      </div>
                      <CardDescription>Somente lançamentos pagos no mês</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <p className="text-2xl font-bold tracking-tight text-expense">
                        {formatBRL(summary?.paid_total_cents ?? 0)}
                      </p>
                    </CardContent>
                  </Card>
                )}

                {isCardVisible("summary_pending") && (
                  <Card className="border-expense/20">
                    <CardHeader className="pb-2">
                      <div className="flex items-center justify-between gap-2">
                        <CardTitle className="text-sm font-bold text-foreground dark:text-foreground">
                          Total pendente
                        </CardTitle>
                        <Clock className="h-4 w-4 text-expense" aria-hidden="true" />
                      </div>
                      <CardDescription>Lançamentos ainda não pagos</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <p className="text-2xl font-bold tracking-tight text-expense">
                        {formatBRL(summary?.pending_total_cents ?? 0)}
                      </p>
                    </CardContent>
                  </Card>
                )}

                {isCardVisible("summary_overdue") && (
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
                )}

                {isCardVisible("summary_income") && (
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
                )}

                {isCardVisible("summary_balance") && (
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
                )}
              </section>
            ))}

          {isMonthEmpty ? (
            <Card>
              <CardHeader className="text-center">
                <CardTitle>Nenhuma despesa registrada em {monthLabel}</CardTitle>
                <CardDescription>
                  Cadastre sua primeira despesa para acompanhar gastos, vencimentos e gráficos do
                  mês.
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
              {visibleChartsCount > 0 && (
                <section aria-label="Gráficos de gastos" className="grid gap-4 lg:grid-cols-2">
                  {isCardVisible("chart_category") && (
                    <SpendingByCategoryChart
                      data={categoryQuery.data ?? []}
                      isLoading={categoryQuery.isLoading}
                      isError={categoryQuery.isError}
                      error={categoryQuery.error}
                    />
                  )}
                  {isCardVisible("chart_evolution") && (
                    <MonthlyEvolutionChart
                      data={evolutionQuery.data ?? []}
                      isLoading={evolutionQuery.isLoading}
                      isError={evolutionQuery.isError}
                      error={evolutionQuery.error}
                    />
                  )}
                </section>
              )}

              {isCardVisible("upcoming_bills") && (
                <UpcomingBillsCard
                  bills={pendingBills}
                  isLoading={pendingBillsQuery.isLoading}
                  isError={pendingBillsQuery.isError}
                  error={pendingBillsQuery.error}
                />
              )}
            </>
          )}
        </>
      )}

      <Dialog open={customizeOpen} onOpenChange={setCustomizeOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Personalizar Home</DialogTitle>
            <DialogDescription>
              Escolha quais cards ficam visíveis na tela inicial. Sua preferência fica salva na sua
              conta.
            </DialogDescription>
          </DialogHeader>
          <HomeCardsVisibilityControl />
        </DialogContent>
      </Dialog>
    </div>
  );
}
