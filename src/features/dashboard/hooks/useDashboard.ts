import { useQuery } from "@tanstack/react-query";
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

export function getPeriodBounds(endMonth: string, periodMonths: number): { from: string; to: string } {
  const safeMonths = Math.max(1, Math.floor(periodMonths));
  const startMonth = safeMonths === 1 ? endMonth : shiftMonth(endMonth, -(safeMonths - 1));
  return {
    from: monthRange(startMonth).from,
    to: monthRange(endMonth).to,
  };
}

export function useMonthlySummary(month: string, periodMonths = 1) {
  const { from, to } = getPeriodBounds(month, periodMonths);
  return useQuery({
    queryKey: [...DASHBOARD_QUERY_KEY, "monthly-summary", month, periodMonths],
    queryFn: () =>
      periodMonths <= 1 ? getMonthlySummary(month) : getPeriodSummary(from, to),
  });
}

export function usePeriodIncomeSummary(month: string, periodMonths = 1) {
  const { from, to } = getPeriodBounds(month, periodMonths);
  return useQuery({
    queryKey: [...DASHBOARD_QUERY_KEY, "income-summary", month, periodMonths],
    queryFn: () =>
      periodMonths <= 1 ? getMonthlyIncomeSummary(month) : getPeriodIncomeSummary(from, to),
  });
}

export function useSpendingByCategory(month: string, periodMonths = 1) {
  const { from, to } = getPeriodBounds(month, periodMonths);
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
