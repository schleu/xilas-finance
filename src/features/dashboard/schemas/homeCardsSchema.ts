import { z } from "zod";

export const HOME_CARD_IDS = [
  "summary_total_spent",
  "summary_pending",
  "summary_overdue",
  "summary_income",
  "summary_balance",
  "chart_category",
  "chart_evolution",
  "upcoming_bills",
] as const;

export type HomeCardId = (typeof HOME_CARD_IDS)[number];

export const HOME_CARD_LABELS: Record<HomeCardId, string> = {
  summary_total_spent: "Total gasto",
  summary_pending: "Total pendente",
  summary_overdue: "Atrasados",
  summary_income: "Total de rendas",
  summary_balance: "Saldo do mês",
  chart_category: "Gasto por categoria",
  chart_evolution: "Evolução mensal",
  upcoming_bills: "Próximos vencimentos",
};

export const homeCardIdSchema = z.enum(HOME_CARD_IDS);

export const homeCardPreferencesSchema = z.object({
  hidden_cards: z.array(homeCardIdSchema).default([]),
});
