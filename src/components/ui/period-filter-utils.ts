export function formatMonthsTooltip(monthsCount: number): string {
  return monthsCount === 1 ? "(1 mês)" : `(${monthsCount} meses)`;
}
