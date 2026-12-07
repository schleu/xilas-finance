import { useQuery } from "@tanstack/react-query";
import type { PeriodFilterValue } from "@/components/ui/period-filter";
import {
  getMonthlyEvolution,
  getMonthlySummary,
  getPeriodIncomeSummary,
  getPeriodSummary,
  getSpendingByCategory,
} from "@/features/dashboard/api/dashboardApi";
import { getMonthlyIncomeSummary } from "@/features/incomes/api/incomesApi";
import { monthRange, shiftMonth } from "@/lib/dates";

export const DASHBOARD_QUERY_KEY = ["dashboard"] as const;

export function getPeriodBounds(
  endMonth: string,
  period: number | PeriodFilterValue,
): { from: string; to: string; isSingleMonth: boolean; monthsCount: number } {
  if (typeof period !== "number" && period.type === "range") {
    return {
      from: period.startDate,
      to: period.endDate,
      isSingleMonth: false,
      monthsCount: 6,
    };
  }
  const monthsCount = typeof period === "number" ? period : period.monthsCount;
  const safeMonths = Math.max(1, Math.floor(monthsCount));
  const startMonth = safeMonths === 1 ? endMonth : shiftMonth(endMonth, -(safeMonths - 1));
  return {
    from: monthRange(startMonth).from,
    to: monthRange(endMonth).to,
    isSingleMonth: safeMonths === 1,
    monthsCount: safeMonths,
  };
}

export function useMonthlySummary(month: string, period: number | PeriodFilterValue = 1) {
  const { from, to, isSingleMonth } = getPeriodBounds(month, period);
  return useQuery({
    queryKey: [...DASHBOARD_QUERY_KEY, "monthly-summary", month, from, to, isSingleMonth],
    queryFn: () => (isSingleMonth ? getMonthlySummary(month) : getPeriodSummary(from, to)),
  });
}

export function usePeriodIncomeSummary(month: string, period: number | PeriodFilterValue = 1) {
  const { from, to, isSingleMonth } = getPeriodBounds(month, period);
  return useQuery({
    queryKey: [...DASHBOARD_QUERY_KEY, "income-summary", month, from, to, isSingleMonth],
    queryFn: () =>
      isSingleMonth ? getMonthlyIncomeSummary(month) : getPeriodIncomeSummary(from, to),
  });
}

export function useSpendingByCategory(month: string, period: number | PeriodFilterValue = 1) {
  const { from, to } = getPeriodBounds(month, period);
  return useQuery({
    queryKey: [...DASHBOARD_QUERY_KEY, "spending-by-category", from, to],
    queryFn: () => getSpendingByCategory(from, to),
  });
}

export function useMonthlyEvolution(endMonth: string, months = 6) {
  return useQuery({
    queryKey: [...DASHBOARD_QUERY_KEY, "monthly-evolution", endMonth, months],
    queryFn: () => getMonthlyEvolution(months, endMonth),
  });
}
