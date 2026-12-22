/**
 * Datas de vencimento são "YYYY-MM-DD" (tipo `date` do Postgres), sem fuso.
 * Nunca passe por `new Date("YYYY-MM-DD")`, que interpreta como UTC e desloca o dia.
 */

export function lastDayOfMonth(year: number, month: number): number {
  // month: 1-12
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

/** Dia de vencimento ajustado ao mês (31 vira 28/29/30 em meses curtos). Espelha o SQL do plano. */
export function clampDueDate(year: number, month: number, dueDay: number): string {
  const day = Math.min(dueDay, lastDayOfMonth(year, month));
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export function formatDateBR(isoDate: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);
  if (!match) throw new Error(`Data inválida: ${isoDate}`);
  return `${match[3]}/${match[2]}/${match[1]}`;
}

/** Primeiro e último dia de um mês de referência "YYYY-MM". */
export function monthRange(month: string): { from: string; to: string } {
  const match = /^(\d{4})-(\d{2})$/.exec(month);
  if (!match) throw new Error(`Mês inválido: ${month}`);
  const year = Number(match[1]);
  const m = Number(match[2]);
  return {
    from: `${month}-01`,
    to: `${month}-${String(lastDayOfMonth(year, m)).padStart(2, "0")}`,
  };
}

/** Soma ou subtrai meses de um mês de referência "YYYY-MM". */
export function shiftMonth(month: string, delta: number): string {
  const match = /^(\d{4})-(\d{2})$/.exec(month);
  if (!match) throw new Error(`Mês inválido: ${month}`);
  const year = Number(match[1]);
  const m = Number(match[2]);
  const date = new Date(Date.UTC(year, m - 1 + delta, 1));
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;
}

const monthYearFormatter = new Intl.DateTimeFormat("pt-BR", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

/** Formata "YYYY-MM" para exibição em pt-BR (ex.: "Novembro de 2026"). */
export function formatMonthYearPT(month: string): string {
  const match = /^(\d{4})-(\d{2})$/.exec(month);
  if (!match) throw new Error(`Mês inválido: ${month}`);
  const year = Number(match[1]);
  const m = Number(match[2]);
  const formatted = monthYearFormatter.format(new Date(Date.UTC(year, m - 1, 15)));
  return formatted.charAt(0).toUpperCase() + formatted.slice(1);
}

const shortMonthFormatter = new Intl.DateTimeFormat("pt-BR", {
  month: "short",
  timeZone: "UTC",
});

/** Formata "YYYY-MM" para o separador mensal das tabelas (ex.: "-- Fevereiro 2026 --"). */
export function formatMonthDividerLabel(month: string): string {
  const match = /^(\d{4})-(\d{2})/.exec(month);
  if (!match) return `-- ${month} --`;
  const year = Number(match[1]);
  const m = Number(match[2]);
  const raw = monthYearFormatter.format(new Date(Date.UTC(year, m - 1, 15))).replace(/\s+de\s+/i, " ");
  const label = raw.charAt(0).toUpperCase() + raw.slice(1);
  return `-- ${label} --`;
}

export interface MonthGroup<T> {
  month: string;
  label: string;
  items: T[];
}

export type MonthGroupOrder = "asc" | "desc";

/**
 * Agrupa itens por mês ("YYYY-MM") em um único grupo por mês, ordenado
 * cronologicamente (padrão: mais recente primeiro) e preservando a ordem
 * relativa dos itens dentro de cada mês.
 */
export function groupItemsByMonth<T>(
  items: ReadonlyArray<T>,
  getMonthKey: (item: T) => string,
  order: MonthGroupOrder = "desc",
): MonthGroup<T>[] {
  const groupsByMonth = new Map<string, MonthGroup<T>>();
  for (const item of items) {
    const rawKey = getMonthKey(item).slice(0, 7);
    const existing = groupsByMonth.get(rawKey);
    if (existing) {
      existing.items.push(item);
    } else {
      groupsByMonth.set(rawKey, {
        month: rawKey,
        label: formatMonthDividerLabel(rawKey),
        items: [item],
      });
    }
  }
  const factor = order === "asc" ? 1 : -1;
  return Array.from(groupsByMonth.values()).sort((a, b) => a.month.localeCompare(b.month) * factor);
}

/** Formata "YYYY-MM" ou "YYYY-MM-DD" de forma curta para gráficos (ex.: "Nov/26"). */
export function formatShortMonthPT(monthOrDate: string): string {
  const match = /^(\d{4})-(\d{2})(?:-\d{2})?$/.exec(monthOrDate);
  if (!match) throw new Error(`Mês inválido: ${monthOrDate}`);
  const year = Number(match[1]);
  const m = Number(match[2]);
  const raw = shortMonthFormatter.format(new Date(Date.UTC(year, m - 1, 15))).replace(/\.$/, "");
  const label = raw.charAt(0).toUpperCase() + raw.slice(1);
  return `${label}/${String(year).slice(-2)}`;
}
